import { useCallback, useEffect, useState } from "react";
import { notasTodasGet } from "../../../api/notasCompletasGet";
import { eventosColaboradoresGetTodas } from "../../../api/eventosColaboradoresApi";
import { tematicasGet } from "../../../api/tematicasApi";
import { urlApi } from "../../../api/url";

const totalVivir = async (token) => {
  // Se cuentan aquí: el total de su API también incluye los eventos destacados, que no salen en Notas
  const data = await eventosColaboradoresGetTodas(token, { limit: 500 });
  const lista = (Array.isArray(data) ? data : data?.eventos) || [];
  return lista.filter((n) => n.formato !== "evento_destacado").length;
};

/**
 * Total de notas de cada marca, sin contar los filtros de la pantalla: { comer, vivir, texas, b2b }.
 * `filtrosPorMarca` son los filtros de /api/notas/todas de cada marca (constante, fuera del componente).
 * Si una marca falla se queda sin total; las demás no se afectan.
 */
export const useTotalesNotas = (token, activo, filtrosPorMarca) => {
  const [totales, setTotales] = useState({});

  const recargar = useCallback(() => {
    if (!token || !activo) return;
    const guardar = (marca) => (total) => {
      if (Number.isFinite(total)) setTotales((prev) => ({ ...prev, [marca]: total }));
    };
    Object.entries(filtrosPorMarca).forEach(([marca, filtros]) => {
      notasTodasGet(token, 1, 1, "", filtros)
        .then((data) => guardar(marca)(data?.total))
        .catch(() => {});
    });
    totalVivir(token).then(guardar("vivir")).catch(() => {});
  }, [token, activo, filtrosPorMarca]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return [totales, recargar];
};

const sumar = async (promesas) => (await Promise.all(promesas)).reduce((suma, n) => suma + n, 0);

// Residente (incluye Sur de Texas y B2B, cada nota una sola vez) + Vivir & Convivir
const totalNotas = (token) => sumar([notasTodasGet(token, 1, 1).then((data) => data.total), totalVivir(token)]);

const totalEdiciones = (token) =>
  sumar(["residente", "vivir-convivir"].map((medio) => tematicasGet(token, medio).then((lista) => lista.length)));

const campanasGet = async (token, ruta) => {
  const res = await fetch(`${urlApi}api/newsletter/campanas${ruta}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Error HTTP: ${res.status}`);
  return res.json();
};

// Enviadas de verdad, según el proveedor de correo. Si el servidor no puede decirlo, el total de campañas
// creadas aquí, sin llamarlas "enviadas": en la base se quedan como borrador aunque se hayan mandado.
const totalCampanas = async (token) => {
  try {
    const { total } = await campanasGet(token, "/enviadas");
    if (Number.isFinite(total)) return { total, singular: "campaña enviada", plural: "campañas enviadas" };
  } catch {
    // servidor sin /enviadas o proveedor caído
  }
  return { total: (await campanasGet(token, "")).length, singular: "campaña", plural: "campañas" };
};

const texto = (total, singular, plural) =>
  Number.isFinite(total) ? `${total.toLocaleString("es-MX")} ${total === 1 ? singular : plural}` : undefined;

/** Totales que salen en los cuadros del inicio del dashboard, por key de tarjeta: { notas, tematicas, newsletter }. */
export const useTotalesInicio = (token, activo) => {
  const [textos, setTextos] = useState({});

  useEffect(() => {
    if (!token || !activo) return;
    let cancelado = false;
    const guardar = (key) => (valor) => {
      if (!cancelado && valor) setTextos((prev) => ({ ...prev, [key]: valor }));
    };
    totalNotas(token).then((n) => guardar("notas")(texto(n, "nota", "notas"))).catch(() => {});
    totalEdiciones(token).then((n) => guardar("tematicas")(texto(n, "edición", "ediciones"))).catch(() => {});
    totalCampanas(token).then((c) => guardar("newsletter")(texto(c.total, c.singular, c.plural))).catch(() => {});
    return () => {
      cancelado = true;
    };
  }, [token, activo]);

  return textos;
};
