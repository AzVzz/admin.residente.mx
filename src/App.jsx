import { Routes, Route, Link, useLocation, useParams, Navigate } from "react-router-dom";
import { useEffect, useLayoutEffect, useState } from "react";
import { Suspense, lazy } from "react";

import Header from "./componentes/Header";
import MegaMenu from "./componentes/MegaMenu";
import { DataProvider } from "./componentes/DataContext";

// import ListaRestaurantes from "./componentes/ednl/ListaRestaurantes"; // Converted to lazy
// import RestaurantePage from "./componentes/ednl/RestaurantePage"; // Converted to lazy
// import CulturalAcessForm from "./componentes/culturallAccess/CulturalAcessForm"; // Converted to lazy
// import ResidenteMain from "./componentes/residente/ResidenteMain"; // Converted to lazy
// import MainSeccionesCategorias from "./componentes/residente/componentes/seccionesCategorias/MainSeccionesCategorias"; // Converted to lazy
// import InfografiaMain from "./componentes/residente/infografia/InfografiaMain"; // Converted to lazy
import FooterPrincipal from "./componentes/FooterPrincipal";
// import PaginaCliente from "./componentes/residente/paginaCliente/PaginaCliente"; // Converted to lazy
import NoEncontrado from "./componentes/NoEncontrado";
// import DetallePost from "./componentes/residente/componentes/DetallePost"; // Converted to lazy
// import BannerRevista from "./componentes/residente/componentes/BannerRevista"; // Converted to lazy
import { urlApi, imgApi } from "./componentes/api/url.js";
// import OpinionEditorial from "./componentes/residente/componentes/formularioColaboradores/OpinionEditorial.jsx"; // Converted to lazy
// import RespuestasSemana from "./componentes/residente/componentes/formularioColaboradores/RespuestasSemana.jsx"; // Converted to lazy
// import VideoResidente from "./componentes/residente/componentes/extras/VideoResidente.jsx"; // Converted to lazy
// import LinkInBio from "./componentes/residente/instagram/LinkInBio.jsx"; // Converted to lazy
import BotonScroll from "./componentes/residente/componentes/compFormularioMain/BotonScroll.jsx";
import Proximamente from "./componentes/Proximamente.jsx";
import ViewportAdjuster from "./ViewportAdjuster.jsx";
// import InfografiaForm from "./componentes/residente/infografia/InfografiaForm.jsx"; // Converted to lazy
import { useClientesValidos } from "./hooks/useClientesValidos";
import usePageTracking from "./usePageTracking.js";
// import UanlPage from "./componentes/residente/Uanl/UanlPage.jsx"; // Converted to lazy
// import DetalleUanl from "./componentes/residente/Uanl/DetalleUanl.jsx"; // Converted to lazy
// import ListaNotasUanl from "./componentes/residente/componentes/compFormularioMain/ListaNotasUanl.jsx"; // Converted to lazy
// import DetalleColaborador from "./componentes/residente/Colaboradores/DetalleColaborador.jsx"; // Converted to lazy
// import NewsletterPage from "./componentes/residente/Newsletter/NewsletterPage.jsx"; // Converted to lazy
// import PlantillaNotas from "./componentes/residente/PlantillasRehusables/PlantillaNotas"; // Converted to lazy
// import ListaTickets from "./componentes/residente/componentes/compFormularioMain/ListaTickets"; // Converted to lazy
// import InstaHistoryPage from "./componentes/residente/InstaHistory/InstaHistoryPage.jsx"; // Converted to lazy
// import StripeCheckout from "./componentes/StripeCheckout.jsx"; // Converted to lazy
// import FormMain from "./componentes/residente/B2B/FormularioNuevoClienteB2b/FormMain.jsx"; // Converted to lazy
import B2BRoute from "./componentes/rutas/B2BRoute.jsx";
import ResidenteRoute from "./componentes/rutas/ResidenteRoute.jsx";
import SuperadminRoute from "./componentes/rutas/SuperadminRoute.jsx";
import EventosColaboradoresRoute from "./componentes/rutas/EventosColaboradoresRoute.jsx";
import ClienteMediaRoute from "./componentes/rutas/ClienteMediaRoute.jsx";
// import TerminosyCondiciones from "./componentes/residente/B2B/FormularioNuevoClienteB2b/TerminosyCondiciones.jsx"; // Converted to lazy
// import Registro from "./componentes/residente/Registro.jsx"; // Converted to lazy
// import FormularioAnuncioRevista from "./componentes/residente/B2B/FormularioAnuncioRevista.jsx"; // Converted to lazy
// import SuccessTienda from "./componentes/residente/B2B/SuccessTienda.jsx"; // Converted to lazy
// import InstaRecomendacionesPage from "./componentes/residente/InstaHistory/InstaHistoryRecomendaciones/InstaRecomendacionesPage.jsx"; // Converted to lazy

