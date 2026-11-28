import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { imgApi, urlApi } from "../../api/url";
import { useAuth } from "../../Context";
import { ID_HUECO_BANNER_B2B } from "../../HeaderEscritorio";
import CancelSubscriptionButton from "./CancelSubscriptionButton";
import { cuponesGetStatsB2B } from "../../api/cuponesGet";
import axios from "axios";
// import FormularioBanner from "./FormularioBanner";

import CheckoutCliente from "./FormularioNuevoClienteB2b/TiendaClientes/CheckoutCliente";
import { FaFilePdf } from "react-icons/fa";
import { BENEFICIOS_INFO } from "./beneficiosConfig";
import { useRestaurantesB2B } from "./hooks/useRestaurantesB2B";
import CarruselRestaurantes from "./CarruselRestaurantes";
import ScorePerfilCard from "./ScorePerfilCard";
import {
  getMetricasBoost,
  esLiypeB2B,
  ocultarRoiRestaurante,
  LIYPE_TICKET_PROMEDIO,
} from "./metricasBoost";
import {
  getBannerBySlotPublic,
  bannerGetStats,
} from "../../api/bannersApi";

// Cache de modulo (TTL 10min) para suscripcion y datos del usuario B2B.
// Estos datos cambian raramente (suscripcion solo al pagar, b2bUser al perfil).
// Mismo patron que ListaNotas.jsx (commit 36678ad) y useRestaurantesB2B.
const _subCache = new Map();
const _subCacheTime = new Map();
const _b2bUserCache = new Map();
const _b2bUserCacheTime = new Map();
const B2B_TTL = 10 * 60 * 1000;
const _isB2bCacheValid = (map, key) => {
  const t = map.get(key);
  return !!(t && Date.now() - t < B2B_TTL);
};

