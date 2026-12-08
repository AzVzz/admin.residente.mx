import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../Context";
import { notasTodasGet } from "../api/notasCompletasGet";
import { SUR_DE_TEXAS_BASE, ETIQUETA_SUR_DE_TEXAS } from "./SurDeTexasLayout";

/** etiquetas puede venir como arreglo o como texto JSON. */
const etiquetasDe = (nota) => {
  const e = nota?.etiquetas;
  if (Array.isArray(e)) return e;
  if (typeof e === "string") {
    try {
      const p = JSON.parse(e);
      return Array.isArray(p) ? p : [];
    } catch {
      return [];
    }
  }
  return [];
};

const esSurDeTexas = (nota) =>
  etiquetasDe(nota).some((t) => String(t).trim().toLowerCase() === ETIQUETA_SUR_DE_TEXAS);

const ESTADOS = {
  publicada: "bg-green-100 text-green-800",
  borrador: "bg-gray-200 text-gray-700",
  programada: "bg-amber-100 text-amber-800",
};

/** Notas de Residente con la etiqueta "sur de texas" (las de Viajes, que es donde caen). */
const ListaNotasSurDeTexas = () => {
  const { token } = useAuth();
  const [notas, setNotas] = useState(null);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    let vivo = true;
    notasTodasGet(token, 1, 500, "", { tipo_nota: "Viajes" })
      .then((data) => {
        if (!vivo) return;
        const lista = Array.isArray(data?.notas) ? data.notas : [];
        setNotas(lista.filter(esSurDeTexas));
      })
      .catch((err) => vivo && setError(err.status === 403 ? "No tienes permiso para ver las notas." : "No se pudieron cargar las notas."));
    return () => {
      vivo = false;
    };
  }, [token]);

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!notas || !q) return notas;
    return notas.filter((n) => String(n.titulo || "").toLowerCase().includes(q));
  }, [notas, busqueda]);

  if (error) return <p className="py-10 text-center text-sm text-red-600">{error}</p>;
  if (notas === null) return <p className="py-10 text-center text-sm text-gray-500">Cargando notas…</p>;

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
        Dashboard provisional: las notas se guardan como notas de Residente con la etiqueta «sur de texas».
      </div>
      <input
        type="search"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar por título…"
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {visibles.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-10 text-center text-sm text-gray-500">
          {notas.length === 0 ? "Todavía no hay notas de Sur de Texas." : "Ninguna nota coincide con la búsqueda."}
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {visibles.map((n) => {
            const estado = String(n.estatus || "").toLowerCase();
            return (
              <li key={n.id} className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-2">
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded bg-gray-100">
                  {n.imagen && <img src={n.imagen} alt="" className="h-full w-full object-cover" loading="lazy" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">{n.titulo || "Sin título"}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                    {estado && (
                      <span className={`rounded px-1.5 py-0.5 font-medium capitalize ${ESTADOS[estado] || "bg-gray-100 text-gray-700"}`}>
                        {estado}
                      </span>
                    )}
                    {n.fecha && <span>{n.fecha}</span>}
                    {n.autor && <span>· {n.autor}</span>}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  {estado === "publicada" && n.slug && (
                    <a
                      href={`https://residente.mx/notas/${encodeURIComponent(n.slug)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                    >
                      Ver
                    </a>
                  )}
                  <Link
                    to={`${SUR_DE_TEXAS_BASE}/notas/editar/${n.id}`}
                    className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    Editar
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default ListaNotasSurDeTexas;
