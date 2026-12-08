import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../../Context";
import { palabrasClaveB2bGet } from "../../api/palabrasClaveB2bGet";
import { restauranteSmartTagsPut } from "../../api/restauranteSmartTagsPut";

const PESTANAS = [
  { id: "propias", label: "Lo que buscan" },
  { id: "oportunidades", label: "Oportunidades" },
  { id: "competencia", label: "Negocios como el tuyo" },
  { id: "sugerencias", label: "Te sugiero" },
];

const DESCRIPCIONES = {
  propias: "Esto es lo que la gente escribe en Google cuando aparece tu página (últimos 90 días).",
  oportunidades: "Ya apareces con estas búsquedas, pero lejos de los primeros lugares. Úsalas en tu página para subir.",
  competencia: "Búsquedas que llevan gente a negocios similares al tuyo (misma comida o zona) y que tú todavía no tienes.",
  sugerencias: "Te sugiero estas frases para tu página. En cada una te explico por qué.",
};

const formato = (n) => Number(n || 0).toLocaleString("es-MX");

const normalizarTag = (value) => String(value || "").trim().toLowerCase();
const normalizeTags = (value) => {
  if (Array.isArray(value)) {
    return [...new Set(value.map((t) => normalizarTag(t)).filter(Boolean))];
  }
  if (typeof value !== "string") return [];
  if (!value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? normalizeTags(parsed) : [];
  } catch {
    // fallback: lista separada por coma
    return [...new Set(value.split(",").map((t) => normalizarTag(t)).filter(Boolean))];
  }
};

const clasePosicion = (pos) => {
  const n = Number(pos || 0);
  if (n > 0 && n <= 3) return "bg-emerald-50 text-emerald-800";
  if (n > 0 && n <= 10) return "bg-[#fff200]/40 text-neutral-900";
  return "bg-neutral-100 text-neutral-700";
};

