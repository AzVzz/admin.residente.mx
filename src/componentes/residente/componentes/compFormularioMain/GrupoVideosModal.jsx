import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { FaCheck } from "react-icons/fa";

const tituloVideo = (v) => v.titulo?.trim() || "Video sin título";

/**
 * Crear o editar un grupo de videos (como "Crisis restaurantera").
 * `grupo` null = nuevo. `onGuardar` recibe { titulo, registrada, video_ids }.
 */
const GrupoVideosModal = ({ grupo, videos, onCerrar, onGuardar }) => {
  const [titulo, setTitulo] = useState(grupo?.titulo ?? "");
  const [videoIds, setVideoIds] = useState(grupo?.video_ids ?? []);
  const [busqueda, setBusqueda] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  // Un video puede estar en un grupo y también venderse en un paquete.
  const disponibles = useMemo(() => {
    const t = busqueda.trim().toLowerCase();
    return videos
      .filter((v) => !t || tituloVideo(v).toLowerCase().includes(t));
  }, [videos, busqueda]);

  const alternar = (id) =>
    setVideoIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const enviar = async (e) => {
    e.preventDefault();
    if (!titulo.trim()) {
      setError("Ponle un título al grupo");
      return;
    }
    setGuardando(true);
    setError("");
    try {
      await onGuardar({ titulo: titulo.trim(), registrada: true, video_ids: videoIds });
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-8">
      <form onSubmit={enviar} className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-bold text-gray-900">
          {grupo ? "Editar grupo" : "Nuevo grupo de videos"}
        </h3>

        <div className="mt-4">
          <label className="block">
            <span className="text-sm font-medium text-gray-700">Título del grupo</span>
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              maxLength={150}
              autoFocus
              placeholder="Ej. Crisis restaurantera"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
            />
          </label>
        </div>

        <div className="mt-4 rounded-xl bg-neutral-50 p-4 text-center ring-1 ring-black/5">
          <p className="mb-1 text-[11px] uppercase tracking-wide text-neutral-400">Así se verá el título</p>
          <span className="font-bebas text-[30px] uppercase leading-none text-neutral-900">
            {titulo.trim() || "Título del grupo"}
            <sup className="ml-0.5 text-[14px]">®</sup>
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-medium text-gray-900">Videos del grupo ({videoIds.length})</h4>
          <div className="flex flex-wrap items-center gap-2">
            {videoIds.length > 0 && (
              <button
                type="button"
                onClick={() => setVideoIds([])}
                className="rounded-md bg-gray-100 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-200"
              >
                Quitar todos
              </button>
            )}
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar video…"
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
            />
          </div>
        </div>

        <div className="mt-3 grid max-h-[40vh] grid-cols-2 gap-3 overflow-y-auto p-1 sm:grid-cols-3 md:grid-cols-4">
          {disponibles.map((v) => {
            const elegido = videoIds.includes(v.id);
            return (
              <button
                type="button"
                key={v.id}
                onClick={() => alternar(v.id)}
                className={`relative rounded-lg text-left ${elegido ? "ring-4 ring-[#fff200]" : "ring-1 ring-gray-200"}`}
              >
                <div className="aspect-video w-full overflow-hidden rounded-t-lg bg-neutral-900">
                  <img
                    src={v.imagen}
                    alt=""
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                </div>
                {elegido && (
                  <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-neutral-900 text-white">
                    <FaCheck className="h-3 w-3" />
                  </span>
                )}
                <p className="line-clamp-2 p-1.5 text-[12px] leading-tight text-gray-800">{tituloVideo(v)}</p>
              </button>
            );
          })}
          {disponibles.length === 0 && (
            <p className="col-span-full text-sm text-gray-500">No hay videos que coincidan.</p>
          )}
        </div>

        {error && <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-md bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando}
            className="rounded-md bg-neutral-900 px-5 py-2 font-medium text-white hover:bg-neutral-700 disabled:opacity-60"
          >
            {guardando ? "Guardando…" : grupo ? "Guardar cambios" : "Crear grupo"}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
};

export default GrupoVideosModal;
