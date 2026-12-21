import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

// WhatsApp no ejecuta React: cada enlace necesita su propio HTML con og:image.
const CRISIS_OG_PAGES = [
  {
    file: "og/miercoles-28.html",
    url: "https://residente.mx/admin/crisis-restaurantera",
    image:
      "https://residente.mx/admin/crisis-restaurantera-28-octubre.jpg?v=20261026",
    alt: "Crisis Restaurantera — miércoles 28 de octubre",
    description:
      "Miércoles 28 de octubre, 8:30 p.m. Hotel Hilton Monterrey Valle. Solicita tu invitación.",
  },
  {
    file: "og/martes-27.html",
    url: "https://residente.mx/admin/crisis-restaurantera-martes",
    image:
      "https://residente.mx/admin/crisis-restaurantera-27-octubre.jpg?v=20261026c",
    alt: "Crisis Restaurantera — martes 27 de octubre",
    description:
      "Martes 27 de octubre, 8:30 p.m. Hotel Hilton Monterrey Valle. Solicita tu invitación.",
  },
  {
    // Archivos físicos en varias rutas: Plesk no aplica bien los location de
    // nginx, y WhatsApp cachea URLs viejas. Carpetas con index.html sí resuelven.
    file: "og/8-fuerzas.html",
    // NO crear carpeta dashboardb2b/... : en Plesk eso dispara un 301 a
    // admin.residente.mx:5173 y WhatsApp no puede leer el og:image.
    also: ["8-fuerzas.html", "conferencia-video.html"],
    url: "https://residente.mx/admin/dashboardb2b/8-fuerzas-que-estan-cambiando-la-industria-restaurantera",
    title: "¿Por qué es cada vez más difícil ganar dinero con un restaurante?",
    image:
      "https://residente.mx/admin/8-fuerzas-conferencia-video.jpg?v=20261208f",
    alt: "Conferencia en video — 8 fuerzas que están transformando el negocio restaurantero",
    description:
      "8 fuerzas que están transformando el negocio restaurantero en Nuevo León y las estrategias para enfrentarlas.",
    imageWidth: "1920",
    imageHeight: "1615",
  },
];

function reemplazarMeta(html, attr, key, value) {
  const pattern = new RegExp(
    `<meta ${attr}="${key}" content="[^"]*" \\/>`,
  );
  if (!pattern.test(html)) {
    throw new Error(`No se encontró meta ${key} para la vista previa`);
  }
  return html.replace(pattern, `<meta ${attr}="${key}" content="${value}" />`);
}

function crisisOgPages() {
  return {
    name: "crisis-og-pages",
    apply: "build",
    writeBundle(options) {
      const outDir = options.dir;
      if (!outDir) return;
      const html = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
      for (const page of CRISIS_OG_PAGES) {
        let next = html;
        next = reemplazarMeta(next, "property", "og:url", page.url);
        next = reemplazarMeta(next, "property", "og:description", page.description);
        next = reemplazarMeta(next, "property", "og:image", page.image);
        next = reemplazarMeta(next, "property", "og:image:secure_url", page.image);
        next = reemplazarMeta(next, "property", "og:image:alt", page.alt);
        next = reemplazarMeta(next, "name", "description", page.description);
        next = reemplazarMeta(next, "name", "twitter:description", page.description);
        next = reemplazarMeta(next, "name", "twitter:image", page.image);
        if (page.title) {
          next = reemplazarMeta(next, "property", "og:title", page.title);
          next = reemplazarMeta(next, "name", "twitter:title", page.title);
          next = next.replace(
            /<title>[^<]*<\/title>/,
            `<title>${page.title} | Residente</title>`,
          );
        }
        if (page.imageWidth) {
          next = reemplazarMeta(next, "property", "og:image:width", page.imageWidth);
        }
        if (page.imageHeight) {
          next = reemplazarMeta(next, "property", "og:image:height", page.imageHeight);
        }
        const destinos = [page.file, ...(page.also || [])];
        for (const rel of destinos) {
          const dest = path.join(outDir, rel);
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.writeFileSync(dest, next);
        }
      }
    },
  };
}

// https://vite.dev/config/

