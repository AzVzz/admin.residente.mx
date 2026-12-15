import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { FaPlus, FaEdit, FaTrash, FaCheck, FaLock } from "react-icons/fa";
import { useAuth } from "../../../Context";
import {
  paquetesAdminGet,
  paqueteCrear,
  paqueteEditar,
  paqueteEliminar,
} from "../../../api/videoPaquetesApi";
import { obtenerSubida } from "../../../api/subidasVideoStore";
import {
  CampoClave,
  Ventana,
  VentanaClavePrecios,
  dinero,
  useClavePrecios,
} from "./PreciosVentanas";
import TextoVentaPaquete from "./TextoVentaPaquete";
import PreviewPaquete from "./PreviewPaquete";

const FORM_VACIO = {
  titulo: "",
  descripcion: "",
  precio: "",
  clavePrecio: "",
  activo: true,
  videoIds: [],
  gancho: "",
  descripcionVenta: "",
  previewVideoId: null,
};

const tituloVideo = (v) => v.titulo?.trim() || "Video sin título";

/** Solo los videos con archivo en el servidor se pueden vender (no enlaces de Instagram). */
const esVendible = (v) => Boolean(v.archivo && String(v.archivo).trim());

const PaquetesVideos = ({ videos, tandaIds = [], onCambio }) => {
  const { token } = useAuth();
  const [paquetes, setPaquetes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [form, setForm] = useState(null); // null = cerrado; {id?, ...} = abierto
  const [guardando, setGuardando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const { claveLista, setClaveLista } = useClavePrecios();
  const [ventanaClave, setVentanaClave] = useState(false);
  const [ventanaPrecio, setVentanaPrecio] = useState(null); // {paquete, precio, clave}
  const [errorVentana, setErrorVentana] = useState(null);
  const [guardandoVentana, setGuardandoVentana] = useState(false);

  const abrirVentanaClave = () => setVentanaClave(true);

  const abrirVentanaPrecio = (p) => {
    if (!claveLista) return abrirVentanaClave();
    setErrorVentana(null);
    setVentanaPrecio({ paquete: p, precio: String(p.precio), clave: "" });
  };

  const guardarPrecio = async (e) => {
    e.preventDefault();
    setErrorVentana(null);
    const { paquete, precio, clave } = ventanaPrecio;
    if (!(Number(precio) >= 10)) return setErrorVentana("El precio debe ser de al menos $10 MXN.");
    if (Number(precio) === Number(paquete.precio)) return setErrorVentana("Es el mismo precio que ya tiene.");
    if (!clave) return setErrorVentana("Escribe la contraseña de precios.");
    try {
      setGuardandoVentana(true);
      const guardado = await paqueteEditar(token, paquete.id, {
        titulo: paquete.titulo,
        descripcion: paquete.descripcion,
        activo: paquete.activo,
        precio: Number(precio),
        clavePrecio: clave,
      });
      setVentanaPrecio(null);
      setAviso(guardado.aviso || `Precio de «${guardado.titulo}» actualizado a ${dinero(guardado.precio)}.`);
      await cargar();
      onCambio?.();
    } catch (err) {
      setErrorVentana(err.message);
    } finally {
      setGuardandoVentana(false);
    }
  };

  const cargar = async () => {
    try {
      setCargando(true);
      setPaquetes(await paquetesAdminGet(token));
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Videos de la última tanda subida (ya terminados en el servidor).
  const idsTanda = useMemo(
    () =>
      tandaIds
        .map((u) => obtenerSubida(u)?.video?.id)
        .filter(Boolean)
        .map(Number),
    [tandaIds, videos],
  );

  const vendibles = useMemo(
    () =>
      videos
        .filter(esVendible)
        .filter((v) => tituloVideo(v).toLowerCase().includes(busqueda.toLowerCase())),
    [videos, busqueda],
  );

  // Videos inside any package are private, so they cannot be a preview.
  const idsEnPaquetes = useMemo(
    () => new Set(paquetes.flatMap((p) => p.videos.map((v) => Number(v.id)))),
    [paquetes],
  );

  // Un video solo puede estar en los paquetes que se elijan; mostramos en cuáles ya está.
  const paquetesPorVideo = useMemo(() => {
    const mapa = new Map();
    paquetes.forEach((p) =>
      p.videos.forEach((v) => mapa.set(v.id, [...(mapa.get(v.id) || []), p.titulo])),
    );
    return mapa;
  }, [paquetes]);

  const abrirNuevo = () => {
    // El precio de un paquete nuevo también pide la contraseña: primero hay que definirla.
    if (claveLista === false) return abrirVentanaClave();
    setError(null);
    setForm({ ...FORM_VACIO });
  };

  const abrirEditar = (p) => {
    setError(null);
    setForm({
      id: p.id,
      titulo: p.titulo,
      descripcion: p.descripcion,
      precio: String(p.precio),
      activo: p.activo,
      videoIds: p.videos.map((v) => v.id),
      gancho: p.gancho || "",
      descripcionVenta: (p.puntos_venta || []).join(" "),
      previewVideoId: p.preview_video_id || null,
    });
  };

  const alternarVideo = (id) =>
    setForm((f) => ({
      ...f,
      videoIds: f.videoIds.includes(id)
        ? f.videoIds.filter((v) => v !== id)
        : [...f.videoIds, id],
    }));

  const guardar = async (e) => {
    e.preventDefault();
    setError(null);
    setAviso(null);
    if (!form.titulo.trim()) return setError("Ponle un título al paquete.");
    if (!(Number(form.precio) >= 10)) return setError("El precio debe ser de al menos $10 MXN.");
    if (!form.id && !form.clavePrecio) return setError("Escribe la contraseña de precios.");
    if (form.videoIds.length === 0) return setError("Elige al menos un video.");
    if (form.previewVideoId && form.videoIds.map(Number).includes(form.previewVideoId)) {
      return setError("El video preview no puede ir dentro del paquete: ahí se vuelve privado.");
    }

    const datos = {
      titulo: form.titulo.trim(),
      descripcion: form.descripcion.trim(),
      precio: Number(form.precio),
      activo: form.activo,
      videoIds: form.videoIds,
      gancho: form.gancho.trim(),
      puntos_venta: form.descripcionVenta.trim() ? [form.descripcionVenta.trim()] : [],
      preview_video_id: form.previewVideoId || null,
      // Al editar el precio no cambia aquí (se cambia con «Cambiar precio»).
      ...(form.id ? {} : { clavePrecio: form.clavePrecio }),
    };
    try {
      setGuardando(true);
      const guardado = form.id
        ? await paqueteEditar(token, form.id, datos)
        : await paqueteCrear(token, datos);
      setAviso(guardado.aviso || `Paquete «${guardado.titulo}» guardado.`);
      setForm(null);
      await cargar();
      onCambio?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const borrar = async (p) => {
    if (!window.confirm(`¿Borrar el paquete «${p.titulo}»? Los videos volverán a ser públicos.`)) return;
    try {
      await paqueteEliminar(token, p.id);
      setAviso("Paquete borrado.");
      await cargar();
      onCambio?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const alternarActivo = async (p) => {
    try {
      await paqueteEditar(token, p.id, {
        titulo: p.titulo,
        descripcion: p.descripcion,
        precio: p.precio,
        activo: !p.activo,
      });
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  if (cargando) return <p className="py-10 text-center text-gray-600">Cargando paquetes…</p>;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-gray-600">
          Agrupa videos y véndelos como paquete. Al entrar a un paquete, el video deja de ser
          público y solo lo ven quienes compren (los clientes B2B lo siguen viendo gratis).
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={abrirVentanaClave}
            className="inline-flex items-center rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-200"
          >
            <FaLock className="mr-2 h-3.5 w-3.5" />
            {claveLista ? "Cambiar contraseña de precios" : "Definir contraseña de precios"}
          </button>
          <button
            type="button"
            onClick={abrirNuevo}
            className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            <FaPlus className="mr-2 h-4 w-4" />
            Nuevo paquete
          </button>
        </div>
      </div>

      {claveLista === false && (
        <div className="mb-4 border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Aún no hay contraseña de precios. Defínela para poder fijar o cambiar el precio de los paquetes.
        </div>
      )}

      {error && <div className="mb-4 border border-red-200 bg-red-50 p-4 text-red-800">{error}</div>}
      {aviso && <div className="mb-4 border border-green-200 bg-green-50 p-4 text-green-800">{aviso}</div>}

      {paquetes.length === 0 ? (
        <div className="bg-white px-6 py-14 text-center shadow-sm">
          <h3 className="text-lg font-medium text-gray-900">Aún no hay paquetes</h3>
          <p className="mt-1 text-sm text-gray-500">Crea el primero con los videos que quieras vender juntos.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {paquetes.map((p) => (
            <article key={p.id} className="flex gap-4 bg-white p-4 shadow-sm">
              <div className="aspect-video w-44 shrink-0 self-start overflow-hidden rounded-lg bg-neutral-900">
                {p.imagen && (
                  <img
                    src={p.imagen}
                    alt=""
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold leading-tight text-gray-900">{p.titulo}</h3>
                  <span
                    className={`shrink-0 px-2 py-0.5 text-[11px] font-semibold ${
                      p.activo ? "bg-green-600 text-white" : "bg-red-600 text-white"
                    }`}
                  >
                    {p.activo ? "En venta" : "Oculto"}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-2xl font-bold leading-none text-gray-900">{dinero(p.precio)}</span>
                  <button
                    type="button"
                    onClick={() => abrirVentanaPrecio(p)}
                    className="inline-flex items-center rounded-md bg-yellow-100 px-2 py-1 text-xs font-semibold text-yellow-900 hover:bg-yellow-200"
                    title="Cambiar precio (pide contraseña)"
                  >
                    <FaLock className="mr-1 h-3 w-3" />
                    Cambiar precio
                  </button>
                </div>
                <p className="mt-1 text-sm text-gray-700">
                  {p.total_videos} {p.total_videos === 1 ? "video" : "videos"}
                </p>
                <p className="text-xs text-gray-500">
                  {p.ventas} {p.ventas === 1 ? "venta" : "ventas"} · {dinero(p.ingresos)}
                </p>
                {!p.gancho && (
                  <p className="mt-1 text-xs font-medium text-amber-700">
                    Sin texto de venta: edítalo para que la tarjeta de /b2b convenza.
                  </p>
                )}
                {!p.stripe_listo && (
                  <p className="mt-1 text-xs font-medium text-amber-700">
                    Sin precio en Stripe: guarda de nuevo para reintentar.
                  </p>
                )}
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => abrirEditar(p)}
                    className="rounded-md bg-blue-100 px-3 py-1.5 text-sm text-blue-700 hover:bg-blue-200"
                    title="Editar"
                  >
                    <FaEdit />
                  </button>
                  <button
                    type="button"
                    onClick={() => alternarActivo(p)}
                    className="rounded-md bg-gray-100 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-200"
                  >
                    {p.activo ? "Ocultar" : "Poner en venta"}
                  </button>
                  <button
                    type="button"
                    onClick={() => borrar(p)}
                    className="rounded-md bg-red-100 px-3 py-1.5 text-sm text-red-700 hover:bg-red-200"
                    title="Borrar"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {form &&
        createPortal(
        <div className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-8">
          <form onSubmit={guardar} className="w-full max-w-3xl bg-white p-6 shadow-lg">
            <h3 className="text-lg font-bold text-gray-900">
              {form.id ? "Editar paquete" : "Nuevo paquete"}
            </h3>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              <label className="md:col-span-2">
                <span className="text-sm font-medium text-gray-700">Título</span>
                <input
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  className="mt-1 w-full border border-gray-300 px-3 py-2"
                  placeholder="Paquete 1 · Cocina regia"
                  maxLength={150}
                />
              </label>
              {form.id ? (
                <div>
                  <span className="text-sm font-medium text-gray-700">Precio (MXN)</span>
                  <p className="mt-1 border border-gray-200 bg-gray-50 px-3 py-2 font-bold text-gray-900">
                    {dinero(form.precio)}
                  </p>
                  <span className="mt-1 block text-xs text-gray-500">
                    Se cambia con «Cambiar precio» en la tarjeta.
                  </span>
                </div>
              ) : (
                <label>
                  <span className="text-sm font-medium text-gray-700">Precio (MXN)</span>
                  <input
                    type="number"
                    min="10"
                    step="1"
                    value={form.precio}
                    onChange={(e) => setForm({ ...form, precio: e.target.value })}
                    className="mt-1 w-full border border-gray-300 px-3 py-2"
                    placeholder="499"
                  />
                </label>
              )}
            </div>
            {!form.id && (
              <div className="mt-3 max-w-xs">
                <CampoClave
                  etiqueta="Contraseña de precios"
                  value={form.clavePrecio}
                  onChange={(v) => setForm({ ...form, clavePrecio: v })}
                  ayuda="Necesaria para fijar el precio de un paquete nuevo."
                />
              </div>
            )}
            <label className="mt-4 block">
              <span className="text-sm font-medium text-gray-700">Descripción</span>
              <textarea
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                rows={3}
                className="mt-1 w-full border border-gray-300 px-3 py-2"
              />
            </label>
            <label className="mt-3 inline-flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.activo}
                onChange={(e) => setForm({ ...form, activo: e.target.checked })}
              />
              En venta
            </label>

            <TextoVentaPaquete form={form} setForm={setForm} />
            <PreviewPaquete
              form={form}
              setForm={setForm}
              videos={videos}
              idsEnPaquetes={idsEnPaquetes}
              onCambio={onCambio}
            />

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-medium text-gray-900">
                Videos del paquete ({form.videoIds.length})
              </h4>
              <div className="flex flex-wrap items-center gap-2">
                {idsTanda.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        videoIds: [...new Set([...f.videoIds, ...idsTanda])],
                      }))
                    }
                    className="rounded-md bg-amber-100 px-3 py-1.5 text-sm text-amber-800 hover:bg-amber-200"
                  >
                    Agregar los {idsTanda.length} de la última tanda
                  </button>
                )}
                <input
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar video…"
                  className="border border-gray-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <div className="mt-3 grid max-h-[40vh] grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4 md:grid-cols-5">
              {vendibles.map((v) => {
                const elegido = form.videoIds.includes(v.id);
                const enOtros = (paquetesPorVideo.get(v.id) || []).filter(
                  (t) => !form.id || !paquetes.find((p) => p.id === form.id)?.videos.some((x) => x.id === v.id) || t !== form.titulo,
                );
                return (
                  <button
                    type="button"
                    key={v.id}
                    onClick={() => alternarVideo(v.id)}
                    className={`relative text-left ${elegido ? "ring-4 ring-blue-500" : "ring-1 ring-gray-200"}`}
                  >
                    <div className="aspect-video w-full overflow-hidden bg-neutral-900">
                      <img
                        src={v.imagen}
                        alt=""
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.target.style.display = "none";
                        }}
                      />
                    </div>
                    {elegido && (
                      <span className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white">
                        <FaCheck className="h-3 w-3" />
                      </span>
                    )}
                    {enOtros.length > 0 && (
                      <span className="absolute left-1 top-1 bg-amber-500 px-1 text-[10px] font-semibold text-black">
                        En paquete
                      </span>
                    )}
                    <p className="line-clamp-2 p-1 text-[12px] leading-tight text-gray-800">
                      {tituloVideo(v)}
                    </p>
                  </button>
                );
              })}
              {vendibles.length === 0 && (
                <p className="col-span-full text-sm text-gray-500">No hay videos con archivo en el servidor.</p>
              )}
            </div>

            {error && <div className="mt-4 border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setForm(null)}
                className="rounded-md bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {guardando ? "Guardando…" : "Guardar paquete"}
              </button>
            </div>
          </form>
        </div>,
        document.body,
      )}

      {ventanaClave && (
        <VentanaClavePrecios
          claveLista={claveLista}
          onCerrar={() => setVentanaClave(false)}
          onGuardada={(eraCambio) => {
            setClaveLista(true);
            setVentanaClave(false);
            setAviso(eraCambio ? "Contraseña de precios actualizada." : "Contraseña de precios definida.");
          }}
        />
      )}

      {ventanaPrecio && (
        <Ventana
          titulo={`Cambiar precio · ${ventanaPrecio.paquete.titulo}`}
          onCerrar={() => setVentanaPrecio(null)}
          onSubmit={guardarPrecio}
          error={errorVentana}
          guardando={guardandoVentana}
          textoGuardar="Guardar precio"
        >
          <p className="text-sm text-gray-600">
            Precio actual: <strong>{dinero(ventanaPrecio.paquete.precio)}</strong>
          </p>
          <label className="block">
            <span className="text-sm font-medium text-gray-700">Nuevo precio (MXN)</span>
            <input
              type="number"
              min="10"
              step="1"
              value={ventanaPrecio.precio}
              onChange={(e) => setVentanaPrecio({ ...ventanaPrecio, precio: e.target.value })}
              className="mt-1 w-full border border-gray-300 px-3 py-2"
              autoFocus
            />
          </label>
          <CampoClave
            etiqueta="Contraseña de precios"
            value={ventanaPrecio.clave}
            onChange={(v) => setVentanaPrecio({ ...ventanaPrecio, clave: v })}
          />
        </Ventana>
      )}
    </div>
  );
};

export default PaquetesVideos;