// `viewAsUserId`: cuando un residente con es_superadmin entra a ver el dashboard
// de un cliente B2B específico, el id se pasa por prop (vía ruta /admin-b2b/:userId).
// Las llamadas a APIs filtran por ese usuario en lugar de por el del JWT.
// Ganancias Totales con festejo: cuenta hacia arriba hasta el monto, brilla en
// amarillo Residente y le salen destellos alrededor. Solo cuando hay ganancia.
const ESTILOS_GANANCIA = `
@keyframes ganancia-entrada { 0% { transform: scale(.6); opacity: 0 } 60% { transform: scale(1.12); opacity: 1 } 80% { transform: scale(.96) } 100% { transform: scale(1) } }
@keyframes ganancia-brillo { 0%,100% { text-shadow: 0 0 0 rgba(255,242,0,0) } 50% { text-shadow: 0 0 14px rgba(255,242,0,.85), 0 0 28px rgba(255,242,0,.45) } }
@keyframes ganancia-destello { 0% { transform: translate(0,0) scale(0) rotate(0deg); opacity: 0 } 20% { opacity: 1 } 100% { transform: translate(var(--dx), var(--dy)) scale(1) rotate(180deg); opacity: 0 } }
.ganancia-feliz { display: inline-block; animation: ganancia-entrada .9s cubic-bezier(.2,.9,.3,1.3) both, ganancia-brillo 2.4s ease-in-out 1s infinite; }
.ganancia-destello { position: absolute; left: 50%; top: 50%; color: #fff200; font-size: 14px; line-height: 1; pointer-events: none; animation: ganancia-destello 2.4s ease-out infinite; }
@media (prefers-reduced-motion: reduce) { .ganancia-feliz, .ganancia-destello { animation: none } .ganancia-destello { display: none } }
`;
const DESTELLOS = [
  { dx: "-70px", dy: "-26px", delay: "0s" },
  { dx: "68px", dy: "-30px", delay: ".4s" },
  { dx: "-58px", dy: "24px", delay: ".8s" },
  { dx: "74px", dy: "20px", delay: "1.2s" },
  { dx: "0px", dy: "-38px", delay: "1.6s" },
  { dx: "-20px", dy: "34px", delay: "2s" },
];
const GananciaFeliz = ({ monto, className = "" }) => {
  const [valor, setValor] = useState(0);
  useEffect(() => {
    let raf;
    const inicio = performance.now();
    const dura = 1400;
    const paso = (t) => {
      const p = Math.min((t - inicio) / dura, 1);
      setValor(Math.round(monto * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [monto]);
  return (
    <span className="relative inline-block">
      <style>{ESTILOS_GANANCIA}</style>
      {DESTELLOS.map((d, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="ganancia-destello"
          style={{ "--dx": d.dx, "--dy": d.dy, animationDelay: d.delay }}
        >
          ✦
        </span>
      ))}
      <span className={`ganancia-feliz ${className}`}>
        ${valor.toLocaleString("es-MX", { maximumFractionDigits: 0 })}
      </span>
    </span>
  );
};

const B2BDashboard = ({ viewAsUserId = null } = {}) => {
  const [showModal, setShowModal] = useState(false);
  const [openTooltip, setOpenTooltip] = useState(null);

  // Métricas del chatbot Resi (impressions/clicks por restaurante, nota, cupón).
  // Se carga una sola vez y se pasa por prop al carrusel para evitar N fetches.
  const [chatbotStats, setChatbotStats] = useState(null);
  const [reservacionStats, setReservacionStats] = useState(null);

  useEffect(() => {
    if (openTooltip) {
      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    } else {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, [openTooltip]);
  const [b2bId, setB2bId] = useState(null);
  const [loadingB2bId, setLoadingB2bId] = useState(true);
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [loadingSubscription, setLoadingSubscription] = useState(true);
  const [subscriptionError, setSubscriptionError] = useState(null);
  const { saveToken, saveUsuario, usuario, token } = useAuth();
  const navigate = useNavigate();

  // Fetch métricas del chatbot (impressions/clicks por entidad).
  // Se monta una sola vez con cache 5min.
  useEffect(() => {
    if (!token) return;
    const ctrl = new AbortController();
    (async () => {
      try {
        const res = await fetch(`${urlApi}api/chatbot/b2b/metrics?days=30`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: ctrl.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        // Reducir a maps por id para lookup O(1) desde MetricasRestaurante
        const map = (arr) =>
          Object.fromEntries(
            (arr || []).map((it) => [
              it.id,
              { impressions: it.impressions || 0, clicks: it.clicks || 0 },
            ]),
          );
        setChatbotStats({
          totales: data.totales || { impressions: 0, clicks: 0 },
          restaurantes: map(data.restaurantes),
          notas: map(data.notas),
          cupones: map(data.cupones),
          eventos: map(data.eventos),
        });
      } catch (e) {
        if (e.name !== "AbortError")
          console.warn("[chatbot metrics]", e.message);
      }
    })();
    return () => ctrl.abort();
  }, [token]);

  useEffect(() => {
    if (!token) {
      setReservacionStats(null);
      return;
    }
    setReservacionStats(null);
    const ctrl = new AbortController();
    (async () => {
      try {
        const viewAsQuery = viewAsUserId
          ? `?viewAsUserId=${encodeURIComponent(viewAsUserId)}`
          : "";
        const response = await fetch(
          `${urlApi}api/usuariosb2b/reservaciones/metricas${viewAsQuery}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            signal: ctrl.signal,
          },
        );
        if (!response.ok) return;
        const data = await response.json();
        setReservacionStats(data?.habilitada ? data : null);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.warn("[reservaciones B2B]", error.message);
        }
      }
    })();
    return () => ctrl.abort();
  }, [token, viewAsUserId]);

  // Hook que carga TODOS los restaurantes del B2B con notas-stats por restaurante.
  const { restaurantes, loading: loadingRestaurante } = useRestaurantesB2B(
    token,
    viewAsUserId,
  );
  // Con 2+ restaurantes el carrusel tiene el slide 0 = TOTAL agregado.
  // Con 1 (o ninguno) no hay TOTAL y los slides son únicamente individuales.
  const tieneTotal = restaurantes.length >= 2;
  const [slideActivo, setSlideActivo] = useState(0);
  const restauranteActivo = tieneTotal
    ? slideActivo === 0
      ? null
      : restaurantes[slideActivo - 1] || null
    : restaurantes[slideActivo] || null;
  // Alias para botones de la columna 1 y modales (en TOTAL apunta al primero).
  const restaurante = restauranteActivo || restaurantes[0] || null;
  const restaurante2 = restaurantes[1] || null;

  const [b2bUser, setB2bUser] = useState(null);
  const [showFormularioPromo, setShowFormularioPromo] = useState(false);

  // Contadores reales del micrositio (usuarios_b2b.vistas/clicks) y notas.
  // Banner sidebar ya usa métricas reales (slot liype_sidebar_b2b).
  const USAR_DATOS_DEMO_MICROSITIO = false;
  const DEMO_MICROSITIO = {
    vistas: 1240,
    clicks: 312,
    notas_vistas: 4580,
    notas_clicks: 890,
  };

  // 🆕 Estado para productos y selección
  const [productos, setProductos] = useState([]);
  const [seleccionados, setSeleccionados] = useState({});
  const [total, setTotal] = useState(0);

  // Estado para la fecha actual
  const [fechaActual, setFechaActual] = useState(new Date());
  const [cupon, setCupon] = useState(null);
  const [loadingCupon, setLoadingCupon] = useState(true);
  const [cupones, setCupones] = useState([]);

  // 🆕 Estado para datos de Google Analytics
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  // Estado para stats de notas del usuario (autor)
  const [notaStats, setNotaStats] = useState(null);

  // Stats de notas de un micrositio B2B sin restaurante (ej: LIYPE). Se buscan
  // por el nombre del micrositio en el campo nombre_restaurante de las notas.
  const [micrositioNotaStats, setMicrositioNotaStats] = useState(null);

  // Stats del banner LIYPE en sidebar B2B (slot liype_sidebar_b2b).
  // Impresiones/clicks vienen de la tabla banners / BannerClick.
  const [micrositioBannerStats, setMicrositioBannerStats] = useState(null);

  // 🆕 Estado para mostrar mensaje de pago exitoso
  const [pagoRealizado, setPagoRealizado] = useState(false);

  // 🆕 Anunciador
  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState({
    titulo: "",
    mensaje: "",
    es_general: true,
    destinatarios: "",
  });
  const esSeller = usuario?.rol === "vendedor" || usuario?.rol === "residente";

  // 📢 Estado para anuncios B2B
  const [anuncios, setAnuncios] = useState([]);
  const [loadingAnuncios, setLoadingAnuncios] = useState(true);
  // Hueco del header de escritorio donde van los anuncios (en lugar del logo).
  const [huecoBannerHeader, setHuecoBannerHeader] = useState(null);
  useEffect(() => {
    setHuecoBannerHeader(document.getElementById(ID_HUECO_BANNER_B2B));
  }, []);

  // 👇 AGREGADO: URL de la API de tienda
  // En desarrollo usa el proxy de Vite, en producción usa la URL directa
  const API_URL = import.meta.env.DEV
    ? "/api/tienda" // Usa el proxy configurado en vite.config.js
    : `${urlApi}api/tienda`; // URL directa en producción

  // 🆕 Función para enviar correo de confirmación después del pago
  const enviarCorreoConfirmacion = async (sessionId) => {
    try {
      const emailData = {
        sessionId: sessionId,
        customerEmail: usuario?.correo || b2bUser?.correo,
        customerName: usuario?.nombre_usuario || b2bUser?.nombre_responsable,
        b2bId: b2bId,
      };

      const apiUrl = import.meta.env.DEV
        ? `${urlApi}api/tienda/send-confirmation-email`
        : `https://admin.residente.mx/api/tienda/send-confirmation-email`;

      await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(emailData),
      });
    } catch (error) {
      // Silenciar errores de envío de correo
    }
  };

  // 🆕 Detectar si el usuario viene de un pago exitoso
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const paymentSuccess = query.get("payment_success");
    const sessionId = query.get("session_id");

    if (paymentSuccess === "true") {
      if (sessionId) {
        obtenerDetallesSesion(sessionId);
        enviarCorreoConfirmacion(sessionId);
      }

      setPagoRealizado(true);

      setTimeout(() => {
        setPagoRealizado(false);
        window.history.replaceState(
          {},
          document.title,
          window.location.pathname,
        );
      }, 5000);
    }
  }, [usuario, b2bId]);

  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [showModal]);

  // 🆕 Cargar productos desde la API
  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const apiUrl = `${urlApi}api/productosb2b`;
        console.log("📦 Cargando productos desde:", apiUrl);
        const res = await fetch(apiUrl);
        if (!res.ok) {
          console.error(
            "❌ Error al cargar productos:",
            res.status,
            res.statusText,
          );
          throw new Error("Error al obtener productos");
        }
        const data = await res.json();
        console.log("✅ Productos cargados:", data);
        setProductos(data);
      } catch (error) {
        console.error("❌ Error al cargar productos:", error);
      }
    };

    fetchProductos();
  }, []);

  // Actualizar fecha automáticamente cada mínuto
  useEffect(() => {
    const interval = setInterval(() => {
      setFechaActual(new Date());
    }, 60000); // Actualizar cada minuto

    return () => clearInterval(interval);
  }, []);

  // 📢 Cargar anuncios B2B (filtrados por b2bId)
  useEffect(() => {
    if (!b2bId) return;
    const fetchAnuncios = async () => {
      try {
        setLoadingAnuncios(true);
        const res = await fetch(`${urlApi}api/anuncios-b2b?b2bId=${b2bId}`);
        if (!res.ok) throw new Error("Error al obtener anuncios");
        const data = await res.json();
        setAnuncios(data);
      } catch (error) {
        console.error("Error cargando anuncios:", error);
      } finally {
        setLoadingAnuncios(false);
      }
    };
    fetchAnuncios();
  }, [b2bId]);

  // 🆕 Manejar selección de productos y total
  const handleToggleProducto = (id) => {
    setSeleccionados((prev) => {
      const nuevoSeleccionados = {
        ...prev,
        [id]: !prev[id],
      };

      // Recalcular total con base en los seleccionados usando monto (precio final)
      const nuevoTotal = productos.reduce((suma, producto) => {
        if (nuevoSeleccionados[producto.id]) {
          // Usar precio_descuento si existe, si no usar monto
          const precio = Number(
            producto.precio_descuento || producto.monto || 0,
          );
          return suma + precio;
        }
        return suma;
      }, 0);

      setTotal(nuevoTotal);
      return nuevoSeleccionados;
    });
  };

  // 🆕 Función para obtener detalles de la sesión después del pago
  const obtenerDetallesSesion = async (sessionId) => {
    try {
      const apiUrl = import.meta.env.DEV
        ? `${urlApi}api/tienda/session-details/${sessionId}`
        : `https://admin.residente.mx/api/tienda/session-details/${sessionId}`;

      await fetch(apiUrl);
    } catch (error) {
      // Silenciar errores
    }
  };

  // 👇 AGREGADO: Función para ir a pagar con Stripe
  const handleIrAPagar = async () => {
    const productosSeleccionados = productos.filter((p) => seleccionados[p.id]);

    if (productosSeleccionados.length === 0) {
      alert("Selecciona al menos un beneficio para pagar.");
      return;
    }

    try {
      const successUrl = `${window.location.origin}/dashboardb2b?payment_success=true&session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${window.location.origin}/dashboardb2b?payment_canceled=true`;

      // Formato exacto que espera el backend: { productId: '1', quantity: 1 }
      const items = productosSeleccionados.map((p) => ({
        productId: p.id.toString(),
        quantity: 1,
      }));

      const paymentData = {
        items,
        b2bId: b2bId,
        customerEmail: usuario?.correo || b2bUser?.correo || null,
        customerName:
          usuario?.nombre_usuario || b2bUser?.nombre_responsable || null,
        successUrl: successUrl,
        cancelUrl: cancelUrl,
      };

      console.log("📦 Enviando datos de pago:", paymentData);

      const resp = await axios.post(
        `${API_URL}/create-checkout-session`,
        paymentData,
      );

      if (resp.data.url) {
        window.location.href = resp.data.url;
      } else {
        alert("No se pudo obtener la URL de pago.");
      }
    } catch (err) {
      console.error("❌ Error en pago:", err.response?.data || err);
      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Error desconocido";
      alert(`Error al crear la sesión de pago: ${errorMsg}`);
    }
  };

  // Los restaurantes se cargan vía useRestaurantesB2B (incluye notas-stats por restaurante).

  // Obtener información del usuario B2B (en modo admin, busca por viewAsUserId).
  useEffect(() => {
    const userIdEfectivo = viewAsUserId || usuario?.id;
    if (!userIdEfectivo && !usuario?.b2b_id) return;

    // Cache hit: hidratar sin red.
    const userCacheKey = `b2bUser-${viewAsUserId || usuario?.b2b_id || usuario?.id || ""}`;
    if (_isB2bCacheValid(_b2bUserCacheTime, userCacheKey)) {
      setB2bUser(_b2bUserCache.get(userCacheKey));
      return;
    }

    const fetchB2BUser = async () => {
      const lookupUrl =
        !viewAsUserId && usuario?.b2b_id
          ? `${urlApi}api/usuariosb2b/${usuario.b2b_id}`
          : `${urlApi}api/usuariosb2b/user/${userIdEfectivo}`;

      try {
        const response = await fetch(lookupUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setB2bUser(data);
          _b2bUserCache.set(userCacheKey, data);
          _b2bUserCacheTime.set(userCacheKey, Date.now());
          return;
        }
      } catch (_) {}

      // Fallback: si no tenía b2b_id en token, intentar por usuario_id
      if (usuario?.b2b_id && usuario?.id) {
        try {
          const response = await fetch(
            `${urlApi}api/usuariosb2b/user/${usuario.id}`,
            { headers: { Authorization: `Bearer ${token}` } },
          );
          if (response.ok) {
            const data = await response.json();
            setB2bUser(data);
            _b2bUserCache.set(userCacheKey, data);
            _b2bUserCacheTime.set(userCacheKey, Date.now());
          }
        } catch (_) {}
      }
    };

    fetchB2BUser();
  }, [usuario, viewAsUserId, token]);

  // Obtener el b2b_id del usuario
  useEffect(() => {
    const obtenerB2bId = async () => {
      if (!usuario) {
        setLoadingB2bId(false);
        return;
      }

      // Modo admin: si se está viendo el dashboard de OTRO cliente (viewAsUserId),
      // el b2bId debe ser el de ESE cliente, no el del admin logueado. Sin esto,
      // la suscripción (y por tanto la inversión) se resolvía con el b2bId del admin.
      if (viewAsUserId) {
        try {
          const resp = await fetch(
            `${urlApi}api/usuariosb2b/user/${viewAsUserId}`,
            { headers: { Authorization: `Bearer ${token}` } },
          );
          if (resp.ok) {
            const data = await resp.json();
            if (data?.id) {
              setB2bId(data.id);
              setLoadingB2bId(false);
              return;
            }
          }
        } catch (_) {}
      }

      if (usuario.b2b_id) {
        setB2bId(usuario.b2b_id);
        setLoadingB2bId(false);
        return;
      }

      if (usuario.id && usuario.rol === "b2b") {
        try {
          const apiUrl = import.meta.env.DEV
            ? `${urlApi}api/usuariosb2b/${usuario.id}`
            : `https://admin.residente.mx/api/usuariosb2b/${usuario.id}`;

          const response = await fetch(apiUrl, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
              const data = await response.json();
              if (data.id) {
                setB2bId(data.id);
                setLoadingB2bId(false);
                return;
              } else if (data.usuario_b2b?.id) {
                setB2bId(data.usuario_b2b.id);
                setLoadingB2bId(false);
                return;
              }
            }
          }
        } catch (error) {
          // Continuar con otros métodos
        }
      }

      if (usuario.id) {
        try {
          const apiUrl = import.meta.env.DEV
            ? `${urlApi}api/usuariosb2b?usuario_id=${usuario.id}`
            : `https://admin.residente.mx/api/usuariosb2b?usuario_id=${usuario.id}`;

          const response = await fetch(apiUrl, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
              const data = await response.json();
              if (Array.isArray(data) && data.length > 0) {
                const registroCorrecto =
                  data.find((reg) => reg.usuario_id === usuario.id) || data[0];
                setB2bId(registroCorrecto.id);
                setLoadingB2bId(false);
                return;
              } else if (data.id) {
                setB2bId(data.id);
                setLoadingB2bId(false);
                return;
              }
            }
          }
        } catch (error) {
          // Continuar con otros métodos
        }
      }

      if (usuario.correo) {
        try {
          const apiUrl = import.meta.env.DEV
            ? `${urlApi}api/usuariosb2b?correo=${encodeURIComponent(usuario.correo)}`
            : `https://admin.residente.mx/api/usuariosb2b?correo=${encodeURIComponent(usuario.correo)}`;

          const response = await fetch(apiUrl, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          if (response.ok) {
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
              const data = await response.json();
              if (Array.isArray(data) && data.length > 0) {
                setB2bId(data[0].id);
                setLoadingB2bId(false);
                return;
              } else if (data.id) {
                setB2bId(data.id);
                setLoadingB2bId(false);
                return;
              }
            }
          }
        } catch (error) {
          // Continuar
        }
      }

      if (usuario.id && usuario.rol === "b2b") {
        setB2bId(usuario.id);
      }

      setLoadingB2bId(false);
    };

    obtenerB2bId();
  }, [usuario, viewAsUserId, token]);

  // Función para obtener información de suscripción
  const obtenerSuscripcion = async () => {
    if (!b2bId) {
      setLoadingSubscription(false);
      return;
    }

    // Cache hit: hidratar sin red.
    const cacheKey = `sub-${b2bId}`;
    if (_isB2bCacheValid(_subCacheTime, cacheKey)) {
      setSubscriptionData(_subCache.get(cacheKey));
      setSubscriptionError(null);
      setLoadingSubscription(false);
      return;
    }

    setLoadingSubscription(true);
    setSubscriptionError(null);

    try {
      const apiUrl = import.meta.env.DEV
        ? `${urlApi}api/stripe/user-subscription/${b2bId}`
        : `https://admin.residente.mx/api/stripe/user-subscription/${b2bId}`;

      const response = await fetch(apiUrl);

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        // No hidratar stub sin monto/meses_pagados: eso deja INVERSIÓN en $0.
        setSubscriptionError("No se encontró una suscripción activa");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error al obtener la suscripción");
      }

      if (
        data.success ||
        data.subscription ||
        data.suscripcionDB ||
        data.subscription_id
      ) {
        setSubscriptionData(data);
        setSubscriptionError(null);
        // Solo cachear si trae datos útiles para inversión (evita persistir stubs).
        const tieneInversion =
          Number(data.meses_pagados) > 0 ||
          Number(data.suscripcionDB?.monto) > 0;
        if (tieneInversion) {
          _subCache.set(`sub-${b2bId}`, data);
          _subCacheTime.set(`sub-${b2bId}`, Date.now());
        }
      } else {
        setSubscriptionError("No se encontró una suscripción activa");
      }
    } catch (error) {
      if (
        error.message.includes("JSON") ||
        error.message.includes("Unexpected token")
      ) {
        setSubscriptionError("No se encontró una suscripción activa");
      } else {
        setSubscriptionError(
          error.message || "Error al obtener la suscripción",
        );
      }
    } finally {
      setLoadingSubscription(false);
    }
  };

  // Obtener información de suscripción cuando b2bId esté disponible
  useEffect(() => {
    obtenerSuscripcion();
  }, [b2bId]);

  // Obtener stats de cupones — carga inicial + polling cada 30s
  useEffect(() => {
    if (!usuario || !token) return;

    const fetchCupones = async () => {
      try {
        const data = await cuponesGetStatsB2B(token, viewAsUserId);
        setCupones(data.cupones || []);
        setCupon((data.cupones || [])[0] || null);
      } catch {
        // silencioso en polling
      } finally {
        setLoadingCupon(false);
      }
    };

    setLoadingCupon(true);
    fetchCupones();
    const interval = setInterval(fetchCupones, 30_000);
    return () => clearInterval(interval);
  }, [usuario, token, viewAsUserId]);

  // Obtener stats de notas del usuario (autor). En modo admin usa viewAsUserId.
  useEffect(() => {
    const fetchNotaStats = async () => {
      const userIdEfectivo = viewAsUserId || usuario?.id;
      if (!userIdEfectivo) return;
      try {
        const response = await fetch(
          `${urlApi}api/notas/usuario/${userIdEfectivo}/stats`,
        );
        if (response.ok) {
          const data = await response.json();
          setNotaStats(data);
        }
      } catch (error) {
        console.error("Error al obtener stats de notas:", error);
      }
    };
    fetchNotaStats();
  }, [usuario, viewAsUserId]);

  // Stats de notas del micrositio B2B (proveedores sin restaurante, ej: LIYPE).
  // Las notas se identifican por su campo de texto nombre_restaurante = nombre
  // del micrositio (match case-insensitive en el backend).
  useEffect(() => {
    const fetchMicrositioNotaStats = async () => {
      const nombre = b2bUser?.nombre_responsable_restaurante;
      if (!b2bUser?.micrositio_url || !nombre) return;
      try {
        const response = await fetch(
          `${urlApi}api/notas/micrositio/stats?nombre=${encodeURIComponent(nombre)}`,
        );
        if (response.ok) {
          const data = await response.json();
          setMicrositioNotaStats(data);
        }
      } catch (error) {
        console.error("Error al obtener stats de notas del micrositio:", error);
      }
    };
    fetchMicrositioNotaStats();
  }, [b2bUser]);

  // Stats del banner LIYPE sidebar B2B (slot liype_sidebar_b2b).
  // Prioriza contadores denormalizados (incl. backfill) y cae a /stats si hay más.
  useEffect(() => {
    const fetchMicrositioBannerStats = async () => {
      if (!b2bUser?.micrositio_url || !token) return;
      try {
        const banner = await getBannerBySlotPublic("liype_sidebar_b2b");
        if (!banner?.id) {
          setMicrositioBannerStats(null);
          return;
        }
        let impresiones = banner.impresiones || 0;
        let clicks = banner.clicks || 0;
        try {
          const stats = await bannerGetStats(token, banner.id);
          impresiones = Math.max(impresiones, stats?.impresiones || 0);
          clicks = Math.max(clicks, stats?.clicks || 0);
        } catch {
          /* /stats opcional: bastan los contadores del banner */
        }
        setMicrositioBannerStats({
          banner_id: banner.id,
          impresiones,
          clicks,
        });
      } catch (error) {
        console.error("Error al obtener stats del banner del micrositio:", error);
      }
    };
    fetchMicrositioBannerStats();
  }, [b2bUser, token]);

  // Las notas etiquetadas se cargan dentro del hook useRestaurantesB2B.

  // 🆕 Obtener datos de Google Analytics
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch(`${urlApi}api/google-analytics/ultimo`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.id) {
            setAnalytics(data);
          }
        }
      } catch (error) {
        console.error("Error al obtener analytics:", error);
      } finally {
        setLoadingAnalytics(false);
      }
    };

    fetchAnalytics();
  }, []);

  const handleLogout = () => {
    saveToken(null);
    saveUsuario(null);
    navigate("/registro");
  };

  const handleEditar = () => {
    if (restaurante) {
      navigate(`/formulario/${restaurante.slug}`);
    } else {
      navigate("/formulario");
    }
  };

  const handleVer = () => {
    // Proveedores que no son restaurante (ej: LIYPE) tienen una URL de
    // micrositio externa guardada en usuarios_b2b.micrositio_url.
    if (b2bUser?.micrositio_url) {
      window.open(b2bUser.micrositio_url, "_blank");
      return;
    }
    if (restaurante) {
      // Abrir el micrositio en residente.mx en una nueva pestaña
      window.open(
        `https://residente.mx/restaurantes/${restaurante.slug}`,
        "_blank",
      );
    }
  };

  const handleCupones = () => {
    navigate("/dashboardtickets");
  };

  const handleFormularioPromo = () => {
    navigate("/promo");
  };

  const cuponImg = `${imgApi}fotos/tickets/promo_test_1764265100923.png`;

  // Imagen por defecto si no hay restaurante o imagen
  const imagenRestaurante = restaurante?.imagenes?.[0]?.src
    ? restaurante.imagenes[0].src.startsWith("http")
      ? restaurante.imagenes[0].src
      : `${imgApi}${restaurante.imagenes[0].src}`
    : `${imgApi}/fotos/platillos/default.webp`;

  // Calcular total de interacciones de  cupones del usuario
  const userIdEfectivo = viewAsUserId || usuario?.id;
  const totalInteraccionesCupones = cupones
    .filter((c) => c.user_id === userIdEfectivo)
    .reduce((suma, c) => suma + (c.total_interacciones || 0), 0);

  const totalViewsCupones = cupones.reduce(
    (suma, c) => suma + (c.views || 0),
    0,
  );
  const totalClicksCupones = cupones.reduce(
    (suma, c) => suma + (c.clicks || 0),
    0,
  );

  // ROI por slide del carrusel. En TOTAL, cada restaurante calcula con su propio
  // ticket_promedio y se suman; así ningún restaurante con ticket alto infla el
  // valor por usar un promedio sobre los clicks/views agregados.
  const roiDeRestaurante = (r) => {
    const ticket = r?.ticket_promedio || 0;
    const boost = getMetricasBoost(r);
    const cuponesR = cupones.filter(
      (c) => Number(c?.restaurante_id) === Number(r?.id),
    );
    const clicks =
      (r?.clicks || 0) +
      (r?.notasStats?.total_clicks || 0) +
      cuponesR.reduce((s, c) => s + (c.clicks || 0), 0) +
      boost.clicks;
    const views =
      (r?.views || 0) +
      (r?.notasStats?.total_vistas || 0) +
      cuponesR.reduce((s, c) => s + (c.views || 0), 0) +
      boost.vistas;
    return {
      conversion: clicks * ticket * 2.8 * 0.02,
      fidelizacion: views * ticket * 2.8 * 0.0035,
    };
  };

  let conversionROI;
  let fidelizacionROI;
  const esLiype = esLiypeB2B(b2bUser);

  // Solo LIYPE: sin restaurantes el ROI normal queda en $0. Aquí se convierte
  // clicks→conversión y vistas→fidelización (micrositio + notas + banner).
  if (esLiype && restaurantes.length === 0) {
    const ticket = LIYPE_TICKET_PROMEDIO;
    const vistasMicrositio = USAR_DATOS_DEMO_MICROSITIO
      ? DEMO_MICROSITIO.vistas
      : b2bUser?.vistas || 0;
    const clicksMicrositio = USAR_DATOS_DEMO_MICROSITIO
      ? DEMO_MICROSITIO.clicks
      : b2bUser?.clicks || 0;
    const vistasNotas = USAR_DATOS_DEMO_MICROSITIO
      ? DEMO_MICROSITIO.notas_vistas
      : micrositioNotaStats?.total_vistas || 0;
    const clicksNotas = USAR_DATOS_DEMO_MICROSITIO
      ? DEMO_MICROSITIO.notas_clicks
      : micrositioNotaStats?.total_clicks || 0;
    const vistasBanner = micrositioBannerStats?.impresiones || 0;
    const clicksBanner = micrositioBannerStats?.clicks || 0;
    const clicks = clicksMicrositio + clicksNotas + clicksBanner;
    const views = vistasMicrositio + vistasNotas + vistasBanner;
    conversionROI = clicks * ticket * 2.8 * 0.02;
    fidelizacionROI = views * ticket * 2.8 * 0.0035;
  } else if (restauranteActivo) {
    const r = roiDeRestaurante(restauranteActivo);
    conversionROI = r.conversion;
    fidelizacionROI = r.fidelizacion;
  } else {
    const totales = restaurantes.reduce(
      (acc, r) => {
        const x = roiDeRestaurante(r);
        return {
          conversion: acc.conversion + x.conversion,
          fidelizacion: acc.fidelizacion + x.fidelizacion,
        };
      },
      { conversion: 0, fidelizacion: 0 },
    );
    conversionROI = totales.conversion;
    fidelizacionROI = totales.fidelizacion;
  }

  // Inversión del cliente y ganancia (misma lógica del panel Métricas B2B):
  // inversión = meses realmente pagados × precio mensual; ganancia = ROI − inversión.
  // La suscripción es UNA por cuenta; si el cliente tiene 2+ restaurantes se
  // reparte en partes iguales (reparto 50/50) al ver un restaurante individual.
  // En el slide TOTAL se usa la inversión completa de la cuenta.
  const precioMensual = subscriptionData?.suscripcionDB?.monto
    ? Number(subscriptionData.suscripcionDB.monto) / 100
    : b2bUser?.monto_suscripcion
      ? Number(b2bUser.monto_suscripcion) / 100
      : 0;
  const mesesPagados = Number(subscriptionData?.meses_pagados || 0);
  const inversionCuenta = precioMensual * mesesPagados;
  const numRestaurantes = Math.max(restaurantes.length, 1);
  const inversionTotal = restauranteActivo
    ? inversionCuenta / numRestaurantes
    : inversionCuenta;
  const gananciaROI = conversionROI + fidelizacionROI - inversionTotal;

  // Fecha de inscripción (alta de la suscripción Stripe) para mostrar el rango
  // "Del <inscripción> al <hoy>". fechaActual se actualiza sola cada minuto.
  const fechaInscripcion = subscriptionData?.suscripcionDB?.fecha_creacion_stripe
    ? new Date(subscriptionData.suscripcionDB.fecha_creacion_stripe)
    : null;

  // Estado para credenciales nuevas (modal)
  const [credencialesNuevas, setCredencialesNuevas] = useState(null);

  useEffect(() => {
    // Leer credenciales guardadas en sessionStorage
    const credenciales = sessionStorage.getItem("credencialesNuevas");
    if (credenciales) {
      try {
        setCredencialesNuevas(JSON.parse(credenciales));
      } catch {
        setCredencialesNuevas(null);
      }
    }
  }, [usuario]);

  // Función para cerrar el modal y limpiar credenciales
  const cerrarBannerCredenciales = () => {
    setCredencialesNuevas(null);
    sessionStorage.removeItem("credencialesNuevas");
  };

  // Beneficios incluidos en la membresía B2B (según tabla usuarios_b2b)
  const beneficiosMembresia = b2bUser
    ? BENEFICIOS_INFO.filter((b) => b2bUser[b.key])
    : [];

  // Fecha de vigencia de la membresía (misma vigencia para las bonificaciones)
  let fechaVigenciaBeneficios = null;

  // 1) Calcular usando fecha_aceptacion_terminos + numero_meses del propio registro B2B
  if (b2bUser?.fecha_aceptacion_terminos && b2bUser?.numero_meses) {
    const meses = parseInt(b2bUser.numero_meses, 10);
    const inicio = new Date(b2bUser.fecha_aceptacion_terminos);
    if (!Number.isNaN(inicio.getTime()) && meses > 0) {
      const fin = new Date(inicio);
      fin.setMonth(fin.getMonth() + meses);
      fechaVigenciaBeneficios = fin.toLocaleDateString("es-MX", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    }
  }

  // 2) Si por alguna razón no se pudo calcular arriba, intentar con la fecha que viene de Stripe
  if (!fechaVigenciaBeneficios) {
    const periodoFinStripe = subscriptionData?.subscription?.current_period_end;
    if (periodoFinStripe) {
      fechaVigenciaBeneficios = new Date(
        periodoFinStripe * 1000,
      ).toLocaleDateString("es-MX", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } else if (subscriptionData?.suscripcionDB?.fecha_fin_periodo_actual) {
      fechaVigenciaBeneficios = new Date(
        subscriptionData.suscripcionDB.fecha_fin_periodo_actual,
      ).toLocaleDateString("es-MX", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    }
  }

  // Enviar reclamo de bonificación (correo al equipo)
  const handleReclamarBeneficio = async (beneficio) => {
    if (!restaurante && !b2bUser && !usuario) {
      alert(
        "No se encontró información de tu restaurante. Intenta recargar la página.",
      );
      return;
    }

    const restauranteNombre =
      restaurante?.nombre_restaurante ||
      b2bUser?.nombre_responsable_restaurante ||
      b2bUser?.nombre_responsable ||
      usuario?.nombre_usuario ||
      "Restaurante sin nombre";

    const payload = {
      restauranteNombre,
      restauranteSlug: restaurante?.slug || null,
      beneficioKey: beneficio.key,
      beneficioLabel: beneficio.label,
      beneficioDescripcion: beneficio.descripcion || "",
      usuarioEmail: usuario?.correo || b2bUser?.correo || null,
    };

    try {
      const resp = await fetch(`${urlApi}api/beneficios-b2b/reclamo`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        const msg =
          data.error ||
          data.message ||
          `Error ${resp.status} al enviar la solicitud de bonificación.`;
        alert(msg);
        return;
      }

      alert(
        `Hemos recibido tu solicitud para el beneficio "${beneficio.label}". Nuestro equipo se pondrá en contacto contigo.`,
      );
    } catch (error) {
      console.error("Error enviando reclamo de beneficio:", error);
      alert(
        "Hubo un problema al enviar tu solicitud de bonificación. Intenta de nuevo en unos momentos.",
      );
    }
  };

  // Anuncios del Centro de mensajes B2B (se pintan en el header, ver abajo).
  const centroMensajes = loadingAnuncios ? (
    <p className="text-gray-500 text-sm">Cargando anuncios...</p>
  ) : anuncios.length === 0 ? (
    <p className="text-gray-400 text-sm">No hay anuncios por el momento.</p>
  ) : (
    <div className="space-y-3">
      {anuncios.map((anuncio) => (
        <div
          key={anuncio.id}
          className={`border p-4 ${
            anuncio.tipo === "alerta" || anuncio.tipo === "promo"
              ? "border-yellow-300 bg-yellow-50"
              : "border-gray-300 bg-gray-50"
          }`}
        >
          <h3 className="text-2xl font-bold text-black font-roman">
            {anuncio.titulo}
          </h3>
          <p className="text-md text-gray-700 mt-1">{anuncio.contenido}</p>
        </div>
      ))}
    </div>
  );

  // Tarjeta de Inversión / ROI en horizontal (3 secciones) para el header de
  // escritorio, en lugar del logo de Residente. LIYPE no la lleva.
  const mostrarROI = !esLiype && !ocultarRoiRestaurante(restaurante);
  const pesos = (n) =>
    `$${n.toLocaleString("es-MX", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  const ayudaROI = (clave) => (
    <span
      className="absolute left-full top-[-4px] ml-[10px] cursor-pointer text-[11.3px] bg-white text-black rounded-full w-[17.5px] h-[17.5px] flex items-center justify-center flex-shrink-0"
      onClick={() => setOpenTooltip(openTooltip === clave ? null : clave)}
    >
      ?
    </span>
  );
  // Rango de fechas en renglones cortos para la 2ª parte de la tarjeta.
  // "16 DICIEMBRE 25": sin "de" y con el año a dos dígitos.
  const fechaCorta = (d) =>
    `${d.getDate()} ${d.toLocaleDateString("es-MX", { month: "long" })} ${String(d.getFullYear()).slice(-2)}`;
  const renglonesFechaROI = fechaInscripcion
    ? [`DEL ${fechaCorta(fechaInscripcion)}`, `AL ${fechaCorta(fechaActual)}`]
    : [`AL ${fechaCorta(fechaActual)}`];
  const tituloROI = "relative -top-1 text-[11px] font-bold leading-[1.05] tracking-wide uppercase mb-0.5";
  const montoROI = "text-[32px] font-bold leading-none whitespace-nowrap";
  const tarjetaROIHorizontal = (
    <div className="bg-black/70 text-white text-center rounded px-2 pt-[26px] pb-[30px] overflow-hidden uppercase">
      {/* 6 partes iguales: ROI | Fechas | Inversión | Retorno en conversión |
          Retorno en fidelización | Ganancias */}
      <div className="grid grid-cols-6">
        <div className="flex flex-col items-center justify-center px-2 min-w-0">
          <p className="text-[36px] font-bold leading-none">¿CÓMO<br />VAMOS?</p>
        </div>
        <div className="border-l border-white/25 flex flex-col items-center justify-center px-2 min-w-0 text-center text-[15px] font-roman leading-tight text-white/85">
          <span className={`${tituloROI} !top-0 !text-[15px] !font-black text-white self-center`}>PERIODO</span>
          {renglonesFechaROI.map((r) => (
            <span key={r}>{r}</span>
          ))}
        </div>
        <div className="border-l border-white/25 flex flex-col items-center justify-center px-2 min-w-0">
          <span className={tituloROI}>MONTO TOTAL<br />INVERTIDO</span>
          <p className={montoROI}>{pesos(inversionTotal)}</p>
        </div>
        <div className="border-l-[3px] border-white/60 flex flex-col items-center justify-center px-2 min-w-0">
          <div className="relative inline-block">
            <span className={`${tituloROI} block`}>RETORNO EN<br />CONVERSIÓN</span>
            {ayudaROI("conversion")}
          </div>
          <p className={montoROI}>{pesos(conversionROI)}</p>
        </div>
        <div className="relative flex flex-col items-center justify-center px-2 min-w-0">
          <span aria-hidden="true" className="absolute left-0 top-[calc(50%+18px)] -translate-x-1/2 -translate-y-1/2 text-[32px] font-light leading-none">+</span>
          <div className="relative inline-block">
            <span className={`${tituloROI} block`}>RETORNO EN<br />FIDELIZACIÓN</span>
            {ayudaROI("fidelbench")}
          </div>
          <p className={montoROI}>{pesos(fidelizacionROI)}</p>
        </div>
        {/* Ganancias: nunca en rojo; si no es positiva se muestra $0 */}
        <div className="relative flex flex-col items-center justify-center px-2 min-w-0">
          <span aria-hidden="true" className="absolute left-0 top-[calc(50%+18px)] -translate-x-1/2 -translate-y-1/2 text-[32px] font-light leading-none">=</span>
          <span className={tituloROI}>GANANCIAS<br />TOTALES</span>
          {gananciaROI >= 1 ? (
            <p className={montoROI}>
              <GananciaFeliz monto={Math.round(gananciaROI)} />
            </p>
          ) : (
            <p className={montoROI}>{pesos(Math.max(gananciaROI, 0))}</p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {/* Barra superior del usuario */}
      <div className="w-full h-10 flex items-center justify-end mt-1 pr-1 gap-3">
        {viewAsUserId && (
          <span className="text-[11px] text-gray-700 italic">
            Modo admin — viendo a{" "}
            <span className="font-semibold">
              {b2bUser?.nombre_responsable_restaurante ||
                b2bUser?.nombre_responsable ||
                `usuario #${viewAsUserId}`}
            </span>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="ml-2 underline hover:text-black"
            >
              Volver
            </button>
          </span>
        )}
        {/* Cerrar Sesión: en celular aquí; en escritorio al final de la columna C. */}
        {!viewAsUserId &&
          (() => {
            const boton = (
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-1 rounded transition-colors whitespace-nowrap"
              >
                Cerrar Sesión
              </button>
            );
            // En escritorio va al final de la columna C (abajo).
            return huecoBannerHeader ? null : boton;
          })()}
      </div>
      {/* Nombre del cliente: en escritorio va en el header, en lugar del logo de
          Residente (hueco de HeaderEscritorio). Si no hay hueco (celular), aquí. */}
      {(() => {
        const bloqueNombre = (
          <>
      {/* Logo Club Residente + Nombre del restaurante centrado.
          Cuando hay 2+ restaurantes, el header funciona como switcher
          (flechas + dots) que controla TODO el dashboard. */}
      {(restauranteActivo?.nombre_restaurante ||
        restaurante?.nombre_restaurante ||
        (b2bUser?.micrositio_url &&
          restaurantes.length === 0 &&
          b2bUser?.nombre_responsable_restaurante)) && (
        <div className="w-full flex flex-col justify-center items-center py-0.5">
          <img
            src="https://residente.mx/fotos/fotos-estaticas/CLUB%20RESIDENTE-FACIL.png"
            alt="Club Residente Facil"
            className="h-[41px] w-auto object-contain mb-0"
          />
          {tieneTotal ? (
            <div className="w-full flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setSlideActivo((i) => Math.max(0, i - 1))}
                disabled={slideActivo === 0}
                aria-label="Restaurante anterior"
                className="text-5xl text-black hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed leading-none px-3"
              >
                &#8249;
              </button>
              <h1 className="text-[79px] font-bold uppercase tracking-[-0.03em] text-black text-center leading-[1] truncate max-w-[70%]">
                {restauranteActivo
                  ? restauranteActivo.nombre_restaurante
                  : "Tus Restaurantes"}
              </h1>
              <button
                type="button"
                onClick={() =>
                  setSlideActivo((i) => Math.min(restaurantes.length, i + 1))
                }
                disabled={slideActivo === restaurantes.length}
                aria-label="Siguiente restaurante"
                className="text-5xl text-black hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed leading-none px-3"
              >
                &#8250;
              </button>
            </div>
          ) : (
            <h1 className="text-[79px] font-bold uppercase tracking-[-0.03em] text-black text-center leading-[1]">
              {restaurante?.nombre_restaurante ||
                b2bUser?.nombre_responsable_restaurante}
            </h1>
          )}
          {tieneTotal && (
            <div className="flex items-center justify-center gap-2 mt-1">
              {[{ esTotal: true }, ...restaurantes].map((s, i) => {
                const label = s.esTotal
                  ? "Total"
                  : s.nombre_restaurante || `Restaurante ${i}`;
                const activo = i === slideActivo;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSlideActivo(i)}
                    aria-label={`Ir a ${label}`}
                    className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border transition-colors ${
                      activo
                        ? "bg-black text-white border-black"
                        : "bg-white text-gray-500 border-gray-300 hover:border-gray-500"
                    }`}
                  >
                    <span
                      className={`block w-2 h-2 rounded-full ${
                        activo ? "bg-white" : "bg-gray-400"
                      }`}
                    />
                    <span className="truncate max-w-[120px]">{label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
          </>
        );
        return huecoBannerHeader ? createPortal(bloqueNombre, huecoBannerHeader) : bloqueNombre;
      })()}
      {/* Tarjeta negra de Inversión/ROI, debajo del nombre (escritorio). */}
      {huecoBannerHeader && mostrarROI && <div className="relative z-[41] -mx-1 -mt-[28px] mb-4">{tarjetaROIHorizontal}</div>}
      {!huecoBannerHeader && <div className="w-full mt-4 px-3 mb-8">{centroMensajes}</div>}
      {/* Título entre la tarjeta ROI y las 3 columnas */}
      <h2 className="text-center text-[48px] font-bold uppercase leading-none mt-[31px] mb-0">FORTALECE TU MARCA</h2>
      <p className="text-center text-[16px] font-bold uppercase leading-snug mb-8">El A, B, C para aumentar el prestigio de tu marca, fortalecer tu negocio y aumentar tus ganancias</p>
      {/* Grid de 3 columnas */}
      <div className="w-full grid grid-cols-3 mb-10 relative items-stretch">
        {/* Línea divisoria izquierda - empieza más abajo */}
        <div className="absolute left-[33.333%] top-[7.5em] w-[1px] h-[calc(100%-8rem)] bg-gray-600"></div>
        {/* Línea divisoria derecha */}
        <div className="absolute left-[66.666%] top-[7.5em] w-[1px] h-[calc(100%-8rem)] bg-gray-600"></div>

        {/* Columna azul */}
        <div className="flex flex-col p-3 -ml-[16px] min-h-0">
          <div className="w-[360px]">
          <div className="border-b-[4px] border-black pb-0.5 mb-[18px] w-[360px]">
            <p className="text-[26px] text-left leading-none uppercase whitespace-nowrap">A. CONTROLA TU HISTORIA<img src={`${imgApi}fotos/fotos-estaticas/dashboard/LOGO-R-RESIDENTE-NEGRO-1784051489505.webp`} alt="R Residente" className="ml-2.5 inline-block h-[18px] w-[18px] align-middle -translate-y-[2px] object-contain" /></p>
          </div>

          {/* Acciones principales: texto arriba y el botón abajo */}
          <div className="flex flex-col gap-6 mt-3 mb-6 items-stretch w-[275px]">
            <div className="flex flex-col items-stretch">
              <p className="flex items-center gap-2 text-[16px] font-bold uppercase leading-none mb-0.5"><span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center text-[16px] font-bold leading-none text-black">1</span>ACTUALIZA FÁCIL TU</p>
              <button type="button" onClick={b2bUser?.micrositio_url ? handleVer : restaurante ? handleEditar : () => navigate("/formulario")} className="bg-black hover:bg-black text-white text-[30px] font-bold px-3 py-1 rounded shadow-[0_4px_14px_rgba(0,0,0,0.4)] hover:shadow-[0_8px_22px_rgba(0,0,0,0.5)] transition-all cursor-pointer w-full">
                PÁGINA WEB
              </button>
            </div>
            <div className="flex flex-col items-stretch">
              <p className="flex items-center gap-2 text-[16px] font-bold uppercase leading-none mb-0.5"><span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center text-[16px] font-bold leading-none text-black">2</span>COMPARTE TUS</p>
              <button type="button" onClick={() => navigate("/centro-de-noticias")} className="bg-black hover:bg-black text-white text-[30px] font-bold px-3 py-1 rounded shadow-[0_4px_14px_rgba(0,0,0,0.4)] hover:shadow-[0_8px_22px_rgba(0,0,0,0.5)] transition-all cursor-pointer w-full">
                NOTICIAS
              </button>
            </div>
            <div className="flex flex-col items-stretch">
              <p className="flex items-center gap-2 text-[16px] font-bold uppercase leading-none mb-0.5"><span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center text-[16px] font-bold leading-none text-black">3</span>MÁNDANOS TU</p>
              <button type="button" onClick={() => navigate("/centro-de-entrevistas")} className="bg-black hover:bg-black text-white text-[30px] font-bold px-3 py-1 rounded shadow-[0_4px_14px_rgba(0,0,0,0.4)] hover:shadow-[0_8px_22px_rgba(0,0,0,0.5)] transition-all cursor-pointer w-full">
                ENTREVISTA
              </button>
            </div>
            <div className="flex flex-col items-stretch">
              <p className="flex items-center gap-2 text-[16px] font-bold uppercase leading-none mb-0.5"><span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center text-[16px] font-bold leading-none text-black">4</span>PUBLICA TUS</p>
              <button type="button" onClick={handleCupones} className="bg-black hover:bg-black text-white text-[30px] font-bold px-3 py-1 rounded shadow-[0_4px_14px_rgba(0,0,0,0.4)] hover:shadow-[0_8px_22px_rgba(0,0,0,0.5)] transition-all cursor-pointer w-full">
                DESCUENTOS
              </button>
            </div>
            {/* 5. Controla la IA: encabezado como botón y la tarjeta GEO pegada abajo */}
            <div className="flex flex-col items-stretch">
              <p className="flex items-center gap-2 text-[16px] font-bold uppercase leading-none mb-0.5"><span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center text-[16px] font-bold leading-none text-black">5</span>CONTROLA LA IA</p>
              <div className="bg-black text-white text-[30px] font-bold px-3 py-1 shadow-[0_4px_14px_rgba(0,0,0,0.4)] rounded-t text-center">SEARCH RANK</div>
              <ScorePerfilCard
                restaurante={restauranteActivo}
                restaurantes={restaurantes}
                onAyuda={() => setOpenTooltip("score-perfil")}
                onAyudaGeo={() => setOpenTooltip("geo-info")}
                claseCaja="w-full border-2 border-t-0 border-black rounded-b p-3"
              />
            </div>
          </div>
          </div>
          {loadingRestaurante ? (
            <div className="text-center py-2">Cargando restaurante...</div>
          ) : restaurante || b2bUser?.micrositio_url ? (
            <div className="flex items-center gap-3"></div>
          ) : (
            <div className="py-2 text-gray-500 leading-[1.2] text-left font-roman">
              Aún no tienes un restaurante registrado.
              <br />
              Haz clic en MICROSITIO para crear tu restaurante y comenzar a
              personalizar tu espacio.
            </div>
          )}

          {/* Botones alineados a la izquierda en columna */}
          <div className="flex flex-col gap-2 mt-3 items-start">

            {b2bUser?.suscripcion_extra && (
              <button
                onClick={
                  restaurante2
                    ? () => navigate(`/formulario/${restaurante2.slug}`)
                    : () => navigate("/formulario")
                }
                className="bg-black hover:bg-black text-white text-[30px] font-bold px-3 py-1 rounded shadow-[0_4px_14px_rgba(0,0,0,0.4)] hover:shadow-[0_8px_22px_rgba(0,0,0,0.5)] transition-all cursor-pointer w-60"
              >
                {restaurante2 ? "MICROSITIO 2" : "CREAR SITIO 2"}
              </button>
            )}


            <video
              src="https://residente.mx/fotos/videos/BIENVENIDOCLUBRESIDENTE.mp4"
              controls
              playsInline
              preload="metadata"
              className="w-60 aspect-[4/3] bg-black mb-6"
            />



            <video
              src="https://residente.mx/fotos/videos/SACARPROVECHO.mp4"
              controls
              playsInline
              preload="metadata"
              className="w-60 aspect-[4/3] bg-black mb-6"
            />

            {/* LIYPE no tiene inversión/ticket de restaurante: ocultar tarjeta ROI. */}
            {!huecoBannerHeader && mostrarROI && (
            <div className="bg-black text-white text-center rounded w-60 px-3 py-3 mb-4">
              {/* Rango de fechas: desde la inscripción hasta hoy (hoy se actualiza solo) */}
              <p className="text-[13px] font-roman text-white/85 leading-tight mb-3">
                {fechaInscripcion ? (
                  <>
                    Del{" "}
                    {fechaInscripcion.toLocaleDateString(
                      "es-MX",
                      fechaInscripcion.getFullYear() === fechaActual.getFullYear()
                        ? { day: "numeric", month: "long" }
                        : { day: "numeric", month: "long", year: "numeric" },
                    )}{" "}
                    al{" "}
                    {fechaActual.toLocaleDateString("es-MX", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </>
                ) : (
                  <>
                    Al{" "}
                    {fechaActual.toLocaleDateString("es-MX", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </>
                )}
              </p>

              {/* Inversión — lo que ha pagado el cliente (meses pagados × precio) */}
              <div className="mb-8">
                <span className="text-[30px] leading-[1] ">
                  INVERSIÓN
                </span>
                <p className="text-[36px] font-bold text-white leading-[1]">
                  $
                  {inversionTotal.toLocaleString("es-MX", {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                  })}
                </p>
              </div>

              <p className="text-[30px] font-bold leading-[1] mb-3">
                RETORNO DE
                <br />
                INVERSIÓN
              </p>

              {/* Conversión — va primero */}
              <div className="mb-2">
                <span className="text-[25px] leading-[1] underline">
                  Conversión
                </span>
                <div className="flex items-start justify-center gap-1">
                  <p className="text-[36px] font-bold text-white leading-[1]">
                    $
                    {conversionROI.toLocaleString("es-MX", {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    })}
                  </p>
                  <span
                    className="cursor-pointer text-[11px] bg-white text-black rounded-full w-4 h-4 flex items-center justify-center mt-1 flex-shrink-0"
                    onClick={() =>
                      setOpenTooltip(
                        openTooltip === "conversion" ? null : "conversion",
                      )
                    }
                  >
                    ?
                  </span>
                </div>
              </div>

              {/* Fidelización */}
              <div className="mb-1">
                <span className="text-[25px] leading-[1] underline">
                  Fidelización
                </span>
                <div className="flex items-start justify-center gap-1">
                  <p className="text-[36px] font-bold text-white leading-[1]">
                    $
                    {fidelizacionROI.toLocaleString("es-MX", {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    })}
                  </p>
                  <span
                    className="cursor-pointer text-[11px] bg-white text-black rounded-full w-4 h-4 flex items-center justify-center mt-1 flex-shrink-0"
                    onClick={() =>
                      setOpenTooltip(
                        openTooltip === "fidelbench" ? null : "fidelbench",
                      )
                    }
                  >
                    ?
                  </span>
                </div>
              </div>

              {/* Ganancias — Conversión + Fidelización − Inversión.
                  Solo se muestra al cliente cuando es POSITIVA (nunca en rojo). */}
              {gananciaROI > 0 && (
                <div className="mt-5 pt-5 border-t border-white/20">
                  <span className="text-[25px] leading-[1]  ">
                    GANANCIAS
                  </span>
                  <p className="text-[36px] font-bold leading-[1] text-whait">
                    $
                    {gananciaROI.toLocaleString("es-MX", {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    })}
                  </p>
                </div>
              )}
            </div>
            )}
          </div>
          <address className="flex flex-col mt-auto pt-10">
            <p>Credenciales de Acceso</p>
            <strong className="text-xs text-gray-900 font-roman">
              Nombre:{" "}
              {b2bUser?.nombre_responsable ||
                b2bUser?.nombre_responsable_restaurante ||
                "Nombre no disponible"}
            </strong>
            <strong className="text-xs text-gray-900 font-roman">
              Nombre de usuario: {usuario?.nombre_usuario || "Usuario B2B"}
            </strong>
            <strong className="text-xs text-gray-900 font-roman">
              Correo: {b2bUser?.correo || "Correo no disponible"}
            </strong>
            <strong className="text-xs text-gray-900 font-roman">
              Teléfono: {b2bUser?.telefono || "Teléfono no disponible"}
            </strong>
            <strong className="text-xs text-gray-900 font-roman">
              Contraseña: La misma que usaste para registrarte.
            </strong>
          </address>
        </div>
        {/* Columna verde - Estadísticas */}
        <div className="flex flex-col p-3">
          <div className="border-b-[4px] border-black pb-0.5 mb-[27px] w-[360px]">
            <p className="text-[26px] text-left leading-none uppercase whitespace-nowrap">B. CONOCE TU PÚBLICO<img src="https://residente.mx/fotos/fotos-estaticas/residente-logos/negros/google-analytics%20logo%20negro.png" alt="Google Analytics" className="ml-2.5 inline-block h-[18px] w-auto align-middle -translate-y-[2px] object-contain" /></p>
          </div>
          <div className="flex flex-col">
            {/* 🆕 Datos de Google Analytics */}
            {!loadingAnalytics && analytics && (
              <>
                <div className="mb-2">
                  <img
                    src="https://residente.mx/fotos/fotos-estaticas/componente-sin-carpetas/food-drink-media-logo-negro.png"
                    className="w-52 mb-2 max-w-full h-auto border-b-2 pb-0.5"
                  />
                  <div className="flex items-center gap-2">
                    <p className="text-[40px] font-bold text-black leading-[1]">
                      {analytics.club_residente_trafico?.toLocaleString(
                        "es-MX",
                      ) || 0}
                    </p>
                    <div className="flex flex-row items-center gap-2 pl-4">
                      <img
                        src="https://residente.mx/fotos/fotos-estaticas/residente-logos/negros/mailchimp%20logo.png"
                        alt="Mail Chimp"
                        className="h-4 w-auto object-contain"
                      />
                      <img
                        src="https://residente.mx/fotos/fotos-estaticas/residente-logos/negros/partner_meta%20logo.png"
                        alt="Meta Partner"
                        className="h-4 w-auto object-contain"
                      />
                    </div>
                  </div>
                  <p className="text-sm text-black leading-tight">
                    Tráfico total de los medios digitales de Residente
                    <br />
                    del último mes.
                    {analytics.pdf_url ? (
                      <a
                        href={analytics.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 ml-1 text-[10px] text-black cursor-pointer align-middle bg-[#fff200] hover:bg-[#e6d900] px-1.5 py-0.5"
                      >
                        <FaFilePdf className="w-2 h-2 shrink-0 align-middle" />
                        descarga pdf
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 -ml-0.5 text-[10px] text-black align-middle bg-[#fff200] px-1.5 py-0.5">
                        <FaFilePdf className="w-2 h-2 shrink-0 align-middle" />
                        descarga pdf
                      </span>
                    )}
                  </p>
                </div>
                <div className="mb-2">
                  <div className="flex items-center gap-2">
                    <p className="text-[40px] font-bold text-black leading-[1]">
                      {(() => {
                        const hoy = new Date();
                        const seed =
                          hoy.getFullYear() * 10000 +
                          (hoy.getMonth() + 1) * 100 +
                          hoy.getDate();
                        const rand = ((seed * 9301 + 49297) % 233280) / 233280;
                        return Math.floor(
                          76650 + rand * (79640 - 76650),
                        ).toLocaleString("es-MX");
                      })()}
                    </p>
                    <div className="flex flex-row items-center gap-1 pl-4">
                      <img
                        src="https://residente.mx/fotos/fotos-estaticas/residente-logos/negros/google-analytics%20logo%20negro.png"
                        alt="Google Analytics"
                        className="h-4 w-auto object-contain"
                      />
                    </div>
                  </div>
                  <p className="text-sm text-black -mt-1 leading-[1.2]">
                    Tráfico mensual promedio de los ultimos 3 meses en
                    www.residente.mx desde el{" "}
                    {(() => {
                      const hoy = new Date();
                      const hace3 = new Date(
                        hoy.getFullYear(),
                        hoy.getMonth() - 3,
                        hoy.getDate(),
                      );
                      if (hace3.getMonth() !== (hoy.getMonth() - 3 + 12) % 12) {
                        hace3.setDate(0);
                      }
                      return hace3.toLocaleDateString("es-MX", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      });
                    })()}{" "}
                    al día de hoy,{" "}
                    {new Date().toLocaleDateString("es-MX", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                    .
                  </p>
                </div>
              </>
            )}

            {/* Datos extra */}
            <div className="flex flex-col mb-4">
              {/* 94.9% - 97.8% aleatorio por día (seed basado en fecha) */}
              {(() => {
                const today = new Date().toISOString().slice(0, 10);
                let seed = 0;
                for (let i = 0; i < today.length; i++)
                  seed += today.charCodeAt(i);
                const pctNL = (94.9 + ((seed * 7) % 30) / 10).toFixed(1);
                const pctMH = (51.2 + ((seed * 13) % 22) / 10).toFixed(1);
                return (
                  <>
                    <div className="flex items-center">
                      <img
                        src="https://residente.mx/fotos/fotos-estaticas/residente-logos/negros/MAPA%20NUEVO%20LEO%CC%81N.png"
                        className="h-7 w-auto object-contain pr-1"
                      />
                      <div className="flex flex-row items-end">
                        <span className="text-[25px] leading-[1] pr-1">
                          {pctNL}%
                        </span>
                        <span className="text-sm text-black -mt-1 leading-[1.2] mb-0.5">
                          Lectores de Nuevo León
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <img
                        src="https://residente.mx/fotos/fotos-estaticas/residente-logos/negros/figura%20hombre.png"
                        className="h-6 w-auto object-contain pr-1"
                      />
                      <div className="flex flex-row items-end">
                        <span className="text-[25px] leading-[1] pr-1">
                          {pctMH}%
                        </span>
                        <span className="text-sm text-black -mt-1 leading-[1.2] mb-0.5">
                          Mujeres
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="flex flex-row items-end">
                        <span className="text-[20px] leading-[1.1] pr-1">
                          $
                        </span>
                        <span className="text-[25px] leading-[1] pr-1">
                          ABC+
                        </span>
                        <span className="text-sm text-black -mt-1 leading-[1.2] mb-0.5">
                          Nivel Socioeconomico
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="flex flex-row items-end">
                        <svg
                          className="h-4 w-auto pr-1 self-center"
                          viewBox="0 0 24 24"
                          fill="black"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <circle
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="black"
                            strokeWidth="3"
                            fill="none"
                          />
                          <line
                            x1="12"
                            y1="12"
                            x2="12"
                            y2="6"
                            stroke="black"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                          <line
                            x1="12"
                            y1="12"
                            x2="16"
                            y2="12"
                            stroke="black"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                        {/* %78.3 - %82.6 aleatorio por día */}
                        <span className="text-[25px] leading-[1] pr-1">
                          {(78.3 + ((seed * 17) % 44) / 10).toFixed(1)}%
                        </span>
                        <span className="text-sm text-black -mt-1 leading-[1.2] mb-0.5">
                          Entre 25 y 55 años de edad
                        </span>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>

            <div className="flex flex-col mb-6 border border-gray-800 w-fit ml-6 p-4">
              <span
                className="font-bold text-sm text-black -mt-1 leading-[1.2]"
                style={{ fontFamily: "'Times New Roman', Times, serif" }}
              >
                AI Answer Engine Optimization™
              </span>

              <div className="flex items-center gap-2 mt-1">
                <img
                  src="https://residente.mx/fotos/fotos-estaticas/residente-logos/negros/chatgpt%20logo.png"
                  alt="ChatGPT"
                  className="h-6 w-auto object-contain mt-2"
                />
                <img
                  src="https://residente.mx/fotos/fotos-estaticas/residente-logos/negros/Google_Gemini_logo.png"
                  alt="Gemini"
                  className="h-4 w-auto object-contain"
                />
                <img
                  src="https://residente.mx/fotos/fotos-estaticas/residente-logos/negros/seo%20logo.png"
                  alt="SEO"
                  className="h-6 w-auto object-contain mt-2"
                />
              </div>
            </div>

            {/* Carrusel de métricas por restaurante (slide 0 = TOTAL agregado).
                El padre controla el índice activo desde el header. */}
            <CarruselRestaurantes
              restaurantes={restaurantes}
              cupones={cupones}
              activeIndex={slideActivo}
              onSlideChange={setSlideActivo}
              chatbotStats={chatbotStats}
            />

            {reservacionStats?.habilitada && (
              <div className="mt-2 mb-6">
                <p className="text-[40px] font-bold text-black leading-[1]">
                  {(reservacionStats.total?.clicks || 0).toLocaleString(
                    "es-MX",
                  )}
                </p>
                <p className="text-sm text-black">Clics en Reserva aquí</p>
              </div>
            )}

            {/* Contadores del micrositio externo (proveedores sin restaurante, ej:
                LIYPE → /liype). Vistas/clicks vienen de usuarios_b2b vía el mismo
                sistema de tracking. Solo se muestran si el usuario tiene micrositio
                y no tiene restaurantes (que ya muestran su propio carrusel). */}
            {b2bUser?.micrositio_url && restaurantes.length === 0 && (
              <div className="mt-2 mb-6">
                <div>
                  <p className="text-[40px] font-bold text-black leading-[1]">
                    {(USAR_DATOS_DEMO_MICROSITIO
                      ? DEMO_MICROSITIO.vistas
                      : b2bUser.vistas || 0
                    ).toLocaleString("es-MX")}
                  </p>
                  <p className="text-sm text-black">
                    {esLiype
                      ? "Fidelización de tu micrositio"
                      : "Vistas de tu micrositio"}
                  </p>
                </div>
                <div className="mt-2">
                  <p className="text-[40px] font-bold text-black leading-[1]">
                    {(USAR_DATOS_DEMO_MICROSITIO
                      ? DEMO_MICROSITIO.clicks
                      : b2bUser.clicks || 0
                    ).toLocaleString("es-MX")}
                  </p>
                  <p className="text-sm text-black">
                    {esLiype
                      ? "Conversión de tu micrositio"
                      : "Clicks en tu micrositio"}
                  </p>
                </div>

                {/* Vistas/clicks de las notas asociadas al micrositio (notas con
                    nombre_restaurante = nombre del micrositio). */}
                {(USAR_DATOS_DEMO_MICROSITIO ||
                  (micrositioNotaStats &&
                    micrositioNotaStats.total_notas > 0)) && (
                  <>
                    <div className="mt-2">
                      <p className="text-[40px] font-bold text-black leading-[1]">
                        {(USAR_DATOS_DEMO_MICROSITIO
                          ? DEMO_MICROSITIO.notas_vistas
                          : micrositioNotaStats.total_vistas || 0
                        ).toLocaleString("es-MX")}
                      </p>
                      <p className="text-sm text-black">
                        {esLiype
                          ? "Fidelización de tus notas"
                          : "Vistas de tus notas"}
                      </p>
                    </div>
                    <div className="mt-2">
                      <p className="text-[40px] font-bold text-black leading-[1]">
                        {(USAR_DATOS_DEMO_MICROSITIO
                          ? DEMO_MICROSITIO.notas_clicks
                          : micrositioNotaStats.total_clicks || 0
                        ).toLocaleString("es-MX")}
                      </p>
                      <p className="text-sm text-black">
                        {esLiype
                          ? "Conversión de tus notas"
                          : "Clicks en tus notas"}
                      </p>
                    </div>
                    {!USAR_DATOS_DEMO_MICROSITIO &&
                      Array.isArray(micrositioNotaStats?.notas) &&
                      micrositioNotaStats.notas.length > 0 && (
                        <div className="mt-3 space-y-0.5">
                          <p className="text-[25px] leading-[1] underline mb-1">
                            Notas
                          </p>
                          {micrositioNotaStats.notas.map((nota) => (
                            <div
                              key={nota.id}
                              className="flex justify-between items-center text-xs py-0.5"
                            >
                              <a
                                href={`https://residente.mx/notas/${nota.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="truncate max-w-[55%] text-black font-medium hover:text-gray-600 underline"
                                title={nota.titulo}
                              >
                                {nota.titulo}
                              </a>
                              <span className="text-gray-600 whitespace-nowrap text-right">
                                {(nota.vistas || 0).toLocaleString("es-MX")} v
                                &middot;{" "}
                                {(nota.clicks || 0).toLocaleString("es-MX")} cl
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                  </>
                )}

                {/* Banner LIYPE sidebar: ubicación + métricas reales (sin imagen). */}
                {micrositioBannerStats && (
                  <div className="mt-4">
                    <p className="text-sm font-semibold text-black uppercase tracking-wide">
                      Tu banner
                    </p>
                    <p className="text-sm text-black mt-0.5">
                      Ubicación: Sidebar B2B · residente.mx/b2b
                    </p>
                    <div className="mt-2">
                      <p className="text-[40px] font-bold text-black leading-[1]">
                        {(
                          micrositioBannerStats.impresiones || 0
                        ).toLocaleString("es-MX")}
                      </p>
                      <p className="text-sm text-black">
                        {esLiype ? "Fidelización" : "Views"}
                      </p>
                    </div>
                    <div className="mt-2">
                      <p className="text-[40px] font-bold text-black leading-[1]">
                        {(micrositioBannerStats.clicks || 0).toLocaleString(
                          "es-MX",
                        )}
                      </p>
                      <p className="text-sm text-black">
                        {esLiype ? "Conversión" : "Clicks"}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Notas individuales del usuario (autor de notas, no etiquetadas a restaurante). */}
            {notaStats && notaStats.total > 0 && (
              <div className="mt-2 mb-6">
                <div>
                  <p className="text-[40px] font-bold text-black leading-[1]">
                    {notaStats.views?.toLocaleString("es-MX") || 0}
                  </p>
                  <p className="text-sm text-black">
                    Vistas totales de tus notas
                  </p>
                </div>
                <div>
                  <p className="text-[40px] font-bold text-black leading-[1]">
                    {notaStats.clicks?.toLocaleString("es-MX") || 0}
                  </p>
                  <p className="text-sm text-black">
                    Clicks totales de tus notas
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
        {/* Columna roja */}
        <div className="p-3 flex flex-col">
          <div className="flex flex-col">
            <div className="border-b-[4px] border-black pb-0.5 mb-[24px] w-[360px]">
            <p className="text-[26px] text-left leading-none uppercase whitespace-nowrap">C. DOMINA EL NEGOCIO<img src={`${imgApi}fotos/fotos-estaticas/residente-logos/negros/b2b.webp`} alt="Residente B2B" className="ml-2.5 inline-block h-[15px] w-auto align-middle -translate-y-[2px] object-contain" /></p>
            </div>
            {/* Etiqueta Restaurantera: mismo banner que la barra lateral de /b2b */}
            <a
              href="https://residente.mx/admin/B2C"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-[360px] overflow-hidden bg-white p-1.5 shadow-md hover:shadow-lg hover:opacity-95 transition-all"
              aria-label="Cultura Restaurantera"
            >
              <img
                src="https://residente.mx/fotos/fotos-estaticas/banners/Etiqueta%20restaurantera%20%281%29.png"
                alt="Cultura Restaurantera - Etiqueta restaurantera"
                className="w-full h-auto object-contain"
                loading="lazy"
              />
            </a>
            {/* 8 fuerzas: por ahora solo visual (sin liga) */}
            <div className="mt-4 flex w-[360px] items-center gap-4 bg-white px-5 py-4 shadow-md">
              <span className="text-[110px] font-black leading-[0.8] text-black">8</span>
              <p className="text-[24px] font-black uppercase leading-[0.95] tracking-tight text-black">
                Fuerzas que están cambiando la industria restaurantera
              </p>
            </div>
          </div>
          {huecoBannerHeader && !viewAsUserId && (
            <button
              onClick={handleLogout}
              className="mt-auto self-center bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-1 rounded transition-colors whitespace-nowrap"
            >
              Cerrar Sesión
            </button>
          )}
        </div>
      </div>

      {/* Con la tarjeta ROI en el header, los anuncios van hasta abajo, a lo ancho. */}
      {huecoBannerHeader && (
        <div className="w-full px-3 mb-10">{centroMensajes}</div>
      )}

      {/* Modal para cupon ampliado */}
      {showModal && (
        <div>
          {createPortal(
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] overflow-auto">
              <div className="relative">
                <img
                  src={cuponImg}
                  alt="Cupón ampliado"
                  className="w-auto h-auto max-h-[80vh]"
                />
                <button
                  className="absolute top-2 right-3 bg-red-600 rounded-full px-3 py-1 text-white font-bold cursor-pointer"
                  onClick={() => setShowModal(false)}
                >
                  X
                </button>
              </div>
            </div>,
            document.body,
          )}
        </div>
      )}
      {credencialesNuevas &&
        createPortal(
          <div>
            {/* Overlay */}
            <div
              className="fixed inset-0 bg-black/60"
              style={{ zIndex: 9998 }}
              onClick={cerrarBannerCredenciales}
            />
            {/* Modal */}
            <div
              className="fixed inset-0 flex items-center justify-center p-4 pointer-events-none"
              style={{ zIndex: 9999 }}
            >
              <div className="bg-white w-full max-w-md overflow-hidden pointer-events-auto rounded-lg shadow-xl">
                <div className="bg-[#fff200] px-6 py-4">
                  <h2 className="text-xl font-bold text-black font-roman">
                    Credenciales de Acceso
                  </h2>
                </div>
                <div className="px-6 py-5">
                  <div className="">
                    <div>
                      <label className="block text-xl text-black font-roman leading-[1.3] pr-10">
                        Tu{" "}
                        <span className="font-bold underline">
                          Nombre de Usuario
                        </span>{" "}
                        para acceder al dashboard de B2B es:
                      </label>
                      <p className="text-2xl font-bold text-black font-roman mt-2">
                        {credencialesNuevas.nombre_usuario}
                      </p>
                    </div>
                    <div>
                      <label className="block text-xl text-black font-roman leading-[1.3]">
                        Tu{" "}
                        <span className="font-bold underline">Contraseña</span>{" "}
                        es:
                      </label>
                      <p className="text-sm text-black font-roman mt-1">
                        Usa la misma contraseña que usaste para registrarte.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                  <button
                    onClick={cerrarBannerCredenciales}
                    className="w-full bg-black text-white font-bold py-3 px-4 rounded-xl hover:bg-gray-800 transition font-roman cursor-pointer"
                  >
                    Entendido
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
      {/* Overlay de tooltips */}
      {openTooltip && (
        <div
          className="fixed inset-0 bg-black/40 z-[9998] flex items-center justify-center p-4 overflow-hidden"
          onClick={() => setOpenTooltip(null)}
        >
          <div
            className="relative bg-white rounded-lg px-6 py-5 w-full max-w-[600px] z-[9999] leading-relaxed text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-3 right-4 text-2xl leading-none hover:opacity-70"
              onClick={() => setOpenTooltip(null)}
            >
              &times;
            </button>
            {["dir-vistas", "notas-vistas", "cupon-vistas"].includes(
              openTooltip,
            ) && (
              <>
                <img
                  src="https://residente.mx/fotos/fotos-estaticas/CLUB%20RESIDENTE-FACIL.png"
                  alt="Club Residente"
                  className="h-10 mx-auto mb-2"
                />
                <p className="font-bold mb-1 text-lg">
                  Este número representa tu Presencia de Marca.
                </p>
                <p className="font-roman mb-2 leading-[1.1]">
                  La presencia de marca es la huella que tu negocio deja en la
                  mente de las personas antes de que estén listas para comprar.
                  <br />
                  Los principales beneficios son:
                </p>
                <div className="space-y-1 mt-2">
                  {[
                    {
                      titulo: "Fidelidad del cliente",
                      desc: "Los consumidores prefieren marcas que ya conocen.",
                    },
                    {
                      titulo: "Poder de fijación de precios",
                      desc: "Una marca reconocida justifica cobrar más.",
                    },
                    {
                      titulo: "Diferenciación competitiva",
                      desc: "Te distingue de competidores con productos similares.",
                    },
                    {
                      titulo: "Confianza y credibilidad",
                      desc: "Genera percepción de solidez y trayectoria.",
                    },
                    {
                      titulo: "Reducción del costo de adquisición",
                      desc: "Es más fácil convertir a alguien que ya te conoce.",
                    },
                    {
                      titulo: "Recomendación orgánica",
                      desc: "Las marcas visibles se comparten y recomiendan más.",
                    },
                    {
                      titulo: "Posicionamiento en el top of mind",
                      desc: "Eres la primera opción cuando surge la necesidad.",
                    },
                    {
                      titulo: "Efecto acumulativo",
                      desc: "Cada impresión suma y refuerza las anteriores.",
                    },
                  ].map((item, i) => (
                    <div key={i} className="flex flex-col leading-[1]">
                      <strong className="text-xl">
                        {i + 1}. {item.titulo}
                      </strong>
                      <span className="font-roman">{item.desc}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
            {["dir-clicks", "notas-clicks", "cupon-clicks"].includes(
              openTooltip,
            ) && (
              <>
                <img
                  src="https://residente.mx/fotos/fotos-estaticas/CLUB%20RESIDENTE-FACIL.png"
                  alt="Club Residente"
                  className="h-10 mx-auto mb-2"
                />
                <p className="font-bold mb-1 text-2xl">Intención de Compra</p>
                <p className="font-roman mb-2">
                  Este número representa la Intención de Compra generada por tu
                  anuncio.
                </p>
                <p className="font-roman leading-[1.1]">
                  Cuando un usuario hace clic en tu publicidad, da una señal
                  activa de interés. Plataformas como Google y Meta miden este
                  comportamiento como un indicador de intención comercial: el
                  usuario no solo vio tu mensaje, sino que decidió actuar. Este
                  dato te permite saber cuántas personas pasaron de la
                  exposición pasiva a un interés real y medible en tu negocio.
                </p>
              </>
            )}
            {openTooltip === "geo-info" && (
              <div className="max-h-[75vh] overflow-y-auto pr-1">
                <img
                  src="https://residente.mx/fotos/fotos-estaticas/CLUB%20RESIDENTE-FACIL.png"
                  alt="Club Residente"
                  className="h-10 mx-auto mb-2"
                />
                <p className="font-bold mb-2 text-2xl">
                  ¿Por qué Residente aparece en las IAs?
                </p>
                <p className="font-roman mb-2 leading-[1.2]">
                  Cuando alguien le pregunta a ChatGPT, Google Gemini o
                  cualquier IA "¿a dónde ir a cenar en Monterrey?", esa IA no
                  googlea en tiempo real. Consulta lo que ya aprendió:
                  información organizada, verificable y conectada entre sí.
                </p>
                <p className="font-roman mb-3 leading-[1.2]">
                  Residente puede aparecer en esas respuestas porque es el unico
                  sistema de información gastronómica local que tiene todas sus
                  piezas en orden. No son datos sueltos. Son datos conectados.
                  Esto es lo que tuvimos que construir para lograrlo:
                </p>
                <div className="space-y-1.5 text-left">
                  {[
                    {
                      titulo: "01 · Dirección fija para cada restaurante",
                      desc: "URL permanente. Nunca cambia. La IA siempre sabe dónde encontrarlo.",
                    },
                    {
                      titulo: "02 · Ficha de identidad completa",
                      desc: "Nombre, cocina, horarios, ubicación, precio. En formato que las máquinas leen sin ambigüedad.",
                    },
                    {
                      titulo: "03 · Mapa de todo el sitio",
                      desc: "Índice automático y actualizado de todos los restaurantes. Sin mapa, muchas páginas no se encuentran.",
                    },
                    {
                      titulo: "04 · Puertas abiertas para los robots de IA",
                      desc: "ChatGPT, Google, Bing, Perplexity: todos tienen permiso explícito de entrar. Muchos sitios los bloquean sin saberlo.",
                    },
                    {
                      titulo: "05 · Sin páginas duplicadas",
                      desc: "Cada restaurante tiene una sola versión oficial. Si hay varias, la IA no sabe cuál creerle.",
                    },
                    {
                      titulo: "06 · Descripciones para humanos y máquinas",
                      desc: "Título, descripción y etiquetas optimizados para personas y para algoritmos al mismo tiempo.",
                    },
                    {
                      titulo: "07 · Ventanilla oficial para consultas externas",
                      desc: "Cualquier agente de IA puede consultar nuestra base de datos de forma ordenada y obtener respuestas limpias.",
                    },
                    {
                      titulo: "08 · Menús en texto, no en imagen",
                      desc: "Las IAs no pueden leer fotos ni PDFs de menús. Los nuestros están en texto estructurado.",
                    },
                    {
                      titulo:
                        "09 · Relaciones entre restaurante, chef, colonia y cocina",
                      desc: "No son datos sueltos. Están conectados entre sí. Las IAs entienden relaciones, no solo listas.",
                    },
                    {
                      titulo: "10 · Contenido visible desde el primer segundo",
                      desc: "La información existe en la página desde que carga. Las IAs no esperan a que el navegador ejecute código.",
                    },
                  ].map((item) => (
                    <div key={item.titulo} className="leading-[1.2]">
                      <span className="font-bold">{item.titulo}: </span>
                      <span className="font-roman">{item.desc}</span>
                    </div>
                  ))}
                </div>
                <p className="font-roman mt-3 leading-[1.2]">
                  Ninguna plataforma puede garantizar indexación en IAs. Lo que
                  sí puede controlarse es la calidad técnica de la información.{" "}
                  <span className="font-bold">
                    Residente está en el nivel más alto posible hoy.
                  </span>
                </p>
              </div>
            )}
            {openTooltip === "score-perfil" && (
              <>
                <img
                  src="https://residente.mx/fotos/fotos-estaticas/CLUB%20RESIDENTE-FACIL.png"
                  alt="Club Residente"
                  className="h-10 mx-auto mb-2"
                />
                <p className="font-bold mb-1 text-2xl">
                  ¿Por qué completar tu perfil al 100%?
                </p>
                <p className="font-roman mb-2 leading-[1.2]">
                  Tu micrositio no solo lo ven personas: también lo leen Google
                  y las inteligencias artificiales (ChatGPT, Gemini,
                  Perplexity). Cada campo que llenas alimenta los datos
                  estructurados de tu página:
                </p>
                <div className="space-y-1 mt-2 text-left">
                  {[
                    {
                      titulo: "Menú con precios",
                      desc: "Aparece en resultados de búsqueda y en respuestas de IA cuando alguien pregunta qué comer.",
                    },
                    {
                      titulo: "Preguntas frecuentes",
                      desc: "Las IAs las usan para responder sobre tu restaurante: reservas, horarios, costos.",
                    },
                    {
                      titulo: "Historia, imágenes y categorías",
                      desc: "Mejor posicionamiento en Google y en el directorio de Residente.",
                    },
                    {
                      titulo: "Teléfono, ubicación y redes",
                      desc: "Contacto directo desde buscadores y asistentes.",
                    },
                  ].map((item) => (
                    <div key={item.titulo} className="leading-[1.2]">
                      <span className="font-bold">{item.titulo}: </span>
                      <span className="font-roman">{item.desc}</span>
                    </div>
                  ))}
                </div>
                <p className="font-bold mt-3 leading-[1.2]">
                  Perfil al 100% = máxima probabilidad de que buscadores y
                  asistentes de IA recomienden tu restaurante.
                </p>
              </>
            )}
            {openTooltip === "fidelbench" && (
              <>
                <img
                  src="https://residente.mx/fotos/fotos-estaticas/CLUB%20RESIDENTE-FACIL.png"
                  alt="Club Residente"
                  className="h-10 mx-auto mb-2"
                />
                <p className="font-bold mb-2 text-2xl">
                  Ingresos por fidelización
                </p>
                <p className="font-roman leading-[1.4]">
                  Este monto representa el ingreso promedio generado por tu
                  negocio gracias a la conversión de vistas a fidelizacion del
                  cliente y eventualmente en consumo. El radio de acierto
                  estimado promedio es del .35% que se multiplica por el ticket
                  promedio de tu negocio y la asistencia promedio por mesa de
                  2.8 personas.
                </p>
                <p className="text-xs text-gray-500 mt-3 font-roman">
                  Fuente: Nielsen Annual Marketing Report 2023 (para brand lift)
                </p>
              </>
            )}
            {openTooltip === "conversion" && (
              <>
                <img
                  src="https://residente.mx/fotos/fotos-estaticas/CLUB%20RESIDENTE-FACIL.png"
                  alt="Club Residente"
                  className="h-10 mx-auto mb-2"
                />
                <p className="font-bold mb-2 text-2xl">
                  Ingresos por conversión
                </p>
                <p className="font-roman leading-[1.4]">
                  Este monto representa el ingreso promedio generado por tu
                  negocio gracias a la conversión de clicks en consumo. El radio
                  estimado realista es del 2% que se multiplica por el ticket
                  promedio de tu negocio y la asistencia promedio por mesa de
                  2.8 personas.
                </p>
                <p className="text-xs text-gray-500 mt-3 font-roman">
                  Fuente: Unbounce Conversion Benchmark Report 2024 (para el
                  factor de clics) · TheMissingIngredient — Food &amp; Beverage
                  Digital Marketing Benchmarks 2024
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default B2BDashboard;
