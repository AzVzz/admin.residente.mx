// Imágenes para redes de Vivir y Convivir (post 1080 × 1350 y story 1080 × 1920).
// Usa el mismo mecanismo que Comer y Beber (generarInstafoto.js), con otro diseño:
// foto a todo el cuadro, degradado negro abajo, fila de íconos amarillos
// (R de Residente + los 2 stickers de la nota), etiqueta con la categoría
// y el título en blanco.
import {
  FUENTE_BOLD,
  cargarImagen,
  dividirTexto,
  dibujarCoverEnArea,
  esperarFuentes,
  canvasAArchivo,
  crearLogoNegro,
} from "../residente/componentes/compFormularioMain/componentes/generarInstafoto";

const ANCHO = 1080;
// Story: se deja más espacio abajo para que no lo tape la barra de respuesta de Instagram.
const SALIDAS = {
  post: { alto: 1350, tiraAlto: 180, margenAbajo: 72, tituloInicial: 74, nombre: "post-vivir-convivir" },
  story: { alto: 1920, tiraAlto: 210, margenAbajo: 230, tituloInicial: 84, nombre: "story-vivir-convivir" },
};
const AMARILLO = "#FFF200";
const MARGEN = 58;
const ICONO = 64;
const ICONO_SEPARACION = 12;
// Tira negra de arriba con la R y "www.residente.mx", como en Comer y Beber.
const LOGO_R = 110;

const dibujarIconoCircular = (ctx, imagen, x, y, medida) => {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + medida / 2, y + medida / 2, medida / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(imagen, x, y, medida, medida);
  ctx.restore();
};

const medirTitulo = (ctx, titulo, tamano) => {
  ctx.font = `700 ${tamano}px "${FUENTE_BOLD}"`;
  const lineas = dividirTexto(ctx, titulo, ANCHO - MARGEN * 2);
  const metricas = ctx.measureText("Ágj");
  const ascenso = metricas.actualBoundingBoxAscent || tamano * 0.8;
  const descenso = metricas.actualBoundingBoxDescent || tamano * 0.2;
  const interlineado = tamano * 1.04;
  return {
    tamano,
    lineas,
    ascenso,
    interlineado,
    alto: ascenso + descenso + (lineas.length - 1) * interlineado,
  };
};

const generarImagenVivirConvivir = async ({
  imagen,
  titulo,
  categoria,
  iconos = [],
  tipoSalida,
}) => {
  const salida = SALIDAS[tipoSalida];
  if (!salida) throw new Error("Formato de salida no válido");
  const ALTO = salida.alto;
  if (!(imagen instanceof Blob)) {
    throw new Error("La imagen principal no es un archivo válido");
  }
  if (!titulo?.trim()) throw new Error("La nota necesita un título");

  await esperarFuentes();
  const urlImagen = URL.createObjectURL(imagen);

  try {
    const [imagenPrincipal, logoOriginal] = await Promise.all([
      cargarImagen(urlImagen),
      cargarImagen(`${import.meta.env.BASE_URL}residente.svg`).catch(() => null),
    ]);
    // Si un ícono no carga, se omite en lugar de romper la imagen.
    const imagenesIconos = (
      await Promise.all(iconos.map((src) => cargarImagen(src).catch(() => null)))
    ).filter(Boolean);

    const canvas = document.createElement("canvas");
    canvas.width = ANCHO;
    canvas.height = ALTO;
    const ctx = canvas.getContext("2d");
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    // Título: del tamaño inicial hacia abajo hasta que quepa en 5 líneas.
    const tituloLimpio = titulo.trim();
    let tituloMedido = medirTitulo(ctx, tituloLimpio, salida.tituloInicial);
    while (tituloMedido.lineas.length > 5 && tituloMedido.tamano > 44) {
      tituloMedido = medirTitulo(ctx, tituloLimpio, tituloMedido.tamano - 2);
    }

    // Se acomoda de abajo hacia arriba: título, etiqueta, íconos.
    const tituloTop = ALTO - salida.margenAbajo - tituloMedido.alto;
    const etiquetaAlto = 62;
    const etiquetaY = categoria ? tituloTop - 30 - etiquetaAlto : tituloTop;
    const iconosY = etiquetaY - 20 - ICONO;
    const bloqueTop = imagenesIconos.length ? iconosY : etiquetaY;

    const tiraAlto = salida.tiraAlto;
    dibujarCoverEnArea(ctx, imagenPrincipal, 0, tiraAlto, ANCHO, ALTO - tiraAlto);

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, ANCHO, tiraAlto);
    const logoY = (tiraAlto - LOGO_R) / 2;
    if (logoOriginal) {
      ctx.drawImage(crearLogoNegro(logoOriginal), MARGEN, logoY, LOGO_R, LOGO_R);
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 46px "${FUENTE_BOLD}"`;
    ctx.fillText("www.residente.mx", MARGEN + LOGO_R + 18, logoY + 72);

    const inicioDegradado = Math.max(0, bloqueTop - 340);
    const finDegradado = Math.min(ALTO, bloqueTop + 40);
    const degradado = ctx.createLinearGradient(0, inicioDegradado, 0, finDegradado);
    degradado.addColorStop(0, "rgba(0,0,0,0)");
    degradado.addColorStop(0.55, "rgba(0,0,0,0.75)");
    degradado.addColorStop(1, "rgba(0,0,0,1)");
    ctx.fillStyle = degradado;
    ctx.fillRect(0, inicioDegradado, ANCHO, finDegradado - inicioDegradado);
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, finDegradado, ANCHO, ALTO - finDegradado);

    imagenesIconos.forEach((icono, indice) => {
      dibujarIconoCircular(
        ctx,
        icono,
        MARGEN + indice * (ICONO + ICONO_SEPARACION),
        iconosY,
        ICONO,
      );
    });

    if (categoria) {
      ctx.font = `700 40px "${FUENTE_BOLD}"`;
      const anchoEtiqueta = ctx.measureText(categoria).width + 36;
      ctx.fillStyle = AMARILLO;
      ctx.fillRect(MARGEN, etiquetaY, anchoEtiqueta, etiquetaAlto);
      ctx.fillStyle = "#000000";
      ctx.fillText(categoria, MARGEN + 18, etiquetaY + 45);
    }

    ctx.font = `700 ${tituloMedido.tamano}px "${FUENTE_BOLD}"`;
    ctx.fillStyle = "#FFFFFF";
    tituloMedido.lineas.forEach((linea, indice) => {
      ctx.fillText(
        linea,
        MARGEN,
        tituloTop + tituloMedido.ascenso + indice * tituloMedido.interlineado,
      );
    });

    return canvasAArchivo(canvas, salida.nombre);
  } finally {
    URL.revokeObjectURL(urlImagen);
  }
};

export const generarInstafotoVivirConvivir = (datos) =>
  generarImagenVivirConvivir({ ...datos, tipoSalida: "post" });

export const generarStoryVivirConvivir = (datos) =>
  generarImagenVivirConvivir({ ...datos, tipoSalida: "story" });
