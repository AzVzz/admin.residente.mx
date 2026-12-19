// Buscador del mapa del dashboard (data/mapaDashboard.js). Es un buscador interno: no usa
// internet ni ninguna API, corre en el navegador y responde al instante.
//
// Cómo funciona:
//   1. La pregunta se normaliza (minúsculas, sin acentos), se le quitan las palabras de relleno
//      («dónde», «cómo», «puedo»…) y cada palabra se reduce a su raíz; los verbos y sinónimos
//      («creo», «hago», «agregar» → crear; «veo», «consultar» → ver) se unifican.
//   2. Cada entrada del mapa se indexa por sus frases, su título, su ubicación y su texto.
//   3. Una palabra pesa más mientras menos entradas la tengan (así «nota» pesa menos que «cupón»),
//      y pesa más si cae en las frases o en el título que si cae en el texto suelto.
//   4. Se devuelven las 3 entradas con mejor puntaje.

import { ENTRADAS } from "../data/mapaDashboard.js";

const RELLENO = new Set([
  "donde", "dnd", "como", "cual", "cuales", "que", "quien", "cuando", "cuanto", "cuantos", "cuanta", "cuantas",
  "el", "la", "los", "las", "un", "una", "unos", "unas", "lo", "al", "del", "de", "en", "a", "y", "o", "u",
  "por", "para", "con", "sin", "se", "me", "mi", "mis", "tu", "tus", "su", "sus", "es", "son", "esta", "estan",
  "esto", "eso", "ese", "esa", "este", "hay", "puedo", "puede", "podria", "podemos", "quiero", "quisiera",
  "necesito", "debo", "tengo", "tenemos", "ayuda", "ayudame", "favor", "hola", "dime", "sabes", "saber",
  "parte", "lugar", "seccion", "apartado", "boton", "pantalla", "dashboard", "residente", "mx", "pagina",
  "estoy", "buscando", "busco", "ir", "entrar", "acceder", "encuentro", "encontrar", "hacerlo", "sirve",
]);

// Palabra (ya sin acentos) → palabra canónica. Une verbos y sinónimos.
const SINONIMOS = {};
const grupo = (canon, lista) => lista.forEach((p) => (SINONIMOS[p] = canon));
grupo("crear", [
  "crear", "creo", "crea", "creas", "creamos", "creando", "creacion", "hago", "hacer", "haces", "hacemos",
  "agregar", "agrego", "agregas", "anadir", "anado", "nueva", "nuevo", "nuevas", "nuevos", "registrar",
  "registro", "dar", "alta", "escribir", "escribo", "redactar", "redacto", "publicar", "publico", "publica",
  "armar", "armo", "generar", "genero", "genera", "poner", "pongo", "montar", "monto",
]);
grupo("ver", [
  "ver", "veo", "ves", "vemos", "mirar", "miro", "consultar", "consulto", "revisar", "reviso", "checar", "checo",
  "visualizar", "visualizo", "lista", "listado", "mostrar", "muestro",
]);
grupo("editar", [
  "editar", "edito", "edita", "modificar", "modifico", "cambiar", "cambio", "cambia", "corregir", "corrijo",
  "actualizar", "actualizo", "arreglar", "arreglo", "ajustar", "ajusto",
]);
grupo("borrar", ["borrar", "borro", "eliminar", "elimino", "quitar", "quito", "suprimir", "suprimo", "remover", "remuevo"]);
grupo("subir", ["subir", "subo", "sube", "cargar", "cargo", "carga", "adjuntar", "adjunto", "upload"]);
grupo("enviar", ["enviar", "envio", "envia", "mandar", "mando", "manda"]);
grupo("activar", ["activar", "activo", "habilitar", "habilito", "reactivar", "reactivo"]);
grupo("desactivar", ["desactivar", "desactivo", "deshabilitar", "deshabilito", "inhabilitar", "despublicar", "despublico"]);
grupo("correo", ["correo", "correos", "mail", "mails", "email", "emails"]);
grupo("newsletter", ["newsletter", "boletin", "boletines", "mailing"]);
grupo("cupon", ["cupon", "cupones", "descuento", "descuentos", "promocion", "promociones"]);
grupo("usuario", ["usuario", "usuarios", "cuenta", "cuentas"]);
grupo("imagen", ["imagen", "imagenes", "foto", "fotos", "fotografia", "fotografias", "picture"]);
grupo("estadistica", ["estadistica", "estadisticas", "metrica", "metricas", "analitica", "stats"]);
grupo("nota", ["nota", "notas", "articulo", "articulos", "post", "posts", "publicacion", "publicaciones"]);
grupo("evento", ["evento", "eventos"]);
grupo("menu", ["menu", "menus", "navegacion"]);

