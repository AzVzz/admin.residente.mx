import { useEffect, useState } from "react";
import { useAuth } from "../../Context";
import { urlApi } from "../../api/url";

const esArchivoDirecto = (url) => /\.(mp4|webm|ogg)(\?|#|$)/i.test(url || "");

const EtiquetaRestauranteraB2B = () => {
  const { token } = useAuth();
  const [video, setVideo] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    let vivo = true;
    fetch(`${urlApi}api/tienda-b2c/acceso-etiqueta`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "No se pudo abrir el video.");
        if (vivo) setVideo(data);
      })
      .catch((err) => {
        if (vivo) setError(err.message || "No se pudo abrir el video.");
      });
    return () => {
      vivo = false;
    };
  }, [token]);

  return (
    <div className="w-full">
      {error ? (
        <p className="rounded-xl bg-white px-4 py-6 text-center text-red-600">{error}</p>
      ) : !video ? (
        <p className="rounded-xl bg-black px-4 py-16 text-center font-roman text-white">Cargando el video…</p>
      ) : (
        <div
          className="relative w-full overflow-hidden rounded-xl bg-black"
          style={{ paddingBottom: "56.25%", height: 0 }}
        >
          {esArchivoDirecto(video.archivo_url) ? (
            <video
              src={video.archivo_url}
              title={video.titulo}
              className="absolute top-0 left-0 h-full w-full"
              controls
              autoPlay
              playsInline
            />
          ) : (
            <iframe
              src={video.archivo_url}
              title={video.titulo || "Etiqueta Restaurantera"}
              className="absolute top-0 left-0 h-full w-full border-0"
              allow="autoplay; fullscreen"
            />
          )}
        </div>
      )}
    </div>
  );
};

export default EtiquetaRestauranteraB2B;
