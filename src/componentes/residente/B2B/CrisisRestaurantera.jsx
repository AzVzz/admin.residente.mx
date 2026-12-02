import { useEffect, useState } from "react";
import { urlApi } from "../../api/url";

// Página con los videos del grupo «Crisis restaurantera», en el orden que tiene
// el grupo en el admin de videos. Cada tarjeta abre su video en residente.mx.
const activo = (v) => v === true || v === 1 || v === "1" || v === "true";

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
        if (vivo) setVideos(enOrden.filter((v) => v && activo(v.activo ?? true)));
      })
      .catch(() => vivo && setVideos([]));
    return () => {
      vivo = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#1F1F1F]">
      <header className="bg-black px-4 py-5">
        <a href="https://residente.mx" className="mx-auto block w-fit" aria-label="Residente">
          <img src="https://residente.mx/fotos/fotos-estaticas/residente-logos/blancos/fooddrinkmedia-logo-blanco.webp" alt="Residente. Food&Drink Media" className="h-9 w-auto" />
        </a>
      </header>
      <main className="flex-1 px-4 py-12">
      <h1 className="mb-10 text-center font-bebas text-[40px] uppercase leading-none tracking-tight text-white">
        <span className="relative inline-block">
          Crisis restaurantera
          <img
            src={`${import.meta.env.BASE_URL}residente-r-circulo.png`}
            alt="®"
            className="absolute -right-[18px] top-[2px] h-[14px] w-auto invert"
          />
        </span>
      </h1>

      {videos === null ? (
        <p className="text-center font-roman text-white/60">Cargando videos…</p>
      ) : videos.length === 0 ? (
        <p className="text-center font-roman text-white/60">
          Todavía no hay videos en este grupo.
        </p>
      ) : (
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {videos.map((v) => (
            <a
              key={v.id}
              href={`https://residente.mx/videos/video-${v.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group block text-center"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#FFF200] transition-transform duration-200 group-hover:scale-[1.03]">
                {v.imagen && (
                  <img
                    src={v.imagen}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="lazy"
                  />
                )}
              </div>
              <p className="mt-3 font-roman text-[17px] leading-snug text-white">
                {String(v.titulo || "").replace(/\s+/g, " ").trim()}
              </p>
            </a>
          ))}
        </div>
      )}
      </main>
      <footer className="bg-black px-4 py-8 text-center">
        <img src="https://residente.mx/fotos/fotos-estaticas/residente-logos/blancos/fooddrinkmedia-logo-blanco.webp" alt="Residente. Food&Drink Media" className="mx-auto h-7 w-auto opacity-90" />
        <p className="mt-3 font-roman text-[13px] text-white/50">
          © {new Date().getFullYear()} Residente. Todos los derechos reservados.
        </p>
      </footer>
    </div>
  );
};

export default CrisisRestaurantera;
