import { useEffect, useState, useRef, lazy, Suspense, useCallback, cloneElement, isValidElement } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../../../Context";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { notasTodasGet } from "../../../api/notasCompletasGet";
import { notaDelete } from "../../../api/notaDelete";
import { restaurantesBasicosGet } from "../../../api/restaurantesBasicosGet";
import { FaUser, FaStore, FaStar, FaMagnifyingGlass, FaCalendarDays, FaChartLine, FaEllipsis, FaHouse } from "react-icons/fa6";
import ResponsiveImg from "../../../ResponsiveImg";
import SinNotas from "./componentesListaNotas/SinNotas";
import ErrorNotas from "./componentesListaNotas/ErrorNotas";
import NotaCard from "./componentesListaNotas/NotaCard";
import PaginacionNotas from "./componentesListaNotas/PaginacionNotas";
import { useTotalesInicio, useTotalesNotas } from "./useTotalesNotas";
import { CIUDADES_TEXAS, conEtiquetaDeCiudad, notasTexasPorCiudad } from "./notasTexas";
import { RiQuestionnaireFill } from "react-icons/ri";
import { IoMdPlay } from "react-icons/io";
import { FaBookOpen } from "react-icons/fa";
import { FaUpload } from "react-icons/fa";
import { FaLightbulb } from "react-icons/fa";
import { FaUtensils } from "react-icons/fa";
import { GoNote } from "react-icons/go";
import { IoNewspaper, IoStorefront, IoStatsChart } from "react-icons/io5";
import { FaTicketSimple } from "react-icons/fa6";
import { RiStickyNoteFill } from "react-icons/ri";
import { MdAdminPanelSettings, MdEmail, MdCampaign } from "react-icons/md"; // Added icon for admin codes
import MenuIcon from "@mui/icons-material/Menu";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Fade from "@mui/material/Fade";

import FiltroEstadoNota from "./FiltroEstadoNota";
import FiltroTipoCliente from "./FiltroTipoCliente";
import FiltroFormatoNota from "./FiltroFormatoNota";
import FiltroAutor from "./FiltroAutor";
import FiltroFechas from "./FiltroFechas";
import FiltroVistas from "./FiltroVistas";
import SearchNotasLocal from "./SearchNotasLocal";
import DashboardSidebar from "./DashboardSidebar";
import AyudaDashboard from "./AyudaDashboard";
import SelectorMarcasNotas, { MARCAS_NOTAS, MARCAS_NOTAS_IDS } from "./SelectorMarcasNotas";
import { CATEGORIAS as CATEGORIAS_VIVIR, FORMATOS as FORMATOS_VIVIR } from "../../../eventos-colaboradores/ListaEventosColaboradores";

const PreguntasSemanales = lazy(() => import("./componentesPrincipales/PreguntasSemanales.jsx"));
const BannersDashboard = lazy(() => import("../banners/BannersDashboard.jsx"));
const SubidorGeneral = lazy(() => import("../subidor/SubidorGeneral.jsx"));
const VideosDashboard = lazy(() => import("./VideosDashboard.jsx"));
const InfografiaForm = lazy(() => import("../../infografia/InfografiaForm.jsx"));
const ComunidadAutores = lazy(() => import("../../Comunidad/ComunidadAutores.jsx"));
const ListaNotasUsuarios = lazy(() => import("./ListaNotasUsuarios.jsx"));
const ListaTickets = lazy(() => import("./ListaTickets"));
const FormularioReceta = lazy(() => import("./FormularioReceta"));
const ListaRecetas = lazy(() => import("./ListaRecetas"));
const ListaBlogsColaborador = lazy(() => import("./ListaBlogsColaborador.jsx"));
const NoticiasAdmin = lazy(() => import("../NoticiasAdmin.jsx"));
const ClientesVetados = lazy(() => import("../ClientesVetados.jsx"));
const MenuColaboradoresDashboard = lazy(() => import("./MenuColaboradoresDashboard.jsx"));
const TodoB2b = lazy(() => import("./TodoB2b.jsx"));
const UsuariosB2BPanel = lazy(() => import("./UsuariosB2BPanel.jsx"));
const CitasB2B = lazy(() => import("./CitasB2B.jsx"));
const MetricasB2B = lazy(() => import("./MetricasB2B.jsx"));
const BannersClientesDashboard = lazy(() =>
  import("../../B2B/BannersClientesDashboard.jsx"),
);
const ChatbotPanel = lazy(() => import("../../ChatbotAudit/ChatbotPanel.jsx"));
const BuscadorDashboard = lazy(() => import("../../Admin/BuscadorDashboard.jsx"));
const CampanasNewsletter = lazy(() => import("../../Newsletter/CampanasNewsletter.jsx"));
const ListaMediainc = lazy(() => import("../../../mediainc/ListaMediainc.jsx"));
const TematicasDashboard = lazy(() => import("./TematicasDashboard.jsx"));
const CentroNoticiasDashboard = lazy(() => import("./CentroNoticiasDashboard.jsx"));
const CentroEntrevistasDashboard = lazy(() => import("./CentroEntrevistasDashboard.jsx"));
const ListaEventos = lazy(() => import("../../../eventos/ListaEventos.jsx"));
const EventoMain = lazy(() => import("../../../eventos/EventoMain.jsx"));
const ListaNotasVivir = lazy(() => import("./ListaNotasVivir.jsx"));
const ListaEventosColaboradores = lazy(() =>
  import("../../../eventos-colaboradores/ListaEventosColaboradores.jsx"),
);
const GestionCodigos = lazy(() => import("../../Admin/GestionCodigos.jsx"));
const ReportesCorreosMicrositios = lazy(() =>
  import("../../Newsletter/ReportesCorreosMicrositios.jsx"),
);
const ListaProveedoresEventos = lazy(() =>
  import("../../../formulario-proveedores-eventos/ListaProveedoresEventos.jsx"),
);
const FormularioMain = lazy(() =>
  import("../../../formulario100estrellas/FormularioMain.jsx"),
);

const ETIQUETA_SUR_DE_TEXAS = "sur de texas";
const TIPO_NOTA_B2B = "B2B";
// Mismos filtros base que buildFiltros, para el total que sale arriba de cada logo
const FILTROS_TOTAL_POR_MARCA = {
  comer: { excluir_etiqueta: ETIQUETA_SUR_DE_TEXAS },
  texas: { etiqueta: ETIQUETA_SUR_DE_TEXAS },
  b2b: { tipo_nota: TIPO_NOTA_B2B },
};
const TIPOS_VIVIR = [
  { value: "", label: "Todos los tipos de nota" },
  ...CATEGORIAS_VIVIR.map(([value, label]) => ({ value, label })),
];
const TIPOS_TEXAS = [
  { value: "", label: "Todas las ciudades" },
  ...CIUDADES_TEXAS.map(({ slug, nombre }) => ({ value: slug, label: nombre })),
];
const GENEROS_VIVIR = [
  { value: "", label: "Todos los géneros" },
  ...FORMATOS_VIVIR.filter(([value]) => value !== "evento_destacado").map(([value, label]) => ({ value, label })),
];
const NUEVA_NOTA_POR_MARCA = {
  comer: "/dashboard/nota/nueva",
  texas: "/dashboard-sur-de-texas/notas/nueva",
  vivir: "/dashboard-vivir-convivir/notas/nueva",
  b2b: "/dashboard/nota/nueva?tipo=B2B",
};


// Componente de fallback para lazy loading
const LazyFallback = () => (
  <div className="flex justify-center items-center py-12">
    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
    <span className="ml-3 text-gray-500">Cargando...</span>
  </div>
);

const _notasCache = new Map();
const _notasCacheTime = new Map();
const NOTAS_TTL = 10 * 60 * 1000;
const _isNotasCacheValid = (key) => {
  const t = _notasCacheTime.get(key);
  return !!(t && Date.now() - t < NOTAS_TTL);
};

const mapeoPermisosATipoNota = {
  "mama-de-rocco": "Mamá de Rocco",
  "barrio-antiguo": "Barrio Antiguo",
};

// Helper para verificar si una nota está destacada
const esDestacada = (nota) => {
  const destacada = nota.destacada === true || nota.destacada === 1 || nota.destacada === "1";
  const destacadaInvitado = nota.destacada_invitado === true || nota.destacada_invitado === 1 || nota.destacada_invitado === "1";
  return destacada || destacadaInvitado;
};

const VISTAS_SUPERADMIN = ["usuarios", "todob2b", "usuarios_b2b", "citas_b2b", "metricas_b2b", "banners_clientes", "trebol21", "chatbot"];
const CLAVES_MICROSITIOS = ["proveedores_eventos", "mis_restaurantes", "restaurante_link"];
const CLAVES_AGENDA = ["eventos_vc"];
const CLAVES_DESCUENTOS = ["cupones"];
// Vista de la revista digital de cada marca
const REVISTA_POR_MARCA = { comer: "tematicas", vivir: "revista_vc" };
const CLAVES_REVISTA = Object.values(REVISTA_POR_MARCA);

// Newsletter: el banner y las campañas viven en la misma pantalla; los correos se separan por marca (?marca=)
const CLAVES_NEWSLETTER = ["newsletter", "correos"];
const MARCAS_NEWSLETTER = MARCAS_NOTAS.filter(({ id }) => id === "comer" || id === "vivir");
// Noticias y Entrevistas (lo que llega de clientes) viven en "Contenidos de clientes".
const CLAVES_CONTENIDOS_CLIENTES = ["centro", "entrevistas"];
const CLAVES_OTROS = [
  "banners",
  "subidor",
  "videos",
  "ednl",
  "buscador",
  "descargas_b2c",
  "mediainc",
];

