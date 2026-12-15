import { useMemo, useState } from "react";
import { useAuth } from "../../../Context";
import { iniciarSubida, useSubidasVideo } from "../../../api/subidasVideoStore";

const URL_SITIO = "https://residente.mx";
const hoy = () => new Date().toISOString().slice(0, 10);
const tituloVideo = (v) => v.titulo?.trim() || "Video sin título";

/**
 * Free sample video for a package («Ver preview» on the /b2b card).
 * It must be a public video: one inside a package turns private, so those are not offered.
 */
const PreviewPaquete = ({ form, setForm, videos, idsEnPaquetes, onCambio }) => {
  const { token } = useAuth();
  const subidas = useSubidasVideo();
  const [uploadId, setUploadId] = useState(null);
  const [error, setError] = useState(null);

  const opciones = useMemo(
    () =>
      videos.filter(
        (v) =>
          v.archivo &&
          !v.privado &&
          !idsEnPaquetes.has(Number(v.id)) &&
          !form.videoIds.map(Number).includes(Number(v.id)),
      ),
    [videos, idsEnPaquetes, form.videoIds],
  );
  const elegido = videos.find((v) => Number(v.id) === form.previewVideoId) || null;
  const subida = uploadId ? subidas.find((s) => s.id === uploadId) : null;
  const subiendo = Boolean(subida && subida.estado === "procesando");

  const subir = async (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    setError(null);
    const titulo = `Preview · ${form.titulo.trim() || "Paquete"}`;
    const datos = new FormData();
    datos.append("video", archivo);
    datos.append("titulo", titulo);
    datos.append("fecha", hoy());
    datos.append("tipo", "editorial");
    datos.append("estado", "true");
    datos.append("mandar_b2b", "false");
    datos.append("crisis_restaurantera", "false");
    datos.append("revista_digital", "false");
    try {
      const id = await iniciarSubida({
        formData: datos,
        token,
        titulo,
        alTerminar: async (video) => {
          if (video?.id) setForm((f) => (f ? { ...f, previewVideoId: Number(video.id) } : f));
          onCambio?.();
        },
      });
      setUploadId(id);
    } catch (err) {
      setError(err.message || "No se pudo subir el video");
    }
  };

  return (
    <section className="mt-6 border-t border-gray-200 pt-5">
      <h4 className="font-bold text-gray-900">Video preview</h4>
      <p className="mt-1 text-sm text-gray-600">
        Un video corto y <strong>gratis</strong> que cualquiera puede ver desde el botón «Ver preview» de la tarjeta en
        /b2b. Muestra lo mejor del paquete en 30 a 90 segundos para que den ganas de comprarlo.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label
          className={`inline-flex cursor-pointer items-center rounded-lg px-4 py-2 text-sm font-medium ${
            subiendo ? "pointer-events-none bg-gray-200 text-gray-500" : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {subiendo ? "Subiendo…" : "Subir video preview"}
          <input type="file" accept="video/*" className="hidden" onChange={subir} disabled={subiendo} />
        </label>
        <span className="text-sm text-gray-500">o elige uno que ya esté subido:</span>
        <select
          value={form.previewVideoId || ""}
          onChange={(e) => setForm({ ...form, previewVideoId: e.target.value ? Number(e.target.value) : null })}
          className="min-w-0 max-w-full border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">Sin preview</option>
          {elegido && !opciones.some((v) => Number(v.id) === Number(elegido.id)) && (
            <option value={elegido.id}>{tituloVideo(elegido)}</option>
          )}
          {opciones.map((v) => (
            <option key={v.id} value={v.id}>
              {tituloVideo(v)}
            </option>
          ))}
        </select>
      </div>

      {subida && (
        <p className={`mt-2 text-sm ${subida.estado === "error" ? "text-red-700" : "text-gray-600"}`}>
          {subida.estado === "error"
            ? `No se pudo subir: ${subida.error || "error desconocido"}`
            : subida.estado === "listo"
              ? "Video subido y elegido como preview. Guarda el paquete para que quede."
              : subida.fase === "subiendo"
                ? `Subiendo ${Math.round(subida.pct || 0)}%…`
                : "Procesando el video en el servidor…"}
        </p>
      )}
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}

      {form.previewVideoId && (
        <p className="mt-2 text-sm text-gray-700">
          Preview elegido: <strong>{elegido ? tituloVideo(elegido) : `video ${form.previewVideoId}`}</strong> ·{" "}
          <a
            href={`${URL_SITIO}/videos/video-${form.previewVideoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-700 hover:underline"
          >
            Verlo
          </a>
        </p>
      )}
    </section>
  );
};

export default PreviewPaquete;
