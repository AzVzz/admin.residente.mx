import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../../Context";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaArrowLeft,
  FaPlus,
  FaEye,
  FaEyeSlash,
  FaTrash,
  FaEdit,
  FaPlay,
} from "react-icons/fa";
import {
  obtenerVideos,
  eliminarVideo,
  toggleVideoEstadoInteligente,
} from "../../../api/videosApi";
import BarraSubidasVideo from "./BarraSubidasVideo";
import PaquetesVideos from "./PaquetesVideos";
import GrupoVideosBanda from "./GrupoVideosBanda";
import GrupoNuevoTarjeta from "./GrupoNuevoTarjeta";
import { createPortal } from "react-dom";
import GrupoVideosModal from "./GrupoVideosModal";
import { paquetesAdminGet } from "../../../api/videoPaquetesApi";
import {
  PrecioGrupo,
  VentanaClavePrecios,
  paqueteDeGrupo,
  useClavePrecios,
} from "./PreciosVentanas";
import {
  gruposAdminGet,
  grupoCrear,
  grupoEditar,
  grupoEliminar,
  gruposOrdenar,
  gruposVideosOrdenar,
} from "../../../api/videoGruposApi";
import SubidaPorTanda from "./SubidaPorTanda";

const etiquetaTitulo = (video) => {
  if (video.titulo?.trim()) return video.titulo.trim();
  if (video.archivo) return "Video sin título";
  try {
    const u = new URL(video.url || "");
    if (u.hostname.includes("instagram")) return "Reel de Instagram";
  } catch {
    /* ignore */
  }
  return video.url || "Sin título";
};

const VideoCard = ({
  video,
  formatearFecha,
  onToggle,
  onEdit,
  onDelete,
  cambiando,
  proporcion = "aspect-video",
}) => {
  const titulo = etiquetaTitulo(video);
  const esArchivo = Boolean(video.archivo);

  return (
    <article className="flex flex-col text-left">
      <div className={`group relative overflow-hidden bg-neutral-900 w-full ${proporcion}`}>
        <img
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          src={video.imagen}
          alt={titulo}
          onError={(e) => {
            e.target.src = "/fotos/fotos-estaticas/fotodeprueba.png";
          }}
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/70 text-white">
            <FaPlay className="translate-x-0.5" />
          </span>
        </div>
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          <span
            className={`inline-flex px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
              video.tipo === "editorial"
                ? "bg-[#fff200] text-black"
                : "bg-purple-600 text-white"
            }`}
          >
            {video.tipo === "editorial" ? "Editorial" : "Comercial"}
          </span>
          {video.mandar_b2b && (
            <span className="inline-flex px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide bg-black text-white">
              B2B
            </span>
          )}
          {video.crisis_restaurantera && (
            <span className="inline-flex px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide bg-sky-600 text-white">
              Crisis
            </span>
          )}
          {video.revista_digital && (
            <span className="inline-flex px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide bg-amber-500 text-black">
              Revista
            </span>
          )}
          {video.privado && (
            <span className="inline-flex px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide bg-emerald-700 text-white">
              Paquete
            </span>
          )}
          {video.lo_mas_nuevo && !video.privado && (
            <span className="inline-flex px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide bg-[#fff200] text-black">
              Lo más nuevo
            </span>
          )}
        </div>
        <div className="absolute right-2 top-2">
          <span
            className={`inline-flex px-2 py-0.5 text-[11px] font-semibold ${
              video.activo
                ? "bg-green-600 text-white"
                : "bg-red-600 text-white"
            }`}
          >
            {video.activo ? "Activo" : "Inactivo"}
          </span>
        </div>
      </div>

      <h3 className="mt-2 px-0.5 text-center text-[16px] font-black leading-tight text-black line-clamp-2">
        {titulo}
      </h3>
      <p className="mt-1 text-center text-[12px] text-black/55 font-roman">
        {formatearFecha(video.fecha)}
        {esArchivo ? " · Archivo" : " · Enlace"}
      </p>

      <div className="mt-3 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => onToggle(video.id)}
          disabled={cambiando === video.id}
          className={`inline-flex items-center justify-center rounded-md px-3 py-2 text-sm ${
            cambiando === video.id
              ? "cursor-not-allowed bg-gray-100 text-gray-400"
              : video.activo
                ? "bg-red-100 text-red-700 hover:bg-red-200"
                : "bg-green-100 text-green-700 hover:bg-green-200"
          }`}
          title={video.activo ? "Desactivar" : "Activar"}
        >
          {cambiando === video.id ? (
            <span className="h-4 w-4 animate-spin rounded-full border-b-2 border-current" />
          ) : video.activo ? (
            <FaEyeSlash className="h-4 w-4" />
          ) : (
            <FaEye className="h-4 w-4" />
          )}
        </button>
        <button
          type="button"
          onClick={() => onEdit(video.id)}
          className="inline-flex items-center justify-center rounded-md bg-blue-100 px-3 py-2 text-sm text-blue-700 hover:bg-blue-200"
          title="Editar"
        >
          <FaEdit className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(video)}
          className="inline-flex items-center justify-center rounded-md bg-red-100 px-3 py-2 text-sm text-red-700 hover:bg-red-200"
          title="Eliminar"
        >
          <FaTrash className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
};