// --- LAZY LOADS (Public & Admin) ---
const ListaRestaurantes = lazy(
  () => import("./componentes/ednl/ListaRestaurantes"),
);
const CulturalAcessForm = lazy(
  () => import("./componentes/culturallAccess/CulturalAcessForm"),
);
const RestaurantePage = lazy(
  () => import("./componentes/ednl/RestaurantePage"),
);
const ResidenteMain = lazy(
  () => import("./componentes/residente/ResidenteMain"),
);
const MainSeccionesCategorias = lazy(
  () =>
    import("./componentes/residente/componentes/seccionesCategorias/MainSeccionesCategorias"),
);
const InfografiaMain = lazy(
  () => import("./componentes/residente/infografia/InfografiaMain"),
);
const PaginaCliente = lazy(
  () => import("./componentes/residente/paginaCliente/PaginaCliente"),
);
const DetallePost = lazy(
  () => import("./componentes/residente/componentes/DetallePost"),
);
const BannerRevista = lazy(
  () => import("./componentes/residente/componentes/BannerRevista"),
);
const OpinionEditorial = lazy(
  () =>
    import("./componentes/residente/componentes/formularioColaboradores/OpinionEditorial.jsx"),
);
const RespuestasSemana = lazy(
  () =>
    import("./componentes/residente/componentes/formularioColaboradores/RespuestasSemana.jsx"),
);
const VideoResidente = lazy(
  () => import("./componentes/residente/componentes/extras/VideoResidente.jsx"),
);
const LinkInBio = lazy(
  () => import("./componentes/residente/instagram/LinkInBio.jsx"),
);
const InfografiaForm = lazy(
  () => import("./componentes/residente/infografia/InfografiaForm.jsx"),
);
const ComunidadAutores = lazy(
  () => import("./componentes/residente/Comunidad/ComunidadAutores.jsx"),
);
const UanlPage = lazy(
  () => import("./componentes/residente/Uanl/UanlPage.jsx"),
);
const DetalleUanl = lazy(
  () => import("./componentes/residente/Uanl/DetalleUanl.jsx"),
);
const ListaNotasUanl = lazy(
  () =>
    import("./componentes/residente/componentes/compFormularioMain/ListaNotasUanl.jsx"),
);
const DetalleColaborador = lazy(
  () => import("./componentes/residente/Colaboradores/DetalleColaborador.jsx"),
);
const EditarPerfilColaborador = lazy(
  () =>
    import("./componentes/residente/Colaboradores/EditarPerfilColaborador.jsx"),
);
const EditarPerfilInvitado = lazy(
  () => import("./componentes/residente/Invitados/EditarPerfilInvitado.jsx"),
);
const NewsletterPage = lazy(
  () => import("./componentes/residente/Newsletter/NewsletterPage.jsx"),
);
const PlantillaNotas = lazy(
  () => import("./componentes/residente/PlantillasRehusables/PlantillaNotas"),
);
const ListaTickets = lazy(
  () =>
    import("./componentes/residente/componentes/compFormularioMain/ListaTickets"),
);
const InstaHistoryPage = lazy(
  () => import("./componentes/residente/InstaHistory/InstaHistoryPage.jsx"),
);
const StripeCheckout = lazy(() => import("./componentes/StripeCheckout.jsx"));
const FormMain = lazy(
  () =>
    import("./componentes/residente/B2B/FormularioNuevoClienteB2b/FormMain.jsx"),
);
const RegistroB2BConPlanes = lazy(
  () =>
    import("./componentes/residente/B2B/FormularioNuevoClienteB2b/RegistroB2BConPlanes.jsx"),
);
import LogeadoRoute from "./componentes/rutas/LogeadoRoute.jsx";
const RegistroLegado = lazy(
  () => import("./componentes/residente/B2B/Legado/RegistroLegado.jsx"),
);
const RegistroCantinas = lazy(
  () => import("./componentes/residente/B2B/Cantinas/RegistroCantinas.jsx"),
);
const RegistroTexasConPlanes = lazy(
  () =>
    import("./componentes/residente/B2B/FormularioTexasB2b/RegistroTexasConPlanes.jsx"),
);
const TerminosyCondiciones = lazy(
  () =>
    import("./componentes/residente/B2B/FormularioNuevoClienteB2b/TerminosyCondiciones.jsx"),
);
const Registro = lazy(() => import("./componentes/residente/Registro.jsx"));
const ConversacionesList = lazy(
  () => import("./componentes/residente/ChatbotAudit/ConversacionesList.jsx"),
);
const ChatbotStats = lazy(
  () => import("./componentes/residente/ChatbotAudit/ChatbotStats.jsx"),
);
const ChatbotIndexStatus = lazy(
  () => import("./componentes/residente/ChatbotAudit/ChatbotIndexStatus.jsx"),
);
const ChatbotFeedback = lazy(
  () => import("./componentes/residente/ChatbotAudit/ChatbotFeedback.jsx"),
);
const ChatbotMetrics = lazy(
  () => import("./componentes/residente/ChatbotAudit/ChatbotMetrics.jsx"),
);
const ChatbotB2B = lazy(
  () => import("./componentes/residente/ChatbotAudit/ChatbotB2B.jsx"),
);
const ScrapingDashboard = lazy(
  () => import("./componentes/residente/ScrapingGoogle/ScrapingDashboard.jsx"),
);
const PortadaEtiquetasDashboard = lazy(
  () => import("./componentes/residente/PortadaEtiquetas/PortadaEtiquetasDashboard.jsx"),
);
const FormularioAnuncioRevista = lazy(
  () => import("./componentes/residente/B2B/FormularioAnuncioRevista.jsx"),
);
const SuccessTienda = lazy(
  () => import("./componentes/residente/B2B/SuccessTienda.jsx"),
);
const InstaRecomendacionesPage = lazy(
  () =>
    import("./componentes/residente/InstaHistory/InstaHistoryRecomendaciones/InstaRecomendacionesPage.jsx"),
);
const CuestionarioB2C = lazy(
  () =>
    import("./componentes/residente/componentes/cuestionarioB2C/cuestionarioB2C.jsx"),
);
const B2CInterior = lazy(
  () => import("./componentes/residente/B2C/B2CInterior.jsx"),
);
const ReporteDescargasB2C = lazy(
  () => import("./componentes/residente/B2C/ReporteDescargasB2C.jsx"),
);
const GastroDestinos = lazy(
  () => import("./componentes/residente/B2C/GastroDestinos.jsx"),
);
const FormularioFisl = lazy(
  () => import("./componentes/residente/FISL/FormularioFisl.jsx"),
);
const FormularioFislInvitados = lazy(
  () => import("./componentes/residente/FISL/FormularioFislInvitados.jsx"),
);
// import FormularioBanner from "./componentes/residente/B2B/FormularioBanner.jsx";

