// Piezas compartidas para fijar precios de paquetes: ventanas, contraseña de precios
// y el control de precio que se ve en cada grupo del dashboard de videos.
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaLock } from "react-icons/fa";
import { useAuth } from "../../../Context";
import {
  clavePreciosEstado,
  clavePreciosGuardar,
  paqueteCrear,
  paqueteEditar,
} from "../../../api/videoPaquetesApi";
import { grupoEditar } from "../../../api/videoGruposApi";

export const dinero = (n) =>
  Number(n || 0).toLocaleString("es-MX", { style: "currency", currency: "MXN" });

/** Contraseña aleatoria legible (sin caracteres que se confunden: 0/O, 1/l/I). */
export const generarClave = () => {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint32Array(14));
  return Array.from(bytes, (b) => abc[b % abc.length]).join("");
};

const normalizar = (t) =>
  String(t || "")
    .replace(/®/g, "")
    .trim()
    .toLowerCase();

/** Paquete que le corresponde a un grupo: el ligado, o el que se llame igual. */
export const paqueteDeGrupo = (grupo, paquetes) =>
  paquetes.find((p) => p.id === grupo.paquete_id) ||
  paquetes.find((p) => normalizar(p.titulo) === normalizar(grupo.titulo)) ||
  null;

/** Ventana flotante simple (en portal para quedar encima del header). */
export const Ventana = ({ titulo, onCerrar, onSubmit, children, error, guardando, textoGuardar }) =>
  createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 px-4 py-8">
      <form onSubmit={onSubmit} className="w-full max-w-md bg-white p-6 shadow-lg">
        <h3 className="text-lg font-bold text-gray-900">{titulo}</h3>
        <div className="mt-4 space-y-3">{children}</div>
        {error && (
          <div className="mt-4 border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-md bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando}
            className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {guardando ? "Guardando…" : textoGuardar}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );

export const CampoClave = ({ etiqueta, value, onChange, autoFocus, ayuda }) => (
  <label className="block">
    <span className="text-sm font-medium text-gray-700">{etiqueta}</span>
    <input
      type="password"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      autoComplete="new-password"
      autoFocus={autoFocus}
      className="mt-1 w-full border border-gray-300 px-3 py-2"
    />
    {ayuda && <span className="mt-1 block text-xs text-gray-500">{ayuda}</span>}
  </label>
);

/** Estado de la contraseña de precios: null = cargando, true/false = definida o no. */
export function useClavePrecios() {
  const { token } = useAuth();
  const [claveLista, setClaveLista] = useState(null);
  const recargar = useCallback(async () => {
    try {
      setClaveLista((await clavePreciosEstado(token)).configurada);
    } catch {
      setClaveLista(null);
    }
  }, [token]);
  useEffect(() => {
    recargar();
  }, [recargar]);
  return { claveLista, setClaveLista, recargar };
}

/** Definir (primera vez) o cambiar la contraseña de precios. */
export const VentanaClavePrecios = ({ claveLista, onCerrar, onGuardada }) => {
  const { token } = useAuth();
  const [f, setF] = useState({ actual: "", nueva: "", repetir: "", generada: false });
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const guardar = async (e) => {
    e.preventDefault();
    setError(null);
    if (f.nueva.length < 6) return setError("Usa al menos 6 caracteres.");
    if (f.nueva !== f.repetir) return setError("Las contraseñas no coinciden.");
    try {
      setGuardando(true);
      await clavePreciosGuardar(token, {
        nueva: f.nueva,
        ...(claveLista ? { actual: f.actual } : {}),
      });
      onGuardada(Boolean(claveLista));
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Ventana
      titulo={claveLista ? "Cambiar contraseña de precios" : "Definir contraseña de precios"}
      onCerrar={onCerrar}
      onSubmit={guardar}
      error={error}
      guardando={guardando}
      textoGuardar="Guardar contraseña"
    >
      <p className="text-sm text-gray-600">
        Esta contraseña se pide cada vez que se fija o cambia un precio. Es distinta de la de tu
        cuenta.
      </p>
      {claveLista && (
        <CampoClave
          etiqueta="Contraseña actual"
          value={f.actual}
          onChange={(v) => setF({ ...f, actual: v })}
          autoFocus
        />
      )}
      {f.generada ? (
        <div className="border border-green-300 bg-green-50 p-3">
          <p className="text-xs font-semibold uppercase text-green-800">Contraseña generada</p>
          <div className="mt-1 flex items-center gap-2">
            <code className="flex-1 select-all break-all bg-white px-2 py-1.5 text-base font-bold tracking-wider text-gray-900">
              {f.nueva}
            </code>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(f.nueva)}
              className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
            >
              Copiar
            </button>
          </div>
          <p className="mt-2 text-xs text-green-900">
            Guárdala ahora (en tu gestor de contraseñas): no se vuelve a mostrar.
          </p>
          <button
            type="button"
            onClick={() => setF({ ...f, nueva: "", repetir: "", generada: false })}
            className="mt-2 text-xs font-medium text-gray-700 underline"
          >
            Mejor escribir la mía
          </button>
        </div>
      ) : (
        <>
          <CampoClave
            etiqueta="Nueva contraseña"
            value={f.nueva}
            onChange={(v) => setF({ ...f, nueva: v })}
            autoFocus={!claveLista}
            ayuda="Mínimo 6 caracteres."
          />
          <CampoClave
            etiqueta="Repite la nueva contraseña"
            value={f.repetir}
            onChange={(v) => setF({ ...f, repetir: v })}
          />
          <button
            type="button"
            onClick={() => {
              const nueva = generarClave();
              setF({ ...f, nueva, repetir: nueva, generada: true });
            }}
            className="text-sm font-medium text-blue-700 underline"
          >
            Generar una contraseña segura
          </button>
        </>
      )}
    </Ventana>
  );
};

/**
 * Precio de un grupo, en el propio dashboard: un campo que solo se lee y, para
 * modificarlo (o fijarlo la primera vez), pide la contraseña de precios.
 * El precio vive en el paquete de pago ligado al grupo; si aún no hay paquete,
 * al fijar el precio se crea con los videos del grupo.
 */
export const PrecioGrupo = ({ grupo, paquete, claveLista, onNecesitaClave, onCambio, onAviso }) => {
  const { token } = useAuth();
  const [abierta, setAbierta] = useState(false);
  const [f, setF] = useState({ precio: "", clave: "" });
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const abrir = () => {
    if (!claveLista) return onNecesitaClave();
    setError(null);
    setF({ precio: paquete ? String(paquete.precio) : "", clave: "" });
    setAbierta(true);
  };

  const guardar = async (e) => {
    e.preventDefault();
    setError(null);
    const precio = Number(f.precio);
    if (!(precio >= 10)) return setError("El precio debe ser de al menos $10 MXN.");
    if (paquete && precio === Number(paquete.precio)) return setError("Es el mismo precio que ya tiene.");
    if (!f.clave) return setError("Escribe la contraseña de precios.");
    try {
      setGuardando(true);
      if (paquete) {
        const g = await paqueteEditar(token, paquete.id, {
          titulo: paquete.titulo,
          descripcion: paquete.descripcion,
          activo: paquete.activo,
          precio,
          clavePrecio: f.clave,
        });
        onAviso(g.aviso || `Precio actualizado a ${dinero(g.precio)} (ya está en Stripe).`);
      } else {
        const nuevo = await paqueteCrear(token, {
          titulo: grupo.titulo + (grupo.registrada ? "®" : ""),
          descripcion: "",
          precio,
          activo: true,
          videoIds: grupo.video_ids,
          clavePrecio: f.clave,
        });
        await grupoEditar(token, grupo.id, { paquete_id: nuevo.id });
        onAviso(nuevo.aviso || `Precio fijado en ${dinero(nuevo.precio)}: el paquete ya está en la tienda.`);
      }
      setAbierta(false);
      await onCambio();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-gray-700">Precio</span>
        <div className="flex items-center border border-gray-300 bg-gray-50">
          <span className="pl-2.5 text-sm text-gray-500">$</span>
          <input
            readOnly
            tabIndex={-1}
            value={paquete ? Number(paquete.precio).toLocaleString("es-MX") : ""}
            placeholder="Sin precio"
            aria-label={`Precio de ${grupo.titulo}`}
            className="w-24 cursor-default bg-transparent px-1.5 py-1.5 text-sm font-bold text-gray-900 outline-none placeholder:font-normal placeholder:text-gray-400"
          />
          <FaLock className="mr-2 h-3 w-3 text-gray-400" aria-hidden="true" />
        </div>
        <button
          type="button"
          onClick={abrir}
          className="rounded-md bg-yellow-100 px-2.5 py-1.5 text-xs font-semibold text-yellow-900 hover:bg-yellow-200"
          title="Pide la contraseña de precios"
        >
          {paquete ? "Modificar" : "Definir precio"}
        </button>
      </div>

      {abierta && (
        <Ventana
          titulo={paquete ? `Modificar precio · ${grupo.titulo}` : `Definir precio · ${grupo.titulo}`}
          onCerrar={() => setAbierta(false)}
          onSubmit={guardar}
          error={error}
          guardando={guardando}
          textoGuardar="Guardar precio"
        >
          {paquete ? (
            <p className="text-sm text-gray-600">
              Precio actual: <strong>{dinero(paquete.precio)}</strong>. Se actualiza también en Stripe.
            </p>
          ) : (
            <p className="text-sm text-gray-600">
              Al fijar un precio, estos {grupo.video_ids.length} videos se venden como paquete en la
              tienda. Los clientes B2B los siguen viendo gratis.
            </p>
          )}
          <label className="block">
            <span className="text-sm font-medium text-gray-700">
              {paquete ? "Nuevo precio (MXN)" : "Precio (MXN)"}
            </span>
            <input
              type="number"
              min="10"
              step="1"
              value={f.precio}
              onChange={(e) => setF({ ...f, precio: e.target.value })}
              className="mt-1 w-full border border-gray-300 px-3 py-2"
              placeholder="499"
              autoFocus
            />
          </label>
          <CampoClave
            etiqueta="Contraseña de precios"
            value={f.clave}
            onChange={(v) => setF({ ...f, clave: v })}
          />
        </Ventana>
      )}
    </>
  );
};
