import { useEffect, useState } from "react";
import { Iconografia } from "../utils/Iconografia.jsx";
import {
  generarInstafotoVivirConvivir,
  generarStoryVivirConvivir,
} from "./generarInstafotoVivirConvivir";

// Igual que InstafotoSelector (Comer y Beber): las fotos de /fotos/ se piden por la
// misma ruta del sitio para que el canvas no quede bloqueado por CORS.
const mismaRuta = (url) => {
  try {
    const u = new URL(url, window.location.origin);
    return u.pathname.startsWith("/fotos/") ? `${u.pathname}${u.search}` : url;
  } catch {
    return url;
  }
};

const ICONOS = Object.values(Iconografia)
  .flat()
  .reduce((mapa, { clave, icono }) => ({ ...mapa, [clave]: icono }), {});

const crearNombreSeguro = (titulo, tipo) => {
  const base = String(titulo || "nota")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
  return `${tipo}-${base || "nota"}.jpg`;
};

const descargarArchivo = (archivo, nombre) => {
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
};

/**
 * Genera sola la imagen para redes de una nota de Vivir y Convivir.
 * imagenBlob: el recorte recién hecho (si hay); imagenUrl: la foto guardada.
 */
const InstafotoVivirConvivir = ({ imagenBlob, imagenUrl, titulo, categoria, stickers }) => {
  const [imagenExistente, setImagenExistente] = useState(null);
  const [errorImagen, setErrorImagen] = useState("");
  const [archivo, setArchivo] = useState(null);
  const [vistaUrl, setVistaUrl] = useState(null);
  const [storyArchivo, setStoryArchivo] = useState(null);
  const [storyUrl, setStoryUrl] = useState(null);
  const [generando, setGenerando] = useState(false);
  const [errorGeneracion, setErrorGeneracion] = useState("");

  const imagenParaGenerar = imagenBlob || imagenExistente;
  const clavesStickers = (Array.isArray(stickers) ? stickers : [])
    .filter((c) => c !== "residente")
    .slice(0, 2)
    .join(",");

  // Foto guardada → archivo local para el canvas.
  useEffect(() => {
    if (imagenBlob || !imagenUrl) {
      setImagenExistente(null);
      setErrorImagen("");
      return undefined;
    }
    let cancelado = false;
    setErrorImagen("");
    fetch(mismaRuta(imagenUrl), { mode: "cors", credentials: "omit", cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error(`No se pudo descargar la imagen (${r.status})`);
        return r.blob();
      })
      .then((blob) => {
        if (!blob.type.startsWith("image/")) throw new Error("El archivo guardado no es una imagen válida");
        if (!cancelado) setImagenExistente(blob);
      })
      .catch((err) => {
        if (!cancelado) {
          setImagenExistente(null);
          setErrorImagen(err.message);
        }
      });
    return () => {
      cancelado = true;
    };
  }, [imagenBlob, imagenUrl]);

  useEffect(() => {
    if (!archivo) {
      setVistaUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(archivo);
    setVistaUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [archivo]);

  useEffect(() => {
    if (!storyArchivo) {
      setStoryUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(storyArchivo);
    setStoryUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [storyArchivo]);

  useEffect(() => {
    if (!imagenParaGenerar || !titulo?.trim()) {
      setArchivo(null);
      setStoryArchivo(null);
      return undefined;
    }
    let cancelado = false;
    const temporizador = setTimeout(async () => {
      setGenerando(true);
      setErrorGeneracion("");
      try {
        const iconos = [ICONOS.residente, ...clavesStickers.split(",").map((c) => ICONOS[c])]
          .filter(Boolean)
          .map(mismaRuta);
        const datos = { imagen: imagenParaGenerar, titulo, categoria, iconos };
        const [post, story] = await Promise.all([
          generarInstafotoVivirConvivir(datos),
          generarStoryVivirConvivir(datos),
        ]);
        if (!cancelado) {
          setArchivo(post);
          setStoryArchivo(story);
        }
      } catch (err) {
        if (!cancelado) {
          console.error("Error generando la imagen para redes:", err);
          setErrorGeneracion(err.message);
          setArchivo(null);
          setStoryArchivo(null);
        }
      } finally {
        if (!cancelado) setGenerando(false);
      }
    }, 450);
    return () => {
      cancelado = true;
      clearTimeout(temporizador);
    };
  }, [imagenParaGenerar, titulo, categoria, clavesStickers]);

  const hayImagen = Boolean(imagenBlob || imagenUrl);

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">Imagen para redes</label>
      <p className="mb-3 text-xs text-gray-500">
        Se genera sola con la foto, la categoría, los stickers y el título de la nota.
      </p>

      {!hayImagen && <p className="text-xs text-amber-700">Sube la imagen de la nota para generarla.</p>}
      {hayImagen && !titulo?.trim() && (
        <p className="text-xs text-amber-700">Escribe el título para generarla.</p>
      )}
      {errorImagen && <p className="text-xs text-red-600">No se pudo usar la imagen guardada: {errorImagen}</p>}
      {generando && <p className="text-sm font-medium text-blue-700">Generando las imágenes para redes...</p>}
      {errorGeneracion && <p className="text-xs text-red-600">No se pudo generar: {errorGeneracion}</p>}

      {(vistaUrl || storyUrl) && (
        <div className="mt-3 grid max-w-xl grid-cols-2 items-start gap-3">
      {vistaUrl && (
        <div className="min-w-0">
          <p className="mb-1 text-center text-xs font-bold">POST · 1080 × 1350</p>
          <img src={vistaUrl} alt="Post para Instagram" className="h-auto w-full border shadow" />
          <button
            type="button"
            onClick={() => descargarArchivo(archivo, crearNombreSeguro(titulo, "post"))}
            className="mt-2 w-full cursor-pointer rounded bg-blue-600 px-3 py-2 text-sm font-bold text-white hover:bg-blue-700"
          >
            Descargar Post
          </button>
        </div>
      )}
      {storyUrl && (
        <div className="min-w-0">
          <p className="mb-1 text-center text-xs font-bold">STORY · 1080 × 1920</p>
          <img src={storyUrl} alt="Story para Instagram" className="h-auto w-full border shadow" />
          <button
            type="button"
            onClick={() => descargarArchivo(storyArchivo, crearNombreSeguro(titulo, "story"))}
            className="mt-2 w-full cursor-pointer rounded bg-purple-600 px-3 py-2 text-sm font-bold text-white hover:bg-purple-700"
          >
            Descargar Story
          </button>
        </div>
      )}
        </div>
      )}
    </div>
  );
};

export default InstafotoVivirConvivir;
