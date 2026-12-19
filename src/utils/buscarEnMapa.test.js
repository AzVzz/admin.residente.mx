import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ENTRADAS } from "../data/mapaDashboard.js";
import { buscarEnMapa } from "./buscarEnMapa.js";

const primero = (pregunta) => buscarEnMapa(pregunta)[0]?.entrada.id;

describe("buscarEnMapa: preguntas típicas", () => {
  const casos = [
    ["Donde creo una nota", "crear_nota"],
    ["Donde veo los usuarios de residente", "usuarios"],
    ["como subo una imagen", "subidor"],
    ["donde veo las vistas de los banners", "banners_clientes"],
    ["crear cupón", "crear_cupon"],
    ["usuarios b2b", "usuarios_b2b"],
    ["donde veo las citas", "citas_b2b"],
    ["quiero cambiar el menú", "cambiar_menu"],
    ["videos de paga", "videotienda"],
    ["crear un video", "subir_video"],
    ["reporte de correos", "reportes_correos"],
    ["crear código de acceso", "codigos"],
    ["editar una nota", "editar_nota"],
    ["nueva temática", "crear_tematica"],
    ["donde estan las notas que mandan los clientes", "noticias_clientes"],
    ["donde cambio el texto del banner del newsletter", "banner_newsletter"],
    ["donde esta el roi", "retorno_inversion"],
    ["crear curso gastronomico", "crear_curso"],
    ["crear un taller", "crear_curso"],
    ["donde creo un evento", "crear_evento"],
    ["editar un evento", "dashboard_eventos"],
    ["como crea una nota un cliente", "dashboard_cliente"],
  ];
  for (const [pregunta, esperado] of casos) {
    test(`«${pregunta}» → ${esperado}`, () => assert.equal(primero(pregunta), esperado));
  }

  test("sin palabras reconocibles no inventa respuesta", () => {
    assert.deepEqual(buscarEnMapa("pizza hawaiana"), []);
    assert.deepEqual(buscarEnMapa("cambiar mi contraseña"), []);
    assert.deepEqual(buscarEnMapa(""), []);
  });

  test("lo que el usuario sí puede abrir va primero", () => {
    const resultados = buscarEnMapa("crear una nota", {
      disponible: (e) => e.id !== "crear_nota",
    });
    assert.equal(resultados[0].disponible, true);
    assert.notEqual(resultados[0].entrada.id, "crear_nota");
  });
});

describe("mapa del dashboard: integridad", () => {
  const fuente = readFileSync(new URL("../componentes/residente/componentes/compFormularioMain/ListaNotas.jsx", import.meta.url), "utf8");
  const clavesDelMenu = new Set([...fuente.matchAll(/key:\s*"([a-z0-9_]+)"/g)].map((m) => m[1]));

  test("los ids no se repiten", () => {
    const ids = ENTRADAS.map((e) => e.id);
    assert.equal(new Set(ids).size, ids.length);
  });

  test("cada entrada tiene título, ubicación, resumen y frases", () => {
    for (const e of ENTRADAS) {
      assert.ok(e.titulo && e.ubicacion && e.resumen, `${e.id} está incompleta`);
      assert.ok(Array.isArray(e.frases) && e.frases.length > 0, `${e.id} no tiene frases`);
    }
  });

  test("toda vista del mapa existe en el menú del dashboard", () => {
    for (const e of ENTRADAS) {
      for (const clave of [e.ir?.vista, ...[].concat(e.necesita || [])].filter(Boolean)) {
        assert.ok(clavesDelMenu.has(clave), `«${e.id}» apunta a la vista «${clave}», que ya no existe en ListaNotas.jsx`);
      }
    }
  });

  test("las rutas del mapa existen en App.jsx", () => {
    const app = readFileSync(new URL("../App.jsx", import.meta.url), "utf8");
    const rutas = [...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1].replace(/^\//, ""));
    // Rutas anidadas: "/dashboard-vivir-convivir/notas/nueva" = padre "dashboard-vivir-convivir" + hija "notas/nueva".
    const existe = (ruta) => {
      const partes = ruta.replace(/^\//, "").split("/");
      if (rutas.includes(partes.join("/"))) return true;
      for (let i = 1; i < partes.length; i++) {
        if (rutas.includes(partes.slice(0, i).join("/")) && rutas.includes(partes.slice(i).join("/"))) return true;
      }
      return false;
    };
    for (const e of ENTRADAS) {
      for (const ruta of [e.ir?.ruta, ...(e.atajos || []).map((a) => a.ruta)].filter(Boolean)) {
        assert.ok(existe(ruta), `«${e.id}» apunta a ${ruta}, que no está en App.jsx`);
      }
    }
  });
});