// Verbos canónicos: dicen qué quiere hacer la persona, pero no dónde.
const VERBOS = new Set(["crear", "ver", "editar", "borrar", "subir", "enviar", "activar", "desactivar"]);

const quitarAcentos = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export const normalizar = (texto) =>
  quitarAcentos(String(texto || "").toLowerCase())
    .replace(/[^a-z0-9ñ\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Raíz sencilla: quita plural y la vocal final. «notas»/«nota» → «not», «paquetes»/«paquete» → «paquet».
const raiz = (p) => {
  if (SINONIMOS[p]) return SINONIMOS[p];
  let r = p;
  if (r.length > 5 && r.endsWith("es")) r = r.slice(0, -2);
  else if (r.length > 3 && r.endsWith("s")) r = r.slice(0, -1);
  if (r.length > 4 && /[aeio]$/.test(r)) r = r.slice(0, -1);
  return r;
};

export const tokens = (texto) =>
  normalizar(texto)
    .split(" ")
    .filter((p) => p && !RELLENO.has(p))
    .map(raiz);

// ── Índice ────────────────────────────────────────────────────────────────────────────────────
const PESO = { frases: 3, titulo: 3, ubicacion: 1.5, texto: 1 };

const indexar = (entrada) => {
  const campos = {
    frases: new Set((entrada.frases || []).flatMap(tokens)),
    titulo: new Set(tokens(entrada.titulo)),
    ubicacion: new Set(tokens(entrada.ubicacion)),
    texto: new Set(tokens([entrada.resumen, ...(entrada.pasos || [])].join(" "))),
  };
  return {
    entrada,
    campos,
    frasesNorm: (entrada.frases || []).map((f) => ` ${tokens(f).join(" ")} `),
    todas: new Set([...campos.frases, ...campos.titulo, ...campos.ubicacion, ...campos.texto]),
  };
};

const INDICE = ENTRADAS.map(indexar);

const frecuencia = new Map();
for (const item of INDICE) for (const t of item.todas) frecuencia.set(t, (frecuencia.get(t) || 0) + 1);
const idf = (t) => Math.log(1 + INDICE.length / (frecuencia.get(t) || 1));

// ── Búsqueda ──────────────────────────────────────────────────────────────────────────────────
/**
 * @param {string} pregunta
 * @param {{ disponible?: (entrada) => boolean, max?: number }} [opciones]
 * @returns {{ entrada, puntaje: number, disponible: boolean }[]}
 */
export function buscarEnMapa(pregunta, { disponible = () => true, max = 3 } = {}) {
  const q = [...new Set(tokens(pregunta))];
  const conocidos = q.filter((t) => frecuencia.has(t));
  // Solo con verbos («cambiar mi contraseña» → «editar») no hay de qué fiarse: hace falta al menos
  // una palabra de contenido que exista en el mapa.
  if (!conocidos.some((t) => !VERBOS.has(t))) return [];

  const qFrase = ` ${q.join(" ")} `;
  const maximo = conocidos.reduce((s, t) => s + idf(t) * PESO.frases, 0);

  const puntuadas = INDICE.map((item) => {
    let suma = 0;
    for (const t of conocidos) {
      let mejor = 0;
      for (const campo of Object.keys(PESO)) {
        if (item.campos[campo].has(t)) mejor = Math.max(mejor, PESO[campo]);
      }
      suma += idf(t) * mejor;
    }
    // Premio si la pregunta contiene entera una de sus frases («crear una nota»).
    let bono = 0;
    for (const f of item.frasesNorm) {
      if (f.trim() && qFrase.includes(f)) bono = Math.max(bono, 0.35 + 0.05 * f.trim().split(" ").length);
    }
    const puntaje = suma / maximo + bono;
    return { entrada: item.entrada, puntaje, disponible: disponible(item.entrada) };
  })
    .filter((r) => r.puntaje >= 0.3)
    .sort((a, b) => b.puntaje - a.puntaje);

  if (puntuadas.length === 0) return [];
  const tope = puntuadas[0].puntaje;
  // Solo lo que se acerca al mejor resultado; lo disponible para el usuario va primero.
  return puntuadas
    .filter((r) => r.puntaje >= tope * 0.72)
    .sort((a, b) => Number(b.disponible) - Number(a.disponible) || b.puntaje - a.puntaje)
    .slice(0, max);
}