export default defineConfig({
  // Base path /admin/ necesario para proxy inverso
  base: "/admin/",
  plugins: [
    react(),
    tailwindcss({
      config: {
        content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
        theme: {
          extend: {
            colors: {
              amarillo: "#FFF200",
            },
            fontFamily: {
              "display-bold": "var(--font-display-bold)",
              "body-roman": "var(--font-body-roman)",
              bold: "var(--font-bold)",
            },
          },
        },
      },
    }),
    // Service Worker (sin manifest). NO usar CacheFirst en JS/HTML: tras un
    // deploy deja la version vieja pegada y Ctrl+R no alcanza.
    VitePWA({
      // prompt: no fuerza reload al detectar SW nuevo (autoUpdate + skipWaiting
      // recargaba la pestaña a cada rato tras deploys / update checks).
      registerType: "prompt",
      injectRegister: "auto",
      devOptions: { enabled: false },
      manifest: false,
      workbox: {
        skipWaiting: false,
        clientsClaim: false,
        // Borra precache de builds anteriores al activar el SW nuevo.
        cleanupOutdatedCaches: true,
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff,woff2}"],
        navigateFallback: "/admin/index.html",
        // No interceptar archivos con extension (evita SPA fallback en .js).
        navigateFallbackDenylist: [
          /^\/api\//,
          /\.(js|css|map|json|webp|avif|jpg|jpeg|png|gif|svg|woff2?|ttf|ico)(\?.*)?$/i,
        ],
        runtimeCaching: [
          // Shell HTML + SW: red primero para pillar el deploy nuevo.
          {
            urlPattern: /\/admin\/(index\.html)?$/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "html-shell",
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 4,
                maxAgeSeconds: 60 * 60,
              },
            },
          },
          {
            urlPattern: /\/admin\/sw\.js$/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "html-shell",
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 2,
                maxAgeSeconds: 60,
              },
            },
          },
          // JS/CSS: NetworkFirst (CacheFirst de 1 año dejaba chunks viejos vivos).
          {
            urlPattern: /\.(js|css)$/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "static-assets",
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60 * 24,
              },
            },
          },
          // Fuentes
          {
            urlPattern: /\.woff2?$/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "fonts",
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          // Imágenes locales
          {
            urlPattern: /\.(png|jpg|jpeg|webp|gif|svg|ico)$/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "images",
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 7,
              },
            },
          },
          // APIs
          {
            urlPattern: /\/api\/notas/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "api-notas",
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60,
              },
              networkTimeoutSeconds: 5,
            },
          },
          {
            urlPattern: /\/api\/recetas/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "api-recetas",
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60,
              },
              networkTimeoutSeconds: 5,
            },
          },
          {
            urlPattern: /\/api\/usuarios/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "api-usuarios",
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 30,
              },
              networkTimeoutSeconds: 5,
            },
          },
        ],
      },
    }),
    crisisOgPages(),
  ],
  server: {
    host: "0.0.0.0", // Permite acceso desde fuera del contenedor
    port: 5173,
    strictPort: false,
    watch: {
      usePolling: true, // Necesario para hot reload en Docker
    },
    hmr: {
      // Sin host fijo: usa el de la URL. Con "localhost", quien entra por la IP de la red
      // no recibe los cambios en vivo y se queda con estilos viejos.
      protocol: "ws",
      port: 5173,
      clientPort: 5173,
    },
    // En desarrollo, el proxy apunta al servidor de producción
    proxy: {
      "/api/gemini": {
        target: process.env.VITE_API_URL || "https://admin.residente.mx",
        changeOrigin: true,
        secure: true,
      },
      "/api/stripe": {
        target: process.env.VITE_API_URL || "https://admin.residente.mx",
        changeOrigin: true,
        secure: true,
      },
      "/api/stripe-suscripciones": {
        target: process.env.VITE_API_URL || "https://admin.residente.mx",
        changeOrigin: true,
        secure: true,
      },
      "/api/tienda": {
        target: process.env.VITE_API_URL || "https://admin.residente.mx",
        changeOrigin: true,
        secure: true,
      },
      "/api/productosb2b": {
        target: process.env.VITE_API_URL || "https://admin.residente.mx",
        changeOrigin: true,
        secure: true,
      },
      "/api/usuariosb2b": {
        target: process.env.VITE_API_URL || "https://admin.residente.mx",
        changeOrigin: true,
        secure: true,
      },
      "/api/cliente-media": {
        target: process.env.VITE_API_URL || "https://admin.residente.mx",
        changeOrigin: true,
        secure: true,
      },
      "/api/productos-b2c": {
        target: process.env.VITE_API_URL || "https://admin.residente.mx",
        changeOrigin: true,
        secure: true,
      },
      "/api/tienda-b2c": {
        target: process.env.VITE_API_URL || "https://admin.residente.mx",
        changeOrigin: true,
        secure: true,
      },
      "/api/eventos": {
        target: process.env.VITE_API_URL || "https://admin.residente.mx",
        changeOrigin: true,
        secure: true,
      },
      "/fotos": {
        target: "https://residente.mx",
        changeOrigin: true,
        secure: false,
      },
    },
  },
  // Variables de entorno para Stripe
  envPrefix: "VITE_",
});
