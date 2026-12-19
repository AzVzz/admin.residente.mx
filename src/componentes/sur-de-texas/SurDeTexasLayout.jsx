import React from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../Context";
import Login from "../Login";

export const SUR_DE_TEXAS_BASE = "/dashboard-sur-de-texas";
export const ETIQUETA_SUR_DE_TEXAS = "sur de texas";
const LOGO_SUR_DE_TEXAS =
  "https://residente.mx/fotos/fotos-estaticas/dashboard/sur-de-texas-hd-1795281416339.webp";

const itemClass = ({ isActive }) =>
  `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
    isActive ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-100"
  }`;

/**
 * Dashboard provisional de Sur de Texas (mismo marco que Vivir y Convivir).
 * Las notas son notas normales de Residente con la etiqueta "sur de texas";
 * el formulario es el mismo de Residente, con esa etiqueta y tipo Viajes ya puestos.
 * Cuando se sepa qué ocupa el equipo de Sur de Texas, aquí se agregan categorías y opciones.
 */
const SurDeTexasLayout = () => {
  const { token } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const enFormulario = /\/notas\/(nueva|editar)/.test(pathname);

  if (!token) {
    return (
      <div className="max-w-[400px] mx-auto mt-10">
        <Login />
      </div>
    );
  }

  return (
    <div className={`${enFormulario ? "max-w-[1400px]" : "max-w-dashboard"} mx-auto`}>
      {/* Barra superior fija */}
      <div className="sticky top-0 z-30 bg-[#dcdcdc]/95 backdrop-blur border-b border-gray-300 py-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="flex items-center">
          {enFormulario && (
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Volver"
              className="flex items-center justify-center w-9 h-9 rounded-full bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              ←
            </button>
          )}
        </div>
        <div className="flex flex-col items-center text-center">
          <h1 className="leading-tight">
            <img src={LOGO_SUR_DE_TEXAS} alt="Sur de Texas" className="h-10 w-auto" />
          </h1>
          <p className="text-xs text-gray-500 mt-1">{enFormulario ? "Editor de nota" : "Notas"}</p>
        </div>
        <div className="flex items-center justify-end">
          {!enFormulario && (
            <Link
              to={`${SUR_DE_TEXAS_BASE}/notas/nueva`}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm flex items-center gap-2"
            >
              <span className="text-xl leading-none">+</span> Nueva nota
            </Link>
          )}
        </div>
      </div>

      <div className="flex gap-6 items-start py-4">
        {!enFormulario && (
          <aside className="hidden md:block w-48 shrink-0 sticky top-[76px] bg-white rounded-lg border border-gray-200 p-2">
            <nav className="flex flex-col gap-1">
              <NavLink to={`${SUR_DE_TEXAS_BASE}/notas`} className={itemClass}>
                Notas
              </NavLink>
            </nav>
          </aside>
        )}
        <section className="flex-1 min-w-0">
          <Outlet />
        </section>
      </div>
    </div>
  );
};

export default SurDeTexasLayout;
