import { urlApi } from "./url.js";

const cabeceras = (token) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});

const procesar = async (res, fallback) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `${fallback} (HTTP ${res.status})`);
  return data;
};

export const paquetesAdminGet = async (token) =>
  procesar(
    await fetch(`${urlApi}api/video-paquetes/admin/lista`, { headers: cabeceras(token) }),
    "No se pudieron cargar los paquetes",
  );

export const paqueteCrear = async (token, datos) =>
  procesar(
    await fetch(`${urlApi}api/video-paquetes/admin`, {
      method: "POST",
      headers: cabeceras(token),
      body: JSON.stringify(datos),
    }),
    "No se pudo crear el paquete",
  );

export const paqueteEditar = async (token, id, datos) =>
  procesar(
    await fetch(`${urlApi}api/video-paquetes/admin/${id}`, {
      method: "PUT",
      headers: cabeceras(token),
      body: JSON.stringify(datos),
    }),
    "No se pudo editar el paquete",
  );

export const clavePreciosEstado = async (token) =>
  procesar(
    await fetch(`${urlApi}api/video-paquetes/admin/clave-precios`, { headers: cabeceras(token) }),
    "No se pudo leer la contraseña de precios",
  );

// Primera vez: { nueva }. Para cambiarla: { actual, nueva }.
export const clavePreciosGuardar = async (token, datos) =>
  procesar(
    await fetch(`${urlApi}api/video-paquetes/admin/clave-precios`, {
      method: "PUT",
      headers: cabeceras(token),
      body: JSON.stringify(datos),
    }),
    "No se pudo guardar la contraseña",
  );

export const paqueteEliminar = async (token, id) =>
  procesar(
    await fetch(`${urlApi}api/video-paquetes/admin/${id}`, {
      method: "DELETE",
      headers: cabeceras(token),
    }),
    "No se pudo borrar el paquete",
  );
