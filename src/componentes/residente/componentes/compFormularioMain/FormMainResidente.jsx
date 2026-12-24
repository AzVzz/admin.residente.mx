import { useForm, FormProvider } from "react-hook-form";
import { useAuth } from "../../../Context";
import Login from "../../../../componentes/Login";

import Autor from "./componentes/Autor";
import Contenido from "./componentes/Contenido";
import OpcionesPublicacion from "./componentes/OpcionesPublicacion";
import Subtitulo from "./componentes/Subtitulo";
import Titulo from "./componentes/Titulo";
import SlugInput from "./componentes/SlugInput";
import EnlacesCompartirNota from "./componentes/EnlacesCompartirNota.jsx";
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import {
  notaCrear,
  notaEditar,
  notaImagenPut,
  notaInstafotoPut,
} from "../../../../componentes/api/notaCrearPostPut.js";
import { notaDelete } from "../../../api/notaDelete";
import { notaGetById } from "../../../../componentes/api/notasCompletasGet.js";
import {
  catalogoSeccionesGet,
  catalogoTipoNotaGet,
  catalogoFoodDrinkGet,
} from "../../../../componentes/api/catalogoSeccionesGet.js";
import CategoriasTipoNotaSelector from "./componentes/CategoriasTipoNotaSelector.jsx";
import ZonasSelector from "./componentes/ZonasSelector.jsx";
import ImagenNotaSelector from "./componentes/ImagenNotaSelector.jsx";
import InstafotoSelector from "./componentes/InstafotoSelector.jsx";
import VideoNotaSelector from "./componentes/VideoNotaSelector.jsx";
import BotonSubmitNota from "./componentes/BotonSubmitNota.jsx";
import AlertaNota from "./componentes/AlertaNota.jsx";
import StickersNotaSelector from "./componentes/StickersNotaSelector.jsx";
import NombreRestaurante from "./componentes/NombreRestaurante.jsx";
import DetallePost from "../DetallePost.jsx";
import { useGeminiSEO } from "../../../../hooks/useGeminiSEO.js";
import SEOComparison from "./SEOComparison.jsx";
import { FaRobot } from "react-icons/fa";
import SmartTagsInput from "../SmartTagsInput.jsx";
import { urlApi } from "../../../../componentes/api/url";
import TematicaSelector from "./componentes/TematicaSelector.jsx";
import {
  tematicaGetById,
  tematicaSetNotaDestacada,
} from "../../../../componentes/api/tematicasApi.js";
import useAutoguardado from "../../../../hooks/useAutoguardado.js";
import BannerRecuperacion from "./componentes/BannerRecuperacion.jsx";

const tipoNotaPorPermiso = {
  "mama-de-rocco": "Mamá de Rocco",
  "barrio-antiguo": "Barrio Antiguo",
  // Los demás clientes se generan dinámicamente
};

function formatFecha(fecha) {
  const meses = [
    "ENERO",
    "FEBRERO",
    "MARZO",
    "ABRIL",
    "MAYO",
    "JUNIO",
    "JULIO",
    "AGOSTO",
    "SEPTIEMBRE",
    "OCTUBRE",
    "NOVIEMBRE",
    "DICIEMBRE",
  ];
  const d = new Date(fecha);
  const dia = d.getDate();
  const mes = meses[d.getMonth()];
  const año = d.getFullYear();
  return `${mes} ${dia}, ${año}`;
}

