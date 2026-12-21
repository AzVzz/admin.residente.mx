import { notaGetById, notasTodasGet } from "../../../api/notasCompletasGet";

// Mismas ciudades que el sitio (astro: utils/surDeTexasCiudades.ts). "spi" es como la guarda el editor.
export const CIUDADES_TEXAS = [
  { slug: "valle-956", color: "bg-green-500", nombre: "Valle 956", zonas: ["valle", "valle 956"], palabras: ["mcallen", "brownsville", "harlingen", "edinburg", "mission", "956"] },
  { slug: "laredo", color: "bg-red-500", nombre: "Laredo", zonas: ["laredo"], palabras: ["laredo"] },
  { slug: "san-antonio", color: "bg-blue-500", nombre: "San Antonio", zonas: ["san antonio"], palabras: ["san antonio"] },
  { slug: "austin", color: "bg-orange-500", nombre: "Austin", zonas: ["austin"], palabras: ["austin"] },
  { slug: "isla-del-padre", color: "bg-teal-500", nombre: "Isla del Padre", zonas: ["isla del padre", "south padre", "spi"], palabras: ["isla del padre", "south padre", "port isabel"] },
];

const LIMITE_API = 200;
const zonasPorId = new Map();

const leerZonas = (zonas) => {
  let lista = zonas;
  if (typeof zonas === "string") {
    try {
      lista = JSON.parse(zonas);
    } catch {
      lista = [zonas];
    }
  }
  return Array.isArray(lista) ? lista.map((z) => String(z).trim().toLowerCase()) : [];
};

const porTitulo = (nota) => {
  const titulo = String(nota.titulo || "").toLowerCase();
  return CIUDADES_TEXAS.find((c) => c.palabras.some((p) => titulo.includes(p)))?.slug;
};

const porZona = (zonas) => CIUDADES_TEXAS.find((c) => c.zonas.some((z) => zonas.includes(z)))?.slug;

// /todas no trae la zona: casi siempre la ciudad está en el título; solo las demás se consultan una por una.
const ciudadDe = async (nota) => {
  const ciudad = porTitulo(nota);
  if (ciudad) return ciudad;
  if (!zonasPorId.has(nota.id)) {
    const detalle = await notaGetById(nota.id).catch(() => null);
    if (!detalle) return undefined;
    zonasPorId.set(nota.id, leerZonas(detalle.zonas));
  }
  return porZona(zonasPorId.get(nota.id));
};

/** Agrega a cada nota la etiqueta de su ciudad (sin ciudad conocida, la tarjeta deja su tipo de nota). */
export const conEtiquetaDeCiudad = (notas) =>
  Promise.all(
    notas.map(async (nota) => {
      const slug = await ciudadDe(nota);
      const ciudad = CIUDADES_TEXAS.find((c) => c.slug === slug);
      return ciudad ? { ...nota, etiqueta: { texto: ciudad.nombre.toUpperCase(), color: ciudad.color } } : nota;
    }),
  );

/** Notas de Sur de Texas de una ciudad, con la misma forma de respuesta que notasTodasGet. */
export const notasTexasPorCiudad = async (token, pagina, porPagina, filtros, ciudad) => {
  const todas = [];
  let paginaApi = 1;
  let totalPaginas = 1;
  do {
    const data = await notasTodasGet(token, paginaApi, LIMITE_API, "", filtros);
    todas.push(...(data?.notas || []));
    totalPaginas = data?.totalPages || 1;
    paginaApi += 1;
  } while (paginaApi <= totalPaginas);

  const ciudades = await Promise.all(todas.map(ciudadDe));
  const notas = todas.filter((_, i) => ciudades[i] === ciudad);
  return {
    notas: notas.slice((pagina - 1) * porPagina, pagina * porPagina),
    total: notas.length,
    totalPages: Math.ceil(notas.length / porPagina),
  };
};
