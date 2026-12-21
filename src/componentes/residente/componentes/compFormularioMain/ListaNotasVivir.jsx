import { useEffect, useMemo, useState } from "react";
import { eventosColaboradoresGetTodas, urlImagenEvento } from "../../../api/eventosColaboradoresApi";
import { CATEGORIAS } from "../../../eventos-colaboradores/ListaEventosColaboradores";
import { EVENTOS_DASHBOARD_BASE } from "../../../eventos-colaboradores/EventosDashboardLayout";
import NotaCard from "./componentesListaNotas/NotaCard";
import PaginacionNotas from "./componentesListaNotas/PaginacionNotas";

const COLORES_CATEGORIA = {
  "conciertos-musica": "bg-purple-500",
  "negocios-empresariales": "bg-sky-500",
  religiosos: "bg-amber-500",
  deportivos: "bg-green-500",
  culturales: "bg-red-500",
  gastronomicos: "bg-orange-500",
  familiares: "bg-blue-500",
  academicos: "bg-teal-500",
  comunitarios: "bg-pink-500",
};

const sinAcentos = (texto) =>
  String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

// Mismo criterio que el buscador de /api/notas/todas: todas las palabras, en cualquier orden y sin plural.
const palabrasDe = (busqueda) => {
  const todas = sinAcentos(busqueda).trim().split(/\s+/).filter(Boolean);
  const utiles = todas.filter((p) => p.length > 2);
  return (utiles.length ? utiles : todas).map((p) => (p.length > 3 && p.endsWith("s") ? p.slice(0, -1) : p));
};

const formatoFecha = (fecha) => {
  const dia = fecha.toLocaleDateString("es-MX", { month: "long", day: "numeric", year: "numeric" });
  const [, d, mes, anio] = dia.match(/(\d+) de (\S+) de (\d+)/) || [];
  const hora = fecha.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return d ? `${mes} ${d}, ${anio} ${hora}` : `${dia} ${hora}`;
};

/** Deja una nota de Vivir&Convivir con la forma que usan NotaCard y los filtros. */
const normalizar = (n) => {
  const publicacion = n.fecha_publicacion ? new Date(n.fecha_publicacion) : null;
  const programadaFutura = n.estado_editorial === "programado" && publicacion && publicacion > new Date();
  // Una programada cuya hora ya llegó es pública en el sitio, aunque en la base siga como "programado".
  const publicada = n.estado_editorial === "publicado" || (n.estado_editorial === "programado" && publicacion && !programadaFutura);
  const fecha = publicacion || new Date(n.createdAt || n.created_at);
  const categoria = CATEGORIAS.find(([id]) => id === n.categoria)?.[1] || "Sin categoría";
  return {
    id: n.id,
    imagen: urlImagenEvento(n.imagen_miniatura_url || n.imagen_url),
    titulo: n.titulo,
    autor: n.nombre_organizador || "Sin autor",
    estado: publicada ? "publicada" : programadaFutura ? "programada" : "borrador",
    estatus: publicada ? "publicada" : "borrador",
    fechaMs: fecha.getTime(),
    fecha: Number.isNaN(fecha.getTime()) ? "Sin fecha" : formatoFecha(fecha),
    vistas: n.views ?? 0,
    clicks: n.clicks ?? 0,
    programar_publicacion: programadaFutura ? n.fecha_publicacion : null,
    programadaTexto: programadaFutura ? formatoFecha(publicacion) : null,
    categoria: n.categoria,
    formato: n.formato,
    etiqueta: { texto: categoria.toUpperCase(), color: COLORES_CATEGORIA[n.categoria] || "bg-gray-500" },
    textoBusqueda: sinAcentos([n.titulo, n.subtitulo, n.nombre_organizador, categoria].join(" ")),
  };
};

