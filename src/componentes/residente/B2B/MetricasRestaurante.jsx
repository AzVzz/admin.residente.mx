import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Sparkline } from "./B2BUiCards";

// Boost forzado de métricas (pedido comercial).
const BOOST_POR_RESTAURANTE = [
  {
    match: (r) => {
      const slug = String(r?.slug || "").toLowerCase();
      const nombre = String(r?.nombre_restaurante || r?.nombre || "").toLowerCase();
      return slug === "barama" || nombre.includes("barama") || Number(r?.id) === 700;
    },
    vistas: 2000,
    clicks: 100,
  },
  {
    match: (r) => {
      const slug = String(r?.slug || "").toLowerCase();
      const nombre = String(r?.nombre_restaurante || r?.nombre || "").toLowerCase();
      return (
        slug === "romito-pizzeria" ||
        nombre.includes("romito") ||
        Number(r?.id) === 692
      );
    },
    vistas: 2000,
    clicks: 100,
  },
];

const getBoost = (r) => {
  if (!r) return { vistas: 0, clicks: 0 };
  const found = BOOST_POR_RESTAURANTE.find((b) => b.match(r));
  return found
    ? { vistas: found.vistas, clicks: found.clicks }
    : { vistas: 0, clicks: 0 };
};

const fmt = (n) => Number(n || 0).toLocaleString("es-MX");

