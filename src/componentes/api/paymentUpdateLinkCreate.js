import { urlApi } from "./url.js";

/**
 * Genera un link de Stripe Customer Portal para actualizar el método de pago.
 * Backend: POST /api/stripe/create-billing-portal-session
 *
 * @param {string} token - JWT admin
 * @param {{ b2b_id?: number|string, stripe_customer_id?: string, return_url?: string }} payload
 * @returns {Promise<{ url: string, stripe_customer_id: string, b2b_id: number|null }>}
 */
export const crearLinkActualizarPago = async (token, payload = {}) => {
  if (!token) {
    throw new Error("No hay sesión. Vuelve a iniciar sesión.");
  }

  const { b2b_id, stripe_customer_id, return_url } = payload;
  if (!b2b_id && !stripe_customer_id) {
    throw new Error("Falta b2b_id o stripe_customer_id");
  }

  const res = await fetch(`${urlApi}api/stripe/create-billing-portal-session`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...(b2b_id != null ? { b2b_id: Number(b2b_id) } : {}),
      ...(stripe_customer_id ? { stripe_customer_id } : {}),
      ...(return_url ? { return_url } : {}),
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data.error || "No se pudo generar el link de actualización de pago",
    );
  }
  if (!data.url) {
    throw new Error("Stripe no devolvió URL del portal");
  }
  return data;
};