const enRangoVistas = (vistas, rango) => {
  if (!rango) return true;
  const [min, max] = rango.endsWith("+") ? [parseInt(rango, 10), Infinity] : rango.split("-").map(Number);
  return vistas >= min && vistas <= max;
};

/**
 * Notas de Vivir&Convivir en la vista Notas: mismas tarjetas, filtros y páginas que las demás marcas.
 * Su API devuelve todo de una vez, así que se filtra y pagina aquí.
 */
const ListaNotasVivir = ({ token, filtros, pagina, porPagina, onIrAPagina, onAutores }) => {
  const [notas, setNotas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let cancelado = false;
    setCargando(true);
    setError(null);
    eventosColaboradoresGetTodas(token, { sortBy: "creado", sortOrder: "DESC", limit: 500 })
      .then((data) => {
        if (cancelado) return;
        const lista = (Array.isArray(data) ? data : data?.eventos) || [];
        const normalizadas = lista.filter((n) => n.formato !== "evento_destacado").map(normalizar);
        setNotas(normalizadas);
        onAutores?.([...new Set(normalizadas.map((n) => n.autor))].sort());
      })
      .catch((err) => !cancelado && setError(err.message || "Error al obtener las notas"))
      .finally(() => !cancelado && setCargando(false));
    return () => {
      cancelado = true;
    };
  }, [token, onAutores, intento]);

  const { estado, vistas, ordenVistas, fechaRange, categoria, formato, autor, busqueda } = filtros;
  const filtradas = useMemo(() => {
    const palabras = palabrasDe(busqueda);
    const desde = fechaRange.desde ? new Date(`${fechaRange.desde}T00:00:00`).getTime() : -Infinity;
    const hasta = fechaRange.hasta ? new Date(`${fechaRange.hasta}T23:59:59`).getTime() : Infinity;
    const lista = notas.filter(
      (n) =>
        (!estado || n.estado === estado) &&
        (!categoria || n.categoria === categoria) &&
        (!formato || n.formato === formato) &&
        (!autor || n.autor === autor) &&
        enRangoVistas(n.vistas, vistas) &&
        ((!fechaRange.desde && !fechaRange.hasta) || (n.fechaMs >= desde && n.fechaMs <= hasta)) &&
        palabras.every((p) => n.textoBusqueda.includes(p)),
    );
    if (!ordenVistas) return lista;
    return lista.sort((a, b) => (ordenVistas === "vistas_asc" ? a.vistas - b.vistas : b.vistas - a.vistas));
  }, [notas, estado, vistas, ordenVistas, fechaRange, categoria, formato, autor, busqueda]);

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg flex items-center justify-between gap-3">
        <span>{error}</span>
        <button type="button" onClick={() => setIntento((i) => i + 1)} className="underline font-medium cursor-pointer">
          Reintentar
        </button>
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="min-h-[300px] rounded-lg bg-white shadow animate-pulse motion-reduce:animate-none" />
        ))}
      </div>
    );
  }

  if (filtradas.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 text-lg">
        {busqueda
          ? `No se encontraron notas que coincidan con "${busqueda}"`
          : "No hay notas que coincidan con los filtros seleccionados"}
      </div>
    );
  }

  const totalPaginas = Math.ceil(filtradas.length / porPagina);
  const paginaVisible = Math.min(Math.max(pagina, 1), totalPaginas);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtradas.slice((paginaVisible - 1) * porPagina, paginaVisible * porPagina).map((nota) => (
          <NotaCard
            key={nota.id}
            nota={nota}
            href={`${EVENTOS_DASHBOARD_BASE}/notas/editar/${nota.id}`}
            etiqueta={nota.etiqueta}
          />
        ))}
      </div>
      <PaginacionNotas
        pagina={paginaVisible}
        totalPaginas={totalPaginas}
        total={filtradas.length}
        porPagina={porPagina}
        busqueda={busqueda}
        onIrAPagina={onIrAPagina}
      />
    </>
  );
};

export default ListaNotasVivir;