const ListaNotas = () => {
  const { token, usuario, saveToken, saveUsuario } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [notas, setNotas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [eliminando, setEliminando] = useState(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  // Al entrar al dashboard se abre General, vacío. La sección elegida se recuerda solo en esta pestaña.
  // Vista que corresponde a una URL sin ?vista= (depende solo del rol).
  const vistaSinUrl = () => {
    if (usuario?.rol === "vendedor" || usuario?.rol === "b2b") return "mis_restaurantes";
    if (usuario?.rol === "colaborador") return "notas";
    return "general";
  };
  const getDefaultView = () => {
    if (usuario?.rol === "vendedor" || usuario?.rol === "b2b") return "mis_restaurantes";
    if (usuario?.rol === "colaborador") return "notas";
    try {
      const guardada = sessionStorage.getItem("residente_dashboard_vista");
      if (guardada) return guardada;
    } catch {
      /* sessionStorage no disponible */
    }
    return "general";
  };

  // La URL (?vista=) manda: así los enlaces y los botones atrás/adelante del navegador funcionan.
  const [vistaActiva, setVistaActivaInternal] = useState(() => searchParams.get("vista") || getDefaultView());

  // Switch del header: v2 (menú lateral) activado por defecto; v1 = tarjetas + Volver
  const [menuV2, setMenuV2] = useState(() => {
    try {
      return localStorage.getItem("dashboard_menu_v2") !== "0";
    } catch {
      return true;
    }
  });
  const alternarMenuV2 = () => {
    setMenuV2((actual) => {
      const nuevo = !actual;
      try {
        localStorage.setItem("dashboard_menu_v2", nuevo ? "1" : "0");
      } catch {
        /* sin localStorage: solo se pierde la preferencia */
      }
      return nuevo;
    });
  };

  // Actualizar vista si cambia el usuario (por si el login se completa después del mount)
  useEffect(() => {
    if (!searchParams.get("vista") && (usuario?.rol === "vendedor" || usuario?.rol === "b2b")) {
      setVistaActivaInternal("mis_restaurantes");
    }
  }, [usuario, searchParams]);

  // Cambia la sección en pantalla y la recuerda en esta pestaña (sin tocar la URL)
  const aplicarVista = (vista) => {
    setVistaActivaInternal(vista || "general");
    try {
      if (!vista || vista === "general") sessionStorage.removeItem("residente_dashboard_vista");
      else sessionStorage.setItem("residente_dashboard_vista", vista);
    } catch {
      /* sessionStorage no disponible */
    }
  };
  // Función para cambiar vistaActiva y actualizar URL.
  // Un clic del usuario añade una entrada al historial (así funciona "atrás");
  // las redirecciones automáticas usan { replace: true } para no atrapar al usuario.
  const setVistaActiva = (vista, { replace } = {}) => {
    aplicarVista(vista);
    // Pasar de una sección a otra (pestañas, botones, menú lateral) reemplaza la entrada del historial:
    // "atrás" lleva al inicio del dashboard (tarjetas / Home), no a la sección anterior.
    if (replace === undefined) replace = vistaActiva !== "general" && !!vista && vista !== "general";
    const newParams = new URLSearchParams(searchParams);
    if (!vista || vista === "general") newParams.delete("vista");
    else newParams.set("vista", vista);
    setSearchParams(newParams, { replace });
  };

  // Botones atrás/adelante del navegador: cuando ?vista= cambia en la URL, la pantalla lo sigue.
  const ultimaVistaUrl = useRef(searchParams.get("vista"));
  useEffect(() => {
    const v = searchParams.get("vista");
    if (v === ultimaVistaUrl.current) return;
    ultimaVistaUrl.current = v;
    aplicarVista(v || vistaSinUrl());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Si la sección vino de lo recordado en la pestaña, la URL la refleja (sin añadir entrada al historial).
  useEffect(() => {
    if (!searchParams.get("vista") && vistaActiva !== vistaSinUrl()) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("vista", vistaActiva);
      setSearchParams(newParams, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [estado, setEstado] = useState("");
  const [tipoCliente, setTipoCliente] = useState("");
  const [formatoNota, setFormatoNota] = useState("");
  const [autor, setAutor] = useState("");
  // En Sur de Texas el "Tipo de nota" es la ciudad
  const [ciudadTexas, setCiudadTexas] = useState("");
  // Vivir & Convivir tiene sus propias categorías, géneros y autores
  const [tipoVivir, setTipoVivir] = useState("");
  const [generoVivir, setGeneroVivir] = useState("");
  const [autorVivir, setAutorVivir] = useState("");
  const [autoresVivir, setAutoresVivir] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [fechaRange, setFechaRange] = useState({ desde: "", hasta: "" });
  const [vistas, setVistas] = useState("");
  const [ordenVistas, setOrdenVistas] = useState("");
  const [anchorEl, setAnchorEl] = useState(null);
  const [recetaKey, setRecetaKey] = useState(0);
  const [mostrarFormularioReceta, setMostrarFormularioReceta] = useState(false);
  const [recetaEditando, setRecetaEditando] = useState(null);
  const [recargarListaRecetas, setRecargarListaRecetas] = useState(0);

  // Estado para los restaurantes del vendedor
  const [restaurantesVendedor, setRestaurantesVendedor] = useState([]);

  // Efecto para obtener los restaurantes del vendedor
  useEffect(() => {
    if (usuario?.rol?.toLowerCase() === "vendedor" && token) {
      restaurantesBasicosGet()
        .then(data => {
          if (data && Array.isArray(data)) {
            setRestaurantesVendedor(data);
          }
        })
        .catch(err => console.error("Error fetching vendor restaurants:", err));
    }
  }, [usuario, token]);

  // Estados para permisos de invitado
  const [permisosInvitado, setPermisosInvitado] = useState({
    permiso_notas: true,
    permiso_recetas: true,
    cargando: true,
  });

  // Estado para mostrar credenciales de nuevo usuario
  const [credencialesNuevas, setCredencialesNuevas] = useState(null);

  // Verificar si hay credenciales nuevas en sessionStorage
  useEffect(() => {
    const credencialesGuardadas = sessionStorage.getItem("credenciales_nuevas");
    if (credencialesGuardadas) {
      try {
        const datos = JSON.parse(credencialesGuardadas);
        setCredencialesNuevas(datos);
      } catch (e) {
        console.error("Error parseando credenciales:", e);
      }
    }
  }, []);

  // Función para cerrar el banner de credenciales
  const cerrarBannerCredenciales = () => {
    sessionStorage.removeItem("credenciales_nuevas");
    setCredencialesNuevas(null);
  };

  // Leer página inicial de URL
  const paginaInicial = parseInt(searchParams.get("pageNotas")) || 1;

  // Estados para paginación del servidor
  const [paginaActual, setPaginaActualInternal] = useState(paginaInicial);
  // Últimos valores, para los setters que se guardan en useCallback (ver setPaginaActual)
  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;
  const paginaActualRef = useRef(paginaActual);
  paginaActualRef.current = paginaActual;
  const [totalNotas, setTotalNotas] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const notasPorPagina = 15;

  const marcaInicial = () => {
    const m = searchParams.get("marca");
    return MARCAS_NOTAS_IDS.includes(m) ? m : "comer";
  };
  const [marcaNotas, setMarcaNotasInternal] = useState(marcaInicial);
  const veMarcasNotas = !["colaborador", "vendedor", "b2b"].includes(usuario?.rol);
  const [totalesNotas, recargarTotalesNotas] = useTotalesNotas(
    token,
    veMarcasNotas && vistaActiva === "notas",
    FILTROS_TOTAL_POR_MARCA,
  );
  const totalesInicio = useTotalesInicio(token, veMarcasNotas && vistaActiva === "general");

  // Atrás/adelante del navegador: marca y página de Notas también siguen a la URL.
  const ultimaMarcaUrl = useRef(searchParams.get("marca"));
  const ultimaPaginaUrl = useRef(searchParams.get("pageNotas"));
  useEffect(() => {
    const m = searchParams.get("marca");
    if (m !== ultimaMarcaUrl.current) {
      ultimaMarcaUrl.current = m;
      setMarcaNotasInternal(MARCAS_NOTAS_IDS.includes(m) ? m : "comer");
    }
    const pagina = searchParams.get("pageNotas");
    if (pagina !== ultimaPaginaUrl.current) {
      ultimaPaginaUrl.current = pagina;
      setPaginaActualInternal(parseInt(pagina) || 1);
    }
  }, [searchParams]);

  const setMarcaNotas = useCallback(
    (marca) => {
      if (!MARCAS_NOTAS_IDS.includes(marca)) return;
      setMarcaNotasInternal(marca);
      const newParams = new URLSearchParams(searchParamsRef.current);
      if (marca === "comer") {
        newParams.delete("marca");
      } else {
        newParams.set("marca", marca);
      }
      newParams.delete("pageNotas");
      setSearchParams(newParams, { replace: true });
      setPaginaActualInternal(1);
    },
    [setSearchParams],
  );

  // Función para cambiar página y actualizar URL.
  // Los filtros (buscador, estado, autor…) guardan este setter en useCallback(..., []),
  // así que sus searchParams y paginaActual serían los del primer render. Por eso la URL y
  // la página se leen de refs: con la copia vieja se perdía ?vista= y al escribir en el
  // buscador te regresaba al inicio del dashboard. (El `prev` de setSearchParams no sirve:
  // en react-router 7 también es el del render en que se creó el setter.)
  const setPaginaActual = useCallback((pagina) => {
    const nuevaPagina = typeof pagina === 'function' ? pagina(paginaActualRef.current) : pagina;
    setPaginaActualInternal(nuevaPagina);

    // Actualizar URL manteniendo otros params
    const newParams = new URLSearchParams(searchParamsRef.current);
    if (nuevaPagina === 1) {
      newParams.delete("pageNotas");
    } else {
      newParams.set("pageNotas", nuevaPagina.toString());
    }
    setSearchParams(newParams, { replace: true });
  }, [setSearchParams]);


  // Función para generar clave de caché
  const getCacheKey = useCallback((page, filtros) => {
    return `${page}-${JSON.stringify(filtros)}`;
  }, []);

  //
  useEffect(() => {
    // Si hay un error 403 o 401, verificar si es por permisos limitados
    if (error && (error.status === 403 || error.status === 401)) {
      const rolUsuario = usuario?.rol?.toLowerCase();
      // Si el usuario es "invitado" o tiene permisos limitados, NO limpiar la sesión
      // Esto permite que el usuario pueda ver el dashboard y crear notas/recetas
      if (
        rolUsuario === "invitado" ||
        (usuario?.permisos && usuario.permisos !== "todos")
      ) {
        // Mantener la sesión activa, solo mostrar el error
        return;
      }
      // Para otros casos (token expirado, etc.), limpiar sesión y redirigir
      saveToken(null);
      saveUsuario(null);
      navigate(`/registro`, { replace: true });
      return;
    }

    // Redirect B2B users to their dashboard
    if (usuario?.rol === "b2b") {
      navigate("/dashboardb2b", { replace: true });
      return;
    }

    // Redirect clientes media a su portal
    if (usuario?.rol?.toLowerCase() === "cliente_media") {
      navigate("/dashboard-cliente", { replace: true });
      return;
    }

    if (!token || !usuario) {
      navigate(`/registro`, { replace: true });
    }
  }, [token, usuario, error, saveToken, saveUsuario, location, navigate]);

  // Verificar permisos de invitado usando la API
  useEffect(() => {
    const verificarPermisosInvitado = async () => {
      // Solo verificar si el rol es "invitado"
      if (usuario?.rol?.toLowerCase() !== "invitado") {
        setPermisosInvitado({
          permiso_notas: true,
          permiso_recetas: true,
          cargando: false,
        });
        return;
      }

      // Obtener el permiso del usuario (puede estar en localStorage o en usuario.permisos)
      const permisoUsuario =
        usuario?.permisos || localStorage.getItem("permisos");

      if (!permisoUsuario) {
        setPermisosInvitado({
          permiso_notas: false,
          permiso_recetas: false,
          cargando: false,
        });
        return;
      }

      try {
        const response = await fetch(
          `https://admin.residente.mx/api/invitados/permiso/${encodeURIComponent(
            permisoUsuario
          )}`
        );

        if (response.ok) {
          const data = await response.json();
          setPermisosInvitado({
            permiso_notas: data.permiso_notas === 1,
            permiso_recetas: data.permiso_recetas === 1,
            cargando: false,
          });
        } else {
          setPermisosInvitado({
            permiso_notas: false,
            permiso_recetas: false,
            cargando: false,
          });
        }
      } catch (error) {
        setPermisosInvitado({

          permiso_notas: false,
          permiso_recetas: false,
          cargando: false,
        });
      }
    };

    verificarPermisosInvitado();
  }, [usuario]);

  // Construir filtros actuales
  const buildFiltros = useCallback(() => {
    const filtros = {};
    if (estado) filtros.estatus = estado;
    if (autor) filtros.autor = autor;
    if (tipoCliente && marcaNotas === "comer") {
      const tipoNotaEsperado = mapeoPermisosATipoNota[tipoCliente] || tipoCliente;
      filtros.tipo_nota = tipoNotaEsperado;
    }
    if (formatoNota) filtros.formato_nota = formatoNota;
    if (searchTerm?.trim()) {
      filtros.q = searchTerm.trim();
    }
    if (fechaRange.desde) filtros.fecha_desde = fechaRange.desde;
    if (fechaRange.hasta) filtros.fecha_hasta = fechaRange.hasta;
    if (vistas) filtros.vistas = vistas;
    if (ordenVistas) filtros.orden = ordenVistas;
    if (marcaNotas === "texas") {
      filtros.etiqueta = ETIQUETA_SUR_DE_TEXAS;
    } else if (marcaNotas === "comer") {
      filtros.excluir_etiqueta = ETIQUETA_SUR_DE_TEXAS;
    } else if (marcaNotas === "b2b") {
      // B2B no es etiqueta sino tipo de nota: manda sobre el filtro "Tipo de nota" (ahí se esconde)
      filtros.tipo_nota = TIPO_NOTA_B2B;
    }
    return filtros;
  }, [estado, autor, tipoCliente, formatoNota, searchTerm, fechaRange, vistas, ordenVistas, marcaNotas]);

  const fetchTodasLasNotas = async (usarCache = true) => {
    // Vivir y Convivir usa otra API / componente; no cargar notas de Residente.
    if (marcaNotas === "vivir") {
      setNotas([]);
      setTotalNotas(0);
      setTotalPaginas(0);
      setCargando(false);
      setError(null);
      return;
    }

    setCargando(true);
    setError(null);
    try {
      if (!token) {
        throw new Error("No hay token de autenticación");
      }

      // Verificar permisos ANTES de hacer la llamada a la API
      // El backend requiere rol "residente" para acceder a /api/notas/todas
      // Si el usuario es "invitado" o tiene permisos limitados, no intentar la llamada
      const rolUsuario = usuario?.rol?.toLowerCase();
      const permisosUsuario = usuario?.permisos;

      if (
        rolUsuario !== "invitado" &&
        rolUsuario !== "residente" &&
        permisosUsuario !== "todos" &&
        permisosUsuario !== "todo"
      ) {
        // Usuario sin permisos para ver todas las notas
        // Mostrar mensaje pero permitir que use el dashboard para crear notas/recetas
        setError({
          message:
            "No tienes permisos para ver todas las notas, pero puedes crear nuevas notas y recetas usando los botones del menú.",
          status: 403,
        });
        setNotas([]);
        setCargando(false);
        return; // Salir sin hacer la llamada a la API
      }

      // Construir filtros para la API
      const filtros = buildFiltros();
      const ciudad = marcaNotas === "texas" ? ciudadTexas : "";
      const cacheKey = getCacheKey(paginaActual, ciudad ? { ...filtros, ciudad } : filtros);

      // Si está en caché y podemos usarla, retornar inmediatamente
      if (usarCache && _isNotasCacheValid(cacheKey)) {
        const cached = _notasCache.get(cacheKey);
        setNotas(cached.notas);
        setTotalNotas(cached.total);
        setTotalPaginas(cached.totalPages);
        setCargando(false);
        return cached;
      }

      // Cargar notas con paginación del servidor
      const data = ciudad
        ? await notasTexasPorCiudad(token, paginaActual, notasPorPagina, filtros, ciudad)
        : await notasTodasGet(token, paginaActual, notasPorPagina, "", filtros);

      // Validar respuesta del servidor
      if (!data) {
        throw new Error("El servidor no devolvió datos");
      }

      if (!Array.isArray(data.notas)) {
        throw new Error("Formato de respuesta inválido del servidor");
      }

      // FILTRAR NOTAS POR USUARIO/CLIENTE
      let notasFiltradas = data.notas;

      // Si el usuario NO es admin (todos), filtrar por tipo_nota
      if (usuario?.permisos !== "todos" && usuario?.permisos !== "todo") {
        const permisoUsuario = usuario.permisos || "";
        const permisoNormalizado = permisoUsuario
          .replace(/-/g, " ")
          .toLowerCase();
        const permisoSinEspacios = permisoUsuario
          .replace(/-/g, "")
          .toLowerCase();

        notasFiltradas = data.notas.filter((nota) => {
          const tipoNota = (nota.tipo_nota || "").toLowerCase();
          const tipoNota2 = (nota.tipo_nota2 || "").toLowerCase();

          // Verificar si coincide con tipo_nota o tipo_nota2
          return (
            tipoNota.includes(permisoNormalizado) ||
            tipoNota2.includes(permisoNormalizado) ||
            tipoNota.includes(permisoSinEspacios) ||
            tipoNota2.includes(permisoSinEspacios) ||
            tipoNota.includes(permisoUsuario.toLowerCase()) ||
            tipoNota2.includes(permisoUsuario.toLowerCase())
          );
        });
      }


      if (marcaNotas === "texas") notasFiltradas = await conEtiquetaDeCiudad(notasFiltradas);

      // Guardar en caché
      const resultadoCache = {
        notas: notasFiltradas,
        total: data.total || notasFiltradas.length,
        totalPages: data.totalPages || Math.ceil((data.total || notasFiltradas.length) / notasPorPagina)
      };
      _notasCache.set(cacheKey, resultadoCache);
      _notasCacheTime.set(cacheKey, Date.now());

      setNotas(notasFiltradas);
      setTotalNotas(resultadoCache.total);
      setTotalPaginas(resultadoCache.totalPages);

      return resultadoCache;
    } catch (err) {
      console.error("Error detallado:", err);
      console.error("Mensaje del error:", err.message);
      console.error("Status del error:", err.status);
      console.error("Stack trace:", err.stack);

      // Manejo específico de errores 403
      if (err.status === 403) {
        console.error(
          "Error 403: Acceso denegado. Verificar permisos del usuario o token expirado"
        );

        // Si el usuario es "invitado" o tiene permisos limitados, mostrar mensaje pero mantener sesión
        // Esto permite que el usuario pueda ver el dashboard y crear notas/recetas aunque no pueda ver todas las notas
        const rolUsuario = usuario?.rol?.toLowerCase();
        if (
          rolUsuario === "invitado" ||
          (usuario?.permisos && usuario.permisos !== "todos")
        ) {
          setError({
            message:
              "No tienes permisos para ver todas las notas, pero puedes crear nuevas notas y recetas usando los botones del menú.",
            status: 403,
          });
          setNotas([]);
          return;
        }

        // Para otros casos de 403 (token expirado, etc.), limpiar sesión y redirigir
        saveToken(null);
        saveUsuario(null);
        navigate("/registro", { replace: true });
        return;
      }

      setError(err);
    } finally {
      setCargando(false);
    }
  };

  // La carga inicial se maneja en el useEffect que depende de paginaActual y filtros

  const eliminarNota = async (id) => {
    setEliminando(id);
    try {
      await notaDelete(id);
      await fetchTodasLasNotas();
      recargarTotalesNotas();
    } catch (error) {
      alert("Error al eliminar la nota");
    } finally {
      setEliminando(null);
    }
  };



  // Función para normalizar texto para búsqueda
  const normalizarTexto = (texto) => {
    if (!texto) return "";
    return texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Quitar acentos
      .replace(/[¿?¡!.,]/g, "") // Quitar signos de puntuación
      .trim();
  };


  // Con paginación del servidor, las notas ya vienen paginadas
  // notasFiltradas contiene las notas de la página actual
  // Las notas ya vienen paginadas del servidor
  const totalNotasFiltradas = totalNotas;

  // Recargar notas cuando cambien los filtros, búsqueda, marca o página
  useEffect(() => {
    if (!token) return;
    if (vistaActiva !== "notas") return;
    // Solo cargar notas, sin prefetch automático para mejorar rendimiento inicial
    fetchTodasLasNotas();
    // eslint-disable-next-line
  }, [paginaActual, estado, tipoCliente, ciudadTexas, formatoNota, autor, searchTerm, fechaRange, vistas, ordenVistas, marcaNotas, vistaActiva]);

  // Wrappers para setters que resetean la página y el caché al cambiar filtros
  const handleSetEstado = useCallback((val) => {
    setEstado(val);
    setPaginaActual(1);
  }, []);

  const handleSetTipoCliente = useCallback((val) => {
    setTipoCliente(val);
    setPaginaActual(1);
  }, []);

  const handleSetFormatoNota = useCallback((val) => {
    setFormatoNota(val);
    setPaginaActual(1);
  }, []);

  const handleSetAutor = useCallback((val) => {
    setAutor(val);
    setPaginaActual(1);
  }, []);

  const handleSetSearchTerm = useCallback((val) => {
    setSearchTerm(val);
    setPaginaActual(1);
  }, []);

  const handleSetFechaRange = useCallback(({ desde, hasta }) => {
    setFechaRange({ desde, hasta });
    setPaginaActual(1);
  }, []);

  const handleSetVistas = useCallback((val) => {
    setVistas(val);
    setPaginaActual(1);
  }, []);

  const handleSetOrdenVistas = useCallback((val) => {
    setOrdenVistas(val);
    setPaginaActual(1);
  }, []);

  const handleSetCiudadTexas = (val) => {
    setCiudadTexas(val);
    setPaginaActual(1);
  };

  const handleSetFiltroVivir = (setFiltro) => (val) => {
    setFiltro(val);
    setPaginaActual(1);
  };

  // Ocultar el formulario de recetas cuando se cambia de vista
  useEffect(() => {
    if (vistaActiva !== "recetas") {
      setMostrarFormularioReceta(false);
    }
  }, [vistaActiva]);

  // Validar que los clientes solo puedan acceder a vistas permitidas
  useEffect(() => {
    const esAdmin =
      usuario?.permisos === "todos" || usuario?.permisos === "todo";
    const esInvitadoLocal = usuario?.rol?.toLowerCase() === "invitado";

    const esSuperAdminLocal = !!usuario?.es_superadmin;
    if (VISTAS_SUPERADMIN.includes(vistaActiva) && !esSuperAdminLocal) {
      setVistaActiva("notas", { replace: true });
      return;
    }

    if (esAdmin) return; // Admin puede ver todo

    // Para invitados, verificar permisos específicos
    if (esInvitadoLocal && !permisosInvitado.cargando) {
      // Si no tiene permiso para notas y está en notas, redirigir a recetas (si tiene permiso)
      if (vistaActiva === "notas" && !permisosInvitado.permiso_notas) {
        if (permisosInvitado.permiso_recetas) {
          setVistaActiva("recetas", { replace: true });
        }
        return;
      }
      // Si no tiene permiso para recetas y está en recetas, redirigir a notas (si tiene permiso)
      if (vistaActiva === "recetas" && !permisosInvitado.permiso_recetas) {
        if (permisosInvitado.permiso_notas) {
          setVistaActiva("notas", { replace: true });
        }
        return;
      }
      // Si está en una vista que no es notas ni recetas, redirigir a la primera permitida
      if (vistaActiva !== "notas" && vistaActiva !== "recetas") {
        if (permisosInvitado.permiso_notas) {
          setVistaActiva("notas", { replace: true });
        } else if (permisosInvitado.permiso_recetas) {
          setVistaActiva("recetas", { replace: true });
        }
      }
      return;
    }

    // Editorial (precios dinámicos): permitido a vendedor y residente
    const rolLc = usuario?.rol?.toLowerCase();
    if (vistaActiva === "vetados" && (rolLc === "vendedor" || rolLc === "residente")) {
      return;
    }

    // Eventos (dashboard y formulario): permitido a residente
    if ((vistaActiva === "eventos_dashboard" || vistaActiva === "evento_nuevo") && rolLc === "residente") {
      return;
    }

    // "Centro" / "Entrevistas" (formularios públicos): permitido a residente
    if (
      (vistaActiva === "centro" || vistaActiva === "entrevistas") &&
      rolLc === "residente"
    ) {
      return;
    }

    if (
      CLAVES_MICROSITIOS.includes(vistaActiva) &&
      (rolLc === "residente" || (rolLc === "vendedor" && vistaActiva === "mis_restaurantes"))
    ) {
      return;
    }

    if (CLAVES_AGENDA.includes(vistaActiva) && rolLc === "residente") {
      return;
    }

    if (
      CLAVES_DESCUENTOS.includes(vistaActiva) &&
      rolLc !== "invitado" &&
      rolLc !== "colaborador"
    ) {
      return;
    }

    if (vistaActiva === "general" && rolLc !== "vendedor" && rolLc !== "b2b") {
      return;
    }

    if (CLAVES_REVISTA.includes(vistaActiva) && rolLc === "residente") {
      return;
    }

    // Para otros usuarios no admin
    if (!esAdmin && vistaActiva !== "notas" && vistaActiva !== "recetas") {
      // Si el cliente intenta acceder a una vista restringida, redirigir a "notas"
      if (usuario?.rol?.toLowerCase() === 'vendedor') {
        if (esSuperAdminLocal && (vistaActiva === "todob2b" || vistaActiva === "usuarios_b2b")) return;
        setVistaActiva("mis_restaurantes", { replace: true });
      } else {
        setVistaActiva("notas", { replace: true });
      }
    }
  }, [vistaActiva, usuario, permisosInvitado]);

  // Funciones de navegación local
  const irAPagina = (pagina) => {
    if (pagina >= 1 && pagina <= totalPaginas) {
      setPaginaActual(pagina);
    }
  };

  const open = Boolean(anchorEl);

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // Opciones del menú
  const todasLasOpciones = [
    {
      key: "notas",
      label: "Notas",
      icon: <RiStickyNoteFill className="mr-2" />,
    },
    {
      key: "centro",
      label: "Noticia",
      icon: <IoNewspaper className="mr-2" />,
    },
    {
      key: "entrevistas",
      label: "Entrevista",
      icon: <FaBookOpen className="mr-2" />,
    },
    {
      key: "tematicas",
      label: "Revista Digital",
      icon: <MdCampaign className="mr-2" />,
    },
    {
      key: "correos",
      label: "Nueva campaña",
      icon: <MdEmail className="mr-2" />,
    },
    {
      key: "reportes_correos",
      label: "Reportes Correos",
      icon: <MdEmail className="mr-2" />,
    },
    {
      key: "preguntas",
      label: "Preguntas",
      icon: <RiQuestionnaireFill className="mr-2" />,
    },
    {
      key: "banners",
      label: "Banners",
      icon: <FaBookOpen className="mr-2" />,
    },
    {
      key: "subidor",
      label: "Subidor",
      icon: <FaUpload className="mr-2" />,
    },
    { key: "videos", label: "Videos", icon: <IoMdPlay className="mr-2" /> },
    { key: "productos_videos", label: "Videos", icon: <IoMdPlay className="mr-2" /> },
    {
      key: "newsletter",
      label: "Newsletter",
      icon: <IoNewspaper className="mr-2" />,
    },
    {
      key: "infografias",
      label: "Infografías",
      icon: <FaLightbulb className="mr-2" />,
    },
    {
      key: "comunidad",
      label: "Comunidad",
      icon: <FaUser className="mr-2" />,
    },
    { key: "usuarios", label: "Usuarios", icon: <FaUser className="mr-2" /> },
    {
      key: "cupones",
      label: "Cupones",
      icon: <FaTicketSimple className="mr-2" />,
    },
    {
      key: "eventos",
      label: "Vivir y Convivir",
      icon: <FaCalendarDays className="mr-2" />,
    },
    {
      key: "eventos_vc",
      label: "Eventos VC",
      icon: <FaCalendarDays className="mr-2" />,
    },
    {
      key: "proveedores_eventos",
      label: "Proveedores VC",
      icon: <FaStore className="mr-2" />,
    },
    {
      key: "revista_vc",
      label: "Revista digital VC",
      icon: <MdCampaign className="mr-2" />,
    },
    { key: "recetas", label: "Recetas", icon: <FaUtensils className="mr-2" /> },
    {
      key: "restaurante_link",
      label: "Restaurante",
      icon: <FaStore className="mr-2" />,
    },
    {
      key: "mis_restaurantes",
      label: "Mis Restaurantes",
      icon: <FaStore className="mr-2" />,
    },
    // Eventos y cursos/talleres: antes eran páginas sueltas (/dashboardeventos y /evento) sin botón en el menú.
    { key: "eventos_dashboard", label: "Dashboard Eventos", icon: <FaCalendarDays className="mr-2" /> },
    { key: "evento_nuevo", label: "Crear Evento", icon: <FaTicketSimple className="mr-2" /> },
    { key: "ednl", label: "EDNL", icon: <FaStar className="mr-2" /> },
    {
      key: "codigos_admin",
      label: "Códigos",
      icon: <MdAdminPanelSettings className="mr-2" />,
    },
    {
      key: "vetados",
      label: "Restringidos",
      icon: <IoNewspaper className="mr-2" />,
    },
    {
      key: "todob2b",
      label: "B2B",
      icon: <IoNewspaper className="mr-2" />,
    },
    {
      key: "usuarios_b2b",
      label: "Usuarios B2B",
      icon: <IoStorefront className="mr-2" />,
    },
    {
      key: "citas_b2b",
      label: "Citas B2B",
      icon: <FaCalendarDays className="mr-2" />,
    },
    {
      key: "metricas_b2b",
      label: "Métricas B2B",
      icon: <FaChartLine className="mr-2" />,
    },
    {
      key: "banners_clientes",
      label: "Banners clientes",
      icon: <FaChartLine className="mr-2" />,
    },
    {
      key: "chatbot",
      label: "Chatbot",
      icon: <IoStatsChart className="mr-2" />,
    },
    {
      key: "buscador",
      label: "Qué busca el público",
      icon: <FaMagnifyingGlass className="mr-2" />,
    },
    {
      key: "descargas_b2c",
      label: "Etiqueta Restaurantera",
      icon: <IoMdPlay className="mr-2" />,
    },
    {
      key: "mediainc",
      label: "www.mediainc.net",
      icon: <IoNewspaper className="mr-2" />,
    },
  ];

  // Filtrar opciones del menú según permisos del usuario
  // Si el usuario NO es admin (todos/todo), solo mostrar Notas y Recetas
  const esAdmin = usuario?.permisos === "todos" || usuario?.permisos === "todo";
  const esResidente =
    usuario?.permisos === "residente" || usuario?.rol === "residente"; // Checked rol as well just in case
  const esB2B = usuario?.permisos === "b2b";
  const esInvitado = usuario?.rol === "invitado";

  const esSuperAdmin = !!usuario?.es_superadmin;

  // Filtrar opciones del menú para invitados según sus permisos específicos
  const menuOptions = (esAdmin
    ? todasLasOpciones
    : todasLasOpciones.filter((option) => {
      if (usuario?.rol === "b2b") return false;

      // Lógica para Vendedor
      if (usuario?.rol?.toLowerCase() === "vendedor") {
        const baseVendedor =
          option.key === "mis_restaurantes" ||
          option.key === "cupones" ||
          option.key === "eventos" ||
          option.key === "vetados";
        // Superadmin vendedores also get the B2B admin views
        const superadminVendedor =
          esSuperAdmin &&
          (option.key === "todob2b" || option.key === "usuarios_b2b");
        return baseVendedor || superadminVendedor;
      }

      // Lógica original para otros roles
      return (
        option.key === "notas" ||
        option.key === "recetas" ||
        (option.key === "cupones" &&
          !esInvitado &&
          usuario?.rol !== "colaborador") ||
        (option.key === "eventos" &&
          !esInvitado &&
          usuario?.rol !== "colaborador") ||
        (option.key === "eventos_vc" && esResidente) ||
        (option.key === "revista_vc" && esResidente) ||
        (option.key === "proveedores_eventos" &&
          (esResidente || usuario?.rol === "colaborador_eventos")) ||
        (esResidente && option.key === "restaurante_link") ||
        (usuario?.rol === "residente" && option.key === "eventos_dashboard") ||
        (usuario?.rol === "residente" && option.key === "evento_nuevo") ||
        (usuario?.rol === "residente" && option.key === "ednl") ||
        (usuario?.rol === "residente" && option.key === "codigos_admin") ||
        (usuario?.rol === "residente" && option.key === "buscador") ||
        (usuario?.rol === "residente" && option.key === "correos") ||
        (usuario?.rol === "residente" && option.key === "reportes_correos") ||
        (usuario?.rol === "residente" && option.key === "mediainc") ||
        (usuario?.rol === "residente" && option.key === "tematicas") ||
        (usuario?.rol === "residente" && option.key === "centro") ||
        (usuario?.rol === "residente" && option.key === "entrevistas") ||
        (usuario?.rol === "residente" && option.key === "vetados") ||
        (usuario?.rol === "residente" && option.key === "descargas_b2c")
      );
    })
  ).filter((option) =>
    VISTAS_SUPERADMIN.includes(option.key) ? esSuperAdmin : true
  ).filter((option) =>
    // El formulario de evento solo lo abren residente, b2b y vendedor (así lo valida EventoMain).
    option.key === "evento_nuevo" ? ["residente", "b2b", "vendedor"].includes(usuario?.rol?.toLowerCase()) : true
  );

  const CLAVES_METRICAS = [
    "banners_clientes",
    "usuarios_b2b",
    "citas_b2b",
    "todob2b",
    "vetados",
  ];
  const CLAVES_CORREOS = ["reportes_correos"];
  const opcionesMetricas = CLAVES_METRICAS
    .map((key) => menuOptions.find((option) => option.key === key))
    .filter(Boolean);
  const muestraGeneral =
    usuario?.rol !== "colaborador" &&
    usuario?.rol !== "vendedor" &&
    usuario?.rol !== "b2b";
  const menuVisible = [];
  for (const option of menuOptions) {
    if (
      option.key === "notas" ||
      option.key === "correos" ||
      // "Comunidad" es un botón propio de Contenidos editoriales (ya no va dentro de Métricas).
      option.key === "comunidad" ||
      // Videos de "Productos digitales" tiene su propio grupo.
      option.key === "productos_videos" ||
      // Eventos: botones propios de Contenidos editoriales.
      option.key === "eventos_dashboard" ||
      option.key === "evento_nuevo" ||
      // "Gestión de usuarios" (key usuarios) es un botón propio de Programadores.
      option.key === "usuarios" ||
      CLAVES_METRICAS.includes(option.key) ||
      CLAVES_MICROSITIOS.includes(option.key) ||
      CLAVES_AGENDA.includes(option.key) ||
      CLAVES_DESCUENTOS.includes(option.key) ||
      option.key === "reportes_correos" ||
      option.key === "preguntas" ||
      option.key === "newsletter" ||
      option.key === "recetas" ||
      option.key === "chatbot" ||
      option.key === "infografias" ||
      CLAVES_REVISTA.includes(option.key) ||
      (muestraGeneral && CLAVES_OTROS.includes(option.key)) ||
      // "Vivir y Convivir" ya está en Notas (selector de marca), Agenda, Micrositios y Revista digital.
      // Solo se conserva para quien no ve la pantalla general (vendedor).
      (muestraGeneral && option.key === "eventos") ||
      // "Códigos" vive en Servicio al cliente (botón propio, ya no dentro de Métricas).
      (muestraGeneral && option.key === "codigos_admin") ||
      // "Retorno de inversión" (antes Métricas B2B) es un botón propio de Servicio al cliente.
      (muestraGeneral && option.key === "metricas_b2b") ||
      (muestraGeneral && CLAVES_CONTENIDOS_CLIENTES.includes(option.key))
    ) continue;
    menuVisible.push(option);
  }

  const seccionesInicio = [
    {
      key: "general",
      label: "General",
      visible: true,
      activa: vistaActiva === "general",
      onClick: () => setVistaActiva("general"),
    },
    {
      key: "notas",
      label: "Notas",
      descripcion: "Vivir y Convivir, Sur de Texas y Comer y Beber",
      icon: <IoNewspaper className="text-lg" />,
      visible: true,
      activa: vistaActiva === "notas",
      onClick: () => setVistaActiva("notas"),
    },
    {
      key: "metricas",
      label: "Métricas",
      descripcion: "B2B, banners, códigos, usuarios y comunidad",
      icon: <FaChartLine className="text-lg" />,
      visible: opcionesMetricas.length > 0,
      activa: CLAVES_METRICAS.includes(vistaActiva),
      onClick: () => abrirOpcionMenu(opcionesMetricas[0]),
    },
    {
      key: "correos",
      label: "Correos",
      descripcion: "Reportes de correo",
      icon: <MdEmail className="text-xl" />,
      visible: menuOptions.some((option) => option.key === "reportes_correos"),
      activa: CLAVES_CORREOS.includes(vistaActiva),
      onClick: () => setVistaActiva("reportes_correos"),
    },
    {
      key: "newsletter",
      label: "Newsletter",
      descripcion: "Banner y nueva campaña",
      icon: <MdCampaign className="text-xl" />,
      visible: CLAVES_NEWSLETTER.some((key) => menuOptions.some((option) => option.key === key)),
      activa: CLAVES_NEWSLETTER.includes(vistaActiva),
      onClick: () => {
        const primera = CLAVES_NEWSLETTER
          .map((key) => menuOptions.find((option) => option.key === key))
          .find(Boolean);
        if (primera) setVistaActiva(primera.key);
      },
    },
    {
      key: "tematicas",
      label: "Revista Digital",
      descripcion: "Revista Digital y Vivir y Convivir",
      icon: <FaBookOpen className="text-lg" />,
      visible: CLAVES_REVISTA.some((key) => menuOptions.some((option) => option.key === key)),
      activa: CLAVES_REVISTA.includes(vistaActiva),
      onClick: () => {
        const primera = CLAVES_REVISTA
          .map((key) => menuOptions.find((option) => option.key === key))
          .find(Boolean);
        if (primera) setVistaActiva(primera.key);
      },
    },
    {
      key: "micrositios",
      label: "Micrositios",
      descripcion: "Proveedores VC, restaurantes y micrositios",
      icon: <IoStorefront className="text-lg" />,
      visible: CLAVES_MICROSITIOS.some((key) => menuOptions.some((option) => option.key === key)),
      activa: CLAVES_MICROSITIOS.includes(vistaActiva),
      onClick: () => abrirOpcionMenu(menuOptions.find((option) => CLAVES_MICROSITIOS.includes(option.key))),
    },
    {
      key: "agenda",
      label: "Agenda",
      descripcion: "Eventos de Vivir y Convivir",
      icon: <FaCalendarDays className="text-lg" />,
      visible: menuOptions.some((option) => option.key === "eventos_vc"),
      activa: CLAVES_AGENDA.includes(vistaActiva),
      onClick: () => setVistaActiva("eventos_vc"),
    },
    {
      key: "descuentos",
      label: "Descuentos",
      descripcion: "Cupones",
      icon: <FaTicketSimple className="text-lg" />,
      visible: menuOptions.some((option) => option.key === "cupones"),
      activa: CLAVES_DESCUENTOS.includes(vistaActiva),
      onClick: () => setVistaActiva("cupones"),
    },
    {
      key: "recetas",
      label: "Recetas",
      descripcion: "Recetas del sitio",
      icon: <FaUtensils className="text-lg" />,
      visible: menuOptions.some((option) => option.key === "recetas"),
      activa: vistaActiva === "recetas",
      onClick: () => setVistaActiva("recetas"),
    },
    {
      key: "chatbot",
      label: "Chatbot",
      descripcion: "Preguntas del chatbot",
      icon: <IoStatsChart className="text-lg" />,
      visible: menuOptions.some((option) => option.key === "chatbot"),
      activa: vistaActiva === "chatbot",
      onClick: () => setVistaActiva("chatbot"),
    },
    {
      key: "infografias",
      label: "Infografías",
      descripcion: "Infografías del sitio",
      icon: <FaLightbulb className="text-lg" />,
      visible: menuOptions.some((option) => option.key === "infografias"),
      activa: vistaActiva === "infografias",
      onClick: () => setVistaActiva("infografias"),
    },
    {
      key: "otro",
      label: "Otro",
      descripcion: "Noticia, entrevista, banners y lo demás",
      icon: <FaEllipsis className="text-lg" />,
      visible: CLAVES_OTROS.some((key) => menuOptions.some((option) => option.key === key)),
      activa: CLAVES_OTROS.includes(vistaActiva),
      onClick: () => {
        const primera = CLAVES_OTROS
          .map((key) => menuOptions.find((option) => option.key === key))
          .find(Boolean);
        if (primera) abrirOpcionMenu(primera);
      },
    },
  ].filter((item) => item.visible);

  const abrirOpcionMenu = (option) => {
    if (option.key === "restaurante_link") {
      setVistaActiva("restaurante_link");
    } else if (option.key === "mis_restaurantes") {
      setVistaActiva("mis_restaurantes");
    } else if (option.key === "cupones") {
      setVistaActiva("cupones");
    } else if (option.key === "eventos") {
      navigate("/dashboard-vivir-convivir/notas");
    } else if (option.key === "eventos_vc") {
      setVistaActiva("eventos_vc");
    } else if (option.key === "proveedores_eventos") {
      setVistaActiva("proveedores_eventos");
    } else if (option.key === "revista_vc") {
      setVistaActiva("revista_vc");
    } else if (option.key === "tematicas") {
      setVistaActiva("tematicas");
    } else if (option.key === "codigos_admin") {
      setVistaActiva("codigos_admin");
    } else if (option.key === "reportes_correos") {
      setVistaActiva("reportes_correos");
    } else if (option.key === "descargas_b2c") {
      navigate("/reporte-descargas-b2c");
    } else if (option.key === "ednl") {
      navigate("/ednl");
    } else if (option.key === "mediainc") {
      setVistaActiva("mediainc");
    } else {
      setVistaActiva(option.key);
    }
    handleMenuClose();
  };

  // ===== Menú v2 (lateral): solo reacomoda los mismos botones de v1; el interior no cambia =====
  // Solo el equipo interno (permisos "todos" o rol residente) puede usarlo.
  const esInterno = esAdmin || esResidente;
  const puedeElegirMenu = esInterno && muestraGeneral;
  const mostrarSidebar = puedeElegirMenu && menuV2;
  // Notas, Revista digital y Newsletter van sin título, buscador del dashboard ni Volver: para salir de la
  // sección o de la cuenta está el menú de perfil del header. Colaborador conserva su encabezado.
  const encabezadoLimpio =
    (vistaActiva === "notas" || CLAVES_REVISTA.includes(vistaActiva) || CLAVES_NEWSLETTER.includes(vistaActiva)) &&
    usuario?.rol !== "colaborador";

  // Switch de versión del menú (solo equipo interno): en Notas, Revista y Newsletter va arriba del botón amarillo; en lo demás, en el encabezado.
  const switchMenu = puedeElegirMenu && (
    <label
      className="relative flex shrink-0 items-center gap-2 whitespace-nowrap cursor-pointer select-none"
      title={menuV2 ? "Menú lateral. Desactívalo para ver el menú en tarjetas" : "Menú en tarjetas. Actívalo para ver el menú lateral"}
    >
      <input
        type="checkbox"
        role="switch"
        checked={menuV2}
        onChange={alternarMenuV2}
        className="sr-only peer"
      />
      <span className="relative w-11 h-6 rounded-full bg-gray-400 transition peer-checked:bg-black peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-black after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
      {/* Misma tipografía que "Anúnciate" del header */}
      <span className="font-roman text-[9px] uppercase leading-[1] tracking-wide text-black">
        Menú principal
      </span>
    </label>
  );

  // Columnas laterales iguales: las marcas quedan al centro aunque el switch esté a la izquierda, arriba del botón amarillo
  const filaMarcas = (selector) => (
    <div className="flex flex-col items-center gap-3 lg:grid lg:grid-cols-[minmax(135px,1fr)_minmax(0,740px)_minmax(135px,1fr)] lg:items-end">
      <div className="w-full lg:col-start-2 lg:row-start-1">{selector}</div>
      <div className="self-start lg:col-start-1 lg:row-start-1 lg:self-end">{switchMenu}</div>
    </div>
  );

  const tarjeta = (key, label) => {
    const t = seccionesInicio.find((item) => item.key === key);
    return t ? { ...t, label: label || t.label } : null;
  };
  const deOpcion = (key, label, descripcion) => {
    const option = menuOptions.find((item) => item.key === key);
    if (!option) return null;
    return {
      key: option.key,
      label: label || option.label,
      descripcion,
      icon: option.icon,
      // Crear evento no tiene botón propio: se abre desde Dashboard Eventos
      activa: vistaActiva === option.key || (key === "eventos_dashboard" && vistaActiva === "evento_nuevo"),
      onClick: () => abrirOpcionMenu(option),
    };
  };
  const PROMOVIDAS = ["videos", "eventos_dashboard", "evento_nuevo", "comunidad", "mediainc", "subidor", "banners", "descargas_b2c", "ednl", "buscador"];
  // Mismos grupos para v2 (menú lateral) y v1 (pantalla de tarjetas)
  const gruposMenu = muestraGeneral
    ? [
        {
          titulo: "Contenidos editoriales",
          // Aquí la descripción no se ve fija: aparece al dejar el cursor un momento sobre el botón.
          descripcionEnHover: true,
          items: [
            tarjeta("notas", "Noticias / Ideas / PACKS"),
            tarjeta("tematicas", "Revista digital"),
            tarjeta("newsletter"),
            tarjeta("descuentos"),
            tarjeta("agenda"),
            deOpcion("eventos_dashboard"),
            deOpcion("videos", "Videos editoriales", "Revista digital / Comer&Beber"),
            deOpcion("comunidad"),
            deOpcion("mediainc", "www.mediainc.net"),
            tarjeta("infografias"),
            deOpcion("descargas_b2c"),
            tarjeta("recetas"),
            deOpcion("buscador"),
          ],
        },
        {
          titulo: "Contenidos de clientes",
          items: [
            tarjeta("micrositios"),
            deOpcion("entrevistas", "Entrevistas", "Entrevistas de los clientes creadas desde su dashboard"),
            deOpcion("centro", "Noticias", "Notas de los clientes creadas desde su dashboard"),
          ],
        },
        {
          titulo: "Servicio al cliente",
          items: [
            deOpcion("metricas_b2b", "Retorno de inversión"),
            tarjeta("metricas"),
            tarjeta("correos"),
            deOpcion("codigos_admin", "Códigos"),
            tarjeta("chatbot"),
            deOpcion("ednl"),
          ],
        },
        {
          titulo: "Productos digitales",
          items: [deOpcion("banners", "Banner tienda"), deOpcion("productos_videos", "Videotienda")],
        },
        { titulo: "Programadores", items: [deOpcion("subidor"), deOpcion("usuarios", "Gestión de usuarios")] },
        {
          titulo: "Otros",
          items: [
            ...CLAVES_OTROS.filter((key) => !PROMOVIDAS.includes(key)).map((key) => deOpcion(key)),
            ...menuVisible
              .filter((option) => !PROMOVIDAS.includes(option.key))
              .map((option) => deOpcion(option.key)),
          ],
        },
      ]
        .map((grupo) => {
          // Sin repetidos ni opciones que este usuario no puede ver
          const vistos = new Set();
          const items = grupo.items.filter((item) => {
            if (!item || vistos.has(item.key)) return false;
            vistos.add(item.key);
            return true;
          });
          return { ...grupo, items };
        })
        .filter((grupo) => grupo.items.length > 0)
    : [];

  const botonBuscador = gruposMenu.flatMap((grupo) => grupo.items).find((item) => item.key === "buscador");

  // Vivir carga su propio listado; no bloquear toda la pantalla con skeleton/error de /notas/todas.
  if (cargando && marcaNotas !== "vivir" && vistaActiva === "notas") {
    // Skeleton grid: muestra el shell del layout sin esperar datos. Reduce
    // perceived loading time vs un spinner generico.
    // Solo 6 cards (no notasPorPagina=15) para no ahogar la CPU/GPU con
    // animaciones simultaneas en hardware viejo. motion-reduce:animate-none
    // respeta la preferencia del SO para usuarios sensibles a animaciones.
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-lg overflow-hidden bg-white border border-gray-200 animate-pulse motion-reduce:animate-none"
          >
            <div className="aspect-[16/10] bg-gray-200" />
            <div className="p-3 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
              <div className="h-3 bg-gray-200 rounded w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Verificar si el error es 403 por permisos limitados (no token expirado)
  const rolUsuario = usuario?.rol?.toLowerCase();
  const esError403SinPermisos =
    error &&
    error.status === 403 &&
    (rolUsuario === "invitado" ||
      (usuario?.permisos && usuario.permisos !== "todos"));

  if (error && !esError403SinPermisos && marcaNotas !== "vivir" && vistaActiva === "notas") {
    // Para otros errores (no 403 por permisos), mostrar el componente de error normal
    return <ErrorNotas error={error} onRetry={fetchTodasLasNotas} />;
  }

  return (
    <div
      className={`mx-auto max-w-dashboard space-y-6 py-5 ${
        mostrarSidebar ? "w-[calc(100%_-_2rem)]" : "w-full"
      }`}
    >
      {/* Popup de credenciales para nuevos usuarios - usando Portal */}
      {credencialesNuevas && createPortal(
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/60"
            style={{ zIndex: 9998 }}
            onClick={cerrarBannerCredenciales}
          />

          {/* Modal */}
          <div
            className="fixed inset-0 flex items-center justify-center pointer-events-none"
            style={{ zIndex: 9999 }}
          >
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden pointer-events-auto">
              {/* Header */}
              <div className="bg-[#fff200] px-6 py-4">
                <h2 className="text-xl font-bold text-black font-roman">
                  Credenciales de Acceso
                </h2>
              </div>

              {/* Content */}
              <div className="px-6 py-5">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-black font-roman mb-1">
                      Nombre de usuario
                    </label>
                    <p className="text-2xl font-bold text-black font-roman">
                      {credencialesNuevas.nombre_usuario}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-black font-roman mb-1">
                      Contraseña
                    </label>
                    <p className="text-sm text-black font-roman">
                      Usa la misma contraseña que usaste para registrarte.
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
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
        </>,
        document.body
      )}

      {/* Encabezado */}
      <div className="flex flex-col gap-5 justify-between">
        {/* Columnas laterales iguales: el título queda al centro de la pantalla aunque haya botones a la derecha */}
        <div className="flex flex-col items-center gap-2 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-4">
          <h1
            className={
              encabezadoLimpio
                ? "sr-only"
                : "text-4xl sm:text-6xl font-bold uppercase leading-none tracking-[0.01em] text-black text-center py-2 lg:col-start-2 lg:row-start-1"
            }
          >
            {/* Como el logo de residente.mx: inclinada y extra gruesa (la sombra pegada la engrosa: no hay archivo de fuente Black) */}
            <span className="inline-block font-grotesk" style={{ transform: "skewX(-12deg)", textShadow: "0.014em 0, -0.014em 0, 0 0.014em, 0 -0.014em" }}>
              Master Panel
            </span>
          </h1>

          {/* Credenciales - solo para invitados y colaboradores */}
          {(credencialesNuevas || (usuario && (usuario.rol?.toLowerCase() === "invitado" || usuario.rol?.toLowerCase() === "colaborador"))) && (
            <div className="flex flex-wrap items-center justify-center gap-2 lg:col-start-1 lg:row-start-1 lg:justify-start">
              <p className="text-sm text-black font-roman">
                <span className="font-bold">Usuario:</span> {credencialesNuevas?.nombre_usuario || usuario?.nombre_usuario}
              </p>
              <p className="text-sm text-black font-roman">
                <span className="font-bold">Contraseña:</span> La misma que usaste para el registro
              </p>
            </div>
          )}

          {usuario && (
            <div className="flex items-center gap-5 lg:col-start-3 lg:row-start-1 lg:justify-self-end">
              {!encabezadoLimpio && switchMenu}
              {/* Botón Editar Perfil - para colaboradores */}
              {usuario.rol?.toLowerCase() === "colaborador" && (
                <button
                  onClick={() => navigate("/editar-perfil-colaborador")}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white shadow hover:bg-blue-700 transition text-sm font-bold cursor-pointer rounded-xl"
                  title="Editar mi perfil"
                >
                  <FaUser className="text-sm -mt-0.5 mr-2" />
                  Editar mi perfil
                </button>
              )}
              {/* Botón Editar Perfil - para invitados */}
              {usuario.rol?.toLowerCase() === "invitado" && (
                <button
                  onClick={() => navigate("/editar-perfil-invitado")}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white shadow hover:bg-blue-700 transition text-sm font-bold cursor-pointer rounded-xl"
                  title="Editar mi perfil"
                >
                  <FaUser className="text-sm -mt-0.5 mr-2" />
                  Editar mi perfil
                </button>
              )}
            </div>
          )}
        </div>

        {/* Buscador «¿Cómo hago…?»: responde con el mapa del dashboard (data/mapaDashboard.js) */}
        {menuOptions.length > 0 && !encabezadoLimpio && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-0 max-w-xl flex-1 basis-72">
              <AyudaDashboard
                opcionesDisponibles={menuOptions.map((option) => option.key)}
                rol={usuario?.rol?.toLowerCase()}
                permisos={usuario?.permisos}
                onAbrirVista={(clave) => (clave === "general" ? setVistaActiva("general") : abrirOpcionMenu({ key: clave }))}
                onIrARuta={(ruta) => navigate(ruta)}
              />
            </div>
            {/* "Qué busca el público": en el inicio va aquí, en chico, en vez de su cuadro */}
            {vistaActiva === "general" && botonBuscador && (
              <button
                type="button"
                onClick={botonBuscador.onClick}
                className="flex h-10 shrink-0 items-center gap-2.5 rounded-xl bg-white pl-1.5 pr-4 shadow-sm ring-1 ring-black/10 transition hover:ring-2 hover:ring-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#fff200] text-black">
                  {isValidElement(botonBuscador.icon) && cloneElement(botonBuscador.icon, { className: "text-xs" })}
                </span>
                <span className="whitespace-nowrap text-sm font-semibold uppercase text-gray-900">{botonBuscador.label}</span>
              </button>
            )}
          </div>
        )}

        {/* Menú de pestañas - Solo mostrar si hay más de 1 opción */}
        {usuario?.rol !== "colaborador" && menuVisible.length > 0 && !mostrarSidebar && (
          <div className="flex justify-start items-center gap-3 py-2 rounded-md">
            <Button
              aria-controls={open ? "fade-menu" : undefined}
              aria-haspopup="true"
              aria-expanded={open ? "true" : undefined}
              onClick={handleMenuClick}
              startIcon={<MenuIcon />}
              variant="contained"
              color="inherit"
              sx={{ backgroundColor: "#ffff", color: "#222" }}
            >
              {vistaActiva === "general"
                ? "General"
                : CLAVES_METRICAS.includes(vistaActiva)
                ? "Métricas"
                : CLAVES_NEWSLETTER.includes(vistaActiva)
                  ? "Newsletter"
                  : CLAVES_CORREOS.includes(vistaActiva)
                  ? "Correos"
                  : CLAVES_MICROSITIOS.includes(vistaActiva)
                    ? "Micrositios"
                    : CLAVES_AGENDA.includes(vistaActiva)
                      ? "Agenda"
                      : CLAVES_DESCUENTOS.includes(vistaActiva)
                        ? "Descuentos"
                        : CLAVES_REVISTA.includes(vistaActiva)
                          ? "Revista Digital"
                          : CLAVES_OTROS.includes(vistaActiva)
                            ? "Otro"
                            : menuOptions.find((opt) => opt.key === vistaActiva)?.label ||
                              "Menú"}
            </Button>
            <Menu
              id="fade-menu"
              anchorEl={anchorEl}
              open={open}
              onClose={handleMenuClose}
              TransitionComponent={Fade}
            >
              {menuVisible.map((option) => (
                <MenuItem
                  key={option.key}
                  onClick={() => {
                    if (option.key === "metricas_menu") {
                      const primera = opcionesMetricas[0];
                      if (primera) abrirOpcionMenu(primera);
                      else handleMenuClose();
                      return;
                    }
                    if (option.key === "micrositios_menu") {
                      const primera = CLAVES_MICROSITIOS
                        .map((key) => menuOptions.find((item) => item.key === key))
                        .find(Boolean);
                      if (primera) abrirOpcionMenu(primera);
                      else handleMenuClose();
                      return;
                    }
                    if (option.key === "agenda_menu") {
                      const primera = CLAVES_AGENDA
                        .map((key) => menuOptions.find((item) => item.key === key))
                        .find(Boolean);
                      if (primera) abrirOpcionMenu(primera);
                      else handleMenuClose();
                      return;
                    }
                    if (option.key === "descuentos_menu") {
                      const primera = CLAVES_DESCUENTOS
                        .map((key) => menuOptions.find((item) => item.key === key))
                        .find(Boolean);
                      if (primera) abrirOpcionMenu(primera);
                      else handleMenuClose();
                      return;
                    }
                    abrirOpcionMenu(option);
                  }}
                  selected={
                    option.key === "metricas_menu"
                      ? CLAVES_METRICAS.includes(vistaActiva)
                      : option.key === "correos"
                        ? CLAVES_CORREOS.includes(vistaActiva)
                        : option.key === "micrositios_menu"
                          ? CLAVES_MICROSITIOS.includes(vistaActiva)
                          : option.key === "agenda_menu"
                            ? CLAVES_AGENDA.includes(vistaActiva)
                            : option.key === "descuentos_menu"
                              ? CLAVES_DESCUENTOS.includes(vistaActiva)
                              : vistaActiva === option.key
                  }
                >
                  {option.icon}
                  {option.label}
                </MenuItem>
              ))}
            </Menu>
          </div>
        )}
      </div>
      <div className={mostrarSidebar ? "flex flex-col lg:flex-row gap-6 items-start" : "contents"}>
        {mostrarSidebar && (
          <DashboardSidebar
            grupos={gruposMenu}
            inicio={{
              label: "Home",
              icon: <FaHouse />,
              activa: vistaActiva === "general",
              onClick: () => setVistaActiva("general"),
            }}
          />
        )}
        <div className={mostrarSidebar ? "flex-1 min-w-0 w-full space-y-6" : "contents"}>
      {usuario?.rol !== "colaborador" && usuario?.rol !== "vendedor" && usuario?.rol !== "b2b" && vistaActiva !== "general" && !mostrarSidebar && !encabezadoLimpio && (
        <div>
          <button
            type="button"
            onClick={() => setVistaActiva("general")}
            className="inline-flex items-center rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-gray-800 shadow-sm ring-1 ring-black/10 transition hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
          >
            ← Volver
          </button>
        </div>
      )}
      {/* Contenido de las pestañas. General no muestra nada de las secciones. */}
      <div>
        {vistaActiva === "general" && (
          <section aria-label="Secciones">
            <div className="space-y-8">
              {gruposMenu.map((grupo) => (
                <div key={grupo.titulo}>
                  <h2 className="mb-3 inline-block w-fit text-[20px] uppercase leading-[1] tracking-[-0.02em] text-black">
                    <span className="mt-0.5 inline-block font-grotesk" style={{ transform: "skewX(-15deg)" }}>
                      {grupo.titulo}
                    </span>
                  </h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {grupo.items.filter((item) => item.key !== "buscador").map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={item.onClick}
                        className="group relative hover:z-20 focus-visible:z-20 flex items-center gap-4 rounded-2xl bg-white px-5 py-5 text-left shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-2 hover:ring-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
                      >
                        {/* Total en la esquina de arriba a la derecha, dentro del cuadro */}
                        {totalesInicio[item.key] && (
                          <span className="absolute right-4 top-1.5 text-[11px] font-bold uppercase leading-4 tabular-nums whitespace-nowrap text-black">
                            {totalesInicio[item.key]}
                          </span>
                        )}
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fff200] text-black">
                          {isValidElement(item.icon) && cloneElement(item.icon, { className: "text-lg" })}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xl font-semibold uppercase text-gray-900">{item.label}</span>
                          {item.descripcion && !grupo.descripcionEnHover && (
                            <span className="mt-0.5 block font-roman text-sm text-black">{item.descripcion}</span>
                          )}
                        </span>
                        {item.descripcion && grupo.descripcionEnHover && (
                          <span
                            role="tooltip"
                            className="pointer-events-none absolute left-3 right-3 top-full z-30 mt-1 rounded-xl bg-white px-4 py-2.5 font-roman text-sm text-black opacity-0 shadow-lg ring-1 ring-black/10 transition-opacity duration-200 group-hover:opacity-100 group-hover:delay-500 group-focus-visible:opacity-100"
                          >
                            {item.descripcion}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        {vistaActiva === "notas" && (
          <>
            {/* Toolbar Notas: marcas arriba | Nueva Nota, filtros y búsqueda abajo */}
            <div className="mb-6 space-y-3">
              {veMarcasNotas &&
                filaMarcas(
                  <SelectorMarcasNotas marcaActiva={marcaNotas} onChange={setMarcaNotas} totales={totalesNotas} />,
                )}

              {/* Si no cabe todo (p. ej. con el menú lateral), el buscador baja */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <div className={`flex shrink-0 items-center gap-2 ${usuario?.rol === "colaborador" ? "ml-auto" : ""}`}>
                  {usuario?.rol === "colaborador" ? (
                    <Suspense fallback={
                      <div className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg">
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                        Cargando...
                      </div>
                    }>
                      <MenuColaboradoresDashboard />
                    </Suspense>
                  ) : (
                    (usuario?.rol !== "vendedor" && usuario?.rol !== "b2b") && (
                      <Link
                        to={NUEVA_NOTA_POR_MARCA[marcaNotas] || NUEVA_NOTA_POR_MARCA.comer}
                        className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-black bg-[#fff200] hover:bg-[#e6da00] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black rounded-xl shadow-sm"
                      >
                        <svg
                          className="-ml-0.5 mr-2 h-5 w-5"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Nueva Nota
                      </Link>
                    )
                  )}
                </div>

                {(usuario?.rol !== "colaborador" && usuario?.rol !== "vendedor" && usuario?.rol !== "b2b") && (
                  <div className="flex flex-wrap items-center gap-2">
                    <FiltroEstadoNota estado={estado} setEstado={handleSetEstado} />
                    <FiltroVistas vistas={vistas} setVistas={handleSetVistas} ordenVistas={ordenVistas} setOrdenVistas={handleSetOrdenVistas} />
                    <FiltroFechas fechaRange={fechaRange} setFechaRange={handleSetFechaRange} />
                    {marcaNotas === "vivir" ? (
                      <>
                        <FiltroFormatoNota
                          id="tipo-vivir"
                          nombre="Tipo de nota"
                          opciones={TIPOS_VIVIR}
                          formatoNota={tipoVivir}
                          setFormatoNota={handleSetFiltroVivir(setTipoVivir)}
                        />
                        <FiltroFormatoNota
                          opciones={GENEROS_VIVIR}
                          formatoNota={generoVivir}
                          setFormatoNota={handleSetFiltroVivir(setGeneroVivir)}
                        />
                        <FiltroAutor
                          opciones={[
                            { value: "", label: "Todos los autores" },
                            ...autoresVivir.map((nombre) => ({ value: nombre, label: nombre })),
                          ]}
                          autor={autorVivir}
                          setAutor={handleSetFiltroVivir(setAutorVivir)}
                        />
                      </>
                    ) : (
                      <>
                        {marcaNotas === "texas" && (
                          <FiltroFormatoNota
                            id="ciudad-texas"
                            nombre="Tipo de nota"
                            opciones={TIPOS_TEXAS}
                            formatoNota={ciudadTexas}
                            setFormatoNota={handleSetCiudadTexas}
                          />
                        )}
                        {marcaNotas === "comer" && (
                          <FiltroTipoCliente tipoCliente={tipoCliente} setTipoCliente={handleSetTipoCliente} />
                        )}
                        <FiltroFormatoNota formatoNota={formatoNota} setFormatoNota={handleSetFormatoNota} />
                        <FiltroAutor autor={autor} setAutor={handleSetAutor} />
                      </>
                    )}
                  </div>
                )}

                {(usuario?.rol !== "colaborador" && usuario?.rol !== "vendedor" && usuario?.rol !== "b2b") && (
                  <div className="ml-auto min-w-[220px] max-w-[360px] flex-1">
                    <SearchNotasLocal
                      searchTerm={searchTerm}
                      setSearchTerm={handleSetSearchTerm}
                    />
                  </div>
                )}
              </div>
            </div>

            {usuario?.rol === "colaborador" ? (
              // Si es colaborador, mostrar sus blogs en lugar de notas
              <Suspense fallback={<LazyFallback />}>
                <ListaBlogsColaborador />
              </Suspense>
            ) : marcaNotas === "vivir" ? (
              <Suspense fallback={<LazyFallback />}>
                <ListaNotasVivir
                  token={token}
                  filtros={{
                    estado,
                    vistas,
                    ordenVistas,
                    fechaRange,
                    categoria: tipoVivir,
                    formato: generoVivir,
                    autor: autorVivir,
                    busqueda: searchTerm,
                  }}
                  pagina={paginaActual}
                  porPagina={notasPorPagina}
                  onIrAPagina={setPaginaActual}
                  onAutores={setAutoresVivir}
                />
              </Suspense>
            ) : (
              // Comer y Beber / Sur de Texas / B2B: lista de notas de Residente
              <>
                {!notas || notas.length === 0 ? (
                  (searchTerm || estado || autor || tipoCliente || ciudadTexas || fechaRange.desde || fechaRange.hasta) ? (
                    <div className="text-center py-12">
                      <div className="text-gray-500 text-lg">
                        {searchTerm
                          ? `No se encontraron notas que coincidan con "${searchTerm}"`
                          : "No hay notas que coincidan con los filtros seleccionados"}
                      </div>
                    </div>
                  ) : (
                    <SinNotas />
                  )
                ) : (
                  <>
                    {/* ===== CARRUSEL DE NOTAS DESTACADAS ===== */}
                    {(() => {
                      const notasDestacadas = notas.filter(n => esDestacada(n));
                      const safeIndex = carouselIndex >= notasDestacadas.length ? 0 : carouselIndex;
                      const notaActual = notasDestacadas[safeIndex];

                      if (notasDestacadas.length === 0) return null;

                      return (
                        <div className="mb-8">
                          <div className="flex items-center gap-2 mb-4">
                            <FaStar className="text-amber-500 text-xl" />
                            <h3 className="font-bold text-gray-800 text-lg">Carrusel Principal</h3>
                            <span className="text-xs bg-amber-500 text-white px-3 py-1 rounded-full font-semibold">
                              {notasDestacadas.length} destacadas
                            </span>
                          </div>

                          <div className="space-y-3">
                            {/* Carrusel estilo Residente.mx */}
                            <div className="relative w-full aspect-[16/9] max-h-[400px] rounded-xl overflow-hidden shadow-xl group">
                              {/* Imagen de fondo */}
                              <Link to={`/dashboard/nota/editar/${notaActual?.id}`}>
                                <ResponsiveImg
                                  src={notaActual?.imagen}
                                  alt={notaActual?.titulo}
                                  width={1200}
                                  height={675}
                                  widths={[400, 800, 1200]}
                                  sizes="(max-width: 768px) 100vw, 1080px"
                                  loading="eager"
                                  fetchPriority="high"
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />

                                {/* Overlay degradado */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                                {/* Logo Residente */}
                                <div className="absolute top-4 left-4 w-12 h-12 bg-[#FFE500] rounded-full flex items-center justify-center shadow-lg">
                                  <span className="text-black font-black text-2xl">R</span>
                                </div>

                                {/* Título */}
                                <div className="absolute bottom-0 left-0 right-0 p-6">
                                  <h3 className="text-white text-2xl md:text-3xl font-black leading-tight drop-shadow-lg">
                                    {notaActual?.titulo}
                                  </h3>
                                </div>

                                {/* Badge de posición */}
                                <div className="absolute top-4 right-4 bg-amber-500 text-white text-sm font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
                                  <FaStar className="text-xs" />
                                  <span>#{safeIndex + 1} de {notasDestacadas.length}</span>
                                </div>
                              </Link>

                              {/* Flechas de navegación */}
                              {notasDestacadas.length > 1 && (
                                <>
                                  <button
                                    onClick={() => setCarouselIndex(prev => prev === 0 ? notasDestacadas.length - 1 : prev - 1)}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/30 hover:bg-black/50 rounded-full flex items-center justify-center text-white transition-all backdrop-blur-sm z-10"
                                  >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>
                                  </button>
                                  <button
                                    onClick={() => setCarouselIndex(prev => prev === notasDestacadas.length - 1 ? 0 : prev + 1)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/30 hover:bg-black/50 rounded-full flex items-center justify-center text-white transition-all backdrop-blur-sm z-10"
                                  >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                  </button>
                                </>
                              )}
                            </div>

                            {/* Indicadores / Miniaturas */}
                            {notasDestacadas.length > 1 && (
                              <div className="flex gap-2 justify-center">
                                {notasDestacadas.map((nota, index) => (
                                  <button
                                    key={nota.id}
                                    onClick={() => setCarouselIndex(index)}
                                    className={`w-16 h-10 rounded-lg overflow-hidden transition-all ${index === safeIndex
                                      ? 'ring-2 ring-amber-500 scale-110'
                                      : 'opacity-60 hover:opacity-100'
                                      }`}
                                  >
                                    <ResponsiveImg
                                      src={nota.imagen}
                                      alt={nota.titulo}
                                      width={64}
                                      height={40}
                                      widths={[200]}
                                      sizes="64px"
                                      className="w-full h-full object-cover"
                                    />
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    {/* ===== GRID DE TODAS LAS NOTAS ===== */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {notas.map((nota) => (
                        <NotaCard
                          key={nota.id}
                          nota={nota}
                          etiqueta={nota.etiqueta}
                          onEliminar={eliminarNota}
                          eliminando={eliminando}
                        />
                      ))}
                    </div>

                    <PaginacionNotas
                      pagina={paginaActual}
                      totalPaginas={totalPaginas}
                      total={totalNotasFiltradas}
                      porPagina={notasPorPagina}
                      busqueda={searchTerm}
                      onIrAPagina={irAPagina}
                    />
                  </>
                )}
              </>
            )}
          </>
        )}

        {vistaActiva === "preguntas" && (
          <Suspense fallback={<LazyFallback />}>
            <div className="text-center text-lg">
              <PreguntasSemanales />
            </div>
          </Suspense>
        )}

        {vistaActiva === "banners" && (
          <Suspense fallback={<LazyFallback />}>
            <BannersDashboard />
          </Suspense>
        )}

        {vistaActiva === "subidor" && (
          <Suspense fallback={<LazyFallback />}>
            <SubidorGeneral />
          </Suspense>
        )}

        {/* "Videos editoriales" y "Videotienda" abren el mismo dashboard, cada uno en su parte. */}
        {vistaActiva === "videos" && (
          <Suspense fallback={<LazyFallback />}>
            <VideosDashboard seccion="editorial" />
          </Suspense>
        )}

        {/* Eventos (y cursos/talleres): mismas pantallas de /dashboardeventos y /evento, pero dentro del dashboard (con el menú lateral). */}
        {vistaActiva === "eventos_dashboard" && (
          <Suspense fallback={<LazyFallback />}>
            <ListaEventos onNuevo={() => setVistaActiva("evento_nuevo")} />
          </Suspense>
        )}

        {vistaActiva === "evento_nuevo" && (
          <Suspense fallback={<LazyFallback />}>
            <EventoMain onGuardado={() => setVistaActiva("eventos_dashboard", { replace: true })} />
          </Suspense>
        )}

        {vistaActiva === "productos_videos" && (
          <Suspense fallback={<LazyFallback />}>
            <VideosDashboard seccion="tienda" />
          </Suspense>
        )}

        {CLAVES_NEWSLETTER.includes(vistaActiva) && (
          <div className="space-y-3">
            {filaMarcas(
              <SelectorMarcasNotas
                etiqueta="Newsletter"
                marcas={MARCAS_NEWSLETTER}
                marcaActiva={marcaNotas === "vivir" ? "vivir" : "comer"}
                onChange={setMarcaNotas}
              />,
            )}
            {/* Campañas de la marca elegida; el banner del newsletter se abre con su botón. */}
            <Suspense fallback={<LazyFallback />}>
              <CampanasNewsletter marca={marcaNotas === "vivir" ? "vivir" : "comer"} />
            </Suspense>
          </div>
        )}

        {CLAVES_CORREOS.includes(vistaActiva) && (
          <div className="space-y-4">
            <nav aria-label="Secciones de correos" className="flex flex-wrap items-center gap-2">
              {CLAVES_CORREOS.map((key) => menuOptions.find((option) => option.key === key))
                .filter(Boolean)
                .map((option) => {
                  const activa = vistaActiva === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setVistaActiva(option.key)}
                      aria-pressed={activa}
                      className={`inline-flex items-center rounded-xl px-4 py-2.5 text-sm font-medium transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        activa
                          ? "bg-white text-gray-900 shadow-sm ring-2 ring-blue-500"
                          : "bg-white/70 text-gray-500 ring-1 ring-black/10 hover:bg-white hover:text-gray-800"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
            </nav>
            {vistaActiva === "reportes_correos" && (
              <Suspense fallback={<LazyFallback />}>
                <ReportesCorreosMicrositios />
              </Suspense>
            )}
          </div>
        )}
        {vistaActiva === "infografias" && (
          <Suspense fallback={<LazyFallback />}>
            <div className="text-center text-lg">
              <InfografiaForm />
            </div>
          </Suspense>
        )}
        {vistaActiva === "usuarios" && esSuperAdmin && (
          <Suspense fallback={<LazyFallback />}>
            <div className="text-center text-lg"><ListaNotasUsuarios /></div>
          </Suspense>
        )}
        {vistaActiva === "comunidad" && (
          <Suspense fallback={<LazyFallback />}>
            <div className="text-center text-lg"><ComunidadAutores /></div>
          </Suspense>
        )}
        {vistaActiva === "metricas_b2b" && esSuperAdmin && (
          <Suspense fallback={<LazyFallback />}>
            <div className="w-full"><MetricasB2B /></div>
          </Suspense>
        )}
        {vistaActiva === "codigos_admin" && (
          <Suspense fallback={<LazyFallback />}>
            <div className="w-full"><GestionCodigos /></div>
          </Suspense>
        )}
        {CLAVES_METRICAS.includes(vistaActiva) && (
          <div className="space-y-4">
            <nav aria-label="Secciones de métricas" className="flex flex-wrap items-center gap-2">
              {opcionesMetricas.map((option) => {
                const activa = vistaActiva === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setVistaActiva(option.key)}
                    aria-pressed={activa}
                    className={`inline-flex items-center rounded-xl px-4 py-2.5 text-sm font-medium transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      activa
                        ? "bg-white text-gray-900 shadow-sm ring-2 ring-blue-500"
                        : "bg-white/70 text-gray-500 ring-1 ring-black/10 hover:bg-white hover:text-gray-800"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </nav>
            {vistaActiva === "banners_clientes" && esSuperAdmin && (
              <Suspense fallback={<LazyFallback />}>
                <div className="w-full"><BannersClientesDashboard /></div>
              </Suspense>
            )}
            {vistaActiva === "usuarios_b2b" && esSuperAdmin && (
              <Suspense fallback={<LazyFallback />}>
                <div className="w-full"><UsuariosB2BPanel /></div>
              </Suspense>
            )}
            {vistaActiva === "citas_b2b" && esSuperAdmin && (
              <Suspense fallback={<LazyFallback />}>
                <div className="w-full"><CitasB2B /></div>
              </Suspense>
            )}
            {vistaActiva === "todob2b" && esSuperAdmin && (
              <Suspense fallback={<LazyFallback />}>
                <div className="w-full"><TodoB2b /></div>
              </Suspense>
            )}
            {vistaActiva === "vetados" && (
              <div className="w-full"><ClientesVetados /></div>
            )}
          </div>
        )}
        {CLAVES_DESCUENTOS.includes(vistaActiva) && (
          <div className="space-y-4">
            <nav aria-label="Descuentos" className="flex flex-wrap items-center gap-2">
              {CLAVES_DESCUENTOS.map((key) => menuOptions.find((option) => option.key === key))
                .filter(Boolean)
                .map((option) => {
                  const activa = vistaActiva === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setVistaActiva(option.key)}
                      aria-pressed={activa}
                      className={`inline-flex items-center rounded-xl px-4 py-2.5 text-sm font-medium transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        activa
                          ? "bg-white text-gray-900 shadow-sm ring-2 ring-blue-500"
                          : "bg-white/70 text-gray-500 ring-1 ring-black/10 hover:bg-white hover:text-gray-800"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
            </nav>
            {vistaActiva === "cupones" && (
              <Suspense fallback={<LazyFallback />}>
                <div className="text-center text-lg">
                  <ListaTickets />
                </div>
              </Suspense>
            )}
          </div>
        )}
        {vistaActiva === "recetas" && (
          <Suspense fallback={<LazyFallback />}>
            <div>
              <div className="flex justify-end mb-5">
                <button
                  onClick={() => navigate("/dashboard/receta/nueva")}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-lg"
                >
                  <svg
                    className="-ml-1 mr-2 h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Nueva Receta
                </button>
              </div>
              <ListaRecetas
                key={recargarListaRecetas}
                onEditar={(receta) => {
                  navigate(`/dashboard/receta/editar/${receta.id}`);
                }}
                onCopiar={(receta) => {
                  // Copiar datos de la receta
                  const recetaParaCopiar = {
                    ...receta,
                    id: undefined,
                  };
                  navigator.clipboard.writeText(
                    JSON.stringify(recetaParaCopiar, null, 2)
                  );
                  alert("Datos de la receta copiados al portapapeles");
                }}
                onRecetaEliminada={() => {
                  setRecargarListaRecetas((prev) => prev + 1);
                }}
              />
            </div>
          </Suspense>
        )}
        {/* Compat URL antigua ?vista=trebol21 */}
        {vistaActiva === "trebol21" && (
          esSuperAdmin ? (
            <Suspense fallback={<LazyFallback />}>
              <div className="w-full">
                <BannersClientesDashboard />
              </div>
            </Suspense>
          ) : null
        )}
        {vistaActiva === "chatbot" && (
          esSuperAdmin ? (
            <Suspense fallback={<LazyFallback />}>
              <div className="w-full">
                <ChatbotPanel />
              </div>
            </Suspense>
          ) : null
        )}
        {vistaActiva === "buscador" && (
          <Suspense fallback={<LazyFallback />}>
            <div className="w-full">
              <BuscadorDashboard />
            </div>
          </Suspense>
        )}

        {CLAVES_REVISTA.includes(vistaActiva) && (
          <div className="space-y-3">
            {filaMarcas(
              <SelectorMarcasNotas
                etiqueta="Revista digital"
                marcas={MARCAS_NOTAS.filter(({ id }) =>
                  menuOptions.some((option) => option.key === REVISTA_POR_MARCA[id]),
                )}
                marcaActiva={vistaActiva === REVISTA_POR_MARCA.vivir ? "vivir" : "comer"}
                onChange={(marca) => setVistaActiva(REVISTA_POR_MARCA[marca])}
              />,
            )}
            {vistaActiva === "tematicas" && (
              <Suspense fallback={<LazyFallback />}>
                <TematicasDashboard key="comer" sinTitulo />
              </Suspense>
            )}
            {vistaActiva === "revista_vc" && (
              <Suspense fallback={<LazyFallback />}>
                <TematicasDashboard
                  key="vivir"
                  sinTitulo
                  medio="vivir-convivir"
                  notaEditarBase="/dashboard-vivir-convivir/notas/editar"
                />
              </Suspense>
            )}
          </div>
        )}

        {vistaActiva === "centro" && (
          <Suspense fallback={<LazyFallback />}>
            <CentroNoticiasDashboard />
          </Suspense>
        )}

        {vistaActiva === "entrevistas" && (
          <Suspense fallback={<LazyFallback />}>
            <CentroEntrevistasDashboard />
          </Suspense>
        )}

        {CLAVES_AGENDA.includes(vistaActiva) && (
          <div className="space-y-4">
            <nav aria-label="Agenda" className="flex flex-wrap items-center gap-2">
              {CLAVES_AGENDA.map((key) => menuOptions.find((option) => option.key === key))
                .filter(Boolean)
                .map((option) => {
                  const activa = vistaActiva === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setVistaActiva(option.key)}
                      aria-pressed={activa}
                      className={`inline-flex items-center rounded-xl px-4 py-2.5 text-sm font-medium transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        activa
                          ? "bg-white text-gray-900 shadow-sm ring-2 ring-blue-500"
                          : "bg-white/70 text-gray-500 ring-1 ring-black/10 hover:bg-white hover:text-gray-800"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
            </nav>
            {vistaActiva === "eventos_vc" && (
              <Suspense fallback={<LazyFallback />}>
                <ListaEventosColaboradores modo="eventos" />
              </Suspense>
            )}
          </div>
        )}

        {CLAVES_MICROSITIOS.includes(vistaActiva) && (
          <div className="space-y-4">
            <nav aria-label="Micrositios" className="flex flex-wrap items-center gap-2">
              {CLAVES_MICROSITIOS.map((key) => menuOptions.find((option) => option.key === key))
                .filter(Boolean)
                .map((option) => {
                  const activa = vistaActiva === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setVistaActiva(option.key)}
                      aria-pressed={activa}
                      className={`inline-flex items-center rounded-xl px-4 py-2.5 text-sm font-medium transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        activa
                          ? "bg-white text-gray-900 shadow-sm ring-2 ring-blue-500"
                          : "bg-white/70 text-gray-500 ring-1 ring-black/10 hover:bg-white hover:text-gray-800"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
            </nav>
            {vistaActiva === "proveedores_eventos" && (
              <Suspense fallback={<LazyFallback />}>
                <ListaProveedoresEventos />
              </Suspense>
            )}
            {vistaActiva === "restaurante_link" && (
              <Suspense fallback={<LazyFallback />}>
                <FormularioMain />
              </Suspense>
            )}
            {vistaActiva === "mis_restaurantes" && (
          <div className="w-full">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Mis Restaurantes</h2>
              <button
                onClick={() => navigate("/formulario")}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center transition-colors"
              >
                <FaStore className="mr-2" />
                Crear Nuevo Restaurante
              </button>
            </div>

            {restaurantesVendedor.length === 0 ? (
              <div className="bg-white rounded-xl shadow p-8 text-center">
                <FaStore className="mx-auto text-4xl text-gray-300 mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">Aún no tienes restaurantes</h3>
                <p className="text-gray-500 mb-6">Comienza creando tu primer restaurante para administrarlo.</p>
                <button
                  onClick={() => navigate("/formulario")}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg inline-flex items-center transition-colors"
                >
                  Crear Restaurante
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {restaurantesVendedor.map((restaurante) => (
                  <div key={restaurante.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow border border-gray-100">
                    <div className="h-32 bg-gray-200 relative">
                      {restaurante.imagen_portada || restaurante.logo ? (
                        <ResponsiveImg
                          src={restaurante.imagen_portada || restaurante.logo}
                          alt={restaurante.nombre}
                          width={400}
                          height={128}
                          widths={[200, 400]}
                          sizes="(max-width: 768px) 100vw, 400px"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-blue-400 to-indigo-500">
                          <FaStore className="text-white text-3xl" />
                        </div>
                      )}
                      <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-bold ${restaurante.status === 1 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {restaurante.status === 1 ? 'Activo' : 'Inactivo'}
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-lg text-gray-900 mb-1 truncate">{restaurante.nombre}</h3>
                      <p className="text-sm text-gray-500 mb-4 truncate">{restaurante.direccion || 'Sin dirección registrada'}</p>

                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate(`/formulario/${restaurante.slug}`)}
                          className="flex-1 bg-gray-900 hover:bg-gray-800 text-white text-sm font-bold py-2 px-3 rounded-lg transition-colors"
                        >
                          Administrar
                        </button>
                        {restaurante.slug && (
                          <a
                            href={`https://residente.mx/restaurantes/${restaurante.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 text-sm flex items-center mb-1"
                            title="Ver en vivo"
                          >
                            <FaMagnifyingGlass />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
            )}
          </div>
        )}

        {vistaActiva === "mediainc" && (
          <Suspense fallback={<LazyFallback />}>
            <ListaMediainc />
          </Suspense>
        )}

      </div>
        </div>
      </div>
    </div>
  );
};

export default ListaNotas;