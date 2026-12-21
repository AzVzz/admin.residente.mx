/** Pestañita con un total, pegada al borde de arriba de su botón (que debe ser `relative`). */
const PestanitaTotal = ({ activa = false, children }) => (
  <span
    aria-hidden="true"
    className={`absolute bottom-full left-1/2 -translate-x-1/2 rounded-t-md px-2.5 py-0.5 text-[11px] font-bold leading-4 tabular-nums whitespace-nowrap ${
      activa ? "mb-[2px] bg-black text-white" : "bg-white text-black"
    }`}
  >
    {children}
  </span>
);

export default PestanitaTotal;