/** Mini anillo de porcentaje (estilo Conoce tu público). */
const MiniRing = ({ value, max = 100, color = "#111", size = 44 }) => {
  const pct = Math.max(0, Math.min(100, (Number(value) / max) * 100));
  const r = 16;
  const c = 2 * Math.PI * r;
  const dash = (pct / 100) * c;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className="shrink-0">
      <circle cx="20" cy="20" r={r} fill="none" stroke="#E8E8E8" strokeWidth="4" />
      <circle
        cx="20"
        cy="20"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c}`}
        transform="rotate(-90 20 20)"
      />
    </svg>
  );
};

const RankingPlacement = ({ target, children }) => target ? createPortal(children, target) : children;

const MetricasRestaurante = ({
  esTotal = false,
  restaurante = null,
  notasStats = null,
  cupones = [],
  todosLosRestaurantes = [],
  todosLosCupones = [],
  chatbotStats = null,
  rankingTarget = null,
  rankingExternal = false,
}) => {
  const [notasOrden, setNotasOrden] = useState("vistas");
  const [notasExpandidas, setNotasExpandidas] = useState(false);
  const [rankingAbierto, setRankingAbierto] = useState(false);

  const restaurantesParaSumar = esTotal
    ? todosLosRestaurantes
    : restaurante
      ? [restaurante]
      : [];
  const cuponesParaSumar = esTotal ? todosLosCupones : cupones;

  const boostVistas = restaurantesParaSumar.reduce(
    (s, r) => s + getBoost(r).vistas,
    0,
  );
  const boostClicks = restaurantesParaSumar.reduce(
    (s, r) => s + getBoost(r).clicks,
    0,
  );

  const sumViewsRestaurante =
    restaurantesParaSumar.reduce((s, r) => s + Number(r?.views || 0), 0) +
    boostVistas;
  const sumClicksRestaurante =
    restaurantesParaSumar.reduce((s, r) => s + Number(r?.clicks || 0), 0) +
    boostClicks;
  const sumNotasVistas = esTotal
    ? todosLosRestaurantes.reduce(
        (s, r) => s + (r?.notasStats?.total_vistas || 0),
        0,
      )
    : notasStats?.total_vistas || 0;
  const sumNotasClicks = esTotal
    ? todosLosRestaurantes.reduce(
        (s, r) => s + (r?.notasStats?.total_clicks || 0),
        0,
      )
    : notasStats?.total_clicks || 0;
  const sumCuponesViews = cuponesParaSumar.reduce(
    (s, c) => s + (c?.views || 0),
    0,
  );
  const sumCuponesClicks = cuponesParaSumar.reduce(
    (s, c) => s + (c?.clicks || 0),
    0,
  );

  const alcanceVistas = sumViewsRestaurante + sumNotasVistas + sumCuponesViews;
  const alcanceClicks = sumClicksRestaurante + sumNotasClicks + sumCuponesClicks;
  const ctr =
    alcanceVistas > 0
      ? ((alcanceClicks / alcanceVistas) * 100).toFixed(1)
      : "0.0";

  const cbRest = (id) =>
    chatbotStats?.restaurantes?.[id] || { impressions: 0, clicks: 0 };
  const cbNota = (id) =>
    chatbotStats?.notas?.[id] || { impressions: 0, clicks: 0 };
  const cbCupon = (id) =>
    chatbotStats?.cupones?.[id] || { impressions: 0, clicks: 0 };

  const sumChatbotRestVistas = restaurantesParaSumar.reduce(
    (s, r) => s + cbRest(r?.id).impressions,
    0,
  );
  const notasIdsParaSumar = esTotal
    ? todosLosRestaurantes.flatMap((r) =>
        (r?.notasStats?.notas || []).map((n) => n.id),
      )
    : (notasStats?.notas || []).map((n) => n.id);
  const sumChatbotNotasVistas = notasIdsParaSumar.reduce(
    (s, id) => s + cbNota(id).impressions,
    0,
  );
  const sumChatbotCuponesVistas = cuponesParaSumar.reduce(
    (s, c) => s + cbCupon(c?.id).impressions,
    0,
  );
  const chatbotAlcanceVistas =
    sumChatbotRestVistas + sumChatbotNotasVistas + sumChatbotCuponesVistas;

  const totalNotasCount = esTotal
    ? todosLosRestaurantes.reduce(
        (s, r) => s + (r?.notasStats?.total_notas || 0),
        0,
      )
    : notasStats?.total_notas || 0;

  const notasParaListar = esTotal
    ? todosLosRestaurantes.flatMap((r) =>
        (r?.notasStats?.notas || []).map((n) => ({
          ...n,
          _origenRestaurante: r?.nombre_restaurante,
        })),
      )
    : (notasStats?.notas || []).map((n) => ({ ...n }));

  const notasOrdenadas = [...notasParaListar].sort((a, b) => {
    if (notasOrden === "vistas") return (b.vistas || 0) - (a.vistas || 0);
    if (notasOrden === "clicks") return (b.clicks || 0) - (a.clicks || 0);
    if (notasOrden === "fecha")
      return new Date(b.fecha || 0) - new Date(a.fecha || 0);
    return 0;
  });

  const tituloDirectorio = esTotal
    ? "Todos tus restaurantes"
    : restaurante?.nombre_restaurante || "Restaurante";

  const totalVistasCanales = Math.max(
    sumViewsRestaurante + sumNotasVistas + sumCuponesViews,
    1,
  );

  const sparkPoints = useMemo(() => {
    const base = [
      sumViewsRestaurante,
      sumNotasVistas,
      sumCuponesViews,
      alcanceVistas,
      sumClicksRestaurante * 20,
      sumNotasClicks * 20,
      sumCuponesClicks * 20,
      alcanceClicks * 18,
    ].map((n) => Math.max(1, Number(n) || 1));
    return base;
  }, [
    sumViewsRestaurante,
    sumNotasVistas,
    sumCuponesViews,
    alcanceVistas,
    sumClicksRestaurante,
    sumNotasClicks,
    sumCuponesClicks,
    alcanceClicks,
  ]);

  const canales = [
    {
      key: "dir",
      label: "Directorio",
      vistas: sumViewsRestaurante,
      clicks: sumClicksRestaurante,
      color: "#111111",
    },
    {
      key: "notas",
      label: "Notas",
      vistas: sumNotasVistas,
      clicks: sumNotasClicks,
      color: "#FFF200",
      extra: totalNotasCount > 0 ? `(${totalNotasCount})` : "",
    },
    {
      key: "cupones",
      label: "Cupones",
      vistas: sumCuponesViews,
      clicks: sumCuponesClicks,
      color: "#A3A3A3",
    },
  ];

  return (
    <div className="space-y-3">
      {/* Cabecera + 2 sub-cards */}
      {/* Mismo diseño que las tarjetitas de afuera (burbuja blanca con ícono) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white border border-black/5 shadow-[0_8px_24px_rgba(15,23,42,0.06)] px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[15px] text-neutral-500 font-roman">Vistas totales</p>
            <p className="text-[34px] font-semibold tabular-nums leading-none mt-1">
              {fmt(alcanceVistas)}
            </p>
            <p className="text-[14px] text-neutral-500 font-roman mt-1.5">
              {chatbotAlcanceVistas > 0
                ? `+${fmt(chatbotAlcanceVistas)} chatbot`
                : "Directorio + notas + descuentos"}
            </p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-base">◎</span>
        </div>
        <div className="rounded-2xl bg-white border border-black/5 shadow-[0_8px_24px_rgba(15,23,42,0.06)] px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[15px] text-neutral-500 font-roman">Clicks totales</p>
            <p className="text-[34px] font-semibold tabular-nums leading-none mt-1">
              {fmt(alcanceClicks)}
            </p>
            <p className="text-[14px] text-neutral-500 font-roman mt-1.5">CTR {ctr}%</p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-base">→</span>
        </div>
      </div>

      {/* Desglose visual por canal */}
      <div className="space-y-3">
        {canales.map((c) => {
          const pct = Math.round((c.vistas / totalVistasCanales) * 100);
          return (
            <div key={c.key} className="flex items-center gap-3">
              <MiniRing value={pct} color={c.color} size={48} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[14px] font-bold leading-tight">
                    {c.label}{" "}
                    <span className="font-roman font-normal text-neutral-500 text-[15px]">
                      {c.key === "dir" ? (
                        esTotal ? (
                          tituloDirectorio
                        ) : (
                          <a
                            href={`https://residente.mx/restaurantes/${restaurante?.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline"
                          >
                            {tituloDirectorio}
                          </a>
                        )
                      ) : (
                        c.extra
                      )}
                    </span>
                  </p>
                  <span className="text-[16px] font-bold tabular-nums text-neutral-700 shrink-0">
                    {pct}%
                  </span>
                </div>
                <p className="text-[15px] font-roman text-neutral-500 mt-0.5">
                  <strong className="text-neutral-900 tabular-nums text-[16px]">
                    {fmt(c.vistas)}
                  </strong>{" "}
                  v ·{" "}
                  <strong className="text-neutral-900 tabular-nums text-[16px]">
                    {fmt(c.clicks)}
                  </strong>{" "}
                  cl
                </p>
                <div className="mt-1.5 h-2 w-full rounded-full bg-neutral-100 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: c.color,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {!esTotal && restaurante?.created_at && (
        <p className="text-[14px] text-neutral-400 leading-none">
          {(() => {
            const d = new Date(restaurante.created_at);
            const meses = [
              "Enero",
              "Febrero",
              "Marzo",
              "Abril",
              "Mayo",
              "Junio",
              "Julio",
              "Agosto",
              "Septiembre",
              "Octubre",
              "Noviembre",
              "Diciembre",
            ];
            return `Publicado desde el ${d.getDate()} de ${meses[d.getMonth()]} del ${d.getFullYear()}`;
          })()}
        </p>
      )}

      <Sparkline
        points={sparkPoints}
        className="w-full h-14"
        stroke="#111"
        fill="rgba(17,17,17,0.06)"
      />

      {/* Ranking notas/cupones detrás de "Ver ranking" */}
      {(notasParaListar.length > 0 || cuponesParaSumar.length > 0) && (!rankingExternal || rankingTarget) && (
        <RankingPlacement target={rankingTarget}>
        <div className={rankingExternal ? "rounded-2xl border border-black/5 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.06)]" : ""}>
          {!rankingExternal && (
          <button
            type="button"
            onClick={() => setRankingAbierto((v) => !v)}
            className="cursor-pointer text-[16px] text-neutral-500 hover:text-black underline"
          >
            {rankingAbierto
              ? "Ocultar ranking"
              : `Ver ranking${
                  totalNotasCount > 0 || cuponesParaSumar.length > 0
                    ? ` (${totalNotasCount || notasParaListar.length} notas${
                        cuponesParaSumar.length
                          ? `, ${cuponesParaSumar.length} cupones`
                          : ""
                      })`
                    : ""
                }`}
          </button>
          )}

          {(rankingExternal || rankingAbierto) && (
            <div className={rankingExternal ? "space-y-3" : "mt-3 space-y-3"}>
              {notasParaListar.length > 0 && (() => {
                const visibles = notasExpandidas
                  ? notasOrdenadas
                  : notasOrdenadas.slice(0, 5);
                const max = Math.max(
                  ...visibles.map(
                    (n) =>
                      Number(notasOrden === "clicks" ? n.clicks : n.vistas) || 0,
                  ),
                  1,
                );
                const fechaDe = (nota) =>
                  nota.fecha || nota.created_at
                    ? new Date(
                        nota.fecha || nota.created_at,
                      ).toLocaleDateString("es-MX", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "2-digit",
                      })
                    : null;
                const valDe = (nota) =>
                  Number(notasOrden === "clicks" ? nota.clicks : nota.vistas) ||
                  0;
                const top = visibles[0];
                const segundos = visibles.slice(1, 3);
                const resto = visibles.slice(3);

                return (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-[22px] font-semibold leading-none text-neutral-900">
                        Tus notas{" "}
                        <span className="font-roman font-normal text-neutral-500 normal-case">
                          ({totalNotasCount})
                        </span>
                      </p>
                      <div className="flex items-center gap-1.5">
                        {[
                          { key: "vistas", label: "Vistas" },
                          { key: "clicks", label: "Clicks" },
                          { key: "fecha", label: "Fecha" },
                        ].map(({ key, label }) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setNotasOrden(key)}
                            className={`text-[15px] px-2.5 py-1 rounded-full border transition-colors ${
                              notasOrden === key
                                ? "bg-black text-white border-black"
                                : "bg-white text-gray-500 border-gray-300"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {top && (
                      <a
                        href={`https://residente.mx/notas/${top.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-2xl bg-black text-white px-4 py-4 hover:bg-neutral-900 transition"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-[14px] uppercase tracking-widest text-white/50">
                              Top nota
                            </p>
                            <p className="text-[18px] font-bold leading-snug line-clamp-3 mt-1">
                              {top.titulo}
                            </p>
                          </div>
                          <span className="shrink-0 text-5xl font-black leading-none text-[#fff200]">
                            1
                          </span>
                        </div>
                        <div className="mt-4 flex items-end justify-between gap-3">
                          <p className="text-[14px] tabular-nums font-roman text-white/80">
                            <strong className="text-white text-xl">
                              {fmt(top.vistas || 0)}
                            </strong>{" "}
                            v · {fmt(top.clicks || 0)} cl
                            {fechaDe(top) ? ` · ${fechaDe(top)}` : ""}
                          </p>
                          <div className="w-28 h-2.5 rounded-full bg-white/15 overflow-hidden shrink-0">
                            <div
                              className="h-full rounded-full bg-[#fff200]"
                              style={{
                                width: `${(valDe(top) / max) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      </a>
                    )}

                    {segundos.length > 0 && (
                      <div className="grid grid-cols-2 gap-2.5 items-stretch">
                        {segundos.map((nota, i) => {
                          const idx = i + 2;
                          return (
                            <a
                              key={`${nota.id}-${nota._origenRestaurante || ""}`}
                              href={`https://residente.mx/notas/${nota.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-2xl border border-black/5 bg-white px-3.5 py-3 hover:bg-neutral-50 transition flex flex-col h-full"
                            >
                              <div className="flex items-center justify-between gap-1 mb-2">
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white text-[16px] font-bold">
                                  {idx}
                                </span>
                                <span className="text-[14px] tabular-nums text-neutral-400">
                                  {fechaDe(nota) || ""}
                                </span>
                              </div>
                              <p className="text-[14px] font-bold leading-snug line-clamp-3 text-black flex-1">
                                {nota.titulo}
                              </p>
                              <p className="text-[15px] tabular-nums font-roman text-neutral-600 mt-2">
                                <strong className="text-black text-[16px]">
                                  {fmt(nota.vistas || 0)}
                                </strong>{" "}
                                v · {fmt(nota.clicks || 0)} cl
                              </p>
                              <div className="mt-1.5 h-2 w-full rounded-full bg-neutral-100 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-black"
                                  style={{
                                    width: `${(valDe(nota) / max) * 100}%`,
                                  }}
                                />
                              </div>
                            </a>
                          );
                        })}
                      </div>
                    )}

                    {resto.length > 0 && (
                      <div className="space-y-1.5">
                        {resto.map((nota, i) => {
                          const idx = i + 4;
                          return (
                            <a
                              key={`${nota.id}-${nota._origenRestaurante || ""}`}
                              href={`https://residente.mx/notas/${nota.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-3 rounded-xl bg-[#F7F8FA] px-3 py-2.5 hover:bg-neutral-100 transition"
                            >
                              <span className="shrink-0 text-[16px] font-bold tabular-nums text-neutral-400 w-5">
                                {idx}
                              </span>
                              <p className="min-w-0 flex-1 text-[16px] font-medium leading-snug line-clamp-2">
                                {nota.titulo}
                              </p>
                              <span className="shrink-0 text-[15px] tabular-nums text-neutral-500 font-roman">
                                {fmt(nota.vistas || 0)}v
                              </span>
                            </a>
                          );
                        })}
                      </div>
                    )}

                    {notasParaListar.length > 5 && (
                      <button
                        type="button"
                        onClick={() => setNotasExpandidas((v) => !v)}
                        className="cursor-pointer text-[16px] text-neutral-500 hover:text-black underline"
                      >
                        {notasExpandidas
                          ? "Ver menos"
                          : `Ver todas (${notasParaListar.length})`}
                      </button>
                    )}
                  </div>
                );
              })()}

              {cuponesParaSumar.length > 0 && (() => {
                const max = Math.max(
                  ...cuponesParaSumar.map((x) => Number(x.views || 0)),
                  1,
                );
                const [primero, ...otros] = cuponesParaSumar;
                const labelDe = (c) =>
                  [c.subtitulo, c.titulo].filter(Boolean).join(" ") ||
                  c.nombre_restaurante ||
                  "Cupón";

                return (
                  <div className="space-y-2.5">
                    <p className="text-[14px] font-bold uppercase tracking-wide">
                      Cupones
                    </p>
                    {primero && (
                      <div className="rounded-2xl bg-[#fff200] px-4 py-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[14px] uppercase tracking-widest text-black/50">
                              Top cupón
                            </p>
                            <p className="text-[18px] font-bold leading-snug line-clamp-2 mt-1">
                              {labelDe(primero)}
                            </p>
                          </div>
                          <span className="text-5xl font-black leading-none">1</span>
                        </div>
                        <div className="mt-4 flex items-end justify-between gap-3">
                          <p className="text-[14px] font-roman text-black/70">
                            <strong className="text-black text-xl tabular-nums">
                              {fmt(primero.views || 0)}
                            </strong>{" "}
                            v · {fmt(primero.clicks || 0)} cl
                          </p>
                          <div className="w-28 h-2.5 rounded-full bg-black/10 overflow-hidden shrink-0">
                            <div
                              className="h-full rounded-full bg-black"
                              style={{
                                width: `${((primero.views || 0) / max) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                    {otros.length > 0 && (
                      <div className="space-y-1.5">
                        {otros.map((c) => (
                          <div
                            key={c.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-black/5 bg-white px-3 py-2.5"
                          >
                            <p className="min-w-0 flex-1 text-[16px] font-bold leading-snug line-clamp-2">
                              {labelDe(c)}
                            </p>
                            <p className="shrink-0 text-[15px] tabular-nums text-neutral-500 font-roman">
                              {fmt(c.views || 0)} v · {fmt(c.clicks || 0)} cl
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
        </RankingPlacement>
      )}
    </div>
  );
};

export default MetricasRestaurante;
