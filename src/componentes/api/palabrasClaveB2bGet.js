import { urlApi } from "./url.js";

/**
 * Palabras clave del micrositio de un cliente B2B: búsquedas reales de Google
 * (Search Console), oportunidades, búsquedas de negocios similares y sugerencias con IA.
 *
 * @param {string} token - JWT (Bearer).
 * @param {{ restauranteId?: number, viewAsUserId?: number }} params
 * @param {AbortSignal} [signal]
 * @returns {Promise<Object>} - { micrositio, propias, oportunidades, competencia, sugerencias, ... }
 */
export const palabrasClaveB2bGet = async (token, { restauranteId, viewAsUserId } = {}, signal) => {
  const params = new URLSearchParams();
  if (restauranteId) params.set("restauranteId", restauranteId);
  if (viewAsUserId) params.set("viewAsUserId", viewAsUserId);

  const response = await fetch(`${urlApi}api/chatbot/b2b/palabras-clave?${params}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    signal,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Error HTTP: ${response.status}`);
  }
  return data;
};
