import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaTimes, FaFilm } from "react-icons/fa";
import { useAuth } from "../../../Context";
import { iniciarSubida, obtenerSubida } from "../../../api/subidasVideoStore";
import { agregarVideoAGrupo } from "../../../api/videoGruposApi";
import { formatearMB } from "./formatoSubida";

const MAX_BYTES = 600 * 1024 * 1024;
/** Cuántos videos se están ENVIANDO a la vez (los demás esperan su turno). */
const MAX_ENVIANDO = 2;
const EXT_OK = /\.(mp4|mov|webm|m4v)$/i;

const hoy = () => new Date().toISOString().slice(0, 10);
const tituloDeArchivo = (nombre) =>
  nombre.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

const enviandoAhora = (ids) =>
  ids.filter((id) => {
    const s = obtenerSubida(id);
    return s && s.estado === "procesando" && s.fase === "subiendo";
  }).length;

/**
 * Sube varios videos de golpe ("tanda"). Cada uno sigue el mismo flujo que el
 * formulario individual (se ve en la barra de subidas). Al terminar de
 * encolar devuelve los uploadIds para poder armar un paquete con ellos.
 */
const SubidaPorTanda = ({ abierto, onCerrar, onTandaIniciada, grupo = null }) => {
  const { token } = useAuth();
  const inputRef = useRef(null);
  const [items, setItems] = useState([]); // { archivo, titulo }
  const [comunes, setComunes] = useState({
    fecha: hoy(),
    tipo: "comercial",
    activo: true,
    mandar_b2b: false,
  });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [progreso, setProgreso] = useState({ hechos: 0, fallidos: [] });

  if (!abierto) return null;

  const elegir = (e) => {
    const nuevos = [];
    const rechazados = [];
    for (const archivo of Array.from(e.target.files || [])) {
      if (!EXT_OK.test(archivo.name)) rechazados.push(`${archivo.name}: formato no válido`);
      else if (archivo.size > MAX_BYTES)
        rechazados.push(`${archivo.name}: pesa ${formatearMB(archivo.size)} (máximo ${formatearMB(MAX_BYTES)})`);
      else nuevos.push({ archivo, titulo: tituloDeArchivo(archivo.name) });
    }
    setError(rechazados.length ? rechazados.join(" · ") : null);
    setItems((prev) => [...prev, ...nuevos]);
    e.target.value = "";
  };

  const subir = async () => {
    if (items.length === 0) return;
    if (items.some((i) => !i.titulo.trim())) return setError("Todos los videos necesitan título.");
    setError(null);
    setEnviando(true);
    setProgreso({ hechos: 0, fallidos: [] });

    const ids = [];
    const fallidos = [];
    for (let n = 0; n < items.length; n++) {
      const { archivo, titulo } = items[n];
      while (enviandoAhora(ids) >= MAX_ENVIANDO) await esperar(1000);

      const fd = new FormData();
      fd.append("video", archivo);
      fd.append("titulo", titulo.trim());
      fd.append("fecha", comunes.fecha);
      fd.append("tipo", comunes.tipo);
      fd.append("estado", String(comunes.activo));
      fd.append("mandar_b2b", String(comunes.mandar_b2b));
      fd.append("crisis_restaurantera", "false");
      fd.append("revista_digital", "false");
      try {
        const uploadId = await iniciarSubida({
          formData: fd,
          token,
          titulo: titulo.trim(),
          // Si se sube desde un grupo, el video entra a ese grupo al terminar.
          alTerminar: grupo
            ? (video) => agregarVideoAGrupo(token, grupo.id, Number(video?.id))
            : undefined,
        });
        if (uploadId) ids.push(uploadId);
      } catch (err) {
        fallidos.push(`${titulo}: ${err.message}`);
      }
      setProgreso({ hechos: n + 1, fallidos: [...fallidos] });
    }
    setEnviando(false);
    onTandaIniciada?.(ids);
    if (fallidos.length === 0) {
      setItems([]);
      onCerrar();
    } else {
      setError(`No se pudieron iniciar: ${fallidos.join(" · ")}`);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-8">
      <div className="w-full max-w-3xl bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              {grupo ? `Nuevo video · ${grupo.titulo}` : "Subir una tanda de videos"}
            </h3>
            {grupo && (
              <p className="mt-1 text-sm text-gray-600">
                Los videos que subas se agregan solos a este grupo cuando terminen de procesarse.
              </p>
            )}
            <p className="mt-1 text-sm text-gray-600">
              Elige varios archivos a la vez. Se envían de {MAX_ENVIANDO} en {MAX_ENVIANDO} y los puedes
              seguir en la barra de subidas, aunque cambies de pantalla (no cierres la pestaña mientras
              se estén enviando).
            </p>
          </div>
          <button type="button" onClick={onCerrar} disabled={enviando} className="p-1 text-gray-500 hover:text-black" aria-label="Cerrar">
            <FaTimes />
          </button>
        </div>

        <input ref={inputRef} type="file" multiple accept=".mp4,.mov,.webm,.m4v,video/*" onChange={elegir} className="hidden" />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={enviando}
          className="mt-4 inline-flex items-center rounded-lg border border-dashed border-gray-400 px-4 py-3 text-gray-700 hover:bg-gray-50"
        >
          <FaFilm className="mr-2" />
          Elegir videos…
        </button>

        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <label className="text-sm">
            <span className="text-gray-700">Fecha</span>
            <input type="date" value={comunes.fecha} onChange={(e) => setComunes({ ...comunes, fecha: e.target.value })} className="mt-1 w-full border border-gray-300 px-2 py-1.5" />
          </label>
          <label className="text-sm">
            <span className="text-gray-700">Tipo</span>
            <select value={comunes.tipo} onChange={(e) => setComunes({ ...comunes, tipo: e.target.value })} className="mt-1 w-full border border-gray-300 px-2 py-1.5">
              <option value="comercial">Comercial</option>
              <option value="editorial">Editorial</option>
            </select>
          </label>
          <label className="flex items-end gap-2 pb-2 text-sm text-gray-700">
            <input type="checkbox" checked={comunes.activo} onChange={(e) => setComunes({ ...comunes, activo: e.target.checked })} />
            Activos
          </label>
          <label className="flex items-end gap-2 pb-2 text-sm text-gray-700">
            <input type="checkbox" checked={comunes.mandar_b2b} onChange={(e) => setComunes({ ...comunes, mandar_b2b: e.target.checked })} />
            Mandar a B2B
          </label>
        </div>

        {items.length > 0 && (
          <ul className="mt-4 max-h-[40vh] space-y-2 overflow-y-auto">
            {items.map((item, i) => (
              <li key={`${item.archivo.name}-${i}`} className="flex items-center gap-2">
                <span className="w-6 text-right text-xs text-gray-500">{i + 1}</span>
                <input
                  value={item.titulo}
                  onChange={(e) =>
                    setItems((prev) => prev.map((x, j) => (j === i ? { ...x, titulo: e.target.value } : x)))
                  }
                  disabled={enviando}
                  className="min-w-0 flex-1 border border-gray-300 px-2 py-1.5 text-sm"
                />
                <span className="w-20 shrink-0 text-right text-xs text-gray-500">{formatearMB(item.archivo.size)}</span>
                <button
                  type="button"
                  disabled={enviando}
                  onClick={() => setItems((prev) => prev.filter((_, j) => j !== i))}
                  className="p-1 text-gray-400 hover:text-red-600"
                  aria-label="Quitar"
                >
                  <FaTimes />
                </button>
              </li>
            ))}
          </ul>
        )}

        {error && <div className="mt-4 border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}

        <div className="mt-6 flex items-center justify-between gap-3">
          <span className="text-sm text-gray-600">
            {enviando ? `Iniciando ${progreso.hechos}/${items.length}…` : `${items.length} ${items.length === 1 ? "video" : "videos"} en la tanda`}
          </span>
          <div className="flex gap-3">
            <button type="button" onClick={onCerrar} disabled={enviando} className="rounded-md bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300">
              Cancelar
            </button>
            <button
              type="button"
              onClick={subir}
              disabled={enviando || items.length === 0}
              className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {enviando ? "Enviando…" : `Subir ${items.length || ""} ${items.length === 1 ? "video" : "videos"}`}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default SubidaPorTanda;
