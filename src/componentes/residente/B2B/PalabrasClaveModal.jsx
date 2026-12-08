import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../../Context";
import { palabrasClaveB2bGet } from "../../api/palabrasClaveB2bGet";

const PESTANAS = [
  { id: "propias", label: "Tus palabras" },
  { id: "oportunidades", label: "Oportunidades" },
  { id: "competencia", label: "Negocios como el tuyo" },
  { id: "sugerencias", label: "Sugerencias IA" },
];

const DESCRIPCIONES = {
  propias: "Búsquedas reales de Google con las que apareció tu página en los últimos 90 días.",
  oportunidades: "Ya apareces con estas búsquedas, pero lejos de los primeros lugares. Úsalas en tu página para subir.",
  competencia: "Búsquedas que llevan gente a negocios similares al tuyo (misma comida o zona) y que tú todavía no tienes.",
  sugerencias: "Frases recomendadas por IA para que Google, ChatGPT, Gemini y Claude te encuentren y te recomienden.",
};

const formato = (n) => Number(n || 0).toLocaleString("es-MX");

function TablaBusquedas({ filas, columnas }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
            <th className="py-2 pr-2 font-semibold">Búsqueda</th>
            {columnas.map((c) => (
              <th key={c.key} className="py-2 px-2 text-right font-semibold whitespace-nowrap">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <React.Fragment key={f.query}>
              <tr className="border-b border-neutral-100 align-top">
                <td className="py-2 pr-2 font-medium text-neutral-900">{f.query}</td>
                {columnas.map((c) => (
                  <td key={c.key} className="py-2 px-2 text-right tabular-nums whitespace-nowrap">
                    {c.render ? c.render(f) : formato(f[c.key])}
                  </td>
                ))}
              </tr>
              {f.motivo && (
                <tr className="border-b border-neutral-100">
                  <td colSpan={columnas.length + 1} className="pb-2 text-xs text-neutral-500">{f.motivo}</td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Sugerencias({ items }) {
  const [copiada, setCopiada] = useState(null);
  const copiar = async (texto) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiada(texto);
      setTimeout(() => setCopiada(null), 1500);
    } catch {
      /* el navegador no permitió copiar */
    }
  };
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {items.map((s) => (
        <li key={s.palabra} className="rounded-xl border border-purple-200 bg-purple-50 p-3">
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold text-neutral-900">{s.palabra}</p>
            <button
              type="button"
              onClick={() => copiar(s.palabra)}
              className="shrink-0 cursor-pointer rounded-md bg-white px-2 py-0.5 text-xs font-medium text-neutral-700 shadow-sm hover:bg-neutral-100"
            >
              {copiada === s.palabra ? "Copiada" : "Copiar"}
            </button>
          </div>
          {s.por_que && <p className="mt-1 text-xs text-neutral-600">{s.por_que}</p>}
          {s.donde_usarla && (
            <p className="mt-1 text-xs text-neutral-500">
              <span className="font-semibold">Dónde usarla:</span> {s.donde_usarla}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function PalabrasClaveModal({ restaurante, viewAsUserId = null, onCerrar }) {
  const { token } = useAuth();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pestana, setPestana] = useState("propias");

  useEffect(() => {
    const ctrl = new AbortController();
    setIsLoading(true);
    setError(null);
    palabrasClaveB2bGet(token, { restauranteId: restaurante?.id, viewAsUserId }, ctrl.signal)
      .then((d) => {
        setDatos(d);
        // Sin datos de Google, la pestaña útil es la de IA.
        if (!d.propias?.length) setPestana("sugerencias");
      })
      .catch((e) => {
        if (e.name !== "AbortError") setError(e.message);
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setIsLoading(false);
      });
    return () => ctrl.abort();
  }, [token, restaurante?.id, viewAsUserId]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onCerrar();
    document.addEventListener("keydown", onKey);
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflowPrevio;
    };
  }, [onCerrar]);

  const conteo = {
    propias: datos?.propias?.length || 0,
    oportunidades: datos?.oportunidades?.length || 0,
    competencia: datos?.competencia?.length || 0,
    sugerencias: datos?.sugerencias?.length || 0,
  };

  const renderContenido = () => {
    if (isLoading) {
      return (
        <p role="status" className="py-10 text-center text-sm text-neutral-500">
          Consultando Google y preparando sugerencias... puede tardar unos segundos.
        </p>
      );
    }
    if (error) return <p className="py-10 text-center text-sm text-red-600">{error}</p>;
    if (!datos) return null;
    if (datos.fueraDePropiedad) {
      return (
        <p className="py-10 text-center text-sm text-neutral-600">
          Tu página está en un dominio propio ({datos.micrositio}). Por ahora este análisis solo está disponible para
          micrositios dentro de residente.mx.
        </p>
      );
    }

    const lista = datos[pestana] || [];
    const vacio = (
      <p className="py-8 text-center text-sm text-neutral-500">
        {pestana === "sugerencias"
          ? "No pudimos generar sugerencias en este momento. Intenta más tarde."
          : !datos.configurado
            ? "La conexión con Google Search Console aún no está activa."
            : pestana === "propias"
              ? "Aún no hay búsquedas registradas para tu página. Google tarda unas semanas en mostrar datos de páginas nuevas o con poco tráfico."
              : "Sin resultados por ahora."}
      </p>
    );
    if (!lista.length) return vacio;

    if (pestana === "sugerencias") return <Sugerencias items={lista} />;
    if (pestana === "competencia") {
      return (
        <TablaBusquedas
          filas={lista}
          columnas={[
            { key: "negocios", label: "Negocios", render: (f) => f.negocios },
            { key: "impressions", label: "Veces vista" },
            { key: "clicks", label: "Clics" },
          ]}
        />
      );
    }
    return (
      <TablaBusquedas
        filas={lista}
        columnas={[
          { key: "impressions", label: "Veces vista" },
          { key: "clicks", label: "Clics" },
          { key: "position", label: "Lugar", render: (f) => f.position.toFixed(1) },
        ]}
      />
    );
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/50 p-4"
      onClick={onCerrar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Palabras clave de tu página web"
        className="relative z-[9999] flex max-h-[calc(100dvh-2rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#fff200] px-5 py-4">
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black text-white"
          >
            ✕
          </button>
          <h2 className="font-roman pr-10 text-[22px] font-bold leading-tight text-black">Palabras clave de tu página web</h2>
          <p className="mt-1 text-xs text-neutral-800">
            Conectado a Google Search Console
            {datos?.nombre ? ` · ${datos.nombre}` : ""}
            {datos?.rango ? ` · ${datos.rango.startDate} a ${datos.rango.endDate}` : ""}
          </p>
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-neutral-200 px-3 pt-2" role="tablist">
          {PESTANAS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={pestana === p.id}
              onClick={() => setPestana(p.id)}
              className={`cursor-pointer whitespace-nowrap rounded-t-lg px-3 py-2 text-sm font-semibold ${
                pestana === p.id ? "bg-black text-white" : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              {p.label}
              {!isLoading && datos && !datos.fueraDePropiedad && (
                <span className="ml-1 text-xs opacity-70">({conteo[p.id]})</span>
              )}
            </button>
          ))}
        </div>

        <div className="overflow-y-auto px-5 py-4">
          {!isLoading && datos && !datos.fueraDePropiedad && (
            <p className="mb-3 text-sm text-neutral-600">{DESCRIPCIONES[pestana]}</p>
          )}
          {!isLoading && datos?.errorGsc && <p className="mb-3 text-sm text-amber-700">{datos.errorGsc}</p>}
          {renderContenido()}
        </div>

        {!isLoading && datos?.micrositio && (
          <div className="border-t border-neutral-200 px-5 py-3 text-xs text-neutral-500">
            Página analizada:{" "}
            <a href={datos.micrositio} target="_blank" rel="noopener noreferrer" className="underline">
              {datos.micrositio}
            </a>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