//Admin
const FormMainResidente = lazy(
  () =>
    import("./componentes/residente/componentes/compFormularioMain/FormMainResidente"),
);
const ListaNotas = lazy(
  () =>
    import("./componentes/residente/componentes/compFormularioMain/ListaNotas"),
);
const ClienteMediaDashboard = lazy(
  () => import("./componentes/residente/clienteMedia/ClienteMediaDashboard"),
);
const ListaBorradores = lazy(
  () =>
    import(
      "./componentes/residente/componentes/compFormularioMain/ListaBorradores"
    ),
);
const PreguntasSemanales = lazy(
  () =>
    import("./componentes/residente/componentes/compFormularioMain/componentesPrincipales/PreguntasSemanales"),
);
const FormNewsletter = lazy(
  () =>
    import("./componentes/residente/componentes/compFormularioMain/FormNewsletter"),
);
const VideosDashboard = lazy(
  () =>
    import("./componentes/residente/componentes/compFormularioMain/VideosDashboard"),
);
const Videos = lazy(
  () => import("./componentes/residente/componentes/compFormularioMain/Videos"),
);
const Login = lazy(() => import("./componentes/Login"));
const FormularioMain = lazy(
  () => import("./componentes/formulario100estrellas/FormularioMain"),
);
const FormularioMainPage = lazy(
  () => import("./componentes/formulario100estrellas/FormularioMainPage"),
);
const FormularioProveedorEventos = lazy(
  () =>
    import(
      "./componentes/formulario-proveedores-eventos/FormularioProveedorEventos"
    ),
);
const FormularioProveedorEventosPage = lazy(
  () =>
    import(
      "./componentes/formulario-proveedores-eventos/FormularioProveedorEventosPage"
    ),
);
const ListaProveedoresEventos = lazy(
  () =>
    import(
      "./componentes/formulario-proveedores-eventos/ListaProveedoresEventos"
    ),
);
const PromoMain = lazy(() => import("./componentes/promociones/PromoMain"));
const EventoMain = lazy(() => import("./componentes/eventos/EventoMain"));
const ListaEventos = lazy(() => import("./componentes/eventos/ListaEventos"));
const EventoColaboradorMain = lazy(() => import("./componentes/eventos-colaboradores/EventoColaboradorMain"));
const ListaEventosColaboradores = lazy(() => import("./componentes/eventos-colaboradores/ListaEventosColaboradores"));
const EventosDashboardLayout = lazy(() => import("./componentes/eventos-colaboradores/EventosDashboardLayout"));
const TematicasDashboard = lazy(() => import("./componentes/residente/componentes/compFormularioMain/TematicasDashboard"));
const SurDeTexasLayout = lazy(() => import("./componentes/sur-de-texas/SurDeTexasLayout"));
const ListaNotasSurDeTexas = lazy(() => import("./componentes/sur-de-texas/ListaNotasSurDeTexas"));
const RedirectEditarNotaEvento = () => {
  const { id } = useParams();
  return <Navigate to={`/dashboard-vivir-convivir/notas/editar/${id}`} replace />;
};
const ListaTematicas = lazy(
  () => import("./componentes/residente/componentes/compFormularioMain/ListaTematicas")
);
const FormTematica = lazy(
  () => import("./componentes/residente/componentes/compFormularioMain/FormTematica")
);

const FormularioRevistaBannerNueva = lazy(
  () =>
    import("./componentes/residente/componentes/compFormularioMain/FormularioRevistaBanner"),
);
const CrisisRestaurantera = lazy(() => import("./componentes/residente/B2B/CrisisRestaurantera"));
const EtiquetaRestauranteraB2B = lazy(
  () => import("./componentes/residente/B2B/EtiquetaRestauranteraB2B"),
);
const B2BDashboard = lazy(
  () => import("./componentes/residente/B2B/B2BDashboard"),
);
const B2BDashboardAdminView = lazy(
  () => import("./componentes/residente/B2B/B2BDashboardAdminView"),
);
const BannersDashboard = lazy(
  () => import("./componentes/residente/componentes/banners/BannersDashboard"),
);
const ComprarBanner = lazy(
  () => import("./componentes/residente/componentes/banners/ComprarBanner"),
);