// seccion: "editorial" | "tienda" → al abrir, baja a esa parte del dashboard (los dos botones del menú usan este mismo dashboard).
const VideosDashboard = ({ seccion = null }) => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [videos, setVideos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [mensajeExito, setMensajeExito] = useState(null);
  const [confirmarEliminar, setConfirmarEliminar] = useState(null);
  const [videoCambiando, setVideoCambiando] = useState(null);
  const [pestana, setPestana] = useState("videos"); // videos | paquetes
  const [tandaAbierta, setTandaAbierta] = useState(false);
  const [subidaGrupo, setSubidaGrupo] = useState(null); // { id, titulo } del grupo que recibe videos nuevos
  const [tandaIds, setTandaIds] = useState([]); // uploadIds de la última tanda
  const [paquetes, setPaquetes] = useState([]);
  const [gruposApi, setGruposApi] = useState(null); // null = no se pudo cargar
  const [errorGrupos, setErrorGrupos] = useState(null);
  // Grupo recién creado: entra abriendo su altura y empuja a los demás hacia abajo.
  const [grupoEntrando, setGrupoEntrando] = useState(null);
  const [entradaAbierta, setEntradaAbierta] = useState(false);
  // Botón "Videos editoriales": cuando ya cargaron videos y grupos, baja a esa sección (una sola vez).
  // Se repite un instante después porque la altura de la página aún se acomoda.
  const yaBajo = useRef(false);
  useEffect(() => {
    const listo = !cargando && (gruposApi !== null || errorGrupos);
    if (!listo || seccion !== "editorial" || yaBajo.current) return;
    yaBajo.current = true;
    const bajar = (suave) =>
      document.getElementById("videos-editoriales")?.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
    setTimeout(() => bajar(true), 50);
    setTimeout(() => bajar(false), 900);
  }, [cargando, gruposApi, errorGrupos, seccion]);
  const [grupoForm, setGrupoForm] = useState(undefined); // undefined cerrado, null nuevo, objeto editar
  const [grupoPorEliminar, setGrupoPorEliminar] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);
  const { claveLista, setClaveLista } = useClavePrecios();
  const [ventanaClave, setVentanaClave] = useState(false);

  const limpiarMensajes = () => {
    setTimeout(() => {
      setError(null);
      setMensajeExito(null);
    }, 5000);
  };

  useEffect(() => {
    cargarVideos();
    // Si llegamos desde la pantalla de seguimiento porque terminó una subida
    const terminado = location.state?.videoListo;
    if (terminado !== undefined) {
      setMensajeExito(
        terminado ? `«${terminado}» ya está en el dashboard` : "El video ya está en el dashboard",
      );
      limpiarMensajes();
      navigate(location.pathname + location.search, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Los paquetes arman las bandas de grupo; si no hay permiso, simplemente no se muestran.
  const cargarPaquetes = async () => {
    try {
      setPaquetes(await paquetesAdminGet(token));
    } catch {
      setPaquetes([]);
    }
  };

  const cargarGrupos = async () => {
    try {
      setGruposApi(await gruposAdminGet(token));
      setErrorGrupos(null);
    } catch (err) {
      setGruposApi(null);
      setErrorGrupos(err.message || "No se pudieron cargar los grupos");
    }
  };

  useEffect(() => {
    if (pestana === "videos") {
      cargarPaquetes();
      cargarGrupos();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pestana]);

  // silencioso: refresca la lista sin tapar la pantalla con el "Cargando…"
  const cargarVideos = async ({ silencioso = false } = {}) => {
    try {
      if (!silencioso) setCargando(true);
      const videosData = await obtenerVideos(token);
      setVideos(videosData);
    } catch (err) {
      if (!silencioso) setError("Error al cargar los videos");
      console.error(err);
    } finally {
      if (!silencioso) setCargando(false);
    }
  };

  // La barra avisa cuando termina una subida: se actualiza la lista sola.
  const alTerminarSubida = async (titulo) => {
    await Promise.all([cargarVideos({ silencioso: true }), cargarGrupos()]);
    setMensajeExito(titulo ? `«${titulo}» ya está en el dashboard` : "Un video nuevo ya está en el dashboard");
    limpiarMensajes();
  };

  const toggleEstado = async (id) => {
    try {
      setVideoCambiando(id);
      const videoActual = videos.find((v) => v.id === id);
      if (!videoActual) throw new Error("Video no encontrado");

      const estadoActual = videoActual.activo;
      const nuevoEstado = !estadoActual;
      const resultado = await toggleVideoEstadoInteligente(
        id,
        token,
        estadoActual,
      );

      if (resultado.success) {
        setVideos((prevVideos) =>
          prevVideos.map((video) =>
            video.id === id
              ? { ...video, activo: nuevoEstado, estado: nuevoEstado }
              : video,
          ),
        );
        setMensajeExito(
          `Video ${nuevoEstado ? "activado" : "desactivado"} exitosamente`,
        );
        limpiarMensajes();
      } else {
        throw new Error(resultado.message || "Error al cambiar estado");
      }
    } catch (err) {
      console.error("Error en toggle estado:", err);
      setError(`Error al cambiar estado: ${err.message}`);
      limpiarMensajes();
    } finally {
      setVideoCambiando(null);
    }
  };

  const activarTodos = async () => {
    try {
      setCargando(true);
      const videosInactivos = videos.filter((v) => !v.activo);
      if (videosInactivos.length === 0) {
        setError("No hay videos inactivos para activar");
        return;
      }

      setVideos((prevVideos) =>
        prevVideos.map((video) => ({
          ...video,
          activo: true,
          estado: true,
        })),
      );

      for (const video of videosInactivos) {
        try {
          await toggleVideoEstadoInteligente(video.id, token, false);
        } catch (err) {
          console.error(`Error activando video ${video.id}:`, err);
        }
      }

      setMensajeExito("Todos los videos han sido activados exitosamente");
      limpiarMensajes();
    } catch (err) {
      console.error("Error al activar todos:", err);
      setError(`Error al activar videos: ${err.message}`);
      limpiarMensajes();
    } finally {
      setCargando(false);
    }
  };

  const desactivarTodos = async () => {
    try {
      setCargando(true);
      const videosActivos = videos.filter((v) => v.activo);
      if (videosActivos.length === 0) {
        setError("No hay videos activos para desactivar");
        return;
      }

      setVideos((prevVideos) =>
        prevVideos.map((video) => ({
          ...video,
          activo: false,
          estado: false,
        })),
      );

      for (const video of videosActivos) {
        try {
          await toggleVideoEstadoInteligente(video.id, token, true);
        } catch (err) {
          console.error(`Error desactivando video ${video.id}:`, err);
        }
      }

      setMensajeExito("Todos los videos han sido desactivados exitosamente");
      limpiarMensajes();
    } catch (err) {
      console.error("Error al desactivar todos:", err);
      setError(`Error al desactivar videos: ${err.message}`);
      limpiarMensajes();
    } finally {
      setCargando(false);
    }
  };

  const eliminarVideoHandler = async (id) => {
    try {
      await eliminarVideo(id, token);
      setVideos((prev) => prev.filter((video) => video.id !== id));
      setConfirmarEliminar(null);
      setMensajeExito("Video eliminado exitosamente");
      limpiarMensajes();
    } catch (err) {
      console.error("Error al eliminar:", err);
      setError(`Error al eliminar video: ${err.message}`);
      limpiarMensajes();
    }
  };

  const formatearFecha = (fecha) =>
    new Date(fecha).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const guardarGrupo = async (datos) => {
    if (grupoForm?.id) await grupoEditar(token, grupoForm.id, datos);
    else await grupoCrear(token, datos);
    setGrupoForm(undefined);
    setMensajeExito(grupoForm?.id ? "Grupo actualizado" : "Grupo creado: ya aparece abajo y en la landing");
    limpiarMensajes();
    await Promise.all([cargarGrupos(), cargarVideos({ silencioso: true })]);
  };

  const alternarGrupo = async (g) => {
    try {
      await grupoEditar(token, g.id, { activo: !g.activo });
      await cargarGrupos();
    } catch (err) {
      setError(err.message);
      limpiarMensajes();
    }
  };

  const eliminarGrupo = async () => {
    try {
      await grupoEliminar(token, grupoPorEliminar.id);
      setGrupoPorEliminar(null);
      setMensajeExito("Grupo eliminado. Sus videos siguen en el dashboard");
      limpiarMensajes();
      await cargarGrupos();
    } catch (err) {
      setGrupoPorEliminar(null);
      setError(err.message);
      limpiarMensajes();
    }
  };

  // Guarda el nuevo acomodo (optimista; si falla, regresa al orden anterior).
  const reordenarGrupos = async (ids) => {
    const anterior = gruposApi;
    setGruposApi(ids.map((id) => anterior.find((g) => g.id === id)));
    try {
      await gruposOrdenar(token, ids);
    } catch (err) {
      setGruposApi(anterior);
      setError(err.message);
      limpiarMensajes();
    }
  };

  // Orden de los videos dentro de un grupo (el de /b2b); optimista, con vuelta atrás si falla.
  const reordenarVideosGrupo = async (grupoId, videoIds) => {
    const anterior = gruposApi;
    setGruposApi(anterior.map((g) => (g.id === grupoId ? { ...g, video_ids: videoIds } : g)));
    try {
      await gruposVideosOrdenar(token, grupoId, videoIds);
    } catch (err) {
      setGruposApi(anterior);
      setError(err.message);
      limpiarMensajes();
    }
  };

  // El grupo nuevo siempre entra arriba del todo (justo debajo de la franja «+ Nuevo grupo»).
  const crearGrupoNuevo = async (datos) => {
    const base = gruposApi || [];
    const creado = await grupoCrear(token, { ...datos, registrada: true, video_ids: [] });

    const ids = [creado.id, ...base.map((g) => g.id)];
    const porId = new Map([...base, creado].map((g) => [g.id, g]));

    setGrupoEntrando(creado.id);
    setEntradaAbierta(false);
    setGruposApi(ids.map((id) => porId.get(id)));
    setTimeout(() => setEntradaAbierta(true), 60);
    setTimeout(() => setGrupoEntrando(null), 1100);

    setMensajeExito("Grupo creado. Agrégale su primer video; en la landing aparece en cuanto tenga uno.");
    limpiarMensajes();
    // El orden se guarda en segundo plano; si falla, se vuelve a leer del servidor.
    gruposOrdenar(token, ids).catch((err) => {
      setError(err.message);
      limpiarMensajes();
      cargarGrupos();
    });
    return creado;
  };

  const moverGrupo = (grupoId, dir) => {
    const ids = gruposApi.map((g) => g.id);
    const desde = ids.indexOf(grupoId);
    const hasta = desde + dir;
    if (desde < 0 || hasta < 0 || hasta >= ids.length) return;
    ids.splice(hasta, 0, ids.splice(desde, 1)[0]);
    reordenarGrupos(ids);
  };

  const soltarGrupo = (destinoId) => {
    const origen = dragId;
    setDragId(null);
    setOverId(null);
    if (origen === null || origen === destinoId) return;
    const ids = gruposApi.map((g) => g.id);
    ids.splice(ids.indexOf(destinoId), 0, ids.splice(ids.indexOf(origen), 1)[0]);
    reordenarGrupos(ids);
  };

  // Grupos de la landing /b2b (en el orden guardado) y despues los paquetes de pago.
  const grupos = [];
  const plural = (n) => `${n} ${n === 1 ? "video" : "videos"}`;
  if (gruposApi) {
    gruposApi.forEach((g) => {
      const delGrupo = g.video_ids.map((id) => videos.find((v) => v.id === id)).filter(Boolean);
      grupos.push({
        id: `grupo-g${g.id}`,
        grupoId: g.id,
        reordenable: true,
        titulo: g.titulo,
        registrada: g.registrada,
        oculto: !g.activo,
        sistema: g.sistema,
        datos: g,
        subtitulo:
          g.novedad && delGrupo.length === 0
            ? "Se publica cuando caduque el primer video"
            : plural(delGrupo.length),
        videos: delGrupo,
      });
    });
  } else {
    // Sin API de grupos: se conserva Crisis restaurantera por su bandera.
    const crisis = videos.filter((v) => v.crisis_restaurantera);
    if (crisis.length > 0) {
      grupos.push({
        id: "grupo-crisis",
        titulo: "Crisis restaurantera",
        registrada: true,
        subtitulo: plural(crisis.length),
        videos: crisis,
      });
    }
  }
  // Un paquete ligado a un grupo ya se ve (y se edita su precio) en la tarjeta del grupo.
  const paquetesEnGrupo = new Set(
    (gruposApi || []).map((g) => paqueteDeGrupo(g, paquetes)?.id).filter(Boolean),
  );
  paquetes.forEach((p) => {
    if (paquetesEnGrupo.has(p.id)) return;
    const delPaquete = p.videos
      .map((pv) => videos.find((v) => v.id === pv.id))
      .filter(Boolean);
    if (delPaquete.length === 0) return;
    grupos.push({
      id: `grupo-paquete-${p.id}`,
      titulo: p.titulo,
      registrada: false,
      subtitulo: `Paquete · ${Number(p.precio).toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 })} · ${delPaquete.length} ${delPaquete.length === 1 ? "video" : "videos"}${p.activo ? "" : " · oculto"}`,
      videos: delPaquete,
    });
  });
  const idsAgrupados = new Set(grupos.flatMap((g) => g.videos.map((v) => v.id)));
  const novedadesGratis = videos.filter((v) => v.lo_mas_nuevo && !v.privado);
  const idsNovedad = new Set(novedadesGratis.map((v) => v.id));
  const sinGrupo = videos.filter((v) => !idsAgrupados.has(v.id) && !idsNovedad.has(v.id));

  const videosActivos = sinGrupo.filter((v) => v.activo);
  const videosInactivos = sinGrupo.filter((v) => !v.activo);
  // Las tarjetas de arriba cuentan todos los videos, estén agrupados o no.
  const totalActivos = videos.filter((v) => v.activo).length;
  const totalInactivos = videos.length - totalActivos;

  if (cargando) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center py-12">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600" />
          <p className="mt-4 text-gray-600">Cargando videos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6 text-left">
      <div className="mx-auto max-w-dashboard px-4 sm:px-6">
        <div className="mb-6 flex flex-col gap-4">
          <h1 className="text-3xl font-bold text-gray-900">
            Dashboard de Videos
          </h1>
          <BarraSubidasVideo onVideoListo={alTerminarSubida} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-600 hover:bg-gray-50"
            >
              <FaArrowLeft className="mr-2 h-4 w-4" />
              Regresar
            </button>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => cargarVideos()}
                className="inline-flex items-center rounded-lg border border-yellow-300 bg-yellow-100 px-4 py-2 text-gray-700 hover:bg-yellow-200"
              >
                Recargar
              </button>
              <button
                type="button"
                onClick={activarTodos}
                className="inline-flex items-center rounded-lg border border-green-300 bg-green-100 px-4 py-2 text-green-700 hover:bg-green-200"
              >
                Activar todos
              </button>
              <button
                type="button"
                onClick={desactivarTodos}
                className="inline-flex items-center rounded-lg border border-red-300 bg-red-100 px-4 py-2 text-red-700 hover:bg-red-200"
              >
                Desactivar todos
              </button>
              <button
                type="button"
                onClick={() => setGrupoForm(null)}
                className="inline-flex items-center rounded-lg border border-yellow-400 bg-[#fff200] px-4 py-2 font-medium text-black hover:bg-yellow-300"
              >
                <FaPlus className="mr-2 h-4 w-4" />
                Nuevo grupo
              </button>
              <button
                type="button"
                onClick={() => setTandaAbierta(true)}
                className="inline-flex items-center rounded-lg border border-blue-300 bg-blue-50 px-4 py-2 font-medium text-blue-700 hover:bg-blue-100"
              >
                <FaPlus className="mr-2 h-4 w-4" />
                Subir tanda
              </button>
              <button
                type="button"
                onClick={() => navigate("/videosFormulario")}
                className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
              >
                <FaPlus className="mr-2 h-4 w-4" />
                Nuevo video
              </button>
            </div>
          </div>
        </div>

        <div className="mb-6 flex gap-2 border-b border-gray-200">
          {[
            ["videos", "Videos"],
            ["paquetes", "Paquetes"],
          ].map(([clave, etiqueta]) => (
            <button
              key={clave}
              type="button"
              onClick={() => setPestana(clave)}
              className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
                pestana === clave
                  ? "border-blue-600 text-blue-700"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              {etiqueta}
            </button>
          ))}
        </div>

        <h2 id="video-tienda" className="mb-6 text-2xl font-bold text-gray-900">
          Video Tienda
        </h2>

        {pestana === "paquetes" && (
          <PaquetesVideos
            videos={videos}
            tandaIds={tandaIds}
            onCambio={() => {
              cargarVideos({ silencioso: true });
              cargarPaquetes();
            }}
          />
        )}

        <div className={`mb-8 flex flex-wrap items-baseline gap-x-8 gap-y-2 ${pestana === "videos" ? "" : "hidden"}`}>
          <p className="flex items-baseline gap-2 text-sm text-gray-600">
            Total
            <span className="text-2xl font-bold text-gray-900">{videos.length}</span>
          </p>
          <p className="flex items-baseline gap-2 text-sm text-gray-600">
            Activos
            <span className="text-2xl font-bold text-green-700">{totalActivos}</span>
          </p>
          <p className="flex items-baseline gap-2 text-sm text-gray-600">
            Inactivos
            <span className="text-2xl font-bold text-red-700">{totalInactivos}</span>
          </p>
        </div>

        {errorGrupos && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
            <p className="text-sm">
              <strong>No se pudo cargar el acomodo de los grupos</strong> ({errorGrupos}). Casi
              siempre es porque la sesión venció: inicia sesión de nuevo para ver el asa de orden, los
              precios y «Nuevo grupo».
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={cargarGrupos}
                className="rounded-md bg-white px-3 py-1.5 text-sm font-medium ring-1 ring-amber-300 hover:bg-amber-100"
              >
                Reintentar
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/registro");
                }}
                className="rounded-md bg-amber-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-800"
              >
                Iniciar sesión de nuevo
              </button>
            </div>
          </div>
        )}
        {error && (
          <div className="mb-4 border border-red-200 bg-red-50 p-4 text-red-800">
            {error}
          </div>
        )}
        {mensajeExito && (
          <div className="mb-4 border border-green-200 bg-green-50 p-4 text-green-800">
            {mensajeExito}
          </div>
        )}

        {pestana !== "videos" ? null : videos.length === 0 ? (
          <div className="bg-white px-6 py-16 text-center shadow-sm">
            <h3 className="text-lg font-medium text-gray-900">No hay videos</h3>
            <p className="mt-1 text-sm text-gray-500">
              Sube el primero con título y archivo.
            </p>
            <button
              type="button"
              onClick={() => navigate("/videosFormulario")}
              className="mt-6 inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <FaPlus className="mr-2 h-4 w-4" />
              Crear video
            </button>
            <button
              type="button"
              onClick={() => navigate("/videosFormulario?novedad=1")}
              className="mt-3 inline-flex items-center rounded-md border-2 border-dashed border-neutral-400 px-4 py-2 text-sm font-semibold text-neutral-700 hover:border-neutral-900"
            >
              <FaPlus className="mr-2 h-4 w-4" />
              Lo más nuevo
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Franja «+ Nuevo grupo»: siempre arriba del todo */}
            <GrupoNuevoTarjeta onCrear={crearGrupoNuevo} />
            <button
              type="button"
              onClick={() => navigate("/videosFormulario?novedad=1")}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-300 bg-white text-sm font-semibold text-neutral-500 transition-colors hover:border-neutral-900 hover:text-neutral-900"
            >
              <FaPlus className="h-4 w-4" />
              Lo más nuevo
            </button>
            {novedadesGratis.length > 0 && (
              <section>
                <h2 className="mb-4 text-lg font-medium text-gray-900">
                  Lo más nuevo ({novedadesGratis.length})
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {novedadesGratis.map((video) => (
                    <div key={video.id}>
                      <VideoCard
                        video={video}
                        formatearFecha={formatearFecha}
                        onToggle={toggleEstado}
                        onEdit={(id) => navigate(`/videosFormulario/${id}`)}
                        onDelete={setConfirmarEliminar}
                        cambiando={videoCambiando}
                      />
                      <p className="mt-1 text-center text-[12px] text-black/55">
                        Gratis hasta {(() => {
                          const m = String(video.gratis_hasta || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
                          if (!m) return formatearFecha(video.gratis_hasta);
                          return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).toLocaleDateString("es-ES", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          });
                        })()}
                        {(() => {
                          const grupo = (gruposApi || []).find((g) => g.id === video.grupo_novedad_id);
                          return grupo ? ` · ${grupo.titulo}` : "";
                        })()}
                        {video.precio_novedad
                          ? ` · luego ${Number(video.precio_novedad).toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 })}`
                          : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {grupos.map((g) => {
              const entrando = grupoEntrando !== null && g.grupoId === grupoEntrando;
              const cerrado = entrando && !entradaAbierta;
              return (
                <div
                  key={g.id}
                  style={cerrado ? { marginTop: 0, marginBottom: 0 } : undefined}
                  className={`grid transition-[grid-template-rows,opacity,margin] duration-700 ease-out ${
                    cerrado ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
                  }`}
                >
                  <div className={`min-h-0 ${entrando ? "overflow-hidden" : ""}`}>
                    <GrupoVideosBanda
                      id={g.id}
                      titulo={g.titulo}
                      registrada={g.registrada}
                      subtitulo={g.subtitulo}
                      videos={g.videos}
                      onToggle={toggleEstado}
                      onEdit={(id) => navigate(`/videosFormulario/${id}`)}
                      onDelete={setConfirmarEliminar}
                      cambiando={videoCambiando}
                      reordenable={Boolean(g.reordenable)}
                      puedeSubir={Boolean(g.reordenable) && gruposApi[0]?.id !== g.grupoId}
                      puedeBajar={Boolean(g.reordenable) && gruposApi[gruposApi.length - 1]?.id !== g.grupoId}
                      onMover={(dir) => moverGrupo(g.grupoId, dir)}
                      estadoDrag={
                        dragId === g.grupoId
                          ? "arrastrando"
                          : g.reordenable && overId === g.grupoId && dragId !== null
                            ? "destino"
                            : null
                      }
                      onDragStart={() => setDragId(g.grupoId)}
                      onDragOver={() => dragId !== null && setOverId(g.grupoId)}
                      onDrop={() => soltarGrupo(g.grupoId)}
                      onDragEnd={() => {
                        setDragId(null);
                        setOverId(null);
                      }}
                      oculto={Boolean(g.oculto)}
                      precio={
                        g.datos && g.videos.length > 0 && (
                          <PrecioGrupo
                            grupo={g.datos}
                            paquete={paqueteDeGrupo(g.datos, paquetes)}
                            claveLista={claveLista}
                            onNecesitaClave={() => setVentanaClave(true)}
                            onAviso={(m) => {
                              setMensajeExito(m);
                              limpiarMensajes();
                            }}
                            onCambio={async () => {
                              await Promise.all([
                                cargarPaquetes(),
                                cargarGrupos(),
                                cargarVideos({ silencioso: true }),
                              ]);
                            }}
                          />
                        )
                      }
                      onEditarGrupo={g.reordenable ? () => setGrupoForm(g.datos) : undefined}
                      onToggleGrupo={g.reordenable ? () => alternarGrupo(g.datos) : undefined}
                      onEliminarGrupo={g.reordenable && !g.sistema ? () => setGrupoPorEliminar(g.datos) : undefined}
                      onNuevoVideo={g.datos ? () => setSubidaGrupo({ id: g.datos.id, titulo: g.titulo }) : undefined}
                      onReordenarVideos={g.datos ? (ids) => reordenarVideosGrupo(g.datos.id, ids) : undefined}
                    />
                  </div>
                </div>
              );
            })}

            <h2
              id="videos-editoriales"
              className="mt-4 scroll-mt-4 border-t border-gray-300 pt-8 text-2xl font-bold text-gray-900"
            >
              Videos Editoriales
            </h2>

            <section id="videos-activos">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-medium text-gray-900">
                <FaEye className="h-5 w-5 text-green-600" />
                {grupos.length > 0 ? "Sin agrupar · activos" : "Videos activos"} ({videosActivos.length})
              </h2>
              {videosActivos.length === 0 ? (
                <p className="text-sm text-gray-500">No hay videos activos.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {videosActivos.map((video) => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      formatearFecha={formatearFecha}
                      onToggle={toggleEstado}
                      onEdit={(id) => navigate(`/videosFormulario/${id}`)}
                      onDelete={setConfirmarEliminar}
                      cambiando={videoCambiando}
                    />
                  ))}
                </div>
              )}
            </section>

            <section id="videos-inactivos">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-medium text-gray-900">
                <FaEyeSlash className="h-5 w-5 text-red-600" />
                {grupos.length > 0 ? "Sin agrupar · inactivos" : "Videos inactivos"} ({videosInactivos.length})
              </h2>
              {videosInactivos.length === 0 ? (
                <p className="text-sm text-gray-500">No hay videos inactivos.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {videosInactivos.map((video) => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      formatearFecha={formatearFecha}
                      onToggle={toggleEstado}
                      onEdit={(id) => navigate(`/videosFormulario/${id}`)}
                      onDelete={setConfirmarEliminar}
                      cambiando={videoCambiando}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      <SubidaPorTanda
        key={subidaGrupo ? `grupo-${subidaGrupo.id}` : "libre"}
        grupo={subidaGrupo}
        abierto={tandaAbierta || Boolean(subidaGrupo)}
        onCerrar={() => {
          setTandaAbierta(false);
          setSubidaGrupo(null);
        }}
        onTandaIniciada={(ids) => setTandaIds(ids)}
      />

      {grupoForm !== undefined && (
        <GrupoVideosModal
          grupo={grupoForm}
          videos={videos}
          onCerrar={() => setGrupoForm(undefined)}
          onGuardar={guardarGrupo}
        />
      )}

      {ventanaClave && (
        <VentanaClavePrecios
          claveLista={claveLista}
          onCerrar={() => setVentanaClave(false)}
          onGuardada={(eraCambio) => {
            setClaveLista(true);
            setVentanaClave(false);
            setMensajeExito(
              eraCambio
                ? "Contraseña de precios actualizada."
                : "Contraseña de precios definida. Ya puedes fijar precios.",
            );
            limpiarMensajes();
          }}
        />
      )}

      {grupoPorEliminar &&
        createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg">
            <h3 className="text-lg font-medium text-gray-900">Eliminar grupo</h3>
            <p className="mt-2 text-sm text-gray-500">
              ¿Eliminar el grupo “{grupoPorEliminar.titulo}”? Los videos no se borran, solo
              dejan de estar agrupados y desaparece de la landing.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setGrupoPorEliminar(null)}
                className="rounded-md bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={eliminarGrupo}
                className="rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700"
              >
                Eliminar grupo
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {confirmarEliminar && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md bg-white p-6 shadow-lg">
            <h3 className="text-lg font-medium text-gray-900">
              Confirmar eliminación
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              ¿Eliminar “{etiquetaTitulo(confirmarEliminar)}”? Esta acción no se
              puede deshacer.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmarEliminar(null)}
                className="rounded-md bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => eliminarVideoHandler(confirmarEliminar.id)}
                className="rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideosDashboard;
