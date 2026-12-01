import React from "react";

/** Shell de card estilo Horizon / bento. */
export const CardShell = ({
  children,
  className = "",
  accent = false,
  as: Tag = "div",
  onClick,
}) => (
  <Tag
    onClick={onClick}
    className={`rounded-2xl p-5 shadow-[0_8px_24px_rgba(15,23,42,0.06)] ${
      accent
        ? "bg-black text-white"
        : "bg-white text-neutral-900 border border-black/5"
    } ${onClick ? "cursor-pointer transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.1)]" : ""} ${className}`}
  >
    {children}
  </Tag>
);

/** Mini barras decorativas (stat card). */
export const MiniBars = ({ values = [40, 65, 45, 80, 55, 70], accent = false }) => {
  const max = Math.max(...values, 1);
  return (
    <div className="flex items-end gap-1 h-10">
      {values.map((v, i) => (
        <span
          key={i}
          className={`w-1.5 rounded-full ${accent ? "bg-[#fff200]/90" : "bg-neutral-200"}`}
          style={{ height: `${Math.max(18, (v / max) * 100)}%` }}
        />
      ))}
    </div>
  );
};

/** Sparkline SVG simple. */
export const Sparkline = ({
  points = [12, 18, 14, 22, 19, 28, 24],
  stroke = "#111",
  fill = "rgba(17,17,17,0.08)",
  className = "w-full h-16",
}) => {
  const w = 120;
  const h = 40;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const coords = points.map((p, i) => {
    const x = (i / (points.length - 1)) * w;
    const y = h - ((p - min) / span) * (h - 4) - 2;
    return [x, y];
  });
  const line = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  const area = `${line} L${w},${h} L0,${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} preserveAspectRatio="none">
      <path d={area} fill={fill} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

/** Gauge semicircular para score de perfil. */
export const GaugeRing = ({ value = 0, label = "Perfil" }) => {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  const r = 54;
  const c = 2 * Math.PI * r;
  const half = c / 2;
  const dash = (pct / 100) * half;
  return (
    <div className="relative mx-auto w-[160px] h-[96px]">
      <svg viewBox="0 0 140 84" className="w-full h-full">
        <path
          d="M 16 76 A 54 54 0 0 1 124 76"
          fill="none"
          stroke="#E8E8E8"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 16 76 A 54 54 0 0 1 124 76"
          fill="none"
          stroke="#FFF200"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
        <span className="text-3xl font-bold leading-none tabular-nums">{Math.round(pct)}%</span>
        <span className="text-[11px] uppercase tracking-wide text-neutral-500 mt-1">{label}</span>
      </div>
    </div>
  );
};

/** Stat card superior. */
export const StatCard = ({
  label,
  value,
  hint,
  accent = false,
  chart = null,
  icon = null,
}) => (
  <CardShell accent={accent} className="flex flex-col gap-3 min-h-[132px]">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className={`text-[12px] font-roman ${accent ? "text-white/70" : "text-neutral-500"}`}>
          {label}
        </p>
        <p className="text-[28px] font-bold leading-none mt-1 tabular-nums">{value}</p>
        {hint ? (
          <p className={`text-[11px] font-roman mt-2 leading-snug ${accent ? "text-white/65" : "text-neutral-500"}`}>
            {hint}
          </p>
        ) : null}
      </div>
      {icon}
    </div>
    {chart}
  </CardShell>
);

/** Acción principal (Página web, Noticias, etc.). */
export const ActionTile = ({ n, label, title, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="group text-left rounded-2xl bg-white border border-black/5 p-4 shadow-[0_8px_24px_rgba(15,23,42,0.05)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.1)] transition"
  >
    <p className="text-[11px] uppercase tracking-wide text-neutral-500 font-roman mb-2">
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-black text-white text-[10px] font-bold mr-1.5">
        {n}
      </span>
      {label}
    </p>
    <p className="text-xl font-bold leading-tight group-hover:underline">{title}</p>
  </button>
);
