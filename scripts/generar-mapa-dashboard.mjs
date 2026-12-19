// Genera docs/mapa-dashboard.md a partir de src/data/mapaDashboard.js.
// Uso:  npm run mapa
// El .md es para leerlo (o pasárselo a una IA); la fuente de verdad es el .js.
import { writeFileSync, mkdirSync } from "node:fs";
import { ENTRADAS } from "../src/data/mapaDashboard.js";

const grupoDe = (e) => e.ubicacion.split("›")[0].split("|")[0].trim();
const grupos = new Map();
for (const e of ENTRADAS) {
  const g = grupoDe(e);
  if (!grupos.has(g)) grupos.set(g, []);
  grupos.get(g).push(e);
}

const urlDe = (e) => (e.ir?.vista ? `/admin/dashboard?vista=${e.ir.vista}` : e.ir?.ruta ? `/admin${e.ir.ruta}` : null);

let md = `# Mapa del dashboard de administración

> Generado desde \`src/data/mapaDashboard.js\` con \`npm run mapa\`. No se edita a mano: se cambia el .js y se vuelve a generar.
> Lo usa el buscador «Buscar en el dashboard» (arriba en /admin/dashboard) y sirve de contexto para cualquier IA que deba contestar «¿dónde hago X?».

Cómo leerlo: cada bloque es un botón del menú o una tarea. «Dónde» es el camino de botones; «Enlace» es la URL directa
(\`?vista=\` es la clave del botón). «Lo ve» dice qué usuarios tienen ese botón.

`;

for (const [grupo, lista] of grupos) {
  md += `## ${grupo}\n\n`;
  for (const e of lista) {
    md += `### ${e.titulo}\n`;
    md += `- **Dónde:** ${e.ubicacion}\n`;
    const url = urlDe(e);
    if (url) md += `- **Enlace:** \`${url}\`\n`;
    md += `- **Lo ve:** ${e.acceso}\n`;
    md += `- **Qué hay:** ${e.resumen}\n`;
    if (e.pasos?.length) md += `- **Cómo:**\n${e.pasos.map((p, i) => `  ${i + 1}. ${p}`).join("\n")}\n`;
    if (e.atajos?.length) md += `- **Atajos:** ${e.atajos.map((a) => `${a.texto} (\`/admin${a.ruta}\`)`).join(" · ")}\n`;
    md += `- **Se pregunta como:** ${e.frases.join(", ")}\n\n`;
  }
}

mkdirSync(new URL("../docs/", import.meta.url), { recursive: true });
writeFileSync(new URL("../docs/mapa-dashboard.md", import.meta.url), md);
console.log(`docs/mapa-dashboard.md: ${ENTRADAS.length} entradas en ${grupos.size} grupos`);
