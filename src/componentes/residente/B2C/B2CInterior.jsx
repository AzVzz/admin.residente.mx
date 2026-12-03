import React, { useEffect, useState } from "react";
import {
  HiOutlineBookOpen,
  HiOutlineUserGroup,
  HiOutlineFilm,
  HiOutlineAcademicCap,
  HiOutlineShieldCheck,
} from "react-icons/hi2";
import { urlApi } from "../../api/url";

const API_COMPRAS = `${urlApi}api/tienda-b2c/compras`;
// Compra de Etiqueta: la tienda de videos es el punto de venta.
const URL_TIENDA = "https://residente.mx/tienda-videos";

const B2CInterior = () => {
  // Después de pagar, Stripe regresa aquí con session_id: se verifica la compra y se entrega el video.
  const [vista, setVista] = useState("landing");
  const [compras, setCompras] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [errorCompra, setErrorCompra] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (params.get("payment_success") !== "true" || !sessionId) return;

    setVista("exito");
    setCargando(true);
    fetch(`${API_COMPRAS}?session_id=${encodeURIComponent(sessionId)}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "No pudimos confirmar tu compra.");
        setCompras(Array.isArray(data.compras) ? data.compras : []);
      })
      .catch((err) => setErrorCompra(err.message || "No pudimos confirmar tu compra."))
      .finally(() => setCargando(false));
    window.history.replaceState({}, "", window.location.pathname);
  }, []);

  if (vista === "exito") {
    return (
      <div className="px-4 py-10 max-w-[1080px] mx-auto">
        <h1 className="text-2xl font-bold mb-2 text-center">¡Gracias por tu compra!</h1>
        <p className="text-gray-600 text-center mb-6">Ya puedes ver el video.</p>
        {cargando ? (
          <p className="text-gray-500 text-center">Cargando tu contenido...</p>
        ) : errorCompra ? (
          <p className="text-red-600 text-center">{errorCompra}</p>
        ) : (
          <div className="space-y-6">
            {compras.map((c, i) => (
              <div key={i} className="space-y-3">
                <p className="font-bold">{c.titulo}</p>
                {c.tipo === "video" && c.archivo_url && (
                  <div className="relative w-full" style={{ paddingBottom: "56.25%", height: 0, overflow: "hidden", borderRadius: "12px" }}>
                    <iframe
                      src={c.archivo_url}
                      title={c.titulo}
                      className="absolute top-0 left-0 w-full h-full border-0"
                      allow="autoplay; fullscreen"
                    />
                  </div>
                )}
                {c.tipo === "pdf" && c.archivo_url && (
                  <a href={c.archivo_url} target="_blank" rel="noopener noreferrer" download className="inline-block py-2 px-4 bg-black text-white rounded-lg font-bold hover:bg-gray-800">
                    Descargar PDF
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="px-4 py-12 flex flex-col items-center justify-center min-h-[70vh] ">
      <div className="w-full max-w-3xl mb-10">
        <h1
          className="text-2xl md:text-3xl font-semibold text-center text-black leading-tight mb-4"
          style={{
            fontFamily:
              "NeueHaasGroteskDisplayW02Bold, NeueHaasGroteskDisplayPro55Roman, system-ui, Avenir, Helvetica, Arial, sans-serif",
          }}
        >
          <img
            src="https://residente.mx/fotos/fotos-estaticas/banners/Etiqueta%20restaurantera%20%281%29.png"
            alt="La Etiqueta Restaurantera"
            className="mx-auto h-auto max-w-xs md:max-w-sm"
          />
        </h1>
        <div className=" from-white p-8   mb-8 ">
          <p className="text-center mb-8 max-w-2xl mx-auto text-global text-lg md:text-xl leading-relaxed font-semibold text-black">
            Las reglas no escritas que determinan si tu cliente regresa… o no.
          </p>
          <ul className="space-y-4 text-black text-global list-none">
            {[
              {
                texto:
                  "El 80% de los restaurantes pierde clientes por detalles que nadie les enseñó a cuidar.",
                Icono: HiOutlineUserGroup,
              },
              {
                texto:
                  "Un restaurante no fracasa por su comida. Fracasa por la experiencia.",
                Icono: HiOutlineAcademicCap,
              },
              {
                texto:
                  "La temperatura, el volumen de la música, el lenguaje del mesero, la claridad en la cuenta, el manejo de una queja, el baño.",
                Icono: HiOutlineFilm,
              },
              {
                texto:
                  "Hay reglas que no están escritas en ningún manual… pero que el cliente sí juzga.",
                Icono: HiOutlineBookOpen,
              },
              {
                texto:
                  "Este video es una guía clara, directa y profesional sobre La Etiqueta Restaurantera: los estándares invisibles que hacen que un comensal vuelva — o no regrese jamás.",
                Icono: HiOutlineShieldCheck,
              },
            ].map((item, i) => {
              const IconComponent = item.Icono;
              return (
                <li
                  key={i}
                  className={`flex items-start gap-2 transition-colors duration-200 rounded-lg py-2 px-3 -mx-3 ${i % 2 === 0 ? "justify-start text-left" : "justify-end flex-row-reverse"}`}
                >
                  <span
                    className="flex-shrink-0 w-8 h-8 rounded-lg bg-black/5 flex items-center justify-center text-black/90 mt-0.5"
                    aria-hidden
                  >
                    <IconComponent className="w-4 h-4" />
                  </span>
                  <span
                    className={`max-w-[88%] leading-tight text-gray-800 ${i % 2 === 1 ? "text-right" : ""}`}
                  >
                    {item.texto}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <a
          href={URL_TIENDA}
          className="mt-8 block w-full focus:outline-none rounded-xl overflow-hidden focus:ring-2 focus:ring-offset-2 focus:ring-black"
        >
          <div
            className="relative w-full"
            style={{
              paddingBottom: "56.25%",
              height: 0,
              overflow: "hidden",
              borderRadius: "12px",
            }}
          >
            <img
              src="https://residente.mx/fotos/videos/miniaturas/etiqueta.jpg.jpeg"
              alt="Miniatura del video"
              className="absolute top-0 left-0 w-full h-full object-cover border-0"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors cursor-pointer">
              <span className="bg-black text-white px-6 py-3 rounded-full font-semibold text-lg">
                Ver en la tienda →
              </span>
            </div>
          </div>
        </a>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <div className="  p-7 md:p-8 transition-colors duration-300 ">
            <div className="flex items-center gap-3 mb-6">
              <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-black/5 flex items-center justify-center text-black">
                <HiOutlineAcademicCap className="w-6 h-6" />
              </span>
              <h2 className="text-sm font-semibold tracking-[0.15em] text-black uppercase">
                ¿Qué aprenderás?
              </h2>
            </div>
            <ul className="space-y-3 text-global">
              {[
                "Cómo evitar errores que garantizan que el cliente no vuelva",
                "Protocolos claros para servicio, cuenta y manejo de quejas",
                "Reglas de lenguaje y comportamiento profesional",
                "Estándares de fine dining aplicables a cualquier restaurante",
                "Manejo correcto de adendas, propina, devoluciones y compensaciones",
                "Protocolos de seguridad y emergencias",
                "Criterios para servicio a domicilio sin fallas",
              ].map((item, i) => (
                <li
                  key={i}
                  className="text-gray-800 text-[20px] md:text-base leading-relaxed"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="  p-7 md:p-8 transition-colors duration-300 ">
            <div className="flex items-center gap-3 mb-6">
              <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-black/5 flex items-center justify-center text-black">
                <HiOutlineUserGroup className="w-6 h-6" />
              </span>
              <h2 className="text-sm font-semibold tracking-[0.15em] text-black uppercase">
                ¿Para quién es?
              </h2>
            </div>
            <ul className="space-y-3 text-global">
              {[
                "Dueños de restaurantes",
                "Gerentes operativos",
                "Capitanes y jefes de piso",
                "Equipos de servicio",
                "Restaurantes que quieren subir de nivel sin invertir en remodelación",
              ].map((item, i) => (
                <li
                  key={i}
                  className="text-gray-800 text-[20px] md:text-base leading-relaxed"
                >
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-5 ">
              <p className="text-gray-700 text-[20px] md:text-base leading-relaxed italic text-global">
                Si quieres aumentar recompra sin gastar en marketing, empieza
                por el servicio.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="  p-7 md:p-8 transition-colors duration-300 ">
            <div className="flex items-center gap-3 mb-6">
              <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-black/5 flex items-center justify-center text-black">
                <HiOutlineFilm className="w-6 h-6" />
              </span>
              <h2 className="text-sm font-semibold tracking-[0.15em] text-black uppercase">
                Formato
              </h2>
            </div>
            <ul className="space-y-3 text-global">
              {[
                "Video digital on-demand",
                "Duración: 1 hora",
                "Descarga inmediata",
                "Acceso ilimitado",
                "Ideal para capacitación interna",
              ].map((item, i) => (
                <li
                  key={i}
                  className="text-gray-800 text-[15px] md:text-base leading-relaxed"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="  p-7 md:p-8 transition-colors duration-300 ">
            <div className="flex items-center gap-3 mb-6">
              <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-black/5 flex items-center justify-center text-black">
                <HiOutlineBookOpen className="w-6 h-6" />
              </span>
              <h2 className="text-sm font-semibold tracking-[0.15em] text-black uppercase">
                Diferenciador
              </h2>
            </div>
            <p className="text-gray-800 text-[20px] md:text-base leading-relaxed mb-4 text-global">
              Este no es un curso de “hospitalidad emocional”. Es un estándar
              profesional basado en prácticas internacionales adaptadas al
              contexto latinoamericano.
            </p>
          </div>
        </div>
        <div className="mt-5  p-7 md:p-8">
          <div className="flex items-start gap-4">
            <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-black/5 flex items-center justify-center text-black mt-0.5">
              <HiOutlineShieldCheck className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-sm font-semibold tracking-[0.15em] text-black uppercase mb-3">
                Garantía
              </h2>
              <p className="text-gray-800 text-[20px] md:text-base leading-relaxed text-global">
                Garantía de satisfacción 7 días. Si el contenido no cumple tus
                expectativas, puedes solicitar la devolución dentro de los
                primeros 7 días posteriores a la compra. Sin preguntas
                innecesarias.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default B2CInterior;
