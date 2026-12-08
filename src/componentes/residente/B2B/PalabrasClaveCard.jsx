import React, { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import PalabrasClaveModal from "./PalabrasClaveModal";

const CLASE_BOTON_GOOGLE =
  "mt-2 w-full cursor-pointer rounded-xl bg-black px-3 py-2 text-sm font-semibold text-white shadow-[0_4px_10px_rgba(15,23,42,0.12)] hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

const normalizeTags = (value) => {
  if (Array.isArray(value)) {
    return [...new Set(value.filter((tag) => typeof tag === "string").map((tag) => tag.trim()).filter(Boolean))];
  }
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? normalizeTags(parsed) : [];
  } catch {
    return normalizeTags(value.split(","));
  }
};

export default function PalabrasClaveCard({ restaurante, restaurantes = [], isLoading = false, viewAsUserId = null }) {
  const navigate = useNavigate();
  const sitios = restaurante ? [restaurante] : restaurantes;
  // undefined = cerrado; null = micrositio sin restaurante; objeto = restaurante.
  const [analisis, setAnalisis] = useState(undefined);
  const cerrarAnalisis = useCallback(() => setAnalisis(undefined), []);
  const [smartTagsOverrides, setSmartTagsOverrides] = useState({});

  const keySitio = (s) => (s?.id != null ? String(s.id) : s?.slug || "");
  const handleTagsUpdated = useCallback((restauranteId, newTags) => {
    if (restauranteId == null) return;
    setSmartTagsOverrides((prev) => ({
      ...prev,
      [String(restauranteId)]: Array.isArray(newTags) ? newTags : [],
    }));
  }, []);

  const botonGoogle = (sitio) => (
    <button type="button" onClick={() => setAnalisis(sitio)} className={CLASE_BOTON_GOOGLE}>
      Cómo te buscan en Google
    </button>
  );

  return (
    <section aria-label="Palabras clave de tu página web" className="rounded-2xl bg-white p-4 text-center">
      <h2 className="text-[18px] font-semibold leading-tight text-neutral-900">
        Palabras clave de tu página web
      </h2>
      {isLoading ? (
        <p role="status" className="mt-3 text-sm text-neutral-500">Cargando palabras clave...</p>
      ) : sitios.length === 0 ? (
        <>
          <p className="mt-3 text-sm text-neutral-500">Aún no tienes palabras clave.</p>
          <button type="button" onClick={() => navigate("/formulario#seccion-smart-tags")} className="mt-4 w-full cursor-pointer rounded-xl bg-[#D2D3D6] px-3 py-2 text-sm font-semibold text-neutral-900 shadow-sm hover:bg-neutral-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
            Editar palabras clave
          </button>
          {botonGoogle(null)}
        </>
      ) : sitios.map((sitio) => {
        const key = keySitio(sitio);
        const overrideTags = Object.prototype.hasOwnProperty.call(smartTagsOverrides, key) ? smartTagsOverrides[key] : null;
        const tags = overrideTags != null ? normalizeTags(overrideTags) : normalizeTags(sitio.smart_tags);
        return (
          <div key={sitio.id || sitio.slug} className="mt-3">
            {sitios.length > 1 && <h3 className="mb-2 text-sm font-semibold">{sitio.nombre_restaurante}</h3>}
            {tags.length > 0 ? (
              <ul className="flex flex-wrap justify-center gap-1.5" aria-label={`Palabras clave de ${sitio.nombre_restaurante || "tu página web"}`}>
                {tags.map((tag) => <li key={tag} className="max-w-full break-words rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-medium text-black">{tag}</li>)}
              </ul>
            ) : <p className="text-sm text-neutral-500">Aún no tienes palabras clave.</p>}
            <button type="button" onClick={() => navigate(`/formulario/${sitio.slug}#seccion-smart-tags`)} className="mt-4 w-full cursor-pointer rounded-xl border border-black/5 bg-[#D2D3D6] px-3 py-2 text-sm font-semibold text-neutral-900 shadow-[0_4px_10px_rgba(15,23,42,0.12)] hover:bg-neutral-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
              Editar palabras clave
            </button>
            {botonGoogle(sitio)}
          </div>
        );
      })}
      {analisis !== undefined && (
        <PalabrasClaveModal
          restaurante={analisis}
          viewAsUserId={viewAsUserId}
          onCerrar={cerrarAnalisis}
          onTagsUpdated={handleTagsUpdated}
        />
      )}
    </section>
  );
}
