import { urlApi } from "./url.js";

/**
 * PUT smart_tags en /api/restaurante/:id
 * @param {string} token JWT (Bearer).
 * @param {number|string} id restaurante.id (o identificador soportado por backend).
 * @param {string[]} smartTags array de tags (normalmente strings en minúsculas).
 */
export const restauranteSmartTagsPut = async (token, id, smartTags = []) => {
  const response = await fetch(`${urlApi}api/restaurante/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ smart_tags: smartTags }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || data?.details || `HTTP ${response.status}`);
  }
  return data;
};

