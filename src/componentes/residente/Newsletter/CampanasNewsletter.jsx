import { useState, useEffect, lazy, Suspense } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../Context";
import { urlApi } from "../../api/url";
import { MARCAS_CAMPANA, marcaDeCampana } from "./marcasNewsletter";

const FormNewsletter = lazy(() => import("../componentes/compFormularioMain/FormNewsletter"));

/** Botones y campañas del newsletter. Con `marca` muestra solo las de esa marca; sin ella (/correos), todas. */
const CampanasNewsletter = ({ marca }) => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [campanas, setCampanas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notificandoId, setNotificandoId] = useState(null);
  const [bannerAbierto, setBannerAbierto] = useState(false);

  const rutaNueva = `/correos/nueva${marca === "vivir" ? "?marca=vivir" : ""}`;
  const visibles = marca ? campanas.filter((c) => marcaDeCampana(c) === marca) : campanas;

  const fetchCampanas = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${urlApi}api/newsletter/campanas`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
      setCampanas(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Error cargando campañas");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCampanas();
  }, [token]);

  const eliminarCampana = async (id) => {
    if (!confirm("¿Eliminar esta campaña?")) return;
    try {
      await fetch(`${urlApi}api/newsletter/campanas/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setCampanas((prev) => prev.filter((c) => c.id !== id));
    } catch {
      alert("Error eliminando campaña");
    }
  };

  const notificarClientes = async (id) => {
    if (!confirm("¿Enviar notificaciones a los clientes B2B cuyo restaurante, nota o cupón aparece en esta campaña? (Se puede repetir sin duplicar.)")) return;
    setNotificandoId(id);
    try {
      const res = await fetch(`${urlApi}api/newsletter/campanas/${id}/notificar-clientes`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: "{}",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
      alert(data.mensaje || "Notificaciones enviadas.");
    } catch (err) {
      alert(err.message || "Error enviando notificaciones");
    } finally {
      setNotificandoId(null);
    }
  };

  const estadoColor = (estado) => {
    if (estado === "enviada") return "bg-green-100 text-green-700";
    if (estado === "programada") return "bg-blue-100 text-blue-700";
    return "bg-gray-100 text-gray-600";
  };

  return (
    <div className={marca ? "space-y-4" : "max-w-dashboard mx-auto py-8 px-4 space-y-4"}>
      <div className="flex flex-wrap items-center gap-2">
        <Link
          to={rutaNueva}
          className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-black bg-[#fff200] hover:bg-[#e6da00] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black rounded-xl shadow-sm cursor-pointer"
        >
          <svg className="-ml-0.5 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nueva campaña
        </Link>
        <button
          type="button"
          onClick={() => setBannerAbierto((abierto) => !abierto)}
          aria-expanded={bannerAbierto}
          aria-controls="banner-newsletter"
          className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-black bg-white border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black rounded-xl shadow-sm cursor-pointer"
        >
          Nuevo banner newsletter
          <svg
            className={`-mr-0.5 ml-2 h-4 w-4 transition-transform ${bannerAbierto ? "rotate-180" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      {/* Se oculta en vez de desmontarse: cerrar el botón no borra lo que ya escribieron */}
      <div id="banner-newsletter" hidden={!bannerAbierto}>
        <Suspense fallback={null}>
          <FormNewsletter />
        </Suspense>
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-400" />
        </div>
      )}

      {error && <p className="text-red-500 text-center py-8">{error}</p>}

      {!isLoading && !error && visibles.length === 0 && (
        <p className="text-center text-gray-500 py-12">
          No hay campañas{marca ? ` de ${MARCAS_CAMPANA[marca].nombre}` : ""} aún.{" "}
          <Link to={rutaNueva} className="text-blue-600 underline">
            Crear la primera
          </Link>
        </p>
      )}

      <div className="space-y-3">
        {visibles.map((c) => (
          <div
            key={c.id}
            className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 hover:border-gray-300 transition-colors"
          >
            <div className="flex-1 min-w-0 max-w-full">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold truncate">{c.nombre}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${estadoColor(c.estado)}`}>
                  {c.estado}
                </span>
              </div>
              <p className="text-sm text-gray-500 truncate mt-0.5">{c.asunto}</p>
              {c.enviada_en && (
                <p className="text-xs text-gray-400 mt-0.5">
                  Enviada: {new Date(c.enviada_en).toLocaleDateString("es-MX")}
                </p>
              )}
              {c.programada_para && c.estado === "programada" && (
                <p className="text-xs text-blue-500 mt-0.5">
                  Programada: {new Date(c.programada_para).toLocaleString("es-MX")}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => window.open(`${urlApi}api/newsletter/campanas/${c.id}/preview`, "_blank")}
                className="text-xs text-blue-600 border border-blue-200 px-3 py-1.5 rounded hover:bg-blue-50 transition-colors"
              >
                Preview
              </button>
              <button
                onClick={() => notificarClientes(c.id)}
                disabled={notificandoId === c.id}
                title="Avisar a los clientes B2B mencionados en esta campaña"
                className="text-xs text-green-700 border border-green-200 px-3 py-1.5 rounded hover:bg-green-50 transition-colors disabled:opacity-50"
              >
                {notificandoId === c.id ? "Enviando…" : "Enviar notificaciones"}
              </button>
              {c.estado !== "enviada" && (
                <button
                  onClick={() => navigate(`/correos/editar/${c.id}`)}
                  className="text-xs border border-gray-200 px-3 py-1.5 rounded hover:bg-gray-50 transition-colors"
                >
                  Editar
                </button>
              )}
              {c.estado !== "enviada" && (
                <button
                  onClick={() => eliminarCampana(c.id)}
                  className="text-xs text-red-500 border border-red-100 px-3 py-1.5 rounded hover:bg-red-50 transition-colors"
                >
                  Eliminar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CampanasNewsletter;