const ForgotPassword = lazy(() => import("./componentes/ForgotPassword"));
const ResetPassword = lazy(() => import("./componentes/ResetPassword"));
const RegistroInvitados = lazy(
  () =>
    import("./componentes/residente/B2B/FormularioNuevoClienteB2b/RegistroInvitados"),
);
const GestionCodigos = lazy(
  () => import("./componentes/residente/Admin/GestionCodigos"),
);
const CentroNoticias = lazy(
  () => import("./componentes/residente/CentroNoticias/CentroNoticias"),
);
const CentroEntrevistas = lazy(
  () => import("./componentes/residente/CentroEntrevistas/CentroEntrevistas"),
);
const CampanasNewsletter = lazy(
  () => import("./componentes/residente/Newsletter/CampanasNewsletter"),
);
const NuevaCampana = lazy(
  () => import("./componentes/residente/Newsletter/NuevaCampana"),
);
const ReportesCorreosMicrositios = lazy(
  () => import("./componentes/residente/Newsletter/ReportesCorreosMicrositios"),
);
const FormularioReceta = lazy(
  () =>
    import("./componentes/residente/componentes/compFormularioMain/FormularioReceta"),
);
const ListaRecetas = lazy(
  () =>
    import("./componentes/residente/componentes/compFormularioMain/ListaRecetas"),
);

const notasPrueba = [
  {
    id: 1,
    titulo: "Ejemplo Nota 1",
    imagen: "https://via.placeholder.com/300",
    fecha: "Octubre 2025",
    sticker: ["categoria1"],
  },
  {
    id: 2,
    titulo: "Ejemplo Nota 2",
    imagen: "https://via.placeholder.com/300",
    fecha: "Octubre 2025",
    sticker: ["categoria2"],
  },
  {
    id: 3,
    titulo: "Ejemplo Nota 3",
    imagen: "https://via.placeholder.com/300",
    fecha: "Octubre 2025",
    sticker: ["categoria3"],
  },
];

// Avisa cuándo la pantalla de la ruta ya terminó de cargar. Dentro de un
// <Suspense> no se monta hasta que todo lo demás esté listo, y si la ruta
// vuelve a suspenderse se desmonta, así que sirve de señal de "ya cargó".
const MarcarRutaLista = ({ onCambio }) => {
  useLayoutEffect(() => {
    onCambio(true);
    return () => onCambio(false);
  }, [onCambio]);
  return null;
};

