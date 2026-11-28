import { useCallback, useEffect, useRef, useState } from "react";
import { FaEdit, FaEye, FaEyeSlash, FaPlay, FaTrash } from "react-icons/fa";
import { MdDragIndicator } from "react-icons/md";
import { imgApi } from "../../../api/url";
import TarjetaNuevoVideo from "./TarjetaNuevoVideo";

const ICONO_R = `${imgApi}fotos/fotos-estaticas/dashboard/R_Residente-1795273462936.webp`;

const tituloDe = (v) => v.titulo?.trim() || "Video sin título";

const Flecha = ({ lado, onClick, visible }) => (
  <button
    type="button"
    onClick={onClick}
    tabIndex={visible ? 0 : -1}
    aria-label={lado === "izq" ? "Anterior" : "Siguiente"}
    className={`absolute top-[calc(50%-34px)] z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-neutral-900 shadow-[0_4px_14px_rgba(0,0,0,0.18)] ring-1 ring-black/5 transition-all duration-200 hover:scale-110 hover:bg-[#fff200] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
      lado === "izq" ? "-left-3" : "-right-3"
    } ${visible ? "opacity-100" : "pointer-events-none scale-90 opacity-0"}`}
  >
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {lado === "izq" ? <polyline points="15 5 8 12 15 19" /> : <polyline points="9 5 16 12 9 19" />}
    </svg>
  </button>
);

const Chevron = ({ arriba }) => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    {arriba ? <polyline points="6 15 12 9 18 15" /> : <polyline points="6 9 12 15 18 9" />}
  </svg>
);