function TablaBusquedas({ filas, columnas, onAgregar, yaIncluyeTag, savingTag }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead className="sticky top-0 bg-neutral-50">
          <tr className="border-b border-neutral-200 text-[11px] uppercase tracking-wide text-neutral-500">
            <th className="px-4 py-3 font-semibold">Lo que la gente busca</th>
            {columnas.map((c) => (
              <th key={c.key} className="px-3 py-3 text-right font-semibold whitespace-nowrap">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((f, i) => (
            <React.Fragment key={`${f.query}-${i}`}>
              <tr className="border-b border-neutral-100 align-top transition-colors hover:bg-neutral-50/80">
                <td className="px-4 py-3 font-medium text-neutral-900">
                  {onAgregar ? (
                    <button
                      type="button"
                      onClick={() => onAgregar(f.query)}
                      disabled={yaIncluyeTag?.(f.query) || normalizarTag(f.query) === savingTag}
                      className={[
                        "max-w-[520px] truncate text-left hover:underline",
                        yaIncluyeTag?.(f.query)
                          ? "cursor-not-allowed opacity-60 hover:underline"
                          : "cursor-pointer",
                      ].join(" ")}
                      title={yaIncluyeTag?.(f.query) ? "Ya está agregada" : "Agregar a tus palabras clave"}
                    >
                      {f.query}
                    </button>
                  ) : (
                    f.query
                  )}
                </td>
                {columnas.map((c) => (
                  <td key={c.key} className="px-3 py-3 text-right tabular-nums whitespace-nowrap text-neutral-800">
                    {c.render ? c.render(f) : formato(f[c.key])}
                  </td>
                ))}
              </tr>
              {f.motivo && (
                <tr className="border-b border-neutral-100 bg-neutral-50/50">
                  <td colSpan={columnas.length + 1} className="px-4 pb-3 pt-0 text-xs leading-relaxed text-neutral-500">
                    {f.motivo}
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Sugerencias({ items, onAgregar, yaIncluyeTag, savingTag }) {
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
    <ul className="grid gap-3">
      {items.map((s) => (
        <li
          key={s.palabra}
          className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 transition-colors hover:border-neutral-300 hover:bg-white"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
                Te sugiero esta
              </p>
              <p className="mt-1 text-base font-semibold leading-snug text-neutral-900">{s.palabra}</p>
              <div className="mt-3 rounded-xl bg-white px-3 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-500">
                  Por qué te la sugiero
                </p>
                <p className="mt-1 text-sm leading-relaxed text-neutral-700">
                  {s.por_que || "Encaja con tu negocio y con cómo te buscan hoy en Google."}
                </p>
              </div>
              {s.donde_usarla && (
                <p className="mt-2 inline-flex rounded-full bg-[#fff200]/70 px-2.5 py-0.5 text-[11px] font-medium text-neutral-800">
                  Dónde usarla: {s.donde_usarla}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => copiar(s.palabra)}
                className="cursor-pointer rounded-lg bg-black px-2.5 py-1 text-xs font-semibold text-white hover:bg-neutral-800"
              >
                {copiada === s.palabra ? "Copiada" : "Copiar"}
              </button>
              {onAgregar && (
                <button
                  type="button"
                  onClick={() => onAgregar(s.palabra)}
                  disabled={yaIncluyeTag?.(s.palabra) || normalizarTag(s.palabra) === savingTag}
                  className={[
                    "cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold",
                    yaIncluyeTag?.(s.palabra)
                      ? "cursor-not-allowed bg-neutral-100 text-neutral-500"
                      : "bg-[#fff200] text-neutral-900 hover:brightness-95",
                  ].join(" ")}
                  title={yaIncluyeTag?.(s.palabra) ? "Ya está agregada" : "Agregar a tus palabras clave"}
                >
                  {yaIncluyeTag?.(s.palabra) ? "Agregada" : "Agregar"}
                </button>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function EstadoCarga() {
  return (
    <div className="space-y-3 py-6" role="status" aria-live="polite">
      <p className="text-center text-sm text-neutral-500">
        Consultando Google y preparando sugerencias…
      </p>
      <div className="space-y-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-11 animate-pulse rounded-xl bg-neutral-100" style={{ animationDelay: `${i * 80}ms` }} />
        ))}
      </div>
    </div>
  );
}

export default function PalabrasClaveModal({ restaurante, viewAsUserId = null, onCerrar, onTagsUpdated }) {
  const { token } = useAuth();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pestana, setPestana] = useState("propias");
  const [smartTags, setSmartTags] = useState(() => normalizeTags(restaurante?.smart_tags || []));
  const [savingTag, setSavingTag] = useState(null);
  const [tagError, setTagError] = useState(null);

  useEffect(() => {
    setSmartTags(normalizeTags(restaurante?.smart_tags || []));
    setSavingTag(null);
    setTagError(null);
  }, [restaurante?.id]);

  useEffect(() => {
    const ctrl = new AbortController();
    setIsLoading(true);
    setError(null);
    palabrasClaveB2bGet(token, { restauranteId: restaurante?.id, viewAsUserId }, ctrl.signal)
      .then((d) => {
        setDatos(d);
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

  const nombre = datos?.nombre || restaurante?.nombre_restaurante || null;

  const yaIncluyeTag = (texto) => {
    const t = normalizarTag(texto);
    if (!t) return false;
    return smartTags.some((x) => normalizarTag(x) === t);
  };

  const agregarPalabra = async (texto) => {
    const idRestaurante = restaurante?.id;
    if (!idRestaurante) {
      setTagError("No pudimos identificar el restaurante para guardar esta palabra clave.");
      return;
    }

    const tag = normalizarTag(texto);
    if (!tag) return;

    if (yaIncluyeTag(tag)) return;

    const prevTags = smartTags;
    const nuevo = [...new Set([...prevTags, tag])];

    // Optimistic UI
    setSmartTags(nuevo);
    setSavingTag(tag);
    setTagError(null);

    try {
      await restauranteSmartTagsPut(token, idRestaurante, nuevo);
      onTagsUpdated?.(idRestaurante, nuevo);
    } catch (e) {
      setSmartTags(prevTags);
      setTagError(e?.message || "No pudimos guardar la palabra clave.");
    } finally {
      setSavingTag(null);
    }
  };

  const renderContenido = () => {
    if (isLoading) return <EstadoCarga />;
    if (error) {
      return (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-8 text-center text-sm text-red-700">
          {error}
        </div>
      );
    }
    if (!datos) return null;
    if (datos.fueraDePropiedad) {
      return (
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-8 text-center text-sm text-neutral-600">
          Tu página está en un dominio propio ({datos.micrositio}). Por ahora este análisis solo está disponible para
          micrositios dentro de residente.mx.
        </div>
      );
    }

    const lista = datos[pestana] || [];
    if (!lista.length) {
      return (
        <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 px-4 py-10 text-center text-sm text-neutral-500">
          {pestana === "sugerencias"
            ? "No pudimos generar sugerencias en este momento. Intenta más tarde."
            : !datos.configurado
              ? "La conexión con Google Search Console aún no está activa."
              : pestana === "propias"
                ? "Aún no hay búsquedas registradas para tu página. Google tarda unas semanas en mostrar datos de páginas nuevas o con poco tráfico."
                : "Sin resultados por ahora."}
        </div>
      );
    }

    if (pestana === "sugerencias")
      return (
        <Sugerencias
          items={lista}
          onAgregar={agregarPalabra}
          yaIncluyeTag={yaIncluyeTag}
          savingTag={savingTag}
        />
      );
    if (pestana === "competencia") {
      return (
        <TablaBusquedas
          filas={lista}
          columnas={[
            { key: "negocios", label: "Negocios", render: (f) => f.negocios },
            { key: "impressions", label: "Veces vista" },
            { key: "clicks", label: "Clics" },
          ]}
          onAgregar={agregarPalabra}
          yaIncluyeTag={yaIncluyeTag}
          savingTag={savingTag}
        />
      );
    }
    return (
      <TablaBusquedas
        filas={lista}
        columnas={[
          { key: "impressions", label: "Veces vista" },
          { key: "clicks", label: "Clics" },
          {
            key: "position",
            label: "Lugar",
            render: (f) => (
              <span className={`inline-flex min-w-[2.75rem] justify-center rounded-full px-2 py-0.5 text-xs font-semibold ${clasePosicion(f.position)}`}>
                {Number(f.position).toFixed(1)}
              </span>
            ),
          },
        ]}
        onAgregar={agregarPalabra}
        yaIncluyeTag={yaIncluyeTag}
        savingTag={savingTag}
      />
    );
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9998] flex items-end justify-center bg-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onCerrar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Palabras clave de tu página web"
        className="relative z-[9999] flex max-h-[min(92dvh,880px)] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="relative shrink-0 bg-[#fff200] px-5 pb-4 pt-5 sm:px-6">
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black text-sm text-white transition hover:bg-neutral-800"
          >
            ✕
          </button>

          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-800/70">
            Google Search Console
          </p>
          <h2 className="font-roman mt-1 max-w-[90%] text-[24px] font-bold leading-tight text-black sm:text-[28px]">
            Cómo te buscan en Google
          </h2>
          {nombre && (
            <p className="mt-1 text-base font-semibold text-neutral-900">{nombre}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black px-2.5 py-1 text-[11px] font-semibold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-[#fff200]" aria-hidden />
              Conectado
            </span>
            {datos?.rango && (
              <span className="rounded-full bg-black/8 px-2.5 py-1 text-[11px] font-medium text-neutral-800">
                {datos.rango.startDate} → {datos.rango.endDate}
              </span>
            )}
          </div>
        </header>

        <div className="shrink-0 border-b border-neutral-200 bg-white px-3 pt-3 sm:px-5" role="tablist">
          <div className="flex gap-1 overflow-x-auto pb-0">
            {PESTANAS.map((p) => {
              const activa = pestana === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={activa}
                  onClick={() => setPestana(p.id)}
                  className={`relative cursor-pointer whitespace-nowrap rounded-t-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    activa
                      ? "bg-neutral-900 text-white"
                      : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
                  }`}
                >
                  {p.label}
                  {!isLoading && datos && !datos.fueraDePropiedad && (
                    <span className={`ml-1.5 text-xs font-medium ${activa ? "text-white/70" : "text-neutral-400"}`}>
                      {conteo[p.id]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {!isLoading && datos && !datos.fueraDePropiedad && (
            <div className="mb-4 max-w-3xl space-y-1">
              <p className="text-sm leading-relaxed text-neutral-600">{DESCRIPCIONES[pestana]}</p>
              <p className="text-xs text-neutral-500">
                {pestana === "sugerencias"
                  ? "Toca Agregar para guardar la sugerencia en tus Smart Tags."
                  : "Toca una búsqueda para agregarla a tus palabras clave."}
              </p>
            </div>
          )}
          {!isLoading && tagError && (
            <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {tagError}
            </p>
          )}
          {!isLoading && datos?.errorGsc && (
            <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
              {datos.errorGsc}
            </p>
          )}
          {renderContenido()}
        </div>

        {!isLoading && datos?.micrositio && (
          <footer className="shrink-0 border-t border-neutral-200 bg-neutral-50 px-5 py-3 text-xs text-neutral-500 sm:px-6">
            Página analizada:{" "}
            <a
              href={datos.micrositio}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-neutral-800 underline decoration-neutral-300 underline-offset-2 hover:decoration-neutral-800"
            >
              {datos.micrositio}
            </a>
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
