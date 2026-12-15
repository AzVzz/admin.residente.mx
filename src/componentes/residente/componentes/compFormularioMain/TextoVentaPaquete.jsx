import { useState } from "react";

// Lengths that still fit the /b2b card without being cut.
const TITULO_IDEAL = 90;
const DESCRIPCION_IDEAL = 170;

const EJEMPLOS = [
  {
    gancho: "¿Tus costos suben, tus clientes gastan menos y no sabes por dónde empezar?",
    descripcion:
      "15 videos con las 12 fuerzas que hoy presionan a los restaurantes, para que detectes cuáles te están pegando a ti antes de que te cuesten el año.",
  },
  {
    gancho: "¿Qué va a pedir tu cliente en 2027?",
    descripcion:
      "5 tendencias del consumidor rumbo a 2030 en menús, bebidas y nuevos formatos, para decidir tu próximo concepto antes que tu competencia.",
  },
];

const Contador = ({ texto, ideal }) => (
  <span className={`text-xs ${texto.length > ideal ? "font-semibold text-amber-700" : "text-gray-400"}`}>
    {texto.length}/{ideal}
    {texto.length > ideal && " · muy largo, puede cortarse"}
  </span>
);

/** Guided sales copy (big title + short description) for the package card in /b2b, with a live preview. */
const TextoVentaPaquete = ({ form, setForm }) => {
  const [verEjemplos, setVerEjemplos] = useState(false);

  return (
    <section className="mt-6 border-t border-gray-200 pt-5">
      <h4 className="font-bold text-gray-900">Texto de venta</h4>
      <p className="mt-1 text-sm text-gray-600">
        Es lo que lee el restaurantero en la tarjeta del paquete en <strong>/b2b</strong>, junto al precio.
        Su trabajo es que diga «esto es para mí» en 5 segundos.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div>
          <label className="block">
            <span className="text-sm font-medium text-gray-700">1. Título grande</span>
            <span className="mt-0.5 block text-xs text-gray-500">
              Mejor como pregunta: algo que el dueño de un restaurante se pregunta hoy y que este paquete le responde.
              Habla de <strong>su problema</strong>, no del video. Empieza con «¿Por qué…?», «¿Qué…?» o «¿Tus…?».
            </span>
            <input
              value={form.gancho}
              onChange={(e) => setForm({ ...form, gancho: e.target.value })}
              className="mt-1.5 w-full border border-gray-300 px-3 py-2"
              placeholder="¿Por qué un cliente no regresa aunque la comida esté buena?"
              maxLength={200}
            />
            <Contador texto={form.gancho} ideal={TITULO_IDEAL} />
          </label>

          <label className="mt-4 block">
            <span className="text-sm font-medium text-gray-700">2. Descripción</span>
            <span className="mt-0.5 block text-xs text-gray-500">
              Una o dos frases: <strong>qué incluye</strong> (cuántos videos, de qué temas) y <strong>qué gana</strong> el
              cliente (qué va a poder decidir o evitar). Números concretos venden más que «el mejor» o «increíble».
            </span>
            <textarea
              value={form.descripcionVenta}
              onChange={(e) => setForm({ ...form, descripcionVenta: e.target.value })}
              rows={3}
              className="mt-1.5 w-full border border-gray-300 px-3 py-2"
              placeholder="Ej. «15 videos con las 12 fuerzas que hoy presionan a los restaurantes, para que detectes cuáles te están pegando a ti.»"
              maxLength={300}
            />
            <Contador texto={form.descripcionVenta} ideal={DESCRIPCION_IDEAL} />
          </label>

          <button
            type="button"
            onClick={() => setVerEjemplos((v) => !v)}
            className="mt-3 block text-sm font-medium text-blue-700 hover:underline"
          >
            {verEjemplos ? "Ocultar ejemplos" : "Ver ejemplos que ya funcionan"}
          </button>
          {verEjemplos && (
            <div className="mt-2 space-y-3">
              {EJEMPLOS.map((ej) => (
                <div key={ej.gancho} className="border border-gray-200 bg-gray-50 p-3 text-sm">
                  <p className="font-semibold text-gray-900">{ej.gancho}</p>
                  <p className="mt-1 text-gray-700">{ej.descripcion}</p>
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, gancho: ej.gancho, descripcionVenta: ej.descripcion }))}
                    className="mt-2 text-xs font-medium text-blue-700 hover:underline"
                  >
                    Usar como base
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <span className="text-sm font-medium text-gray-700">Así se verá</span>
          <div className="mt-1.5 rounded-lg border border-gray-200 bg-white p-3 text-right shadow-sm">
            <p className="text-[20px] font-bold leading-[1.08] text-black">
              {form.gancho || "Tu título aparece aquí"}
            </p>
            <p className="mt-2 text-[15px] leading-[1.05] tracking-[-0.03em] text-black">
              {form.descripcionVenta || "Tu descripción aparece aquí."}
            </p>
            <p className="mt-3 border-t border-black/10 pt-2 text-[15px] font-bold leading-none tracking-[-0.05em] text-black">
              {form.precio ? `$${Number(form.precio).toLocaleString("es-MX")} MXN` : "$0 MXN"}
            </p>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            Si lo dejas vacío, la tarjeta muestra el título de cada video como antes.
          </p>
        </div>
      </div>
    </section>
  );
};

export default TextoVentaPaquete;
