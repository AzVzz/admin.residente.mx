import { urlApi } from "./url.js";

/** Admin: temáticas de una revista digital ("residente" o "vivir-convivir"). */
export const tematicasGet = async (token, medio = "residente") => {
  const res = await fetch(`${urlApi}api/tematicas?medio=${encodeURIComponent(medio)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Error HTTP: ${res.status}`);
  return res.json();
};

/** Público: ediciones vigentes de Revista Digital (main). */
export const tematicasActivasGet = async (medio = "residente") => {
  const res = await fetch(`${urlApi}api/tematicas/activas?medio=${encodeURIComponent(medio)}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Error HTTP: ${res.status}`);
  return res.json();
};

export const tematicaGetById = async (id, token) => {
  const res = await fetch(`${urlApi}api/tematicas/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Error HTTP: ${res.status}`);
  return res.json();
};

export const tematicaNotasAdmin = async (id, token) => {
  const res = await fetch(`${urlApi}api/tematicas/${id}/notas-admin`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Error HTTP: ${res.status}`);
  return res.json();
};

export const tematicaSetRestaurantes = async (id, restaurantes_ids, token) => {
  const res = await fetch(`${urlApi}api/tematicas/${id}/restaurantes`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ restaurantes_ids }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Error HTTP: ${res.status}`);
  }
  return res.json();
};

/**
 * fuente: de qué tabla viene la nota ("residente" = Comer y Beber,
 * "vivir-convivir"). Omítelo si nota_id ya viene del dashboard de temáticas.
 */
export const tematicaSetNotaDestacada = async (id, nota_id, token, fuente) => {
  const res = await fetch(`${urlApi}api/tematicas/${id}/nota-destacada`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(fuente ? { nota_id, fuente } : { nota_id }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Error HTTP: ${res.status}`);
  }
  return res.json();
};

export const tematicaSetNotasOrden = async (id, notas_orden, token) => {
  const res = await fetch(`${urlApi}api/tematicas/${id}/notas-orden`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ notas_orden }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Error HTTP: ${res.status}`);
  }
  return res.json();
};

export const tematicaCrear = async (data, token) => {
  const res = await fetch(`${urlApi}api/tematicas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || `Error HTTP: ${res.status}`);
  }
  return res.json();
};

export const tematicaEditar = async (id, data, token) => {
  const res = await fetch(`${urlApi}api/tematicas/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || `Error HTTP: ${res.status}`);
  }
  return res.json();
};

export const tematicaBorrar = async (id, token) => {
  const res = await fetch(`${urlApi}api/tematicas/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Error HTTP: ${res.status}`);
  return res.json();
};
