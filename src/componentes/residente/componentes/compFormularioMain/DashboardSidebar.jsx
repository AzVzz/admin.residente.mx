import { useState, cloneElement, isValidElement } from "react";
import MenuIcon from "@mui/icons-material/Menu";
import { FaAnglesLeft, FaAnglesRight } from "react-icons/fa6";

const CLAVE_COMPACTO = "dashboard_sidebar_compacto";

const leerCompacto = () => {
  try {
    return localStorage.getItem(CLAVE_COMPACTO) === "1";
  } catch {
    return false;
  }
};

const DashboardSidebar = ({ grupos, inicio = null }) => {
  const [abiertoMovil, setAbiertoMovil] = useState(false);
  const [compacto, setCompacto] = useState(leerCompacto);

  const alternarCompacto = () => {
    setCompacto((actual) => {
      const nuevo = !actual;
      try {
        localStorage.setItem(CLAVE_COMPACTO, nuevo ? "1" : "0");
      } catch {
        /* sin localStorage: solo se pierde la preferencia */
      }
      return nuevo;
    });
  };

  const labelActivo = (inicio?.activa ? inicio.label : null) || grupos.flatMap((g) => g.items).find((o) => o.activa)?.label;

  return (
    <aside
      className={`w-full shrink-0 transition-[width] duration-200 ${
        compacto ? "lg:w-16" : "lg:w-60"
      }`}
    >
      {/* Móvil / tablet: botón que despliega el menú */}
      <button
        type="button"
        onClick={() => setAbiertoMovil((v) => !v)}
        aria-expanded={abiertoMovil}
        className="lg:hidden w-full flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 cursor-pointer"
      >
        <MenuIcon fontSize="small" />
        {labelActivo || "Menú"}
      </button>

      <nav
        aria-label="Secciones del dashboard"
        className={`${abiertoMovil ? "block" : "hidden"} lg:block mt-2 lg:mt-0 bg-white border border-gray-200 rounded-2xl p-3`}
      >
        {/* Compactar / expandir (solo escritorio) */}
        <button
          type="button"
          onClick={alternarCompacto}
          title={compacto ? "Expandir menú" : "Compactar menú"}
          aria-label={compacto ? "Expandir menú" : "Compactar menú"}
          className={`hidden lg:flex items-center mb-2 w-full px-3 py-2 rounded-lg text-xs text-gray-500 hover:bg-gray-100 transition cursor-pointer ${
            compacto ? "justify-center" : "justify-between"
          }`}
        >
          {!compacto && <span className="font-bold uppercase tracking-wider">Menú</span>}
          {compacto ? <FaAnglesRight /> : <FaAnglesLeft />}
        </button>

        {/* Inicio (Home): arriba de todos los grupos */}
        {inicio && (
          <ul className="mb-4 space-y-0.5">
            <li>
              <button
                type="button"
                onClick={() => {
                  inicio.onClick();
                  setAbiertoMovil(false);
                }}
                title={compacto ? inicio.label : undefined}
                aria-label={inicio.label}
                aria-current={inicio.activa ? "page" : undefined}
                className={`w-full flex items-center text-left px-3 py-2 rounded-lg text-sm transition cursor-pointer ${
                  compacto ? "lg:justify-center" : ""
                } ${
                  inicio.activa
                    ? "bg-[#fff200] text-black font-bold"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {isValidElement(inicio.icon) && (
                  <span className={`flex shrink-0 ${compacto ? "lg:mr-0 mr-2" : "mr-2"}`}>
                    {cloneElement(inicio.icon, { className: "text-base" })}
                  </span>
                )}
                <span className={`truncate ${compacto ? "lg:hidden" : ""}`}>{inicio.label}</span>
              </button>
            </li>
          </ul>
        )}

        {grupos.map((grupo, i) => (
          <div key={grupo.titulo} className={i > 0 ? "mt-4" : ""}>
            {compacto && i > 0 ? (
              // Compacto: línea separadora (el nombre del grupo sale en el hover nativo)
              <hr title={grupo.titulo} className="hidden lg:block border-gray-200 mb-2" />
            ) : null}
            <h2
              className={`mb-2 px-3 inline-block w-fit text-[20px] uppercase leading-[1] tracking-[-0.02em] text-black ${
                compacto ? "lg:hidden" : ""
              }`}
            >
              <span className="mt-0.5 inline-block font-grotesk" style={{ transform: "skewX(-15deg)" }}>
                {grupo.titulo}
              </span>
            </h2>
            <ul className="space-y-0.5">
              {grupo.items.map((opcion) => {
                const activa = !!opcion.activa;
                return (
                  <li key={opcion.key}>
                    <button
                      type="button"
                      onClick={() => {
                        opcion.onClick();
                        setAbiertoMovil(false);
                      }}
                      title={compacto ? `${opcion.label} (${grupo.titulo})` : undefined}
                      aria-label={opcion.label}
                      aria-current={activa ? "page" : undefined}
                      className={`w-full flex items-center text-left px-3 py-2 rounded-lg text-sm transition cursor-pointer ${
                        compacto ? "lg:justify-center" : ""
                      } ${
                        activa
                          ? "bg-[#fff200] text-black font-bold"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {isValidElement(opcion.icon) && (
                        <span className={`flex shrink-0 ${compacto ? "lg:mr-0 mr-2" : "mr-2"}`}>
                          {cloneElement(opcion.icon, { className: "text-base" })}
                        </span>
                      )}
                      <span className={`truncate ${compacto ? "lg:hidden" : ""}`}>
                        {opcion.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
};

export default DashboardSidebar;
