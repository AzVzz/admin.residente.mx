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

const base = `${urlApi}api/video-grupos`;

// Varias subidas pueden terminar casi a la vez: se meten una por una para no pisarse.
let colaAgregar = Promise.resolve();

/** Añade un video (ya subido) al INICIO de un grupo (a la izquierda), conservando los que ya tiene. */
export const agregarVideoAGrupo = (token, grupoId, videoId) => {
  const tarea = colaAgregar.then(async () => {
    const grupos = await gruposAdminGet(token);
    const grupo = grupos.find((g) => g.id === grupoId);
    if (!grupo) throw new Error("El grupo ya no existe");
    if (grupo.video_ids.includes(videoId)) return grupo;
    const orden = [videoId, ...grupo.video_ids];
    const guardado = await grupoEditar(token, grupoId, { video_ids: orden });
    // En el grupo de sistema (Crisis) los miembros van por bandera: el orden se guarda aparte.
    await gruposVideosOrdenar(token, grupoId, orden);
    return guardado;
  });
  colaAgregar = tarea.catch(() => {});
  return tarea;
};

export const gruposAdminGet = async (token) =>
  procesar(
    await fetch(`${base}/admin/lista`, { headers: cabeceras(token) }),
    "No se pudieron cargar los grupos",
  );

export const grupoCrear = async (token, datos) =>
  procesar(
    await fetch(`${base}/admin`, {
      method: "POST",
      headers: cabeceras(token),
      body: JSON.stringify(datos),
    }),
    "No se pudo crear el grupo",
  );

export const grupoEditar = async (token, id, datos) =>
  procesar(
    await fetch(`${base}/admin/${id}`, {
      method: "PUT",
      headers: cabeceras(token),
      body: JSON.stringify(datos),
    }),
    "No se pudo guardar el grupo",
  );

export const grupoEliminar = async (token, id) =>
  procesar(
    await fetch(`${base}/admin/${id}`, { method: "DELETE", headers: cabeceras(token) }),
    "No se pudo eliminar el grupo",
  );

/** Guarda el orden de los videos de un grupo (el de /b2b). */
export const gruposVideosOrdenar = async (token, grupoId, videoIds) =>
  procesar(
    await fetch(`${base}/admin/${grupoId}/videos-orden`, {
      method: "PUT",
      headers: cabeceras(token),
      body: JSON.stringify({ video_ids: videoIds }),
    }),
    "No se pudo guardar el orden de los videos",
  );

/** Guarda el acomodo de los grupos: ids en el orden en que se ven en la landing. */
export const gruposOrdenar = async (token, ids) =>
  procesar(
    await fetch(`${base}/admin/orden`, {
      method: "PUT",
      headers: cabeceras(token),
      body: JSON.stringify({ ids }),
    }),
    "No se pudo guardar el orden",
  );
