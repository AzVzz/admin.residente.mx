import { useEffect, useState } from "react";
import { urlApi } from "../../api/url";

// Página con los videos del grupo «Crisis restaurantera». Cada tarjeta abre su
// video en residente.mx. El orden es el de la serie, según el número de cada
// miniatura: introducción, fuerzas 1 a 8 (la 3 se parte en 3.0–3.4) y conclusiones.
const activo = (v) => v === true || v === 1 || v === "1" || v === "true";

const ORDEN_POR_ID = {
  43: 0, // Introducción parte 1
  44: 1, // Introducción parte 2
  45: 2, // Introducción parte 2
  30: 10, // 1
  31: 11, // 2
  37: 12, // 3.0
  38: 13, // 3.1
  39: 14, // 3.2
  40: 15, // 3.3
  41: 16, // 3.4
  32: 17, // 4
  33: 18, // 5
  34: 19, // 6
  35: 20, // 7
  36: 21, // 8
  42: 30, // Conclusiones parte 1
};

function ordenDe(video) {
  if (ORDEN_POR_ID[video.id] != null) return ORDEN_POR_ID[video.id];
  const titulo = String(video.titulo || "").toLowerCase();
  if (titulo.includes("introduc")) return 3;
  if (titulo.includes("conclu")) return 31;
  return 25;
}

function formatearDuracion(segundos) {
  const total = Math.round(Number(segundos));
  if (!Number.isFinite(total) || total <= 0) return null;
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const CrisisRestaurantera = () => {
  const [videos, setVideos] = useState(null);

  useEffect(() => {
    let vivo = true;
    Promise.all([
      fetch(`${urlApi}api/video-grupos`).then((r) => (r.ok ? r.json() : [])),
      fetch(`${urlApi}api/video`).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([grupos, lista]) => {
        const todos = Array.isArray(lista) ? lista : [];
        const porId = new Map(todos.map((v) => [Number(v.id), v]));
        const grupo = (Array.isArray(grupos) ? grupos : []).find(
          (g) =>
            g.clave === "crisis" ||
            String(g.titulo || "").trim().toLowerCase() === "crisis restaurantera",
        );
        const enOrden = grupo
          ? (grupo.video_ids || []).map((id) => porId.get(Number(id)))
          : todos.filter((v) => activo(v.crisis_restaurantera));
        const ordenados = enOrden.filter((v) => v && activo(v.activo ?? true));
        ordenados.sort((a, b) => ordenDe(a) - ordenDe(b) || a.id - b.id);
        if (vivo) setVideos(ordenados);
      })
      .catch(() => vivo && setVideos([]));
    return () => {
      vivo = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#1F1F1F]">
      <header className="bg-black px-4 py-4 sm:py-5">
        <a href="https://residente.mx" className="mx-auto block w-fit" aria-label="Residente">
          <img
            src="https://residente.mx/fotos/fotos-estaticas/residente-logos/blancos/fooddrinkmedia-logo-blanco.webp"
            alt="Residente. Food&Drink Media"
            className="h-7 w-auto sm:h-9"
          />
        </a>
      </header>

      <main className="flex-1 px-3 py-6 sm:px-4 sm:py-12">
        <h1 className="mx-auto mb-6 max-w-[900px] text-center font-bebas text-[28px] uppercase leading-[0.95] tracking-tight text-white sm:mb-10 sm:text-[40px]">
          8 Fuerzas que están cambiando la industria restaurantera
        </h1>

        {videos === null ? (
          <p className="text-center font-roman text-white/60">Cargando videos…</p>
        ) : videos.length === 0 ? (
          <p className="text-center font-roman text-white/60">
            Todavía no hay videos en este grupo.
          </p>
        ) : (
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4">
            {videos.map((v) => {
              const titulo = String(v.titulo || "").replace(/\s+/g, " ").trim();
              const duracion = formatearDuracion(v.duracion_segundos);
              return (
                <a
                  key={v.id}
                  href={`https://residente.mx/videos/video-${v.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={titulo || `Video ${v.id}`}
                  className="group block"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#FFF200] transition-transform duration-200 sm:aspect-[4/3] group-hover:scale-[1.02] sm:group-hover:scale-[1.03]">
                    {v.imagen && (
                      <img
                        src={v.imagen}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="lazy"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-2 top-2 sm:left-3 sm:top-3"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/80 shadow-[0_2px_8px_rgba(0,0,0,0.35)] sm:h-11 sm:w-11">
                        <svg
                          viewBox="0 0 24 24"
                          className="ml-0.5 h-3.5 w-3.5 fill-[#FFF200] sm:h-5 sm:w-5"
                        >
                          <path d="M7 4.5v15l12-7.5z" />
                        </svg>
                      </span>
                    </span>
                    {duracion && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-2 top-2 rounded bg-black/55 px-1.5 py-0.5 font-roman text-[11px] leading-none text-white sm:right-3 sm:top-3 sm:bg-transparent sm:px-0 sm:py-0 sm:text-[14px] sm:text-black/75"
                      >
                        {duracion}
                      </span>
                    )}
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </main>

      <footer className="bg-black px-4 py-6 text-center sm:py-8">
        <img
          src="https://residente.mx/fotos/fotos-estaticas/residente-logos/blancos/fooddrinkmedia-logo-blanco.webp"
          alt="Residente. Food&Drink Media"
          className="mx-auto h-6 w-auto opacity-90 sm:h-7"
        />
        <p className="mt-3 font-roman text-[12px] text-white/50 sm:text-[13px]">
          © {new Date().getFullYear()} Residente. Todos los derechos reservados.
        </p>
      </footer>
    </div>
  );
};

export default CrisisRestaurantera;
