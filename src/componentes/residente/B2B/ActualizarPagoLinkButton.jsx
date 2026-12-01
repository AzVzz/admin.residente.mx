import React, { useState } from "react";
import { FaCreditCard, FaCopy, FaWhatsapp, FaCheck } from "react-icons/fa";
import { useAuth } from "../../Context";
import { crearLinkActualizarPago } from "../../api/paymentUpdateLinkCreate";

function normalizarTelefonoMx(telefono) {
  if (!telefono) return null;
  const digits = String(telefono).replace(/\D/g, "");
  if (digits.length === 10) return `52${digits}`;
  if (digits.length === 12 && digits.startsWith("52")) return digits;
  if (digits.length >= 10) return digits;
  return null;
}

/**
 * Capa 2 — genera link de Customer Portal para actualizar tarjeta.
 * compact: icono para la tabla de usuarios B2B
 * full: botones Copiar / WhatsApp (dashboard admin)
 */
const ActualizarPagoLinkButton = ({
  b2bId,
  correo,
  telefono,
  nombre,
  compact = false,
  className = "",
}) => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [error, setError] = useState("");
  const [url, setUrl] = useState(null);

  const obtenerUrl = async () => {
    if (url) return url;
    setLoading(true);
    setError("");
    try {
      const data = await crearLinkActualizarPago(token, { b2b_id: b2bId });
      setUrl(data.url);
      return data.url;
    } catch (err) {
      setError(err.message || "Error al generar el link");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleCopiar = async (e) => {
    e?.stopPropagation?.();
    if (!b2bId) {
      setError("Sin b2b_id");
      return;
    }
    try {
      const link = await obtenerUrl();
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      /* error ya en state */
    }
  };

  const handleWhatsApp = async (e) => {
    e?.stopPropagation?.();
    if (!b2bId) {
      setError("Sin b2b_id");
      return;
    }
    try {
      const link = await obtenerUrl();
      const texto = encodeURIComponent(
        `Hola${nombre ? ` ${nombre}` : ""}, tu pago de Club Residente no pudo procesarse. Actualiza tu método de pago aquí (útil si tu banco usa CVC dinámico):\n\n${link}\n\n— Residente`,
      );
      const phone = normalizarTelefonoMx(telefono);
      const waUrl = phone
        ? `https://wa.me/${phone}?text=${texto}`
        : `https://wa.me/?text=${texto}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } catch {
      /* error ya en state */
    }
  };

  if (!b2bId) return null;

  if (compact) {
    return (
      <span className={`inline-flex items-center gap-1 ${className}`}>
        <button
          type="button"
          onClick={handleCopiar}
          disabled={loading}
          className="text-amber-600 hover:text-amber-800 cursor-pointer disabled:opacity-50"
          title={
            copiado
              ? "¡Link copiado!"
              : "Copiar link para actualizar método de pago"
          }
        >
          {loading ? (
            <span className="inline-block w-3.5 h-3.5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          ) : copiado ? (
            <FaCheck />
          ) : (
            <FaCreditCard />
          )}
        </button>
        <button
          type="button"
          onClick={handleWhatsApp}
          disabled={loading}
          className="text-green-600 hover:text-green-800 cursor-pointer disabled:opacity-50"
          title="Enviar link por WhatsApp"
        >
          <FaWhatsapp />
        </button>
        {error && (
          <span className="text-[10px] text-red-600 max-w-[120px] leading-tight" title={error}>
            !
          </span>
        )}
      </span>
    );
  }

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <div className="flex flex-wrap gap-2 items-center">
        <button
          type="button"
          onClick={handleCopiar}
          disabled={loading}
          className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3 py-1.5 rounded transition-colors cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            "Generando…"
          ) : copiado ? (
            <>
              <FaCheck /> Link copiado
            </>
          ) : (
            <>
              <FaCopy /> Copiar link actualizar pago
            </>
          )}
        </button>
        <button
          type="button"
          onClick={handleWhatsApp}
          disabled={loading}
          className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded transition-colors cursor-pointer disabled:opacity-50"
        >
          <FaWhatsapp /> WhatsApp
        </button>
      </div>
      {correo && (
        <p className="text-[10px] text-gray-500">
          Cliente: {correo}
        </p>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
};

export default ActualizarPagoLinkButton;
