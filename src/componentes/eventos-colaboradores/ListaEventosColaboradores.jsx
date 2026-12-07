import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  eventosColaboradoresGetTodas,
  eventoColaboradorEditar,
  urlImagenEvento,
} from "../api/eventosColaboradoresApi";
import { eventosGetTodas, eventoEditar } from "../api/eventosGet";
import ResponsiveImg from "../ResponsiveImg";
import { useAuth } from "../Context";
import { EVENTOS_DASHBOARD_BASE } from "./EventosDashboardLayout";

export const CATEGORIAS = [
  ["conciertos-musica", "Conciertos"],
  ["negocios-empresariales", "Negocios"],
  ["religiosos", "Religiosos"],
  ["deportivos", "Deportivos"],
  ["culturales", "Culturales"],
  ["gastronomicos", "Gastronómicos"],
  ["familiares", "Familiares"],
  ["academicos", "Académicos"],
  ["comunitarios", "Comunitarios"],
];

export const FORMATOS = [
  ["noticia", "Noticia"],
  ["idea", "Idea"],
  ["plan", "Plan"],
  ["evento_destacado", "Evento destacado"],
];

const nombreCategoria = (id) => CATEGORIAS.find(([v]) => v === id)?.[1] ?? "Sin categoría";
const nombreFormato = (id) => FORMATOS.find(([v]) => v === id)?.[1] ?? id;