function App() {
  usePageTracking();

  const location = useLocation();
  const [showMegaMenu, setShowMegaMenu] = useState(false);
  // false mientras carga la pantalla (así el footer no aparece solo y luego salta)
  const [rutaLista, setRutaLista] = useState(false);
  const { clientesValidos, loading: clientesLoading } = useClientesValidos();

  // Fallback para clientes válidos
  const clientesPredefinidos = [
    "mama-de-rocco",
    "barrio-antiguo",
    "otrocliente",
    "heybanco",
    "patolobo",
  ];
  const listaClientes =
    clientesValidos.length > 0 ? clientesValidos : clientesPredefinidos;

  useEffect(() => {
    const pathCliente = location.pathname.split("/")[1];

    if (location.pathname === "/culturallaccess") {
      document.body.style.backgroundImage = `url("https://residente.mx/fotos/fotos-estaticas/componente-cultural/background-cultural-access.webp")`;
      document.body.style.backgroundSize = "cover";
      document.body.style.backgroundPosition = "center";
      document.body.style.backgroundRepeat = "no-repeat";
      document.body.style.backgroundColor = "";
    } else if (
      listaClientes.includes(pathCliente) ||
      location.pathname.startsWith("/seccion/")
    ) {
      document.body.style.backgroundImage = "";
      document.body.style.backgroundColor = "#DDDDDE"; // Fondo Gris 15% #D9D9D9
    } else if (location.pathname === "/foto-news") {
      document.body.style.backgroundImage = "";
      document.body.style.backgroundColor = "#fff"; // Fondo blanco para newsletter
    } else {
      document.body.style.backgroundImage = "";
      document.body.style.backgroundColor = "#DDDDDE"; // Amarillo
    }

    return () => {
      document.body.style.backgroundImage = "";
      document.body.style.backgroundColor = "#DDDDDE";
    };
  }, [location.pathname]);

  const isSeccionRoute = location.pathname.startsWith("/seccion/");
  const isCulturalAccess = location.pathname === "/culturallaccess";
  const isLinkInBio = location.pathname === "/linkinbio";
  // La landing de Legado va sin header
  // Cantinas usa el mismo formato (sin header, megamenú ni footer)
  const isLegado = ["/registrob2b-legado", "/registrob2b-cantinas"].includes(location.pathname);
  const isB2BDashboard = location.pathname === "/dashboardb2b";
  const isClienteMediaDash = location.pathname.startsWith("/dashboard-cliente");
  const isFisl =
    location.pathname === "/fisl" ||
    location.pathname.startsWith("/crisis-restaurantera") ||
    location.pathname === "/dashboardb2b/crisis-restaurantera" ||
    location.pathname === "/dashboardb2b/8-fuerzas-que-estan-cambiando-la-industria-restaurantera" ||
    location.pathname === "/8-fuerzas" ||
    location.pathname === "/conferencia-video";

  return (
    <DataProvider>
      <ViewportAdjuster />
      <div className="min-h-screen flex flex-col">
        {!isCulturalAccess && !isSeccionRoute && !isLinkInBio && !isClienteMediaDash && !isFisl && !isLegado && (
          <div
            className={`transition-all duration-300 relative z-20 ${
              showMegaMenu
                ? "-translate-y-full opacity-0 pointer-events-none"
                : "opacity-100" /* sin translate: crearía un contenedor que impide que la barra del header quede fija al hacer scroll */
            }`}
          >
            <div />
            <Header />
          </div>
        )}
        {/* MegaMenu con transición de entrada */}
        {location.pathname !== "/culturallaccess" &&
          location.pathname !== "/linkinbio" &&
          !isClienteMediaDash &&
          !isFisl &&
          !isLegado && (
            <div
              className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
                showMegaMenu
                  ? "translate-y-0 opacity-100"
                  : "-translate-y-full opacity-0 pointer-events-none"
              }`}
            >
              <div />
              <MegaMenu />
            </div>
          )}
        <main
          className={`flex-grow min-h-[70vh] ${isB2BDashboard ? "overflow-x-auto" : "overflow-x-clip"} w-full relative z-10 ${isLinkInBio || isClienteMediaDash ? "" : "px-10 sm:px-0"}`}
        >
          {/* min-h-[70vh] reserva altura para que el footer no shiftee
              cuando Suspense pasa del fallback "Cargando..." al contenido
              real de la ruta (que suele ser mas alto). Reduce CLS del SPA
              en desktop sin afectar paginas grandes (siguen creciendo). */}
          <Suspense fallback={null}>
            <Routes>
              <Route
                path="/antiguo-main"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <ResidenteMain />
                  </div>
                }
              />

              <Route
                path="/infografia"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <InfografiaMain />
                  </div>
                }
              />

              <Route
                path="/notas/*"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <BannerRevista />
                  </div>
                }
              />

              <Route
                path="/notas/:id"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <BannerRevista />
                  </div>
                }
              />

              {/* Ver una nota en especifico */}
              <Route
                path="/notas/:id"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <DetallePost />
                  </div>
                }
              />

              <Route
                path="/seccion/:seccion/categoria/:categoria/*"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <MainSeccionesCategorias />
                  </div>
                }
              />

              <Route
                path="/seccion/:seccion/categoria/:categoria/nota/:id"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <MainSeccionesCategorias />
                  </div>
                }
              />

              {/* Estrellas de Nuevo León */}
              <Route
                path="/ednl"
                element={
                  <div className="max-w-[1080px] mx-auto py-10 sm:px-0">
                    <ListaRestaurantes />
                  </div>
                }
              />

              {/* HeyBanco - ahora manejado por la ruta general de clientes */}

              <Route
                path="/restaurantes/:slug"
                element={
                  <div className="max-w-[680px] mx-auto py-10 sm:px-0">
                    <RestaurantePage />
                  </div>
                }
              />

              <Route
                path="/culturallaccess"
                element={
                  <div className="max-w-[1080px] mx-auto py-10">
                    <CulturalAcessForm />
                  </div>
                }
              />

              <Route
                path="/registrocolaboradores"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <OpinionEditorial />
                  </div>
                }
              />

              <Route
                path="/cuestionarioB2C"
                element={
                  <div className="max-w-[1080px] mx-auto py-10">
                    <CuestionarioB2C />
                  </div>
                }
              />

              <Route
                path="/guia-destinos"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <GastroDestinos />
                  </div>
                }
              />

              <Route
                path="/fisl"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <FormularioFisl />
                  </div>
                }
              />

              <Route
                path="/crisis-restaurantera"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <FormularioFislInvitados fechaEvento="2026-10-28" />
                  </div>
                }
              />

              <Route
                path="/crisis-restaurantera-martes"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <FormularioFislInvitados fechaEvento="2026-10-27" />
                  </div>
                }
              />

              <Route
                path="/B2C"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <B2CInterior />
                  </div>
                }
              />

              <Route
                path="/reporte-descargas-b2c"
                element={
                  <ResidenteRoute>
                    <ReporteDescargasB2C />
                  </ResidenteRoute>
                }
              />

              {/* Chatbot — Auditoría (residente only) — antes del wildcard */}
              <Route
                path="/chatbot/conversaciones"
                element={
                  <ResidenteRoute>
                    <ConversacionesList />
                  </ResidenteRoute>
                }
              />
              <Route
                path="/chatbot/stats"
                element={
                  <ResidenteRoute>
                    <ChatbotStats />
                  </ResidenteRoute>
                }
              />
              <Route
                path="/chatbot/indice"
                element={
                  <ResidenteRoute>
                    <ChatbotIndexStatus />
                  </ResidenteRoute>
                }
              />
              <Route
                path="/chatbot/feedback"
                element={
                  <ResidenteRoute>
                    <ChatbotFeedback />
                  </ResidenteRoute>
                }
              />
              <Route
                path="/chatbot/b2b"
                element={
                  <ResidenteRoute>
                    <ChatbotB2B />
                  </ResidenteRoute>
                }
              />
              <Route
                path="/chatbot/metrics"
                element={
                  <ResidenteRoute>
                    <ChatbotMetrics />
                  </ResidenteRoute>
                }
              />
              <Route
                path="/scraping-google"
                element={
                  <ResidenteRoute>
                    <ScrapingDashboard />
                  </ResidenteRoute>
                }
              />
              <Route
                path="/portada-etiquetas"
                element={
                  <ResidenteRoute>
                    <PortadaEtiquetasDashboard />
                  </ResidenteRoute>
                }
              />

              {/* Mama de Rocco / Barrio Antiguo etc. - DEBE ir al final antes de * */}
              <Route
                path="/:nombreCliente"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <PaginaCliente />
                  </div>
                }
              />

              <Route path="*" element={<NoEncontrado />} />

              {/* Borrar todo despues */}
              <Route
                path="/video"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <VideoResidente />
                  </div>
                }
              />

              {/* Página instagram */}
              <Route path="/linkinbio" element={<LinkInBio />} />

              {/* Usuario */}
              <Route path="/colaboradores" element={<RespuestasSemana />} />

              {/* UANL */}
              <Route
                path="/uanl"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <UanlPage />
                  </div>
                }
              />
              <Route
                path="/uanl/:id"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <DetalleUanl />
                  </div>
                }
              />

              <Route
                path="/colaborador/:id"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <DetalleColaborador />
                  </div>
                }
              />

              {/* Editar perfil de colaborador */}
              <Route
                path="/editar-perfil-colaborador"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <EditarPerfilColaborador />
                  </div>
                }
              />

              {/* Editar perfil de invitado */}
              <Route
                path="/editar-perfil-invitado"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <EditarPerfilInvitado />
                  </div>
                }
              />

              <Route
                path="/stripe-checkout"
                element={
                  <div className="max-w-[1080px] mx-auto py-10">
                    <StripeCheckout />
                  </div>
                }
              />

              <Route
                path="/foto-news"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <NewsletterPage />
                  </div>
                }
              />

              <Route
                path="/plantilla"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <PlantillaNotas
                      posts={[...notasPrueba]}
                      notasDestacadas={[...notasPrueba]}
                      handleCardClick={() => {}}
                    />
                  </div>
                }
              />

              {/* <Route
                path="/b2b"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <B2BMain />
                  </div>
                }
              /> */}

              <Route
                path="/instahistory"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <InstaHistoryPage />
                  </div>
                }
              />

              <Route
                path="/instarecomendaciones"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <InstaRecomendacionesPage />
                  </div>
                }
              />

              <Route
                path="/registrob2b/prueba"
                element={<RegistroB2BConPlanes modoPrueba />}
              />
              <Route path="/registrob2b" element={<RegistroB2BConPlanes />} />
              <Route
                path="/registrob2b-texas"
                element={<RegistroTexasConPlanes />}
              />
              <Route
                path="/registrob2b-legado"
                element={
                  <LogeadoRoute>
                    <RegistroLegado />
                  </LogeadoRoute>
                }
              />
              <Route
                path="/registrob2b-cantinas"
                element={
                  <LogeadoRoute>
                    <RegistroCantinas />
                  </LogeadoRoute>
                }
              />

              <Route
                path="/registro"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <Registro />
                  </div>
                }
              />

              <Route
                path="/registroinvitados"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <RegistroInvitados />
                  </div>
                }
              />

              {/* Centro de Noticias — formulario público (sin login) */}
              <Route
                path="/centro-de-noticias"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <CentroNoticias />
                  </div>
                }
              />

              {/* Centro de Entrevistas — formulario público (sin login) */}
              <Route
                path="/centro-de-entrevistas"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <CentroEntrevistas />
                  </div>
                }
              />

              {/*================================*/}

              {/* Dashboard - Panel Principal */}
              <Route
                path="/dashboard"
                element={
                  <div className="mx-auto">
                    <ListaNotas />
                  </div>
                }
              />

              {/* Dashboard cliente media (banners + notas) */}
              <Route
                path="/dashboard-cliente"
                element={
                  <ClienteMediaRoute>
                    <ClienteMediaDashboard />
                  </ClienteMediaRoute>
                }
              />
              <Route
                path="/dashboard-cliente/nueva"
                element={
                  <ClienteMediaRoute>
                    <div className="max-w-dashboard mx-auto px-4 py-6">
                      <FormMainResidente />
                    </div>
                  </ClienteMediaRoute>
                }
              />
              <Route
                path="/dashboard-cliente/editar/:id"
                element={
                  <ClienteMediaRoute>
                    <div className="max-w-dashboard mx-auto px-4 py-6">
                      <FormMainResidente />
                    </div>
                  </ClienteMediaRoute>
                }
              />

              {/* Dashboard - Recuperación de borradores */}
              <Route
                path="/dashboard/recuperacion"
                element={
                  <div className="max-w-dashboard mx-auto">
                    <ListaBorradores />
                  </div>
                }
              />

              {/* Dashboard - Nota Nueva */}
              <Route
                path="dashboard/nota/nueva"
                element={
                  <div className="max-w-dashboard mx-auto">
                    <FormMainResidente />
                  </div>
                }
              />

              {/* Dashboard - Nota Editar */}
              <Route
                path="dashboard/nota/editar/:id"
                element={
                  <div className="max-w-dashboard mx-auto">
                    <FormMainResidente />
                  </div>
                }
              />

              {/* Dashboard - Receta Nueva */}
              <Route
                path="dashboard/receta/nueva"
                element={
                  <div className="max-w-dashboard mx-auto">
                    <FormularioReceta />
                  </div>
                }
              />

              {/* Dashboard - Receta Editar */}
              <Route
                path="dashboard/receta/editar/:id"
                element={
                  <div className="max-w-dashboard mx-auto">
                    <FormularioReceta />
                  </div>
                }
              />

              {/* Admin */}
              <Route
                path="/preguntassemanales"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <PreguntasSemanales />
                  </div>
                }
              />

              {/* Admin */}
              <Route path="/formnewsletter" element={<FormNewsletter />} />

              {/* Newsletter / Correos */}
              <Route
                path="/correos"
                element={<ResidenteRoute><CampanasNewsletter /></ResidenteRoute>}
              />
              <Route
                path="/correos/nueva"
                element={<ResidenteRoute><NuevaCampana /></ResidenteRoute>}
              />
              <Route
                path="/correos/editar/:id"
                element={<ResidenteRoute><NuevaCampana /></ResidenteRoute>}
              />
              <Route
                path="/reportes-correos-micrositios"
                element={<ResidenteRoute><ReportesCorreosMicrositios /></ResidenteRoute>}
              />

              {/* Admin */}
              <Route
                path="/videosDashboard"
                element={
                  <div className="max-w-dashboard mx-auto">
                    <VideosDashboard />
                  </div>
                }
              />

              {/* Admin */}
              <Route
                path="/videosFormulario"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <Videos />
                  </div>
                }
              />
              <Route
                path="/videosFormulario/:id"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <Videos />
                  </div>
                }
              />

              {/* Admin */}
              <Route path="/" element={<Navigate to="/registro" replace />} />

              {/* Admin */}
              <Route
                path="/login"
                element={
                  <div className="max-w-[1080px] mx-auto py-10">
                    <Login />
                  </div>
                }
              />

              <Route
                path="/recuperar-password"
                element={
                  <div className="max-w-[1080px] mx-auto py-10">
                    <ForgotPassword />
                  </div>
                }
              />

              <Route
                path="/restablecer-password/:token"
                element={
                  <div className="max-w-[1080px] mx-auto py-10">
                    <ResetPassword />
                  </div>
                }
              />

              {/* Admin */}
              <Route
                path="/formulario"
                element={
                  <div className="max-w-[1080px] mx-auto py-10 sm:px-0">
                    <FormularioMain />
                  </div>
                }
              />

              {/* Admin */}
              <Route
                path="/formulario/:slug"
                element={
                  <div className="max-w-[1080px] mx-auto py-10 sm:px-0">
                    <FormularioMainPage />
                  </div>
                }
              />

              {/* Admin — Proveedores Vivir y Convivir (paralelo a /formulario) */}
              <Route
                path="/formulario-proveedor-eventos"
                element={
                  <div className="max-w-[1080px] mx-auto py-10 sm:px-0">
                    <FormularioProveedorEventos />
                  </div>
                }
              />
              <Route
                path="/formulario-proveedor-eventos/:slug"
                element={
                  <div className="max-w-[1080px] mx-auto py-10 sm:px-0">
                    <FormularioProveedorEventosPage />
                  </div>
                }
              />
              <Route
                path="/proveedores-eventos"
                element={<ListaProveedoresEventos />}
              />

              {/* Admin */}
              <Route
                path="/promo"
                element={
                  <div className="max-w-[1080px] mx-auto py-10">
                    <PromoMain />
                  </div>
                }
              />

              {/* Admin */}
              <Route
                path="/revistas/nueva"
                element={<FormularioRevistaBannerNueva />}
              />

              {/* Admin */}
              <Route path="/infografias" element={<InfografiaForm />} />

              {/* Admin — Comunidad (avatares editables) */}
              <Route path="/comunidad" element={<ComunidadAutores />} />

              {/* Formulario de compra de banners */}
              <Route path="/banners" element={<ComprarBanner />} />

              <Route
                path="/admin/uanl"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <ListaNotasUanl />
                  </div>
                }
              />

              {/* Admin */}
              <Route
                path="/dashboardtickets"
                element={
                  <div className="max-w-dashboard mx-auto">
                    <ListaTickets />
                  </div>
                }
              />

              {/* Admin — Eventos */}
              <Route
                path="/evento"
                element={
                  <div className="max-w-[1080px] mx-auto py-10">
                    <EventoMain />
                  </div>
                }
              />


              {/* Admin — Dashboard Eventos */}
              <Route
                path="/dashboardeventos"
                element={
                  <div className="max-w-dashboard mx-auto">
                    <ListaEventos />
                  </div>
                }
              />

              {/* Dashboard separado — Eventos de colaboradores (rol "colaborador_eventos"; Ticketpolis es el primero, cada colaborador ve solo lo suyo) */}
              <Route
                path="/dashboard-vivir-convivir"
                element={
                  <EventosColaboradoresRoute>
                    <EventosDashboardLayout />
                  </EventosColaboradoresRoute>
                }
              >
                <Route index element={<Navigate to="notas" replace />} />
                <Route path="notas" element={<ListaEventosColaboradores modo="notas" />} />
                <Route path="notas/nueva" element={<EventoColaboradorMain />} />
                <Route path="notas/editar/:id" element={<EventoColaboradorMain />} />
                <Route path="eventos" element={<ListaEventosColaboradores modo="eventos" />} />
                <Route path="eventos/nueva" element={<EventoColaboradorMain />} />
                <Route path="eventos/editar/:id" element={<EventoColaboradorMain />} />
                <Route
                  path="revista-digital"
                  element={
                    <TematicasDashboard
                      medio="vivir-convivir"
                      notaEditarBase="/dashboard-vivir-convivir/notas/editar"
                    />
                  }
                />
              </Route>
              {/* Dashboard provisional — notas de Sur de Texas (notas de Residente con etiqueta "sur de texas") */}
              <Route path="/dashboard-sur-de-texas" element={<SurDeTexasLayout />}>
                <Route index element={<Navigate to="notas" replace />} />
                <Route path="notas" element={<ListaNotasSurDeTexas />} />
                <Route path="notas/nueva" element={<FormMainResidente />} />
                <Route path="notas/editar/:id" element={<FormMainResidente />} />
              </Route>

              {/* Rutas anteriores (compatibilidad) */}
              <Route path="/dashboard-eventos-colab" element={<Navigate to="/dashboard-vivir-convivir/notas" replace />} />
              <Route path="/dashboard-eventos-colab/nuevo" element={<Navigate to="/dashboard-vivir-convivir/eventos/nueva" replace />} />
              <Route path="/dashboard-eventos-colab/editar/:id" element={<RedirectEditarNotaEvento />} />


              {/* Admin */}
              <Route
                path="/dashboardb2b"
                element={
                  <B2BRoute>
                    <div className="min-w-[1080px] max-w-[1200px] mx-auto px-1">
                      <B2BDashboard />
                    </div>
                  </B2BRoute>
                }
              />

              {/* Videos de Crisis restaurantera (botón «8 fuerzas» del dashboard) */}
              <Route path="/8-fuerzas" element={<CrisisRestaurantera />} />
              <Route path="/conferencia-video" element={<CrisisRestaurantera />} />
              <Route path="/dashboardb2b/8-fuerzas-que-estan-cambiando-la-industria-restaurantera" element={<CrisisRestaurantera />} />
              <Route
                path="/dashboardb2b/etiqueta-restaurantera"
                element={
                  <B2BRoute>
                    <EtiquetaRestauranteraB2B />
                  </B2BRoute>
                }
              />
              {/* Ruta anterior: redirige a la nueva para que la URL siempre muestre el título */}
              <Route path="/dashboardb2b/crisis-restaurantera" element={<Navigate to="/dashboardb2b/8-fuerzas-que-estan-cambiando-la-industria-restaurantera" replace />} />

              {/* Vista de superadmin para inspeccionar el dashboard de un cliente B2B */}
              <Route
                path="/dashboardb2b/cliente/:userId"
                element={
                  <SuperadminRoute>
                    <div className="min-w-[1080px] max-w-[1200px] mx-auto px-1">
                      <B2BDashboardAdminView />
                    </div>
                  </SuperadminRoute>
                }
              />

              {/* Ruta de éxito después de pago en tienda B2B */}
              <Route path="/success-tienda" element={<SuccessTienda />} />

              <Route
                path="/admin/codigos"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <GestionCodigos />
                  </div>
                }
              />

              {/* Admin */}
              <Route
                path="/terminos-y-condiciones"
                element={
                  <div className="max-w-[1080px] mx-auto">
                    <TerminosyCondiciones />
                  </div>
                }
              />
            </Routes>
            <MarcarRutaLista onCambio={setRutaLista} />
          </Suspense>
        </main>
        {/* Botón flotante para ir arriba */}
        <BotonScroll />
        {rutaLista &&
          location.pathname !== "/culturallaccess" &&
          location.pathname !== "/linkinbio" &&
          !isClienteMediaDash &&
          !isFisl &&
          !isLegado && (
            <footer
              className={
                location.pathname === "/registrob2b" ||
                location.pathname === "/registrob2b-texas" ||
                location.pathname === "/registrob2b-legado" ||
                location.pathname === "/registrob2b-cantinas" ||
                location.pathname === "/registroinvitados" ||
                location.pathname === "/registrocolaboradores"
                  ? "hidden sm:block"
                  : ""
              }
            >
              {location.pathname === "/dashboard" ? (
                // Dashboard de administración: sin el footer grande, solo copyright y términos.
                <p className="mx-auto max-w-dashboard px-4 py-6 text-center font-roman text-xs text-black">
                  © {new Date().getFullYear()} Residente Restaurante Media |{" "}
                  <Link to="/terminos-y-condiciones" className="underline">
                    Términos y condiciones
                  </Link>
                </p>
              ) : (
                <FooterPrincipal />
              )}
            </footer>
          )}
      </div>
    </DataProvider>
  );
}

export default App;
