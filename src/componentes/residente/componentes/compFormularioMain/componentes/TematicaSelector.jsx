import React, { useState, useEffect } from "react";
import { useFormContext, Controller } from "react-hook-form";
import { useAuth } from "../../../../Context";
import {
  tematicasGet,
  tematicasActivasGet,
} from "../../../../../componentes/api/tematicasApi.js";

/**
 * Selector de temática de la Revista Digital.
 * - Checkbox por revista: poner la nota en su edición activa (tematica_id).
 *   Una nota va en UNA sola temática, así que marcar una revista quita la otra.
 * - Checkbox: marcarla como nota principal (grande) de esa edición.
 * - Select avanzado: elegir otra temática si hace falta.
 * medios: revistas que puede elegir la nota, p. ej. ["residente", "vivir-convivir"].
 */
const NOMBRE_REVISTA = {
  residente: "Revista Digital del main",
  "vivir-convivir": "Revista Digital de Vivir y Convivir",
};
const NOMBRE_CORTO = {
  residente: "Residente",
  "vivir-convivir": "Vivir y Convivir",
};

const TematicaSelector = ({ medios = ["residente"] }) => {
  const { control, watch, setValue } = useFormContext();
  const { token } = useAuth();
  const [tematicas, setTematicas] = useState({}); // { [medio]: tematica[] }
  const [activas, setActivas] = useState({}); // { [medio]: tematica | null }
  const [isLoading, setIsLoading] = useState(true);
  const [mostrarOtras, setMostrarOtras] = useState(false);
  const clave = medios.join(",");

  const tematicaId = String(watch("tematica_id") || "");

  useEffect(() => {
    let cancelado = false;
    (async () => {
      try {
        const resultados = await Promise.all(
          medios.map(async (medio) => {
            const [todas, vigentes] = await Promise.all([
              tematicasGet(token, medio).catch(() => []),
              tematicasActivasGet(medio).catch(() => []),
            ]);
            const lista = (Array.isArray(todas) ? todas : []).filter(
              (t) => (t.medio || "residente") === medio,
            );
            const vigente = Array.isArray(vigentes) && vigentes.length ? vigentes[0] : null;
            return [medio, lista, vigente];
          }),
        );
        if (cancelado) return;
        setTematicas(Object.fromEntries(resultados.map(([m, l]) => [m, l])));
        setActivas(Object.fromEntries(resultados.map(([m, , v]) => [m, v])));

        // Si la nota ya tiene una temática que no es ninguna edición activa, abrir el select.
        const tid = String(watch("tematica_id") || "");
        const esActiva = resultados.some(([, , v]) => v && String(v.id) === tid);
        if (tid && !esActiva) setMostrarOtras(true);
      } finally {
        if (!cancelado) setIsLoading(false);
      }
    })();
    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, clave]);

  const toggleRevista = (activa, checked) => {
    if (checked) {
      setValue("tematica_id", String(activa.id), { shouldDirty: true });
    } else {
      setValue("tematica_id", "", { shouldDirty: true });
    }
    setValue("revista_como_principal", false, { shouldDirty: true });
  };

  const hayActiva = medios.some((m) => activas[m]);
  const enAlgunaActiva = medios.some(
    (m) => activas[m] && String(activas[m].id) === tematicaId,
  );
  const varias = medios.length > 1;

  return (
    <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <p className="text-sm font-semibold text-gray-800">
        {!varias && medios[0] === "residente" ? "Revista Digital (main)" : "Revista Digital"}
      </p>

      {isLoading ? (
        <p className="text-xs text-gray-500">Cargando edición activa…</p>
      ) : !hayActiva ? (
        <p className="text-xs text-amber-700">
          No hay una edición de Revista Digital activa ahora. Créala o publícala
          en Temáticas para poder asignar notas aquí.
        </p>
      ) : (
        <>
          {medios.map((medio) => {
            const activa = activas[medio];
            if (!activa) return null;
            return (
              <label key={medio} className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 text-yellow-500"
                  checked={String(activa.id) === tematicaId}
                  onChange={(e) => toggleRevista(activa, e.target.checked)}
                />
                <span className="text-sm text-gray-700">
                  Mostrar en la <strong>{NOMBRE_REVISTA[medio]}</strong>
                  <span className="block text-xs text-gray-500 mt-0.5">
                    Edición activa: {activa.nombre}
                  </span>
                </span>
              </label>
            );
          })}

          {enAlgunaActiva && (
            <label className="flex items-start gap-2 cursor-pointer ml-6">
              <Controller
                name="revista_como_principal"
                control={control}
                defaultValue={false}
                render={({ field }) => (
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 text-yellow-500"
                    checked={Boolean(field.value)}
                    onChange={(e) => field.onChange(e.target.checked)}
                  />
                )}
              />
              <span className="text-sm text-gray-700">
                Usar como <strong>nota principal</strong> (la grande de la revista)
                <span className="block text-xs text-gray-500 mt-0.5">
                  Si no marcas esto, aparece en “Además”.
                </span>
              </span>
            </label>
          )}

          {varias && (
            <p className="text-xs text-gray-400">
              Una nota va en una sola revista a la vez.
            </p>
          )}
        </>
      )}

      <button
        type="button"
        className="text-xs text-gray-500 underline hover:text-gray-800"
        onClick={() => setMostrarOtras((v) => !v)}
      >
        {mostrarOtras ? "Ocultar otras temáticas" : "Elegir otra temática…"}
      </button>

      {mostrarOtras && (
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-gray-600">
            Temática
          </label>
          <Controller
            name="tematica_id"
            control={control}
            defaultValue=""
            render={({ field }) => {
              const opciones = (medio) =>
                (tematicas[medio] || []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nombre}
                    {activas[medio] && String(t.id) === String(activas[medio].id)
                      ? " (edición activa)"
                      : ""}
                    {t.estatus === "borrador" ? " (borrador)" : ""}
                  </option>
                ));
              return (
                <select
                  {...field}
                  value={field.value ?? ""}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-black"
                  disabled={isLoading}
                >
                  <option value="">Sin temática</option>
                  {varias
                    ? medios.map((medio) => (
                        <optgroup key={medio} label={NOMBRE_CORTO[medio]}>
                          {opciones(medio)}
                        </optgroup>
                      ))
                    : opciones(medios[0])}
                </select>
              );
            }}
          />
        </div>
      )}
    </div>
  );
};

export default TematicaSelector;