const BotonGrupo = ({ titulo, onClick, disabled, peligro, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={titulo}
    aria-label={titulo}
    className={`flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 transition hover:text-white disabled:pointer-events-none disabled:opacity-30 ${
      peligro ? "hover:bg-red-600" : "hover:bg-neutral-900"
    }`}
  >
    {children}
  </button>
);

const BotonAccion = ({ titulo, onClick, disabled, peligro, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={titulo}
    aria-label={titulo}
    className={`flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900/90 text-white shadow-md ring-1 ring-white/30 transition hover:scale-110 disabled:opacity-40 ${
      peligro ? "hover:bg-red-600" : "hover:bg-[#fff200] hover:text-black"
    }`}
  >
    {children}
  </button>
);

/**
 * Grupo de videos con carrusel horizontal (Crisis restaurantera o un paquete).
 * Mismo acomodo que /b2b: título centrado con ®, tira de videos con flechas
 * y el nombre debajo de cada uno, sobre fondo limpio.
 */
const GrupoVideosBanda = ({
  id,
  titulo,
  registrada = false,
  subtitulo,
  videos,
  onToggle,
  onEdit,
  onDelete,
  cambiando,
  // Acomodo (solo grupos de la landing)
  reordenable = false,
  puedeSubir = false,
  puedeBajar = false,
  onMover,
  estadoDrag = null, // "arrastrando" | "destino" | null
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  // Acciones del grupo
  oculto = false,
  onEditarGrupo,
  onToggleGrupo,
  onEliminarGrupo,
  // Control de precio (campo bloqueado + «Modificar» con contraseña)
  precio,
  // Sube un video nuevo directo a este grupo (tarjeta «Nuevo video» con +)
  onNuevoVideo,
  // Acomodo de los videos dentro del grupo (arrastrar una tarjeta a otro lugar)
  onReordenarVideos,
}) => {
  const pista = useRef(null);
  const arrastre = useRef({ activo: false, x: 0, scroll: 0, movido: false });
  const [scroll, setScroll] = useState({ prev: false, next: false, progreso: 0 });
  const [arrastrando, setArrastrando] = useState(false);
  const [expandido, setExpandido] = useState(false);
  // Animación de «Ver más»: la galería se monta, abre su altura y las tarjetas entran
  // escalonadas; al contraer se cierra primero y luego vuelve el carrusel.
  const [galeriaMontada, setGaleriaMontada] = useState(false);
  const [galeriaAbierta, setGaleriaAbierta] = useState(false);
  const [desdeAsa, setDesdeAsa] = useState(false);
  const [videoArrastrado, setVideoArrastrado] = useState(null); // id del video que se arrastra
  const [videoDestino, setVideoDestino] = useState(null); // id del video sobre el que está
  const puedeOrdenarVideos = Boolean(onReordenarVideos) && videos.length > 1;

  const medir = useCallback(() => {
    const el = pista.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setScroll({
      prev: el.scrollLeft > 4,
      next: el.scrollLeft < max - 4,
      progreso: max > 0 ? el.scrollLeft / max : 0,
      desborda: max > 4,
    });
  }, []);

  useEffect(() => {
    medir();
    const el = pista.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [medir, videos.length, expandido, galeriaMontada]);

  useEffect(() => {
    if (expandido) {
      setGaleriaMontada(true);
      // Un instante después de montarse, para que la altura parta de 0 y se anime.
      const abrir = setTimeout(() => setGaleriaAbierta(true), 40);
      return () => clearTimeout(abrir);
    }
    setGaleriaAbierta(false);
    const t = setTimeout(() => setGaleriaMontada(false), 450);
    return () => clearTimeout(t);
  }, [expandido]);

  const mover = (dir) => {
    const el = pista.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  // Arrastrar con el mouse (en pantallas táctiles el scroll nativo ya funciona).
  const alPresionar = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    if (e.target.closest("button")) return;
    // Si las tarjetas se pueden arrastrar para reordenar, ese arrastre es de ellas.
    if (puedeOrdenarVideos && e.target.closest("article")) return;
    const el = pista.current;
    arrastre.current = { activo: true, x: e.clientX, scroll: el.scrollLeft, movido: false };
  };
  const alMover = (e) => {
    const a = arrastre.current;
    if (!a.activo) return;
    const dx = e.clientX - a.x;
    if (Math.abs(dx) > 5 && !a.movido) {
      a.movido = true;
      setArrastrando(true);
    }
    if (a.movido) pista.current.scrollLeft = a.scroll - dx;
  };
  const alSoltar = () => {
    if (!arrastre.current.activo) return;
    arrastre.current.activo = false;
    setArrastrando(false);
  };

  const alTeclado = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      mover(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      mover(-1);
    }
  };

  const alTecladoAsa = (e) => {
    if (e.key === "ArrowUp" && puedeSubir) {
      e.preventDefault();
      onMover?.(-1);
    } else if (e.key === "ArrowDown" && puedeBajar) {
      e.preventDefault();
      onMover?.(1);
    }
  };

  const soltarVideo = (destinoId) => {
    const origen = videoArrastrado;
    setVideoArrastrado(null);
    setVideoDestino(null);
    if (origen === null || origen === destinoId) return;
    const ids = videos.map((v) => v.id);
    const desde = ids.indexOf(origen);
    const hasta = ids.indexOf(destinoId);
    if (desde < 0 || hasta < 0) return;
    ids.splice(hasta, 0, ids.splice(desde, 1)[0]);
    onReordenarVideos(ids);
  };

  const tarjeta = (video, ancho) => {
    const nombre = tituloDe(video);
    const arrastrandoEste = videoArrastrado === video.id;
    const destinoEste = videoDestino === video.id && videoArrastrado !== null && !arrastrandoEste;
    return (
              <article
                key={video.id}
                draggable={puedeOrdenarVideos}
                onDragStart={(e) => {
                  if (!puedeOrdenarVideos) return;
                  e.stopPropagation();
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", `video-${video.id}`);
                  setVideoArrastrado(video.id);
                }}
                onDragOver={(e) => {
                  if (videoArrastrado === null) return;
                  e.preventDefault();
                  e.stopPropagation();
                  e.dataTransfer.dropEffect = "move";
                  setVideoDestino(video.id);
                }}
                onDrop={(e) => {
                  if (videoArrastrado === null) return;
                  e.preventDefault();
                  e.stopPropagation();
                  soltarVideo(video.id);
                }}
                onDragEnd={(e) => {
                  e.stopPropagation();
                  setVideoArrastrado(null);
                  setVideoDestino(null);
                }}
                className={`group rounded-xl transition-all duration-200 ${ancho} ${video.activo ? "" : "opacity-60"} ${
                  puedeOrdenarVideos ? "cursor-grab active:cursor-grabbing" : ""
                } ${arrastrandoEste ? "scale-95 opacity-30" : ""} ${
                  destinoEste ? "outline outline-4 outline-offset-4 outline-[#fff200]" : ""
                }`}
              >
                <div className="relative aspect-video overflow-hidden rounded-xl bg-neutral-200 shadow-sm ring-1 ring-black/5 transition-shadow duration-300 group-hover:shadow-lg">
                  <img
                    src={video.imagen}
                    alt={nombre}
                    loading="lazy"
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.target.src = "/fotos/fotos-estaticas/fotodeprueba.png";
                    }}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" />
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-lg transition-transform duration-300 group-hover:scale-110">
                      <FaPlay className="translate-x-0.5" />
                    </span>
                  </span>

                  <div className="absolute left-2 top-2 flex gap-1.5">
                    {!video.activo && (
                      <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow">
                        Inactivo
                      </span>
                    )}
                    {video.privado && (
                      <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-white shadow">
                        Paquete
                      </span>
                    )}
                  </div>

                  <div className="absolute right-2 top-2 flex translate-y-1 gap-1.5 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
                    <BotonAccion
                      titulo={video.activo ? "Desactivar" : "Activar"}
                      onClick={() => onToggle(video.id)}
                      disabled={cambiando === video.id}
                    >
                      {video.activo ? <FaEyeSlash className="h-3.5 w-3.5" /> : <FaEye className="h-3.5 w-3.5" />}
                    </BotonAccion>
                    <BotonAccion titulo="Editar" onClick={() => onEdit(video.id)}>
                      <FaEdit className="h-3.5 w-3.5" />
                    </BotonAccion>
                    <BotonAccion titulo="Eliminar" peligro onClick={() => onDelete(video)}>
                      <FaTrash className="h-3.5 w-3.5" />
                    </BotonAccion>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 px-0.5 text-center font-roman text-[16px] leading-snug text-neutral-900">
                  {nombre}
                </p>
              </article>
    );
  };

  return (
    <section
      id={id}
      draggable={reordenable && desdeAsa}
      onDragStart={(e) => {
        if (!desdeAsa) return;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(id));
        onDragStart?.();
      }}
      onDragOver={(e) => {
        if (!reordenable) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        onDragOver?.();
      }}
      onDrop={(e) => {
        if (!reordenable) return;
        e.preventDefault();
        onDrop?.();
      }}
      onDragEnd={() => {
        setDesdeAsa(false);
        onDragEnd?.();
      }}
      className={`rounded-2xl bg-white px-4 pb-6 pt-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 transition-all duration-200 md:px-8 ${
        estadoDrag === "arrastrando"
          ? "scale-[0.98] opacity-40 ring-black/10"
          : estadoDrag === "destino"
            ? "ring-4 ring-[#fff200]"
            : "ring-black/5"
      } ${oculto ? "opacity-70" : ""}`}
    >
      {reordenable && (
        <button
          type="button"
          onPointerDown={() => setDesdeAsa(true)}
          onPointerUp={() => setDesdeAsa(false)}
          onPointerCancel={() => setDesdeAsa(false)}
          onKeyDown={alTecladoAsa}
          title="Arrastra para cambiar el orden en la landing"
          aria-label={`Cambiar el orden de ${titulo}. Usa las flechas arriba y abajo`}
          className="-mx-4 -mt-4 mb-4 flex h-9 w-[calc(100%+2rem)] cursor-grab items-center justify-center rounded-t-2xl bg-neutral-100 text-neutral-500 transition hover:bg-neutral-200 hover:text-neutral-900 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black active:cursor-grabbing md:-mx-8 md:w-[calc(100%+4rem)]"
        >
          <MdDragIndicator className="h-7 w-7 rotate-90" />
        </button>
      )}
      <div className="mb-2 flex min-h-9 items-center justify-between gap-2">
        <div className="flex items-center gap-0.5">
          {reordenable && (
            <>
              <BotonGrupo titulo="Subir" onClick={() => onMover?.(-1)} disabled={!puedeSubir}>
                <Chevron arriba />
              </BotonGrupo>
              <BotonGrupo titulo="Bajar" onClick={() => onMover?.(1)} disabled={!puedeBajar}>
                <Chevron />
              </BotonGrupo>
            </>
          )}
          {onEditarGrupo && (
            <BotonGrupo titulo="Editar grupo" onClick={onEditarGrupo}>
              <FaEdit className="h-3.5 w-3.5" />
            </BotonGrupo>
          )}
          {onToggleGrupo && (
            <BotonGrupo titulo={oculto ? "Mostrar en la landing" : "Ocultar de la landing"} onClick={onToggleGrupo}>
              {oculto ? <FaEye className="h-3.5 w-3.5" /> : <FaEyeSlash className="h-3.5 w-3.5" />}
            </BotonGrupo>
          )}
          {onEliminarGrupo && (
            <BotonGrupo titulo="Eliminar grupo" peligro onClick={onEliminarGrupo}>
              <FaTrash className="h-3.5 w-3.5" />
            </BotonGrupo>
          )}
          {oculto && (
            <span className="ml-2 rounded-full bg-neutral-200 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-600">
              Oculto en la landing
            </span>
          )}
        </div>
      </div>
      <header className="mb-6 text-center">
        <h2 className="font-bebas text-[30px] uppercase leading-none tracking-tight text-neutral-900 md:text-[36px]">
          <span className="relative inline-block">
            {titulo}
            {registrada && (
              <img
                src={ICONO_R}
                alt="®"
                width="12"
                height="12"
                className="absolute -right-[14px] top-[3px] h-auto w-[10px] invert md:w-[12px]"
              />
            )}
          </span>
        </h2>
        <span className="mx-auto mt-2 block h-1 w-12 rounded-full bg-[#fff200]" />
        {subtitulo && <p className="mt-2 text-sm text-neutral-500">{subtitulo}</p>}
        {precio && <div className="mt-3 flex justify-center">{precio}</div>}
        {puedeOrdenarVideos && (
          <p className="mt-3 text-xs text-neutral-400">
            Arrastra un video a otro lugar para cambiar el orden en que se ve en /b2b
          </p>
        )}
      </header>

      {videos.length === 0 ? (
        <div className="text-center text-sm text-neutral-500">
          <p>
            Este grupo aún no tiene videos y no se muestra en la landing hasta que tenga uno.
            {onEditarGrupo && (
              <button
                type="button"
                onClick={onEditarGrupo}
                className="ml-2 font-semibold text-neutral-900 underline underline-offset-2 hover:text-blue-600"
              >
                Elegir videos que ya existen
              </button>
            )}
          </p>
          {onNuevoVideo && (
            <div className="mx-auto mt-5 w-full max-w-[300px]">
              <TarjetaNuevoVideo onClick={onNuevoVideo} className="w-full" />
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Carrusel: al expandir se pliega (altura → 0) mientras la galería se abre */}
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-500 ease-in-out ${
              expandido ? "pointer-events-none grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
            }`}
            aria-hidden={expandido}
          >
            <div className="-mx-4 min-h-0 overflow-hidden px-4">
              <div className="relative">
                <Flecha lado="izq" onClick={() => mover(-1)} visible={scroll.prev} />
                <div
                  ref={pista}
                  tabIndex={0}
                  role="region"
                  aria-label={`Videos de ${titulo}`}
                  onScroll={medir}
                  onKeyDown={alTeclado}
                  onPointerDown={alPresionar}
                  onPointerMove={alMover}
                  onPointerUp={alSoltar}
                  onPointerLeave={alSoltar}
                  onClickCapture={(e) => {
                    if (arrastre.current.movido) {
                      e.preventDefault();
                      e.stopPropagation();
                      arrastre.current.movido = false;
                    }
                  }}
                  onDragOver={(e) => {
                    // Al arrastrar una tarjeta cerca de las orillas, la tira se desplaza sola.
                    if (videoArrastrado === null || !pista.current) return;
                    const r = pista.current.getBoundingClientRect();
                    if (e.clientX < r.left + 90) pista.current.scrollLeft -= 24;
                    else if (e.clientX > r.right - 90) pista.current.scrollLeft += 24;
                  }}
                  className={`flex gap-5 overflow-x-auto -mx-2 -mt-2 px-2 pb-2 pt-2 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                    arrastrando || videoArrastrado !== null
                      ? "cursor-grabbing select-none"
                      : "cursor-grab snap-x snap-mandatory scroll-smooth"
                  }`}
                >
                  {/* «Nuevo video» va a la izquierda: los videos nuevos entran por ahí */}
                  {onNuevoVideo && (
                    <TarjetaNuevoVideo
                      onClick={onNuevoVideo}
                      className="w-[calc((100%-60px)/4)] min-w-[220px] shrink-0 snap-start"
                    />
                  )}
                  {videos.map((video) => tarjeta(video, "w-[calc((100%-60px)/4)] min-w-[220px] shrink-0 snap-start"))}
                </div>
                <Flecha lado="der" onClick={() => mover(1)} visible={scroll.next} />
              </div>
              {scroll.desborda && (
                <div className="mx-auto mt-4 h-1 w-40 overflow-hidden rounded-full bg-neutral-200" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-neutral-900 transition-[margin] duration-150"
                    style={{ width: "30%", marginLeft: `${scroll.progreso * 70}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          {galeriaMontada && (
            <div
              id={`${id}-videos`}
              className={`grid transition-[grid-template-rows] duration-500 ease-in-out ${
                galeriaAbierta ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="-m-2 min-h-0 overflow-hidden p-2">
                <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {[...(onNuevoVideo ? [{ nuevo: true }] : []), ...videos.map((video) => ({ video }))].map(
                    (item, i) => (
                      <div
                        key={item.nuevo ? "nuevo" : item.video.id}
                        style={{ transitionDelay: galeriaAbierta ? `${Math.min(i, 10) * 45 + 120}ms` : "0ms" }}
                        className={`transition-all duration-500 ease-out ${
                          galeriaAbierta ? "translate-y-0 scale-100 opacity-100" : "-translate-y-4 scale-95 opacity-0"
                        }`}
                      >
                        {item.nuevo ? (
                          <TarjetaNuevoVideo onClick={onNuevoVideo} className="w-full" />
                        ) : (
                          tarjeta(item.video, "w-full")
                        )}
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {(scroll.desborda || expandido) && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => setExpandido((v) => !v)}
            aria-expanded={expandido}
            aria-controls={`${id}-videos`}
            className={`flex items-center gap-2 rounded-full border-2 border-black px-5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
              expandido ? "bg-black text-white hover:bg-neutral-800" : "bg-transparent text-black hover:bg-neutral-100"
            }`}
          >
            {expandido ? "Mostrar menos" : "Ver más"}
            <svg
              viewBox="0 0 24 24"
              className={`h-4 w-4 transition-transform duration-300 ${expandido ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
};

export default GrupoVideosBanda;
