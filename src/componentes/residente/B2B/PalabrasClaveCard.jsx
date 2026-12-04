import React from "react";
import { useNavigate } from "react-router-dom";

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

export default function PalabrasClaveCard({ restaurante, restaurantes = [], isLoading = false }) {
  const navigate = useNavigate();
  const sitios = restaurante ? [restaurante] : restaurantes;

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
        </>
      ) : sitios.map((sitio) => {
        const tags = normalizeTags(sitio.smart_tags);
        return (
          <div key={sitio.id || sitio.slug} className="mt-3">
            {sitios.length > 1 && <h3 className="mb-2 text-sm font-semibold">{sitio.nombre_restaurante}</h3>}
            {tags.length > 0 ? (
              <ul className="flex flex-wrap justify-center gap-1.5" aria-label={`Palabras clave de ${sitio.nombre_restaurante || "tu página web"}`}>
                {tags.map((tag) => <li key={tag} className="max-w-full break-words rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-medium text-purple-800">{tag}</li>)}
              </ul>
            ) : <p className="text-sm text-neutral-500">Aún no tienes palabras clave.</p>}
            <button type="button" onClick={() => navigate(`/formulario/${sitio.slug}#seccion-smart-tags`)} className="mt-4 w-full cursor-pointer rounded-xl border border-black/5 bg-[#D2D3D6] px-3 py-2 text-sm font-semibold text-neutral-900 shadow-[0_4px_10px_rgba(15,23,42,0.12)] hover:bg-neutral-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
              Editar palabras clave
            </button>
          </div>
        );
      })}
    </section>
  );
}
