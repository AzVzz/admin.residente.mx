import { eventosColaboradoresGetActivos, urlImagenEvento } from "../../api/eventosColaboradoresApi";

const SITIO = "https://residente.mx/";

/**
 * Marca de cada campaña. Se guarda en tema.marca (el backend conserva `tema` tal cual);
 * las campañas anteriores no la traen y son de Comer & Beber.
 */
export const MARCAS_CAMPANA = {
  comer: { nombre: "Comer & Beber", imagen: "comer-y-beber.png", from_name: "Residente", logo_texto: "RESIDENTE" },
  vivir: {
    nombre: "Vivir & Convivir",
    imagen: "vivir-y-convivir.png",
    from_name: "Vivir & Convivir",
    logo_texto: "VIVIR &amp; CONVIVIR",
  },
};

export const marcaDeCampana = (campana) => {
  let tema = campana?.tema;
  if (typeof tema === "string") {
    try {
      tema = JSON.parse(tema);
    } catch {
      tema = null;
    }
  }
  return tema?.marca === "vivir" ? "vivir" : "comer";
};

/** Pantalla del Newsletter en el dashboard, en la marca de la campaña. */
export const rutaNewsletter = (marca) => `/dashboard?vista=newsletter${marca === "vivir" ? "&marca=vivir" : ""}`;

export const BASE_NOTA_VIVIR = `${SITIO}eventos-colaboradores/`;

/** Contenido publicado de Vivir & Convivir, con la forma que usa el buscador de notas del correo. */
export const notasVivirParaCampana = async () => {
  const data = await eventosColaboradoresGetActivos();
  return (Array.isArray(data) ? data : []).map((n) => ({
    // Con prefijo: el backend busca los ids numéricos en las notas de Residente para avisar a clientes B2B
    id: `vivir-${n.id}`,
    titulo: n.titulo,
    resumen: n.subtitulo || n.descripcion || "",
    descripcion: n.subtitulo || n.descripcion || "",
    imagen: urlImagenEvento(n.imagen_url || n.imagen_miniatura_url) || "",
    slug: n.slug || "",
    link: `${BASE_NOTA_VIVIR}${n.slug || n.id}`,
    esEvento: n.formato === "evento_destacado",
  }));
};
