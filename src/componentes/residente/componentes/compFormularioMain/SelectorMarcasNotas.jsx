import { imgApi } from "../../../api/url";
import PestanitaTotal from "./componentesListaNotas/PestanitaTotal";

/** Marcas del selector de notas en /dashboard (vista Notas). */
export const MARCAS_NOTAS = [
  {
    id: "comer",
    nombre: "Comer y Beber",
    imagen: "comer-y-beber.png",
  },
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
    id: "b2b",
    nombre: "B2B",
    imagen: "b2b-hd.png",
  },
];

export const MARCAS_NOTAS_IDS = MARCAS_NOTAS.map((m) => m.id);

/**
 * Logos centrados arriba de la barra de Notas (y de Revista digital, con sus propias marcas). Todos se ven a color; el activo solo se remarca.
 * Comparten el ancho disponible para no desbordar en pantallas chicas o con el menú lateral.
 */
const SelectorMarcasNotas = ({
  marcaActiva = "comer",
  onChange,
  marcas = MARCAS_NOTAS,
  etiqueta = "Marcas de notas",
  totales,
}) => {
  return (
    <nav aria-label={etiqueta} className={`w-full ${totales ? "pt-5" : ""}`}>
      <div className="flex items-center justify-center gap-2 sm:gap-3">
        {marcas.map(({ id, nombre, imagen }) => {
          const activa = marcaActiva === id;
          const total = totales?.[id];
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange?.(id)}
              aria-pressed={activa}
              aria-label={total === undefined ? nombre : `${nombre}, ${total} notas`}
              title={nombre}
              // Borde del activo en línea y con hex: se ve igual en cualquier navegador
              style={activa ? { boxShadow: "0 0 0 3px #000, 0 4px 6px rgba(0, 0, 0, 0.1)" } : undefined}
              className={`relative flex h-14 sm:h-16 min-w-0 max-w-44 flex-1 items-center justify-center rounded-xl bg-white px-2 sm:px-3 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black ${
                activa
                  ? ""
                  : "shadow-sm ring-1 ring-black/10 hover:ring-2 hover:ring-black/30"
              }`}
            >
              {/* El activo la lleva en negro, como su marco */}
              {total !== undefined && (
                <PestanitaTotal activa={activa}>{total.toLocaleString("es-MX")}</PestanitaTotal>
              )}
              <img
                src={`${imgApi}images/home-brands/${imagen}`}
                alt=""
                aria-hidden="true"
                className="block h-9 sm:h-11 w-full object-contain"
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
