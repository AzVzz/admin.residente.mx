import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../Context";
import { urlApi } from "../../api/url";

const RAZONES = {
  sin_fondos: "Falta de fondos",
  banco: "Rechazo del banco",
  bloqueo: "Pago bloqueado, pedir otra tarjeta",
  no_permitida: "Tarjeta no permitida, pedir otra",
  vencida: "Tarjeta vencida, pedir otra",
};
const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const fecha = (v) =>
  new Date(v).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Monterrey" });
const hora = (v) =>
  new Date(v).toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "America/Monterrey" });
const dinero = (centavos) => `$${(centavos / 100).toLocaleString("es-MX", { minimumFractionDigits: 2 })}`;
const mes = (clave) => `${MESES[Number(clave.slice(5, 7)) - 1]} ${clave.slice(0, 4)}`;

const Celda = ({ children, sub }) => (
  <td className="px-4 py-3 align-top text-gray-800">
    {children}
    {sub && <span className="block text-xs text-gray-500">{sub}</span>}
  </td>
);

// Correos que se le mandan al cliente cuando falla su cobro: los que siguen y los que ya salieron.
const CorreosCobranza = () => {
  const { token } = useAuth();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");
  const [oculto, setOculto] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [vista, setVista] = useState("proximos");

  const cargar = useCallback(
    async (actualizar = false) => {
      setCargando(true);
      setError("");
      try {
        const res = await fetch(`${urlApi}api/stripe/aviso-fondos/pronostico${actualizar ? "?actualizar=1" : ""}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        // Mientras el servidor no tenga esta función, la sección no se muestra.
        if (res.status === 404) return setOculto(true);
        if (!res.ok) throw new Error();
        setDatos(await res.json());
      } catch {
        setError("No se pudieron cargar los correos de cobranza. Intenta actualizar.");
      } finally {
        setCargando(false);
      }
    },
    [token],
  );

  useEffect(() => {
    cargar();
  }, [cargar]);

  if (oculto) return null;
  const filas = datos?.[vista] || [];
  const pestanas = [
    ["proximos", "Próximos"],
    ["enviados", "Enviados"],
  ];

  return (
    <section className="mb-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Correos de cobranza</h2>
          <p className="mt-1 max-w-[640px] text-sm text-gray-600">
            Lo que le llega al cliente cuando no pasa su cobro. Si el cobro sí pasa ese día, el correo no se manda.
          </p>
        </div>
        <button
          onClick={() => cargar(true)}
          disabled={cargando}
          className="cursor-pointer rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
        >
          {cargando ? "Cargando…" : "Actualizar"}
        </button>
      </div>

      {datos && !datos.activos && vista === "proximos" && (
        <p className="mt-4 rounded-lg bg-[#fff200] px-4 py-3 text-sm text-black">
          <strong>Los avisos nuevos están apagados.</strong> Estos son los correos que saldrían al encenderlos.
        </p>
      )}
      {datos?.soloAlgunos > 0 && vista === "proximos" && (
        <p className="mt-4 rounded-lg bg-[#fff200] px-4 py-3 text-sm text-black">
          <strong>Avisos en prueba, encendidos solo para {datos.soloAlgunos} {datos.soloAlgunos === 1 ? "cliente" : "clientes"}.</strong> Los demás dicen "Apagado".
        </p>
      )}
      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

      {datos && (
        <>
          <div className="mt-4 flex gap-2">
            {pestanas.map(([clave, texto]) => (
              <button
                key={clave}
                onClick={() => setVista(clave)}
                aria-pressed={vista === clave}
                className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold ${vista === clave ? "bg-black text-white" : "bg-white text-gray-700 hover:bg-gray-100"}`}
              >
                {texto} ({datos[clave].length})
              </button>
            ))}
          </div>

          {filas.length === 0 ? (
            <p className="mt-3 rounded-lg bg-white px-4 py-8 text-center text-sm text-gray-600">
              {vista === "proximos" ? "No hay correos con fecha por ahora." : "No se ha enviado ninguno en los últimos 60 días."}
            </p>
          ) : (
            <div className="mt-3 overflow-auto rounded-lg bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-300 text-gray-600">
                  <tr>
                    <th className="px-4 py-2 font-semibold">Fecha</th>
                    <th className="px-4 py-2 font-semibold">Cliente</th>
                    {vista === "proximos" ? (
                      <>
                        <th className="px-4 py-2 font-semibold">Correo que le llegaría</th>
                        <th className="px-4 py-2 font-semibold">Mes que debe</th>
                      </>
                    ) : (
                      <th className="px-4 py-2 font-semibold">Resultado</th>
                    )}
                    <th className="px-4 py-2 font-semibold">Intento</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filas.map((f) => (
                    <tr key={f.id}>
                      <Celda sub={hora(f.fecha)}><span className="whitespace-nowrap font-semibold">{fecha(f.fecha)}</span></Celda>
                      <Celda sub={f.correo || "Sin correo registrado"}><span className="font-semibold">{f.restaurante || "Sin nombre"}</span></Celda>
                      {vista === "proximos" ? (
                        <>
                          <Celda sub={datos.soloAlgunos > 0 && !f.encendido ? "Apagado" : f.razon ? "Según su último intento" : null}>{RAZONES[f.razon] || "Depende de por qué falle"}</Celda>
                          <Celda sub={dinero(f.monto)}>{mes(f.mes)}</Celda>
                        </>
                      ) : (
                        <Celda>{f.fallo ? <span className="font-semibold text-red-700">No se pudo enviar</span> : <span className="font-semibold text-green-700">Enviado</span>}</Celda>
                      )}
                      <Celda><span className="whitespace-nowrap">{f.intento ? `${f.intento} de 9` : "—"}</span></Celda>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {vista === "proximos" && datos.sinCorreo > 0 && (
            <p className="mt-2 text-xs text-gray-600">
              {datos.sinCorreo === 1 ? "Hay 1 cobro más" : `Hay ${datos.sinCorreo} cobros más`} con fecha, pero ese intento no lleva correo al cliente (solo el 1, 2, 5, 7 y 9).
            </p>
          )}
        </>
      )}
    </section>
  );
};

export default CorreosCobranza;
