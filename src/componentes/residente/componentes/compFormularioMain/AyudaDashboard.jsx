import { useEffect, useMemo, useRef, useState } from "react";
import { FaMagnifyingGlass, FaXmark } from "react-icons/fa6";
import { buscarEnMapa } from "../../../../utils/buscarEnMapa";

// Buscador «¿Cómo hago…?» del dashboard. Responde con el mapa (data/mapaDashboard.js):
// dónde está la sección, cómo se hace y un botón para ir directo.
//
// Props:
//   opcionesDisponibles  claves de menú que este usuario puede abrir (menuOptions.map(o => o.key))
//   rol, permisos        rol y permisos del usuario (para las páginas que no son un botón del menú)
//   onAbrirVista(clave)  abre una sección del dashboard
//   onIrARuta(ruta)      navega a una página aparte
const AyudaDashboard = ({ opcionesDisponibles, rol, permisos, onAbrirVista, onIrARuta }) => {
  const [texto, setTexto] = useState("");
  const [abierto, setAbierto] = useState(false);
  const contenedor = useRef(null);

  const disponibles = useMemo(() => new Set(opcionesDisponibles), [opcionesDisponibles]);
  const estaDisponible = (entrada) => {
    // Páginas sueltas: el usuario debe tener uno de los roles o permisos que pide la entrada.
    if (entrada.requiere) {
      const { roles = [], permisos: permisosOk = [] } = entrada.requiere;
      if (!roles.includes(rol) && !permisosOk.includes(permisos)) return false;
    }
    // necesita: [] = siempre; lista = basta con una; sin definir = la vista a la que se va.
    const requeridas = entrada.necesita !== undefined ? [].concat(entrada.necesita) : entrada.ir?.vista ? [entrada.ir.vista] : [];
    return requeridas.length === 0 || requeridas.some((clave) => disponibles.has(clave));
  };

  const resultados = useMemo(
    () => (texto.trim().length >= 2 ? buscarEnMapa(texto, { disponible: estaDisponible }) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [texto, disponibles, rol, permisos],
  );

  // Se cierra al hacer clic fuera o con Escape.
  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => !contenedor.current?.contains(e.target) && setAbierto(false);
    const tecla = (e) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  const terminar = () => {
    setAbierto(false);
    setTexto("");
    window.scrollTo({ top: 0 });
  };
  const ir = (entrada) => {
    if (entrada.ir?.vista) onAbrirVista(entrada.ir.vista);
    else if (entrada.ir?.ruta) onIrARuta(entrada.ir.ruta);
    terminar();
  };
  const irARuta = (ruta) => {
    onIrARuta(ruta);
    terminar();
  };

  return (
    <div ref={contenedor} role="search" aria-label="Buscar en el dashboard" className="relative w-full max-w-xl">
      <FaMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
      <input
        type="text"
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setAbierto(true);
        }}
        onFocus={() => setAbierto(true)}
        placeholder="Buscar en el dashboard: «Dónde creo una nota»"
        aria-label="Buscar en el dashboard"
        className="w-full rounded-xl bg-white py-2.5 pl-11 pr-10 font-roman text-sm text-black shadow-sm ring-1 ring-black/10 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-black"
      />
      {texto && (
        <button
          type="button"
          onClick={() => {
            setTexto("");
            setAbierto(false);
          }}
          aria-label="Borrar búsqueda"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-gray-500 hover:text-black"
        >
          <FaXmark />
        </button>
      )}

      {abierto && resultados && (
        <div
          aria-live="polite"
          className="absolute left-0 right-0 top-full z-40 mt-2 max-h-[70vh] space-y-3 overflow-y-auto rounded-xl bg-white p-3 shadow-xl ring-1 ring-black/10"
        >
          {resultados.length === 0 ? (
            <p className="px-1 py-2 font-roman text-sm text-black">
              No encontré nada con esas palabras. Prueba con otras, por ejemplo «crear nota» o «ver usuarios».
            </p>
          ) : (
            resultados.map(({ entrada, disponible }) => (
              <article key={entrada.id} className="rounded-lg bg-gray-50 p-3 ring-1 ring-black/5">
                <h3 className="text-base font-semibold text-black">{entrada.titulo}</h3>
                <p className="mt-0.5 font-roman text-xs text-gray-600">{entrada.ubicacion}</p>
                <p className="mt-2 font-roman text-sm text-black">{entrada.resumen}</p>
                {entrada.pasos?.length > 0 && (
                  <ol className="mt-2 list-decimal space-y-0.5 pl-5 font-roman text-sm text-black">
                    {entrada.pasos.map((paso) => (
                      <li key={paso}>{paso}</li>
                    ))}
                  </ol>
                )}
                {disponible ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {entrada.ir && (
                      <button
                        type="button"
                        onClick={() => ir(entrada)}
                        className="rounded-lg bg-[#fff200] px-3 py-1.5 text-sm font-semibold text-black ring-1 ring-black/20 transition hover:brightness-95"
                      >
                        Ir ahí →
                      </button>
                    )}
                    {(entrada.atajos || []).map((atajo) => (
                      <button
                        key={atajo.ruta}
                        type="button"
                        onClick={() => irARuta(atajo.ruta)}
                        className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-black ring-1 ring-black/20 transition hover:bg-gray-100"
                      >
                        {atajo.texto}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 font-roman text-xs font-bold text-red-700">
                    No disponible con tu usuario. Lo ve: {entrada.acceso}.
                  </p>
                )}
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default AyudaDashboard;
