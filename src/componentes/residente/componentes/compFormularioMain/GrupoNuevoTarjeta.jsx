import { useRef, useState } from "react";

/**
 * Franja delgada «+ Nuevo grupo» que se despliega con animación. Adentro, un
 * div blanco con solo un campo para escribir el nombre (centrado, sin bordes);
 * el botón «Crear grupo» está desactivado (gris) hasta que haya algo escrito. El grupo siempre lleva ®.
 * Una vez creado aparece su tarjeta, donde se agregan los videos.
 *
 * `onCrear({ titulo, registrada })` devuelve el grupo creado.
 */
const GrupoNuevoTarjeta = ({ onCrear }) => {
  const [abierta, setAbierta] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const inputRef = useRef(null);

  const hayTexto = titulo.trim().length > 0;

  const alternar = () => {
    setError(null);
    setAbierta((v) => !v);
    if (!abierta) setTimeout(() => inputRef.current?.focus(), 320);
  };

  const crear = async (e) => {
    e?.preventDefault();
    if (!hayTexto || guardando) return;
    try {
      setGuardando(true);
      setError(null);
      await onCrear({ titulo: titulo.trim(), registrada: true });
      setTitulo("");
      setAbierta(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    // Un solo div: la franja misma se expande hacia abajo, con su borde punteado.
    <div
      className={`rounded-xl border-2 border-dashed bg-white transition-colors ${
        abierta ? "border-neutral-900" : "border-neutral-300 hover:border-neutral-900"
      }`}
    >
      <button
        type="button"
        onClick={alternar}
        aria-expanded={abierta}
        className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black ${
          abierta ? "text-black" : "text-neutral-500 hover:text-neutral-900"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className={`h-5 w-5 transition-transform duration-300 ${abierta ? "rotate-45" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        {abierta ? "Cerrar" : "Nuevo grupo"}
      </button>

      {/* Se despliega animando la altura (0fr → 1fr) */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          abierta ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
        aria-hidden={!abierta}
      >
        <div className="overflow-hidden">
          <form onSubmit={crear} className="flex min-h-[220px] flex-col items-center justify-center gap-6 px-4 pb-10 pt-6">
            <input
              ref={inputRef}
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              maxLength={150}
              tabIndex={abierta ? 0 : -1}
              placeholder="Nombre del grupo"
              aria-label="Nombre del grupo"
              className="w-full max-w-3xl border-0 bg-transparent text-center font-bebas text-[34px] uppercase leading-none tracking-tight text-neutral-900 caret-neutral-900 outline-none placeholder:text-neutral-400 md:text-[44px]"
            />

            {error && <p className="text-sm text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={!hayTexto || guardando}
              tabIndex={abierta ? 0 : -1}
              className="rounded-full bg-[#fff200] px-6 py-2.5 text-sm font-semibold text-black transition-colors duration-200 hover:bg-yellow-300 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400 disabled:hover:bg-neutral-200"
            >
              {guardando ? "Creando…" : "Crear grupo"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default GrupoNuevoTarjeta;