const FormMainResidente = () => {
  const { usuario, token } = useAuth(); // usuario viene del contexto
  const { id } = useParams();
  const navigate = useNavigate();
  // Dashboard provisional de Sur de Texas: misma forma, con etiqueta y tipo Viajes ya puestos.
  const esSurDeTexas = useLocation().pathname.startsWith("/dashboard-sur-de-texas");

  // Determina el tipo de nota por el permiso del usuario
  // Generar tipoNotaUsuario dinámicamente basado en los permisos del usuario
  const tipoNotaUsuario = usuario
    ? tipoNotaPorPermiso[usuario.permisos] ||
      (usuario.permisos &&
      usuario.permisos !== "usuario" &&
      usuario.permisos !== "todo" &&
      usuario.permisos !== "todos"
        ? usuario.permisos
            .replace(/-/g, " ")
            .replace(/\b\w/g, (l) => l.toUpperCase())
        : "")
    : "";

  // Redirect B2B users to their dashboard
  useEffect(() => {
    if (usuario?.rol?.toLowerCase() === "b2b" || usuario?.permisos === "b2b") {
      navigate("/dashboardb2b", { replace: true });
    }
  }, [usuario, navigate]);

  const esClienteMedia = usuario?.rol?.toLowerCase() === "cliente_media";
  const dashboardVolver = esSurDeTexas
    ? "/dashboard-sur-de-texas/notas"
    : esClienteMedia ? "/dashboard-cliente" : "/dashboard";
  const [tipoNotaClienteMedia, setTipoNotaClienteMedia] = useState("");

  useEffect(() => {
    if (!esClienteMedia || !token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${urlApi}api/cliente-media/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const me = await res.json();
        if (!cancelled && me?.perfil?.tipo_nota) {
          setTipoNotaClienteMedia(me.perfil.tipo_nota);
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [esClienteMedia, token]);

  const tipoNotaEfectivo = tipoNotaClienteMedia || tipoNotaUsuario;
  // "Nueva Nota" desde la sección B2B del dashboard llega con ?tipo=B2B
  const tipoNotaInicial = tipoNotaEfectivo
    || (esSurDeTexas ? "Viajes" : "")
    || (new URLSearchParams(location.search).get("tipo") === "B2B" ? "B2B" : "");

  // Si no hay token, muestra el login
  if (!token) {
    return (
      <div className="max-w-[400px] mx-auto mt-10">
        <Login />
      </div>
    );
  }

  // Configuración de React Hook Form
  const methods = useForm({
    defaultValues: {
      titulo: "",
      subtitulo: "",
      autor: "",
      contenido: "",
      sticker: [],
      opcionPublicacion: "publicada",
      fechaProgramada: "",
      tipoDeNotaSeleccionada: tipoNotaInicial,
      categoriasSeleccionadas: {},
      imagen: null,
      imagen_recorte: null,
      video_id: null,
      instafoto: null,
      programarInstafoto: false,
      fechaProgramadaInstafoto: "",
      destacada: false,
      tiposDeNotaSeleccionadas: tipoNotaInicial,
      zonas: [],
      slug: "",
      utm_campaign: "",
      utm_source: null,
      utm_medium: null,
      seo_alt_text: "",
      seo_title: "",
      seo_keyword: "",
      meta_description: "",
      smart_tags: [],
      etiquetas: esSurDeTexas ? ["sur de texas"] : [],
      destacada_invitado: 0,
      restaurantes_ids: [],
      formato_nota: "",
      tematica_id: "",
      revista_como_principal: false,
    },
  });

  const { handleSubmit, reset, control, watch, setValue } = methods;

  // Auto-guardado de borrador para recuperación (por si se cierra la pestaña o
  // se va el internet). Guarda solo texto; las imágenes se re-adjuntan.
  const [searchParams] = useSearchParams();
  const borradorParam = searchParams.get("borrador");
  const { borradorPendiente, recuperar, descartar, limpiar } = useAutoguardado({
    tipo: "nota",
    watch,
    reset,
    recordId: id,
    borradorParam,
    getTitulo: (v) => v?.titulo,
  });

  // Estados para manejo de API
  const [notaId, setNotaId] = useState(null);
  const [slugGuardado, setSlugGuardado] = useState("");
  const [secciones, setSecciones] = useState([]);
  const [tipoDeNota, setTipoDeNota] = useState([]);
  const [opcionesFoodDrink, setOpcionesFoodDrink] = useState(null);
  const [isPosting, setIsPosting] = useState(false);
  const [postError, setPostError] = useState(null);
  const [postResponse, setPostResponse] = useState(null);
  const [cargandoNota, setCargandoNota] = useState(!!id);
  const [catalogosCargados, setCatalogosCargados] = useState(false);
  const [imagenActual, setImagenActual] = useState(null);
  const [instafotoActual, setInstafotoActual] = useState(null);
  const [subiendoVideo, setSubiendoVideo] = useState(false);
  const [miniaturaVideo, setMiniaturaVideo] = useState(null);
  // Con video, la imagen de la nota es la miniatura del video.
  const tieneVideo = Boolean(watch("video_id"));
  const imagenGuardada = tieneVideo ? miniaturaVideo : imagenActual;
  const [imagenPreview, setImagenPreview] = useState(null);
  const imagenPreviewUrlRef = useRef(null);
  /** Si al cargar la nota ya era la principal de su temática. */
  const eraPrincipalRevistaRef = useRef(false);
  const tematicaIdCargadaRef = useRef(null);

  // ★ Etiquetas editoriales ya usadas en otras notas (api/notas/etiquetas).
  // Se muestran como sugerencias clickeables en el campo "# Etiquetas" para
  // reutilizarlas con un clic y no escribirlas a mano (evita typos).
  // "guias de autor" va siempre: alimenta el cuadro Guías de autor del main de Sur de Texas.
  const [etiquetasExistentes, setEtiquetasExistentes] = useState(["guias de autor"]);
  useEffect(() => {
    fetch(`${urlApi}api/notas/etiquetas`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setEtiquetasExistentes([...new Set(["guias de autor", ...data])]);
      })
      .catch(() => {});
  }, []);

  // Estados para Gemini AI
  const { optimizarNota, loading: geminiLoading } = useGeminiSEO();
  const [showSEOComparison, setShowSEOComparison] = useState(false);
  const [seoOptimizado, setSeoOptimizado] = useState(null);

  // Handler para generar tags/SEO con AI MANUALMENTE (botón en SmartTagsInput)
  const handleGenerateAI = async () => {
    // Validar que haya contenido mínimo
    const titulo = watch("titulo");
    const contenido = watch("contenido");

    if (!titulo || isContenidoVacio(contenido)) {
      alert("Por favor agrega un título y contenido antes de generar con IA.");
      return;
    }

    try {
      const tiposDeNotaSeleccionadas = watch("tiposDeNotaSeleccionadas");
      const nombreRestaurante = watch("nombre_restaurante");
      const subtitulo = watch("subtitulo");

      const notaData = {
        titulo,
        subtitulo,
        descripcion: contenido, // El backend espera 'descripcion'
        autor: watch("autor"),
        tipo_nota: tiposDeNotaSeleccionadas || tipoNotaUsuario || "Nota",
        nombre_restaurante,
      };

      const seoData = await optimizarNota(notaData);

      if (seoData) {
        // Actualizar Smart Tags
        if (seoData.smart_tags && Array.isArray(seoData.smart_tags)) {
          setValue("smart_tags", seoData.smart_tags);
        }

        // Actualizar campos SEO si están vacíos o si el usuario confirma (podríamos agregar lógica acá)
        // Por ahora, actualizamos los campos SEO para mantener consistencia con la funcionalidad existente
        setValue("seo_title", seoData.seo_title);
        setValue("meta_description", seoData.meta_description);
        setValue("seo_keyword", seoData.seo_keyword);
        setValue("seo_alt_text", seoData.seo_alt_text);

        // Auto-generar slug desde palabra clave SEO si el slug está vacío
        if (seoData.seo_keyword && !watch("slug")) {
          const slugDesdeKeyword = seoData.seo_keyword
            .toString()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, "")
            .trim()
            .replace(/\s+/g, "-")
            .replace(/-+/g, "-");
          setValue("slug", slugDesdeKeyword);
        }

        // Opcional: Mostrar feedback
        setShowSEOComparison(true); // Reutilizamos el modal de comparación si existe o creamos uno simple
      }
    } catch (error) {
      console.error("Error generando IA:", error);
      alert("Error generando etiquetas inteligente: " + error.message);
    }
  };

  // Watch para mostrar en tiempo real las notas editandose:
  const titulo = watch("titulo");
  const subtitulo = watch("subtitulo");
  const autor = watch("autor");
  const contenido = watch("contenido");
  const imagen = watch("imagen");
  const instafoto = watch("instafoto");
  const nombreRestaurante = watch("nombre_restaurante");

  function isContenidoVacio(contenido) {
    // Elimina etiquetas HTML y espacios
    const textoPlano = contenido
      ? contenido
          .replace(/<[^>]*>/g, "")
          .replace(/&nbsp;/g, "")
          .trim()
      : "";
    return !textoPlano;
  }

  // --- Lógica para campos obligatorios ---
  const camposFaltantes = [];
  if (!titulo) camposFaltantes.push("título");
  if (!watch("slug")) camposFaltantes.push("slug");
  if (!subtitulo) camposFaltantes.push("subtítulo");
  if (!imagen && !imagenActual && !tieneVideo) camposFaltantes.push("imagen o video");
  if (isContenidoVacio(contenido)) camposFaltantes.push("contenido");
  if (!tipoNotaUsuario && !watch("tiposDeNotaSeleccionadas")) {
    camposFaltantes.push("tipo de nota");
  }
  if (
    watch("destacada") &&
    (watch("tiposDeNotaSeleccionadas") === "Restaurantes" ||
      watch("tiposDeNotaSeleccionadas") === "Food & Drink") &&
    !watch("nombre_restaurante")
  ) {
    camposFaltantes.push("nombre del restaurante");
  }
  // Validación de stickers
  const stickersSeleccionados = Array.isArray(watch("sticker"))
    ? watch("sticker")
    : [];
  if (stickersSeleccionados.length < 2) {
    camposFaltantes.push(
      `selecciona ${2 - stickersSeleccionados.length} sticker${
        2 - stickersSeleccionados.length === 1 ? "" : "s"
      }`,
    );
  }
  const faltanCamposObligatorios = camposFaltantes.length > 0;

  useEffect(() => {
    if (faltanCamposObligatorios) {
      setValue("opcionPublicacion", "borrador");
    }
  }, [faltanCamposObligatorios, setValue]);

  useEffect(() => {
    if (faltanCamposObligatorios) {
      setValue("opcionPublicacion", "borrador");
    }
  }, [faltanCamposObligatorios, setValue]);

  // --- AUTO-GENERACIÓN SEO (Notas) ---
  /*
  // --- AUTO-GENERACIÓN SEO (Frontend Eliminada) ---
  // Se comenta para dejar que el Backend (Gemini) se encargue de esto.

  const zonas = watch("zonas");
  const tiposDeNotaSeleccionadas = watch("tiposDeNotaSeleccionadas");

  useEffect(() => {
    // Si estamos editando una nota existente, NO sobrescribir los campos SEO
    if (notaId) return;

    // Evitar ejecutar si no hay datos mínimos
    if (!titulo) return;

    // Helper para limpiar HTML
    const stripHtml = (html) => {
      if (!html) return "";
      const tmp = document.createElement("DIV");
      tmp.innerHTML = html;
      return tmp.textContent || tmp.innerText || "";
    };

    // 1. Obtener valores
    const restaurantName = nombreRestaurante;
    const noteType = tiposDeNotaSeleccionadas || tipoNotaUsuario || "Nota";

    // 2. Generar Formulas

    // Título SEO: If Restaurant ? "{Titulo} - {Restaurant} | Residente" : "{Titulo} | Residente"
    const seoTitle = restaurantName
      ? `${titulo} - ${restaurantName} | Residente`
      : `${titulo} | Residente`;

    // Meta Descripción: Subtitulo (Pri 1) OR Contenido truncado (Pri 2)
    let metaDesc = subtitulo;
    if (!metaDesc && contenido) {
      const cleanContent = stripHtml(contenido);
      metaDesc = cleanContent.substring(0, 155);
    }

    // Palabra Clave: Restaurant (Pri 1) OR Titulo (Pri 2)
    const seoKeyword = restaurantName || titulo;

    // Texto Alt Imagen: "Imagen de {Tipo}: {Titulo} - Residente"
    const altText = `Imagen de ${noteType}: ${titulo} - Residente`;

    // 3. Asignar Valores (Evitando loops si ya son iguales)
    setValue("seo_title", seoTitle);
    setValue("meta_description", metaDesc || "");
    setValue("seo_keyword", seoKeyword);
    setValue("seo_alt_text", altText);
  }, [
    notaId,
    titulo,
    subtitulo,
    nombreRestaurante,
    contenido,
    tiposDeNotaSeleccionadas,
    tipoNotaUsuario,
    setValue,
  ]);
  */
  // -----------------------------------

  useEffect(() => {
    // Limpia la URL anterior si existe
    if (imagenPreviewUrlRef.current) {
      URL.revokeObjectURL(imagenPreviewUrlRef.current);
      imagenPreviewUrlRef.current = null;
    }

    if (imagen && typeof imagen === "object" && imagen instanceof File) {
      const url = URL.createObjectURL(imagen);
      setImagenPreview(url);
      imagenPreviewUrlRef.current = url;
    } else if (imagen) {
      setImagenPreview(imagen);
    } else if (imagenGuardada) {
      setImagenPreview(imagenGuardada);
    } else {
      setImagenPreview(null);
    }
  }, [imagen, imagenGuardada]);

  useEffect(() => {
    // Limpia la URL anterior si existe
    if (imagenPreviewUrlRef.current) {
      URL.revokeObjectURL(imagenPreviewUrlRef.current);
      imagenPreviewUrlRef.current = null;
    }

    if (imagen && typeof imagen === "object" && imagen instanceof File) {
      const url = URL.createObjectURL(imagen);
      setImagenPreview(url);
      imagenPreviewUrlRef.current = url;
    } else if (imagen) {
      setImagenPreview(imagen);
    } else if (imagenGuardada) {
      setImagenPreview(imagenGuardada);
    } else {
      setImagenPreview(null);
    }
  }, [imagen, imagenGuardada]);

  // Cargar catálogos
  useEffect(() => {
    const obtenerCatalogos = async () => {
      try {
        const [seccionesRes, tiposNotaRes, foodDrinkRes] = await Promise.all([
          catalogoSeccionesGet(),
          catalogoTipoNotaGet(),
          catalogoFoodDrinkGet(),
        ]);

        setSecciones(seccionesRes);
        setTipoDeNota(tiposNotaRes);
        setOpcionesFoodDrink(foodDrinkRes);
        setCatalogosCargados(true);

        // Inicializar categorías para nuevas notas
        if (!id) {
          const inicialCategorias = {};
          seccionesRes.forEach((seccion) => {
            inicialCategorias[seccion.seccion] = ""; // <-- Ninguna seleccionada
          });
          setValue("categoriasSeleccionadas", inicialCategorias);
        }
      } catch (error) {
        console.error("❌ Error obteniendo catálogos:", error);
      }
    };

    obtenerCatalogos();
  }, [id, setValue]);

  // Cargar nota existente
  useEffect(() => {
    if (id && catalogosCargados) {
      const cargarNota = async () => {
        try {
          const response = await notaGetById(id);
          const data = Array.isArray(response) ? response[0] : response;

          if (!data) throw new Error("Nota no encontrada");

          setNotaId(data.id);
          setSlugGuardado(data.slug || "");

          // --- CONVERSIÓN DE FECHA ---
          let fechaProgramada = "";
          if (data.programar_publicacion) {
            try {
              // Crear objeto Date (maneja automáticamente UTC a hora local)
              const fecha = new Date(data.programar_publicacion);

              // Formatear a YYYY-MM-DDTHH:MM para el input datetime-local
              const anio = fecha.getFullYear();
              const mes = String(fecha.getMonth() + 1).padStart(2, "0");
              const dia = String(fecha.getDate()).padStart(2, "0");
              const horas = String(fecha.getHours()).padStart(2, "0");
              const minutos = String(fecha.getMinutes()).padStart(2, "0");

              fechaProgramada = `${anio}-${mes}-${dia}T${horas}:${minutos}`;
            } catch (e) {
              console.error("Error convirtiendo fecha:", e);
              fechaProgramada = "";
            }
          }

          // Resetear formulario con los datos de la nota
          let autor = data.autor;
          if (!autor) {
            // Intenta obtener el usuario de localStorage
            try {
              const usuarioLS = localStorage.getItem("usuario");
              if (usuarioLS) {
                const usuarioObj = JSON.parse(usuarioLS);
                autor = usuarioObj.nombre_usuario || "";
              }
            } catch (e) {
              autor = "";
            }
          }

          let opcionPublicacion = "publicada"; // valor por defecto
          if (data.estatus === "borrador") {
            opcionPublicacion = "borrador";
          } else if (data.programar_publicacion) {
            opcionPublicacion = "programar";
          }

          // --- CONVERSIÓN DE FECHA INSTAFOTO ---
          let fechaProgramadaInstafoto = "";
          if (data.programar_insta_imagen) {
            try {
              const fechaInsta = new Date(data.programar_insta_imagen);
              const anioInsta = fechaInsta.getFullYear();
              const mesInsta = String(fechaInsta.getMonth() + 1).padStart(
                2,
                "0",
              );
              const diaInsta = String(fechaInsta.getDate()).padStart(2, "0");
              const horasInsta = String(fechaInsta.getHours()).padStart(2, "0");
              const minutosInsta = String(fechaInsta.getMinutes()).padStart(
                2,
                "0",
              );
              fechaProgramadaInstafoto = `${anioInsta}-${mesInsta}-${diaInsta}T${horasInsta}:${minutosInsta}`;
            } catch (e) {
              console.error("Error convirtiendo fecha instafoto:", e);
              fechaProgramadaInstafoto = "";
            }
          }

          reset({
            titulo: data.titulo,
            subtitulo: data.subtitulo,
            autor: autor,
            contenido: data.descripcion || "",
            opcionPublicacion: opcionPublicacion,
            fechaProgramada: fechaProgramada || "",
            tipoDeNotaSeleccionada: tipoNotaUsuario || data.tipo_nota || "",
            categoriasSeleccionadas: Array.isArray(data.secciones_categorias)
              ? data.secciones_categorias.reduce(
                  (acc, { seccion, categoria }) => {
                    // Priorizar "Food & Drink" si existe
                    if (seccion === "Food & Drink") {
                      acc[seccion] = categoria;
                    } else if (!acc[seccion]) {
                      acc[seccion] = categoria;
                    }
                    return acc;
                  },
                  {},
                )
              : {},
            sticker: data.sticker || "",
            destacada: !!data.destacada,
            destacada_normal: !!data.destacada_normal, // <-- agrega esta línea
            nombre_restaurante: data.nombre_restaurante || "",
            restaurantes_ids: (() => {
              let ids = data.restaurantes_ids;
              if (typeof ids === "string") try { ids = JSON.parse(ids); } catch { ids = []; }
              return Array.isArray(ids) ? ids.map(Number) : [];
            })(),
            tiposDeNotaSeleccionadas: /^gastro[ -]destinos$/i.test(data.tipo_nota || "") ? "Viajes" : data.tipo_nota || "",
            zonas: data.zonas
              ? typeof data.zonas === "string"
                ? JSON.parse(data.zonas)
                : data.zonas
              : [],
            slug: data.slug || "",
            utm_campaign: data.utm_campaign || "",
            utm_source: data.utm_source || null,
            utm_medium: data.utm_medium || null,
            seo_alt_text: data.seo_alt_text || "",
            seo_title: data.seo_title || "",
            seo_keyword: data.seo_keyword || "",
            meta_description: data.meta_description || "",
            destacada_invitado: data.destacada_invitado || 0,
            formato_nota: data.formato_nota || "",
            tematica_id: data.tematica_id != null ? String(data.tematica_id) : "",
            revista_como_principal: false,
            programarInstafoto: !!data.programar_insta_imagen,
            fechaProgramadaInstafoto: fechaProgramadaInstafoto,
            smart_tags: data.smart_tags || [],
            etiquetas: data.etiquetas || [],
            video_id: data.video_id ?? null,
          });
          // Si trae video, esa imagen es su miniatura: al quitarlo se va con él.
          setImagenActual(data.video_id ? null : data.imagen || null);
          setInstafotoActual(data.insta_imagen || null);

          // Si esta nota es la destacada de su temática, marcar el checkbox.
          eraPrincipalRevistaRef.current = false;
          tematicaIdCargadaRef.current =
            data.tematica_id != null ? Number(data.tematica_id) : null;
          if (data.tematica_id != null) {
            try {
              const tematica = await tematicaGetById(data.tematica_id, token);
              // En temáticas de Vivir y Convivir las notas de Comer y Beber
              // se guardan como destacada con id negativo.
              const destacada = tematica?.nota_destacada_id;
              if (
                destacada != null &&
                Math.abs(Number(destacada)) === Number(data.id) &&
                (Number(destacada) > 0 || tematica.medio === "vivir-convivir")
              ) {
                eraPrincipalRevistaRef.current = true;
                setValue("revista_como_principal", true);
              }
            } catch {
              /* ignore */
            }
          }
        } catch (error) {
          console.error("Error detallado:", error);
          setPostError("Error cargando nota: " + error.message);
        } finally {
          setCargandoNota(false);
        }
      };
      cargarNota();
    }
  }, [id, catalogosCargados, reset, tipoNotaUsuario]);

  // 2. Cuando obtengas tipoNotaUsuario del contexto, actualiza el valor del formulario
  useEffect(() => {
    // Si hay tipoNotaUsuario, fuerza el valor en el formulario
    if (tipoNotaEfectivo) {
      setValue("tipoDeNotaSeleccionada", tipoNotaEfectivo);
      setValue("tiposDeNotaSeleccionadas", tipoNotaEfectivo);
    }
  }, [tipoNotaEfectivo, setValue]);

  // Función de envío modificada
  const onSubmit = async (data, actualizarFecha) => {
    setIsPosting(true);
    setPostError(null);
    setPostResponse(null);

    if (!data.slug || !data.slug.trim()) {
      setPostError("El slug es obligatorio. Genera uno desde el título o escríbelo manualmente.");
      setIsPosting(false);
      return;
    }

    // Determinar el estado de la nota según los permisos del usuario y si falta imagen
    let estadoFinal;
    if (
      (!data.imagen && !imagenActual && !data.video_id) ||
      !data.titulo ||
      !data.subtitulo ||
      !data.contenido
    ) {
      estadoFinal = "borrador";
    } else if (usuario?.permisos === "todos") {
      estadoFinal =
        data.opcionPublicacion === "programar"
          ? "programada"
          : data.opcionPublicacion === "borrador"
            ? "borrador"
            : "publicada";
    } else {
      estadoFinal =
        data.opcionPublicacion === "programar"
          ? "programada"
          : data.opcionPublicacion === "borrador"
            ? "borrador"
            : "publicada";
    }

    try {
      // ✅ DECLARAR PRIMERO tipoNotaFinal
      const tipoNotaFinal =
        tipoNotaEfectivo || data.tiposDeNotaSeleccionadas || null;

      let seccionesCategorias = [];

      if (tipoNotaFinal === "Food & Drink") {
        for (const [seccion, categoria] of Object.entries(data.categoriasSeleccionadas)) {
          if (seccion !== "Food & Drink" && categoria) {
            seccionesCategorias.push({ seccion, categoria });
          }
        }
        const categoriaFoodDrink = data.categoriasSeleccionadas["Food & Drink"];
        const zonasSeleccionadas = data.zonas || [];

        if (categoriaFoodDrink) {
          // Mapeo de opciones del formulario Food & Drink a nombres de sección en BD
          const mapeoCategoria = {
            Cafés: "Cafés",
            Bares: "Bares",
            Postres: "Postres",
            Snacks: "Snacks",
            Bebidas: "Bebidas",
          };

          const seccionFinal =
            mapeoCategoria[categoriaFoodDrink] || categoriaFoodDrink;

          // ✅ AGREGAR ENTRADA ORIGINAL (para el formulario)
          seccionesCategorias.push({
            seccion: "Food & Drink",
            categoria: categoriaFoodDrink,
          });

          // ✅ AGREGAR ENTRADAS TRANSFORMADAS (para el directorio)
          const seccionDesmarcada = Object.prototype.hasOwnProperty.call(
            data.categoriasSeleccionadas, seccionFinal,
          ) && !data.categoriasSeleccionadas[seccionFinal];
          if (zonasSeleccionadas.length > 0 && !seccionDesmarcada) {
            zonasSeleccionadas.forEach((zona) => {
              seccionesCategorias.push({
                seccion: seccionFinal,
                categoria: zona,
              });
            });
          }
        }
      } else {
        seccionesCategorias = Object.entries(data.categoriasSeleccionadas)
          .filter(([_, categoria]) => categoria)
          .map(([seccion, categoria]) => ({ seccion, categoria }));
      }

      seccionesCategorias = Array.from(new Map(
        seccionesCategorias.map((entrada) => [JSON.stringify([entrada.seccion, entrada.categoria]), entrada]),
      ).values());

      const tipoNotaSecundaria = null;
      const datosNota = {
        slug: data.slug?.trim() || null,
        tipo_nota: /^gastro[ -]destinos$/i.test(tipoNotaFinal || "") ? "Viajes" : tipoNotaFinal,
        tipo_nota2: tipoNotaSecundaria,
        secciones_categorias: seccionesCategorias,
        titulo: data.titulo,
        subtitulo: data.subtitulo,
        autor: data.autor,
        descripcion: data.contenido,
        sticker: data.sticker,
        estatus: estadoFinal,
        destacada: data.destacada || false,
        destacada_normal: data.destacada_normal || false,
        destacada_invitado: data.destacada_invitado || 0,
        // NUEVO: Indicar si se debe actualizar la fecha
        actualizar_fecha: actualizarFecha,
        zonas: data.zonas,
        seo_alt_text: data.seo_alt_text?.trim() || null,
        seo_title: data.seo_title?.trim() || null,
        seo_keyword: data.seo_keyword?.trim() || null,
        meta_description: data.meta_description?.trim() || null,
        smart_tags: data.smart_tags?.length ? data.smart_tags : null,
        etiquetas: data.etiquetas?.length ? data.etiquetas : null,
        formato_nota: data.formato_nota || null,
        tematica_id: data.tematica_id ? parseInt(data.tematica_id, 10) : null,
        video_id: data.video_id ?? null,
      };

      // Solo incluir fechaProgramada si es guardado "actualizada"
      if (actualizarFecha) {
        datosNota.programar_publicacion =
          data.opcionPublicacion === "programar" ? data.fechaProgramada : null;
      }

      // Guardar nombre_restaurante SIEMPRE
      datosNota.nombre_restaurante = data.nombre_restaurante || null;

      // Guardar restaurantes taggeados
      datosNota.restaurantes_ids = Array.isArray(data.restaurantes_ids) && data.restaurantes_ids.length > 0
        ? data.restaurantes_ids
        : null;

      // El Post seleccionado se publica inmediatamente en LinkInBio
      if (data.instafoto) {
      datosNota.programar_instafoto = null;
      }

      let resultado;
      if (notaId) {
        resultado = await notaEditar(notaId, datosNota, token);
      } else {
        resultado = await notaCrear(datosNota, token);
        setNotaId(resultado.id);
      }

      if (data.imagen && (notaId || resultado.id)) {
        await notaImagenPut(
          notaId || resultado.id,
          data.imagen,
          token,
          data.imagen_recorte,
        );
      }

      if (data.instafoto && (notaId || resultado.id)) {
        await notaInstafotoPut(notaId || resultado.id, data.instafoto, token);
      }

      // Revista Digital: solo tocar nota_destacada si el usuario la pidió
      // o si esta nota era la principal y la desmarcó / sacó de la temática.
      const idNotaGuardada = notaId || resultado.id;
      const tid = data.tematica_id ? parseInt(data.tematica_id, 10) : null;
      const quierePrincipal = Boolean(data.revista_como_principal) && Boolean(tid);
      try {
        if (quierePrincipal && idNotaGuardada) {
          await tematicaSetNotaDestacada(tid, idNotaGuardada, token, "residente");
          eraPrincipalRevistaRef.current = true;
          tematicaIdCargadaRef.current = tid;
        } else if (eraPrincipalRevistaRef.current) {
          const tidLimpiar = tid || tematicaIdCargadaRef.current;
          if (tidLimpiar) {
            await tematicaSetNotaDestacada(tidLimpiar, null, token);
          }
          eraPrincipalRevistaRef.current = false;
          tematicaIdCargadaRef.current = tid;
        } else {
          tematicaIdCargadaRef.current = tid;
        }
      } catch (err) {
        console.warn("No se pudo actualizar nota principal de temática:", err);
      }

      setPostResponse(resultado);

      if (estadoFinal === "borrador") {
        setPostResponse({
          ...resultado,
          mensaje:
            "Nota guardada como borrador. Un administrador la revisará y publicará.",
        });
      }

      // Publicación exitosa: eliminar el borrador de recuperación.
      limpiar();

      setTimeout(() => navigate(dashboardVolver), 1);
    } catch (error) {
      setPostError(error.message || "Error al guardar la nota");
    } finally {
      setIsPosting(false);
    }
  };

  const [eliminando, setEliminando] = useState(false); // Estado para manejar el proceso de eliminación

  // Función para eliminar la nota
  const eliminarNota = async () => {
    if (window.confirm("¿Estás seguro de que deseas eliminar esta nota?")) {
      setEliminando(true);
      try {
        await notaDelete(notaId, token); // Llama a la API para eliminar la nota
        alert("Nota eliminada con éxito.");
        navigate(dashboardVolver); // Redirige a la lista de notas
      } catch (error) {
        alert("Error al eliminar la nota.");
      } finally {
        setEliminando(false);
      }
    }
  };

  if (cargandoNota) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Obteniendo el valor seleccionado del tipo de nota
  const tipoNotaSeleccionada =
    watch("tiposDeNotaSeleccionadas") || tipoNotaUsuario;

  const fechaActual = formatFecha(new Date());

  // Llaman a onSubmit con el flag 'actualizarFecha'
  const submitActualizada = methods.handleSubmit((data) =>
    onSubmit(data, true),
  );
  const submitCambios = methods.handleSubmit((data) => onSubmit(data, false));

  return (
    <div className="py-8">
      <div className="mx-auto max-w-[1800px]">
        <FormProvider {...methods}>
          <BannerRecuperacion
            borrador={borradorPendiente}
            onRecuperar={recuperar}
            onDescartar={descartar}
          />
          {/* Cambiar el form para usar el handleSubmit genérico */}
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="">
              <div className="mb-4 text-center">
                {esClienteMedia && (
                  <div className="mb-3 text-left">
                    <button
                      type="button"
                      onClick={() => navigate("/dashboard-cliente")}
                      className="text-sm font-semibold text-gray-700 underline"
                    >
                      ← Volver al dashboard
                    </button>
                  </div>
                )}
                <h1 className="leading-tight text-2xl font-bold">
                  {notaId ? "Editar Nota" : "Nueva Nota"}
                </h1>
                <p className="text-gray-600 mt-2">
                  {notaId
                    ? "Edita la publicación existente"
                    : "Crea una nueva publicación completando los siguientes campos"}
                </p>
              </div>

              <div className="flex gap-6 items-start">
                {/* Columna izquierda (chica) */}
                <aside className="w-72 shrink-0">
                  {/* Formato de nota */}
                  <div className="pb-4">
                    <label className="block text-sm font-medium text-gray-800 mb-2">
                      Formato de nota
                    </label>
                    {(() => {
                      const formatoReg = methods.register("formato_nota");
                      return (
                        <select
                          {...formatoReg}
                          onChange={(e) => {
                            // Mantener react-hook-form sincronizado.
                            formatoReg.onChange(e);
                            // Al elegir "recomendacion", agregar automáticamente la
                            // etiqueta "recomendaciones" (la que consume la portada),
                            // para que el editor no tenga que ponerla a mano.
                            const actuales = Array.isArray(watch("etiquetas"))
                              ? watch("etiquetas")
                              : [];
                            if (e.target.value === "recomendacion") {
                              if (!actuales.includes("recomendaciones")) {
                                setValue("etiquetas", [...actuales, "recomendaciones"]);
                              }
                            } else {
                              // Si cambian a otro formato (o lo deseleccionan),
                              // quitar SOLO la etiqueta automática "recomendaciones".
                              // Las demás etiquetas se respetan y no se agrega ninguna.
                              if (actuales.includes("recomendaciones")) {
                                setValue(
                                  "etiquetas",
                                  actuales.filter((t) => t !== "recomendaciones")
                                );
                              }
                            }
                          }}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Selecciona un formato</option>
                          <option value="recomendacion">Recomendación</option>
                          <option value="noticia">Noticia</option>
                          <option value="reflexion">Reflexión</option>
                          <option value="favoritos">Favoritos</option>
                        </select>
                      );
                    })()}
                    <p className="mt-2 text-xs text-gray-600">
                      Noticia sale en la columna Noticias de la sección. Reflexión sale en Ideas. Recomendación sale en Los mejores.
                    </p>
                  </div>
                  <div className="pb-4">
                    <Autor />
                  </div>
                  <div className="pb-4">
                    <TematicaSelector medios={["residente", "vivir-convivir"]} />
                  </div>
                  <div className="pb-4">
                    <NombreRestaurante seccion="etiquetados" />
                  </div>
                  <div className="pb-4">
                    <NombreRestaurante seccion="nombre" />
                  </div>
                  {/* Checkbox para destacar, solo si tipo_nota es Restaurantes */}
                  {(() => {
                    const tipoNota = watch("tiposDeNotaSeleccionadas");
                    const esDestacada = watch("destacada");
                    let textoDestacada = "Marcar como destacada";
                    if (tipoNota === "Restaurantes")
                      textoDestacada = "Marcar como restaurante recomendado";
                    if (tipoNota === "Food & Drink")
                      textoDestacada = "Marcar como platillo icónico";

                    if (
                      tipoNota === "Restaurantes" ||
                      tipoNota === "Food & Drink"
                    ) {
                      return (
                        <div className="pb-4 flex flex-col gap-3">
                          <label className="inline-flex items-center">
                            <input
                              type="checkbox"
                              {...methods.register("destacada")}
                              className="form-checkbox h-5 w-5 text-yellow-500"
                            />
                            <span className="ml-2 text-gray-700 font-medium">
                              {textoDestacada}
                            </span>
                          </label>
                          {esDestacada && (
                            <label className="inline-flex items-center">
                              <input
                                type="checkbox"
                                {...methods.register("destacada_normal")}
                                className="form-checkbox h-5 w-5 text-blue-500"
                              />
                              <span className="ml-2 text-gray-700 font-medium">
                                También mostrar como destacada normal
                              </span>
                            </label>
                          )}
                        </div>
                      );
                    }
                    return null;
                  })()}
                </aside>

                {/* Columna derecha (grande, principal) — todo el contenido actual */}
                <div className="flex-1 min-w-0">
                <AlertaNota
                  postResponse={postResponse}
                  postError={postError}
                  notaId={notaId}
                />

                <div className="pb-4">
                  <Titulo />
                </div>
                <div className="pb-4">
                  <Subtitulo />
                </div>
                <div className="pb-4">
                  <Contenido />
                </div>

                <div className="grid grid-cols-2 gap-4 pb-4">
                  <div className="space-y-4">
                    {!tieneVideo && (
                      <ImagenNotaSelector
                        imagenActual={imagenActual}
                        notaId={notaId}
                        onImagenEliminada={() => setImagenActual(null)}
                      />
                    )}
                    <VideoNotaSelector
                      onSubiendo={setSubiendoVideo}
                      onMiniatura={setMiniaturaVideo}
                    />
                  </div>
                  <InstafotoSelector
                    imagenActual={imagenGuardada}
                    instafotoActual={instafotoActual}
                    notaId={notaId}
                    onInstafotoEliminada={() => setInstafotoActual(null)}
                  />
                </div>

                <CategoriasTipoNotaSelector
                  tipoDeNota={tipoDeNota}
                  secciones={[
                    ...secciones.filter(
                      (s) =>
                        s.seccion !== "Zona" && s.seccion !== "Experiencia",
                    ),
                    ...(secciones.find((s) => s.seccion === "Zona")
                      ? [secciones.find((s) => s.seccion === "Zona")]
                      : []),
                    ...secciones.filter((s) => s.seccion === "Experiencia"),
                  ]}
                  opcionesFoodDrink={opcionesFoodDrink}
                  ocultarTipoNota={false}
                />

                {/* ★ Etiquetas editoriales (curaduría manual de portada).
                    Campo 100% manual: la IA del SEO NO lo toca (eso es smart_tags).
                    El front las consume vía /api/notas/por-etiqueta/:etiqueta */}
                <div className="mb-4">
                  <SmartTagsInput
                    value={watch("etiquetas")}
                    onChange={(tags) => setValue("etiquetas", tags)}
                    hideGenerationButton={true}
                    label="# Etiquetas (curaduría manual)"
                    helpText='Hashtags para controlar a mano qué notas salen en bloques especiales de portada (ej. "5 razones"). Solo aparecen las notas que tengan la etiqueta exacta.'
                    suggestions={etiquetasExistentes}
                  />
                </div>

                {/* Mostrar tipo de nota para usuarios sin permisos específicos */}
                {!tipoNotaUsuario && usuario?.permisos !== "todos" && (
                  <div className="mb-6 pb-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <label className="block text-sm font-medium text-gray-800 mb-2">
                      Tipo de nota:
                    </label>
                    <div className="text-2xl font-bold text-gray-900 bg-white px-4 py-2 rounded-md border border-gray-300">
                      📝 Sin tipo asignado
                    </div>
                  </div>
                )}

                {/* Checkbox para destacada_invitado - solo visible para usuarios con rol invitado */}
                {(usuario?.rol?.toLowerCase() === "invitado" ||
                  usuario?.rol?.toLowerCase() === "invitados" ||
                  usuario?.permisos?.toLowerCase() === "invitado" ||
                  usuario?.permisos?.toLowerCase() === "invitados") && (
                  <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={watch("destacada_invitado") === 1}
                        onChange={(e) => {
                          setValue(
                            "destacada_invitado",
                            e.target.checked ? 1 : 0,
                          );
                        }}
                        className="form-checkbox h-5 w-5 text-yellow-500 rounded border-gray-300 focus:ring-yellow-500"
                      />
                      <span className="ml-2 font-roman font-bold text-gray-700">
                        ⭐ Marcar como nota destacada para invitados
                      </span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                      Las notas destacadas aparecen en secciones especiales del
                      sitio
                    </p>
                  </div>
                )}

                <div className="pb-4">
                  <SlugInput />
                </div>

                <EnlacesCompartirNota notaId={notaId} slug={slugGuardado} fuentes={watch("utm_source")} medios={watch("utm_medium")} />

                <div className="pb-4">
                  <StickersNotaSelector
                    onStickerSelect={(clave) => setValue("sticker", clave)}
                    stickerSeleccionado={watch("sticker")}
                    maxStickers={2}
                  />
                </div>

                <div className="mt-2 text-sm text-gray-700 pb-4 hidden">
                  Sticker seleccionado: {watch("sticker")}
                </div>

                {/* Opciones de publicación */}
                <div className="mb-6 pb-4 p-4 bg-white rounded-lg">
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-yellow-800 mb-3">
                      Opciones de Publicación
                    </label>

                    {faltanCamposObligatorios && (
                      <div className="mb-2 text-red-600 text-sm font-medium">
                        Si quieres publicar llena los campos faltantes:{" "}
                        {camposFaltantes.join(", ")}
                      </div>
                    )}

                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="publicar-ahora"
                          value="publicada"
                          {...methods.register("opcionPublicacion")}
                          className="w-4 h-4 text-yellow-600 bg-white border-yellow-300 focus:ring-yellow-500"
                          disabled={faltanCamposObligatorios}
                        />
                        <label
                          htmlFor="publicar-ahora"
                          className={`text-sm text-yellow-800 cursor-pointer ${
                            faltanCamposObligatorios
                              ? "opacity-50 cursor-not-allowed"
                              : ""
                          }`}
                        >
                          Publicada
                        </label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="programar"
                          value="programar"
                          {...methods.register("opcionPublicacion")}
                          className="w-4 h-4 text-yellow-600 bg-white border-yellow-300 focus:ring-yellow-500"
                          disabled={faltanCamposObligatorios}
                        />
                        <label
                          htmlFor="programar"
                          className={`text-sm text-yellow-800 cursor-pointer ${
                            faltanCamposObligatorios
                              ? "opacity-50 cursor-not-allowed"
                              : ""
                          }`}
                        >
                          Programar
                        </label>
                      </div>

                      <div className="ml-6 space-y-2">
                        <label
                          htmlFor="fecha-programada"
                          className="block text-xs text-yellow-700"
                        >
                          Fecha y hora de publicación
                        </label>
                        <input
                          id="fecha-programada"
                          type="datetime-local"
                          {...methods.register("fechaProgramada")}
                          className="w-full max-w-xs px-3 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-yellow-500 disabled:bg-yellow-100 disabled:cursor-not-allowed"
                          disabled={watch("opcionPublicacion") !== "programar"}
                          required={watch("opcionPublicacion") === "programar"}
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="borrador"
                          value="borrador"
                          {...methods.register("opcionPublicacion")}
                          className="w-4 h-4 text-yellow-600 bg-white border-yellow-300 focus:ring-yellow-500"
                          disabled={faltanCamposObligatorios}
                        />
                        <label
                          htmlFor="borrador"
                          className="text-sm text-yellow-800 cursor-pointer"
                        >
                          Borrador
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Botón para eliminar la nota */}
                {notaId && (
                  <div className="flex justify-end pb-4">
                    <button
                      type="button"
                      onClick={eliminarNota}
                      disabled={eliminando}
                      className={`px-4 py-2 text-sm font-medium rounded-lg ${
                        eliminando
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                          : "bg-red-600 text-white hover:bg-red-700"
                      }`}
                    >
                      {eliminando ? "Eliminando..." : "Eliminar Nota"}
                    </button>
                  </div>
                )}

                <div className="flex w-full gap-5 pb-8 mb-8 border-b-2 border-black/50">
                  <BotonSubmitNota
                    isPosting={isPosting}
                    notaId={notaId}
                    guardarComo="actualizada"
                    onClick={submitActualizada}
                    disabled={isPosting || subiendoVideo}
                  />

                  <BotonSubmitNota
                    isPosting={isPosting}
                    notaId={notaId}
                    guardarComo="cambios"
                    onClick={submitCambios}
                    disabled={isPosting || subiendoVideo}
                  />
                </div>

                {/* Smart Tags (IA) - Solo para usuarios con permisos */}
                {(usuario?.permisos === "todos" ||
                  usuario?.rol?.toLowerCase() === "residente") && (
                  <div className="mb-6">
                    <SmartTagsInput
                      value={watch("smart_tags")}
                      onChange={(tags) => setValue("smart_tags", tags)}
                      onGenerateAI={handleGenerateAI} // Fallback, but hidden
                      isGenerating={geminiLoading}
                      hideGenerationButton={true}
                    />
                  </div>
                )}

                {/* Sección SEO Metadata */}
                <div className="mb-6 pb-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-4">
                    <h3 className="text-lg font-bold text-gray-800">
                      SEO Metadata (Opcional)
                    </h3>
                    <div className="group relative inline-block">
                      <span className="cursor-help text-blue-600 hover:text-blue-800 text-lg font-bold">
                        ⓘ
                      </span>
                      <div className="invisible group-hover:visible absolute z-10 w-72 p-3 mt-2 text-sm text-white bg-gray-900 rounded-lg shadow-lg -left-32">
                        <p className="font-bold mb-1">¿Qué es SEO?</p>
                        <p>
                          SEO son técnicas para que tu contenido aparezca en los
                          primeros resultados de Google. Completa estos campos
                          para mejorar tu visibilidad en buscadores.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <label className="block text-sm font-medium text-gray-700">
                          Texto Alt de Imagen
                        </label>
                        <div className="group relative inline-block">
                          <span className="cursor-help text-blue-600 hover:text-blue-800">
                            ?
                          </span>
                          <div className="invisible group-hover:visible absolute z-10 w-64 p-2 text-xs text-white bg-gray-900 rounded-lg shadow-lg left-0">
                            Descripción de la imagen para personas con
                            discapacidad visual y buscadores. Mejora la
                            accesibilidad y el SEO.
                          </div>
                        </div>
                      </div>
                      <input
                        type="text"
                        {...methods.register("seo_alt_text")}
                        placeholder="Descripción para buscadores"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <label className="block text-sm font-medium text-gray-700">
                          Título SEO
                        </label>
                        <div className="group relative inline-block">
                          <span className="cursor-help text-blue-600 hover:text-blue-800">
                            ?
                          </span>
                          <div className="invisible group-hover:visible absolute z-10 w-64 p-2 text-xs text-white bg-gray-900 rounded-lg shadow-lg left-0">
                            Título que aparece en la pestaña del navegador y en
                            resultados de Google. Incluye palabras clave
                            importantes (máx. 60 caracteres).
                          </div>
                        </div>
                      </div>
                      <input
                        type="text"
                        {...methods.register("seo_title")}
                        placeholder="Título optimizado para Google"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <label className="block text-sm font-medium text-gray-700">
                          Palabra Clave
                        </label>
                        <div className="group relative inline-block">
                          <span className="cursor-help text-blue-600 hover:text-blue-800">
                            ?
                          </span>
                          <div className="invisible group-hover:visible absolute z-10 w-64 p-2 text-xs text-white bg-gray-900 rounded-lg shadow-lg left-0">
                            La palabra o frase principal por la que quieres que
                            encuentren tu contenido en Google. Ejemplo:
                            "restaurante italiano monterrey".
                          </div>
                        </div>
                      </div>
                      <input
                        type="text"
                        {...methods.register("seo_keyword")}
                        placeholder="Keyword principal"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <label className="block text-sm font-medium text-gray-700">
                          Meta Descripción
                        </label>
                        <div className="group relative inline-block">
                          <span className="cursor-help text-blue-600 hover:text-blue-800">
                            ?
                          </span>
                          <div className="invisible group-hover:visible absolute z-10 w-64 p-2 text-xs text-white bg-gray-900 rounded-lg shadow-lg left-0">
                            Resumen que aparece bajo el título en Google.
                            Convence a las personas de hacer clic (máx. 155
                            caracteres).
                          </div>
                        </div>
                      </div>
                      <textarea
                        {...methods.register("meta_description")}
                        rows={3}
                        placeholder="Resumen corto para resultados de búsqueda"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                      />
                    </div>
                  </div>
                </div>

                {/* Botón para optimizar con IA - Solo para usuarios con permisos */}
                {(usuario?.permisos === "todos" ||
                  usuario?.rol?.toLowerCase() === "residente") && (
                  <div className="mb-6 pb-4">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!titulo || !contenido) {
                          alert(
                            "Necesitas al menos un título y contenido para optimizar con IA",
                          );
                          return;
                        }

                        try {
                          const optimizado = await optimizarNota({
                            titulo,
                            subtitulo,
                            descripcion: contenido,
                            autor,
                            tipo_nota:
                              watch("tiposDeNotaSeleccionadas") || tipoNotaUsuario,
                            nombre_restaurante: nombreRestaurante,
                          });

                          setSeoOptimizado(optimizado);
                          setShowSEOComparison(true);
                        } catch (error) {
                          console.error("Error:", error);
                          alert(
                            "Error al optimizar con IA: " + error.message,
                          );
                        }
                      }}
                      disabled={geminiLoading || !titulo || !contenido}
                      className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-4 px-6 rounded-lg shadow-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      <FaRobot className="text-2xl" />
                      <span className="text-lg">
                        {geminiLoading
                          ? "Optimizando con Gemini..."
                          : "Optimizar Contenido y SEO con Gemini"}
                      </span>
                    </button>
                    <p className="text-sm text-gray-500 mt-2 text-center">
                      La IA mejorará tu título, subtítulo, descripción, campos
                      SEO y generará Smart Tags automáticamente
                    </p>
                  </div>
                )}
                </div>
              </div>
            </div>
          </form>
        </FormProvider>
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          📱 Vista previa de tu nota
        </h2>

        {titulo || subtitulo || autor || contenido || imagen || instafoto ? (
          <div className="flex justify-center">
            <div className="flex w-[680px]">
              <div className="w-full">
                <DetallePost
                  post={{
                    titulo,
                    subtitulo,
                    autor,
                    descripcion: contenido,
                    imagen: imagenPreview,
                    tipo_nota: tipoNotaSeleccionada,
                    nombre_restaurante: watch("nombre_restaurante"),
                    fecha: fechaActual,
                  }}
                  sinFecha={false}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className=" shadow-lg border border-gray-200 p-6 text-center text-gray-500">
            <p>Comienza a escribir para ver la vista previa de tu nota</p>
          </div>
        )}
      </div>

      {/* Modal de comparación SEO */}
      {showSEOComparison && seoOptimizado && (
        <SEOComparison
          original={{
            titulo,
            subtitulo,
            descripcion: contenido,
            seo_title: watch("seo_title"),
            seo_keyword: watch("seo_keyword"),
            meta_description: watch("meta_description"),
            seo_alt_text: watch("seo_alt_text"),
            smart_tags: watch("smart_tags"),
          }}
          optimizado={seoOptimizado}
          onSelect={(camposSeleccionados) => {
            // Aplicar solo los campos que el usuario seleccionó
            if (camposSeleccionados.titulo)
              setValue("titulo", seoOptimizado.titulo);
            if (camposSeleccionados.subtitulo)
              setValue("subtitulo", seoOptimizado.subtitulo);
            if (camposSeleccionados.descripcion)
              setValue("contenido", seoOptimizado.descripcion);
            if (camposSeleccionados.seo_title)
              setValue("seo_title", seoOptimizado.seo_title);
            if (camposSeleccionados.seo_keyword)
              setValue("seo_keyword", seoOptimizado.seo_keyword);
            if (camposSeleccionados.meta_description)
              setValue("meta_description", seoOptimizado.meta_description);
            if (camposSeleccionados.seo_alt_text)
              setValue("seo_alt_text", seoOptimizado.seo_alt_text);
            if (camposSeleccionados.smart_tags)
              setValue("smart_tags", seoOptimizado.smart_tags);
            setShowSEOComparison(false);
          }}
          onClose={() => setShowSEOComparison(false)}
          tipo="nota"
        />
      )}
    </div>
  );
};

export default FormMainResidente;