const ordenMs = (item) => {
  const raw = item.created_at || item.createdAt;
  if (raw) {
    const t = new Date(raw).getTime();
    if (!Number.isNaN(t)) return t;
  }
  const n = typeof item.id === "number" ? item.id : parseInt(String(item.id).replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
};

/** Portada de tarjeta: si la URL falla, degradado (sin icono roto + alt). */
const PortadaEvento = ({ nota }) => {
  const [rota, setRota] = useState(false);
  const src = urlImagenEvento(nota.imagen_miniatura_url || nota.imagen_url || nota.flyer_url);
  if ((!nota.imagen_url && !nota.flyer_url) || rota || !src) {
    return (
      <div
        className="absolute inset-0 w-full h-full bg-gradient-to-br from-gray-200 to-gray-400"
        style={{ zIndex: 0 }}
        aria-hidden="true"
      />
    );
  }
  return (
    <ResponsiveImg
      src={src}
      alt={nota.titulo}
      width={400}
      height={240}
      widths={[200, 400]}
      sizes="400px"
      loading="lazy"
      onError={() => setRota(true)}
      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 ease-in-out group-hover:scale-105 motion-reduce:transition-none"
      style={{ zIndex: 0 }}
    />
  );
};

const selectClass =
  "border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none";

/**
 * modo "notas": noticia / idea / plan.
 * modo "eventos": evento_destacado (colaboradores) + tickets de la tabla eventos.
 */
const ListaEventosColaboradores = ({ modo = "notas" }) => {
  const esEventos = modo === "eventos";
  const { token } = useAuth();
  const [notas, setNotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [categoria, setCategoria] = useState("");
  const [formato, setFormato] = useState("");
  const [estadoEditorial, setEstadoEditorial] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  const [accionError, setAccionError] = useState(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await eventosColaboradoresGetTodas(token, {
        sortBy: "creado",
        sortOrder: "DESC",
        limit: 500,
      });
      const listaColab = Array.isArray(data) ? data : data?.eventos;
      const colab = (Array.isArray(listaColab) ? listaColab : []).map((n) => ({
        ...n,
        _fuente: "colab",
        _key: `colab-${n.id}`,
      }));

      if (!esEventos) {
        setNotas(colab);
        return;
      }

      // Tickets admin (tabla eventos) también deben verse en esta lista.
      let tickets = [];
      try {
        const dataTickets = await eventosGetTodas(token, {
          sortBy: "creado",
          sortOrder: "DESC",
          limit: 500,
        });
        const listaTickets = Array.isArray(dataTickets) ? dataTickets : dataTickets?.eventos;
        tickets = (Array.isArray(listaTickets) ? listaTickets : []).map((t) => ({
          id: t.id,
          _fuente: "ticket",
          _key: `ticket-${t.id}`,
          titulo: t.titulo,
          lugar_evento: t.lugar_evento,
          fecha_inicio_evento: t.fecha_inicio_evento,
          fecha_fin_evento: t.fecha_fin_evento,
          imagen_url: t.flyer_url || t.imagen_url,
          flyer_url: t.flyer_url,
          imagen_miniatura_url: t.flyer_url || t.imagen_url,
          views: t.views ?? 0,
          clicks: t.clicks ?? 0,
          activo_manual: !!t.activo_manual,
          // Unifica filtros/UI con colaboradores: activo = publicado.
          estado_editorial: t.activo_manual ? "publicado" : "borrador",
          formato: "evento_destacado",
          categoria: null,
          created_at: t.created_at || t.createdAt,
          nombre_restaurante: t.nombre_restaurante,
        }));
      } catch (errTickets) {
        console.warn("No se pudieron cargar tickets para la lista de eventos:", errTickets);
      }

      const mezclados = [...colab, ...tickets].sort((a, b) => ordenMs(b) - ordenMs(a));
      setNotas(mezclados);
    } catch (err) {
      setNotas([]);
      setError(err.message || "Error al obtener las notas");
    } finally {
      setLoading(false);
    }
  }, [token, esEventos]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return notas.filter((n) => {
      if (esEventos) {
        if (n.formato !== "evento_destacado" && n._fuente !== "ticket") return false;
      } else if (n.formato === "evento_destacado") {
        return false;
      }
      if (categoria && n.categoria !== categoria) return false;
      if (formato && n.formato !== formato) return false;
      if (estadoEditorial && n.estado_editorial !== estadoEditorial) return false;
      if (q && !n.titulo?.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [notas, esEventos, categoria, formato, estadoEditorial, busqueda]);

  const formatFecha = (fecha) =>
    fecha
      ? new Date(fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" })
      : "Sin fecha";

  const publicarODespublicar = async (e, nota) => {
    e.preventDefault();
    e.stopPropagation();
    setAccionError(null);
    const esTicket = nota._fuente === "ticket";
    const publicar = nota.estado_editorial !== "publicado";

    if (publicar && !nota.fecha_inicio_evento) {
      setAccionError(
        `"${nota.titulo || "Este evento"}" no tiene fecha. Ábrelo, pon la fecha del evento y luego publícalo para que salga en el calendario.`,
      );
      return;
    }

    setTogglingId(nota._key || nota.id);
    try {
      if (esTicket) {
        await eventoEditar(nota.id, { activo_manual: publicar }, token);
        setNotas((prev) =>
          prev.map((n) =>
            n._key === nota._key
              ? {
                  ...n,
                  activo_manual: publicar,
                  estado_editorial: publicar ? "publicado" : "borrador",
                }
              : n,
          ),
        );
      } else {
        const actualizado = await eventoColaboradorEditar(
          nota.id,
          {
            estado_editorial: publicar ? "publicado" : "borrador",
            activo_manual: true,
            ...(publicar && nota.fecha_inicio_evento
              ? { fecha_inicio_evento: nota.fecha_inicio_evento }
              : {}),
          },
          token,
        );
        setNotas((prev) =>
          prev.map((n) =>
            n._key === nota._key
              ? {
                  ...n,
                  estado_editorial:
                    actualizado?.estado_editorial || (publicar ? "publicado" : "borrador"),
                  activo_manual: true,
                }
              : n,
          ),
        );
      }
    } catch (err) {
      setAccionError(err.message || "No se pudo cambiar el estado");
    } finally {
      setTogglingId(null);
    }
  };

  const hrefEditar = (nota) => {
    if (nota._fuente === "ticket") return "/dashboardeventos";
    if (esEventos) return `${EVENTOS_DASHBOARD_BASE}/eventos/editar/${nota.id}`;
    return `${EVENTOS_DASHBOARD_BASE}/notas/editar/${nota.id}`;
  };

  return (
    <div>
      {esEventos && (
        <p className="text-sm text-gray-600 mb-3">
          Aquí salen los eventos de Vivir&amp;Convivir y los tickets. Solo los{" "}
          <strong>Publicados</strong> con <strong>fecha</strong> aparecen en el calendario de la agenda.
        </p>
      )}
      {accionError && (
        <div className="bg-amber-50 border border-amber-300 text-amber-900 px-4 py-3 rounded mb-4 flex items-start justify-between gap-3">
          <span>{accionError}</span>
          <button
            type="button"
            onClick={() => setAccionError(null)}
            className="underline font-medium cursor-pointer shrink-0"
          >
            Cerrar
          </button>
        </div>
      )}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4 flex flex-wrap gap-3 items-end">
        <label className="flex flex-col gap-1 text-xs font-medium text-gray-600">
          Categoría
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)} className={selectClass}>
            <option value="">Todas</option>
            {CATEGORIAS.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </label>
        {!esEventos && (
          <label className="flex flex-col gap-1 text-xs font-medium text-gray-600">
            Tipo de nota
            <select value={formato} onChange={(e) => setFormato(e.target.value)} className={selectClass}>
              <option value="">Todos</option>
              {FORMATOS.filter(([v]) => v !== "evento_destacado").map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </label>
        )}
        <label className="flex flex-col gap-1 text-xs font-medium text-gray-600">
          Estado
          <select value={estadoEditorial} onChange={(e) => setEstadoEditorial(e.target.value)} className={selectClass}>
            <option value="">Todos</option>
            <option value="borrador">Borrador</option>
            <option value="programado">Programada</option>
            <option value="publicado">Publicada</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-gray-600 flex-1 min-w-[180px]">
          Buscar
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder={esEventos ? "Nombre del evento..." : "Título de la nota..."}
            className={selectClass}
          />
        </label>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button onClick={cargar} className="underline font-medium cursor-pointer">Reintentar</button>
        </div>
      )}

      {loading ? (
        <div className="p-6 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">Cargando...</p>
        </div>
      ) : (
        !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtradas.length === 0 ? (
              <div className="col-span-full text-center text-gray-500 py-10">
                {notas.filter((n) => (n.formato === "evento_destacado" || n._fuente === "ticket") === esEventos).length === 0
                  ? esEventos
                    ? "Aún no hay eventos."
                    : "Aún no hay notas."
                  : "Nada coincide con los filtros."}
              </div>
            ) : (
              filtradas.map((nota) => {
                const publicado = nota.estado_editorial === "publicado";
                const esTicket = nota._fuente === "ticket";
                const toggleKey = nota._key || nota.id;
                return (
                  <Link key={toggleKey} to={hrefEditar(nota)}>
                    <div
                      className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow h-full flex flex-col group relative cursor-pointer"
                      style={{ minHeight: "320px" }}
                    >
                      <PortadaEvento nota={nota} />

                      <div className="flex flex-col justify-between items-end h-full relative z-10">
                        <div className="absolute top-0 right-0 z-20">
                          <div className="bg-indigo-500 text-white font-bold text-sm shadow-lg px-3 py-1 rounded-bl-lg uppercase">
                            {esTicket ? "Ticket" : nombreCategoria(nota.categoria)}
                          </div>
                        </div>

                        <div className="w-full flex flex-col gap-1 p-3">
                          <span
                            className={`px-2 py-1 text-xs rounded-full w-fit font-medium ${
                              publicado
                                ? "bg-green-100 text-green-800"
                                : nota.estado_editorial === "programado"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {publicado
                              ? "Publicada"
                              : nota.estado_editorial === "programado"
                                ? `Programada ${nota.fecha_publicacion ? new Date(nota.fecha_publicacion).toLocaleString("es-MX", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : ""}`
                                : "Borrador"}
                          </span>
                          <span className="font-semibold px-2 py-1 text-xs rounded-full bg-black/40 backdrop-blur-md text-white w-fit">
                            {esTicket ? "Ticket agenda" : nombreFormato(nota.formato)}
                          </span>
                          <span className="font-semibold px-2 py-1 text-xs rounded-full bg-black/40 backdrop-blur-md text-white w-fit">
                            {formatFecha(nota.fecha_inicio_evento)}
                          </span>
                          <span className="font-semibold px-2 py-1 text-xs rounded-full bg-black/40 backdrop-blur-md text-white w-fit">
                            vistas: {nota.views ?? 0} · clicks: {nota.clicks ?? 0}
                          </span>
                        </div>

                        <div className="w-full">
                          <div className="bg-white p-3">
                            <h2 className="text-base font-bold text-gray-900 leading-tight">{nota.titulo}</h2>
                            {(nota.lugar_evento || nota.nombre_restaurante) && (
                              <p className="text-xs text-gray-500 truncate mt-1">
                                📍 {nota.lugar_evento || nota.nombre_restaurante}
                              </p>
                            )}
                            <button
                              type="button"
                              onClick={(ev) => publicarODespublicar(ev, nota)}
                              disabled={togglingId === toggleKey}
                              className={`mt-3 w-full px-3 py-2 text-sm font-medium rounded-lg cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                                publicado
                                  ? "bg-gray-100 text-gray-800 hover:bg-gray-200"
                                  : "bg-green-600 text-white hover:bg-green-700"
                              }`}
                            >
                              {togglingId === toggleKey
                                ? "Guardando..."
                                : publicado
                                  ? esTicket
                                    ? "Desactivar"
                                    : "Pasar a borrador"
                                  : esTicket
                                    ? "Activar en agenda"
                                    : "Publicar en agenda"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        )
      )}
    </div>
  );
};

export default ListaEventosColaboradores;
