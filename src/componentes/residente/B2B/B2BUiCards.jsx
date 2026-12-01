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
    className={`rounded-2xl p-4 shadow-[0_8px_24px_rgba(15,23,42,0.06)] ${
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
    <div className="relative mx-auto w-[190px] h-[114px]">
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
        <span className="text-[36px] font-bold leading-none tabular-nums">{Math.round(pct)}%</span>
        <span className="text-[14px] uppercase tracking-wide text-neutral-500 mt-1">{label}</span>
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
  // Compacto: datos a la izquierda y gráfica/ícono a la derecha, en un renglón,
  // para no dejar espacio vacío dentro del cuadro.
  <CardShell accent={accent} className="flex items-center justify-between gap-4 !py-3">
    <div className="min-w-0">
      <p className={`text-[15px] font-roman ${accent ? "text-white/70" : "text-neutral-500"}`}>
        {label}
      </p>
      <p className="text-[34px] font-semibold leading-none mt-1 tabular-nums">{value}</p>
      {hint ? (
        <p className={`text-[14px] font-roman mt-1.5 leading-snug ${accent ? "text-white/65" : "text-neutral-500"}`}>
          {hint}
        </p>
      ) : null}
    </div>
    {/* La gráfica llena el espacio que sobra a la derecha */}
    <div className="flex-1 min-w-[36px] max-w-[220px] flex items-center justify-end">{chart || icon}</div>
  </CardShell>
);

/** Acción principal (Página web, Noticias, etc.). */
// Mezcla: tarjeta redondeada de Chris (2 columnas, número en bolita) con el
// estilo de botón negro del dashboard anterior (fondo negro, título blanco en
// mayúsculas y sombra).
export const ActionTile = ({ n, label, title, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="group cursor-pointer text-center rounded-2xl bg-[#D2D3D6] text-neutral-900 border border-black/5 px-3 py-2 shadow-[0_4px_10px_rgba(15,23,42,0.12)] motion-safe:hover:scale-[1.06] motion-safe:active:scale-[0.97] hover:shadow-[0_8px_22px_rgba(15,23,42,0.08)] transition-all duration-200 ease-out"
  >
    <p className="flex items-center justify-center text-[15px] font-roman text-black mb-0 leading-none">
      {label}
    </p>
    <p className="text-[20px] font-semibold leading-none mt-0.5">{title}</p>
  </button>
);
