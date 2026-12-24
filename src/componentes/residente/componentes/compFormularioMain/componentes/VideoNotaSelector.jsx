import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useAuth } from "../../../../Context";
import { editarVideo, obtenerVideoPorId } from "../../../../api/videosApi";
import { descartarSubida, iniciarSubida, useSubidasVideo } from "../../../../api/subidasVideoStore";
import { MAX_UPLOAD_BYTES } from "../../../../api/videoLimites";
import ProgresoSubidaVideo from "../ProgresoSubidaVideo";
import { formatearMB } from "../formatoSubida";

const EXT_OK = /\.(mp4|mov|webm|m4v)$/i;
const PORTADA_OK = ["image/jpeg", "image/png", "image/webp"];
const MAX_PORTADA = 5 * 1024 * 1024; // igual que el backend

/**
 * Video opcional de la nota. Con video no se sube imagen: su miniatura es la
 * imagen de la nota (la pone el servidor al guardar) y al darle clic se abre.
 * Se sube con el mismo flujo que los demás videos y en el form solo se guarda
 * su id ('video_id'). La miniatura sale sola del video, o de la portada que
 * suban con "Subir portada".
 *
 * onSubiendo(bool) avisa si todavía no se puede guardar la nota.
 * onMiniatura(url|null) avisa cuál es la miniatura del video elegido.
 */
const VideoNotaSelector = ({ onSubiendo, onMiniatura }) => {
  const { token } = useAuth();
  const { setValue, watch } = useFormContext();
  const subidas = useSubidasVideo();
  const [iniciando, setIniciando] = useState(false);
  const [uploadId, setUploadId] = useState(null);
  const [video, setVideo] = useState(null); // { id, url, imagen } — url null = ya no está disponible
  const [error, setError] = useState(null);
  const [subiendoPortada, setSubiendoPortada] = useState(false);

  const videoId = watch("video_id");
  const subida = uploadId ? subidas.find((s) => s.id === uploadId) : null;
  const subiendo = iniciando || subida?.estado === "procesando";

  useEffect(() => {
    onSubiendo(subiendo || subiendoPortada);
  }, [subiendo, subiendoPortada, onSubiendo]);

  const miniatura = videoId && video?.id === videoId ? video.imagen : null;
  useEffect(() => {
    onMiniatura(miniatura);
  }, [miniatura, onMiniatura]);

  // Video que ya traía la nota (o un borrador recuperado).
  useEffect(() => {
    if (!videoId || video?.id === videoId) return undefined;
    let vivo = true;
    const mostrar = (url, imagen = null) => vivo && setVideo({ id: videoId, url, imagen });
    obtenerVideoPorId(videoId, token)
      .then((v) => mostrar(v.activo && !v.privado ? v.archivo || v.url : null, v.imagen))
      .catch(() => mostrar(null));
    return () => {
      vivo = false;
    };
  }, [videoId, video, token]);

  useEffect(() => {
    if (!subida || subida.estado === "procesando") return;
    if (subida.estado === "listo" && subida.video?.id) {
      const id = Number(subida.video.id);
      setVideo({ id, url: subida.video.archivo || subida.video.url, imagen: subida.video.imagen });
      setValue("video_id", id, { shouldDirty: true });
      // La miniatura del video sustituye a la imagen que hubieran elegido.
      setValue("imagen", null);
      setValue("imagen_recorte", null);
    } else {
      setError(subida.error || "No se pudo procesar el video. Vuelve a intentarlo.");
    }
    descartarSubida(subida.id);
    setUploadId(null);
  }, [subida, setValue]);

  const elegir = async (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    if (!EXT_OK.test(archivo.name)) {
      setError("El video solo puede ser MP4, MOV o WEBM.");
      return;
    }
    if (archivo.size > MAX_UPLOAD_BYTES) {
      setError(`El video pesa ${formatearMB(archivo.size)}. El máximo es ${formatearMB(MAX_UPLOAD_BYTES)}.`);
      return;
    }

    const titulo = watch("titulo")?.trim().slice(0, 255) || archivo.name.replace(/\.[^.]+$/, "");
    const formData = new FormData();
    formData.append("video", archivo);
    formData.append("titulo", titulo);
    formData.append("estado", "true");
    // Solo se ve en esta nota: no sale en el inicio ni en el dashboard de videos.
    formData.append("solo_nota", "true");

    setError(null);
    setIniciando(true);
    try {
      setUploadId(await iniciarSubida({ formData, token, titulo }));
    } catch (err) {
      setError(err.message || "No se pudo iniciar la subida del video.");
    } finally {
      setIniciando(false);
    }
  };

  const elegirPortada = async (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    if (!PORTADA_OK.includes(archivo.type)) {
      setError("La portada solo puede ser JPG, PNG o WEBP.");
      return;
    }
    if (archivo.size > MAX_PORTADA) {
      setError(`La portada pesa ${formatearMB(archivo.size)}. El máximo es ${formatearMB(MAX_PORTADA)}.`);
      return;
    }

    const formData = new FormData();
    formData.append("imagen", archivo);
    setError(null);
    setSubiendoPortada(true);
    try {
      const { imagen } = await editarVideo(videoId, formData, token);
      setVideo((actual) => ({ ...actual, imagen }));
    } catch (err) {
      setError(err.message || "No se pudo subir la portada.");
    } finally {
      setSubiendoPortada(false);
    }
  };

  const quitar = () => {
    setValue("video_id", null, { shouldDirty: true });
    setError(null);
  };

  return (
    <div>
      <label htmlFor="video-nota" className="block text-sm font-medium text-gray-700 mb-1">
        Video de la nota (opcional)
      </label>
      <input
        id="video-nota"
        type="file"
        accept=".mp4,.mov,.webm,.m4v,video/*"
        onChange={elegir}
        disabled={subiendo || subiendoPortada}
        className="block w-full text-sm rounded-md py-2 px-3 border border-gray-300 text-gray-500 cursor-pointer bg-white disabled:opacity-60"
      />
      <p className="mt-1 text-xs text-gray-600">
        Si subes un video no necesitas imagen: la miniatura del video será la imagen de la nota.
      </p>

      {subiendo && (
        <div className="mt-3">
          <ProgresoSubidaVideo progreso={subida} />
          <p className="mt-2 text-xs text-gray-600">
            Podrás guardar la nota cuando el video esté listo.
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 border border-red-200 bg-red-50 p-2 text-sm text-red-800">
          {error}
        </p>
      )}

      {videoId && video?.id === videoId && !subiendo && (
        <div className="mt-3">
          {video.url ? (
            <video src={video.url} poster={video.imagen || undefined} controls preload="none" className="max-h-68 w-full bg-black" />
          ) : (
            <p className="text-sm text-gray-700">
              Esta nota tiene un video ligado, pero ya no está disponible. Mientras tanto solo se ve su miniatura.
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {video.url && (
              <label
                className={`px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 cursor-pointer focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500 ${
                  subiendoPortada ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                {subiendoPortada ? "Subiendo portada..." : "Subir portada"}
                <input
                  id="portada-video-nota"
                  type="file"
                  accept={PORTADA_OK.join(",")}
                  onChange={elegirPortada}
                  disabled={subiendoPortada}
                  className="sr-only"
                />
              </label>
            )}
            <button
              type="button"
              onClick={quitar}
              disabled={subiendoPortada}
              className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
            >
              Quitar video
            </button>
          </div>
          {video.url && (
            <p className="mt-2 text-xs text-gray-600">
              La portada es opcional (ideal 1360 × 836). Si no subes una, se usa la que salió del
              video. El cambio se ve en la nota al guardarla.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoNotaSelector;
