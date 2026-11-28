/** Tarjeta del tamaño de un video, con un + en medio, para subir uno nuevo. */
const TarjetaNuevoVideo = ({ onClick, className = "" }) => (
  <button
    type="button"
    onClick={onClick}
    className={`group flex flex-col items-center text-center focus-visible:outline-none ${className}`}
  >
    <span className="flex aspect-video w-full items-center justify-center rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 text-neutral-400 transition group-hover:border-neutral-900 group-hover:bg-[#fff200] group-hover:text-black group-focus-visible:ring-2 group-focus-visible:ring-black">
      <svg viewBox="0 0 24 24" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </span>
    <span className="mt-3 text-[15px] font-semibold text-neutral-600 group-hover:text-neutral-900">
      Nuevo video
    </span>
  </button>
);

export default TarjetaNuevoVideo;
