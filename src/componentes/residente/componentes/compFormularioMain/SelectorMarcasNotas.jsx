import { imgApi } from "../../../api/url";

/** Marcas del selector de notas en /dashboard (vista Notas). */
export const MARCAS_NOTAS = [
  {
    id: "vivir",
    nombre: "Vivir y Convivir",
    imagen: "vivir-y-convivir.png",
  },
  {
    id: "texas",
    nombre: "Sur de Texas",
    imagen: "sur-de-texas-hd.png",
  },
  {
    id: "comer",
    nombre: "Beber y Comer",
    imagen: "comer-y-beber.png",
  },
];

export const MARCAS_NOTAS_IDS = MARCAS_NOTAS.map((m) => m.id);

/**
 * Tres logos compactos para el hueco entre búsqueda y Nueva Nota.
 */
const SelectorMarcasNotas = ({ marcaActiva = "comer", onChange }) => {
  return (
    <nav aria-label="Marcas de notas">
      <div className="flex items-center gap-1.5 sm:gap-2">
        {MARCAS_NOTAS.map(({ id, nombre, imagen }) => {
          const activa = marcaActiva === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange?.(id)}
              aria-pressed={activa}
              aria-label={nombre}
              title={nombre}
              className={`flex h-10 sm:h-11 items-center justify-center rounded-lg px-2.5 sm:px-3 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                activa
                  ? "bg-white shadow-sm ring-2 ring-blue-500"
                  : "bg-white/70 ring-1 ring-black/10 hover:bg-white"
              }`}
            >
              <img
                src={`${imgApi}images/home-brands/${imagen}`}
                alt=""
                aria-hidden="true"
                className={`block h-6 sm:h-7 w-auto max-w-[110px] object-contain transition-all duration-200 ${
                  activa ? "opacity-100 grayscale-0" : "opacity-40 grayscale"
                }`}
                loading="eager"
                decoding="async"
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default SelectorMarcasNotas;
