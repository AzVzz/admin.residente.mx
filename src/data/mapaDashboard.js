// MAPA DEL DASHBOARD DE ADMINISTRACIÓN
//
// Lista de todo lo que se puede hacer en /dashboard y dónde está. Es la única fuente de verdad:
//   - el buscador «¿Cómo hago…?» del dashboard (utils/buscarEnMapa.js) responde con esto;
//   - docs/mapa-dashboard.md se genera desde aquí (npm run mapa) para que cualquier IA lo lea.
//
// Cuando cambie un botón del menú, se cambia aquí (una entrada por botón y por tarea importante).
//
// Campos:
//   id         identificador único
//   titulo     nombre de la sección o de la tarea
//   ubicacion  camino en el menú, tal como lo ve la persona
//   ir         { vista } = clave del botón del menú (la misma de ?vista=…)  |  { ruta } = página aparte  |  sin ir = no hay a dónde «ir» (p. ej. un botón del encabezado)
//   necesita   clave(s) del menú que el usuario debe tener para ver esto (por defecto, ir.vista)
//   requiere   { roles, permisos } = el usuario debe tener uno de esos roles o permisos (para páginas sin botón de menú)
//   acceso     quién lo ve (texto que se muestra cuando el usuario no tiene acceso)
//   resumen    qué hay ahí
//   pasos      cómo se hace (opcional)
//   atajos     enlaces directos extra: [{ texto, ruta }]
//   frases     cómo lo pediría una persona (sinónimos y palabras clave)

const INTERNO = "Equipo interno de Residente";
const SUPERADMIN = "Solo superadmin";
const ADMIN = "Solo administradores (permiso total)";

export const ENTRADAS = [
  // ───────────────────────── Contenidos editoriales ─────────────────────────
  {
    id: "notas",
    titulo: "Noticias / Ideas / PACKS",
    ubicacion: "Contenidos editoriales › Noticias / Ideas / PACKS",
    ir: { vista: "notas" },
    acceso: "Admin, residente, colaboradores e invitados con permiso de notas",
    resumen:
      "Lista de las notas de Vivir y Convivir, Sur de Texas y Comer y Beber. Tiene buscador y filtros por tipo de nota, formato, autor, fechas y vistas.",
    pasos: [
      "Entra a «Noticias / Ideas / PACKS».",
      "Elige la marca arriba de la lista: Vivir y Convivir, Sur de Texas o Comer y Beber.",
      "Usa «Buscar en todas las notas…» o los filtros (tipo, formato, autor, fechas, vistas).",
    ],
    frases: [
      "ver las notas", "lista de notas", "notas publicadas", "buscar una nota", "encontrar una nota",
      "filtrar notas por autor", "notas mas vistas", "vistas de las notas", "ideas", "packs", "articulos",
      "posts", "publicaciones", "comer y beber", "beber y comer",
    ],
  },
  {
    id: "crear_nota",
    titulo: "Crear una nota",
    ubicacion: "Contenidos editoriales › Noticias / Ideas / PACKS › Nueva Nota",
    ir: { vista: "notas" },
    acceso: "Admin, residente, colaboradores e invitados con permiso de notas",
    resumen:
      "Las notas se crean desde la lista de «Noticias / Ideas / PACKS» con el botón «Nueva Nota»; la nota queda en la marca que tengas elegida.",
    pasos: [
      "Entra a «Noticias / Ideas / PACKS».",
      "Elige la marca de la nota: Vivir y Convivir, Sur de Texas o Comer y Beber.",
      "Toca «Nueva Nota».",
    ],
    atajos: [
      { texto: "Nueva nota de Comer y Beber", ruta: "/dashboard/nota/nueva" },
      { texto: "Nueva nota de Vivir y Convivir", ruta: "/dashboard-vivir-convivir/notas/nueva" },
      { texto: "Nueva nota de Sur de Texas", ruta: "/dashboard-sur-de-texas/notas/nueva" },
    ],
    frases: [
      "crear una nota", "nueva nota", "escribir una nota", "redactar una nota", "agregar una nota",
      "publicar una nota", "subir una nota", "hacer una nota", "crear un articulo", "crear un post",
      "nota de vivir y convivir", "nota de sur de texas", "nota de comer y beber", "nota de beber y comer",
      "crear una idea", "crear un pack",
    ],
  },
  {
    id: "editar_nota",
    titulo: "Editar o corregir una nota",
    ubicacion: "Contenidos editoriales › Noticias / Ideas / PACKS",
    ir: { vista: "notas" },
    acceso: "Admin, residente, colaboradores e invitados con permiso de notas",
    resumen: "Las notas ya publicadas se editan abriéndolas desde la lista de «Noticias / Ideas / PACKS».",
    pasos: [
      "Entra a «Noticias / Ideas / PACKS» y elige la marca.",
      "Búscala con «Buscar en todas las notas…».",
      "Ábrela para editarla.",
    ],
    frases: [
      "editar una nota", "modificar una nota", "corregir una nota", "cambiar una nota", "actualizar una nota",
      "cambiar el titulo de una nota", "cambiar la foto de una nota", "arreglar una nota", "borrar una nota",
      "eliminar una nota", "despublicar una nota",
    ],
  },
  {
    id: "tematicas",
    titulo: "Revista digital",
    ubicacion: "Contenidos editoriales › Revista digital",
    ir: { vista: "tematicas" },
    acceso: "Admin y residente",
    resumen:
      "Temáticas de la revista digital con su estado (Vigente, Finalizada, Borrador). Cada temática se puede editar o borrar; ahí se cura su color, su nota destacada (estrella), los restaurantes y el orden de las notas. Con los logos de arriba eliges la de Comer y Beber o la de Vivir y Convivir.",
    frases: [
      "revista digital", "revista", "tematicas", "tematica", "edicion de la revista", "nota destacada",
      "estrella", "color de la tematica", "orden de las notas de la revista", "portada de la revista",
    ],
  },
  {
    id: "crear_tematica",
    titulo: "Crear una temática de la revista digital",
    ubicacion: "Contenidos editoriales › Revista digital › + Nueva edición",
    ir: { vista: "tematicas" },
    acceso: "Admin y residente",
    resumen: "Las temáticas nuevas se crean con el botón «+ Nueva edición» de la Revista digital.",
    pasos: ["Entra a «Revista digital».", "Toca «+ Nueva edición»."],
    frases: [
      "crear una tematica", "nueva tematica", "agregar tematica", "crear una revista", "nueva revista digital",
      "nueva edicion de la revista", "crear edicion",
    ],
  },
  {
    id: "revista_vc",
    titulo: "Revista digital de Vivir y Convivir",
    ubicacion: "Contenidos editoriales › Revista digital › Vivir y Convivir",
    ir: { vista: "revista_vc" },
    acceso: "Admin y residente",
    resumen: "Las mismas temáticas pero de Vivir y Convivir (logo de Vivir y Convivir).",
    frases: ["revista digital vc", "revista de vivir y convivir", "revista vc", "tematicas de vivir y convivir"],
  },
  {
    id: "newsletter",
    titulo: "Newsletter",
    ubicacion: "Contenidos editoriales › Newsletter",
    ir: { vista: "newsletter" },
    necesita: ["newsletter", "correos"],
    acceso: "Admin y residente",
    resumen:
      "Elige arriba Comer & Beber o Vivir & Convivir para ver sus campañas (Preview, Enviar notificaciones, Editar, Eliminar). El banner se abre con «Nuevo banner newsletter».",
    frases: [
      "newsletter", "boletin", "campanas", "campana de correo", "correo masivo", "mailing", "email marketing",
      "enviar un correo a todos", "mandar el newsletter",
    ],
  },
  {
    id: "crear_campana",
    titulo: "Crear una campaña de newsletter",
    ubicacion: "Contenidos editoriales › Newsletter › Nueva campaña",
    ir: { vista: "newsletter" },
    necesita: ["newsletter", "correos"],
    acceso: "Admin y residente",
    resumen: "Las campañas se crean con «Nueva campaña», para Comer & Beber o Vivir & Convivir; antes de enviarlas hay «Preview».",
    pasos: ["Entra a «Newsletter».", "Elige el logo de la sección.", "Toca «Nueva campaña».", "Revisa con «Preview» antes de enviar."],
    frases: [
      "crear una campana", "nueva campana", "mandar un newsletter", "enviar un newsletter",
      "hacer un newsletter", "enviar notificaciones", "enviar un correo", "mandar un correo", "preview del correo",
    ],
  },
  {
    id: "banner_newsletter",
    titulo: "Cambiar el banner del newsletter",
    ubicacion: "Contenidos editoriales › Newsletter › Nuevo banner newsletter",
    ir: { vista: "newsletter" },
    necesita: ["newsletter", "correos"],
    acceso: "Admin y residente",
    resumen: "El banner tiene «Texto del banner», «Elegir Imagen» y el botón «Actualizar banner».",
    pasos: ["Entra a «Newsletter».", "Toca «Nuevo banner newsletter», escribe el texto y elige la imagen.", "Toca «Actualizar banner»."],
    frases: ["banner del newsletter", "cambiar el banner del correo", "imagen del newsletter", "texto del banner", "actualizar banner"],
  },
  {
    id: "agenda",
    titulo: "Agenda (eventos de Vivir y Convivir)",
    ubicacion: "Contenidos editoriales › Agenda",
    ir: { vista: "eventos_vc" },
    acceso: "Admin y residente",
    resumen:
      "Eventos de Vivir y Convivir con buscador por nombre. Cada evento se puede publicar o activar en la agenda, pasar a borrador o desactivar.",
    pasos: [
      "Entra a «Agenda».",
      "Busca el evento por nombre.",
      "Usa «Publicar en agenda» / «Activar en agenda», «Pasar a borrador» o «Desactivar».",
    ],
    frases: [
      "agenda", "eventos", "eventos de vivir y convivir", "publicar en la agenda",
      "quitar un evento de la agenda", "desactivar un evento", "activar un evento", "calendario de eventos",
      "evento en borrador",
    ],
  },
  {
    id: "crear_evento",
    titulo: "Crear un evento",
    ubicacion: "Contenidos editoriales › Dashboard Eventos › + Agregar Evento",
    ir: { vista: "evento_nuevo" },
    acceso: "Rol residente",
    resumen:
      "Formulario del evento: nombre, información, restaurante, fechas de inicio y fin (o días fijos), descripción y la vista previa del ticket con «Descargar (PNG)» y «Guardar». Los eventos activos y sin vencer salen en residente.mx/eventos. Se abre desde Dashboard Eventos con «+ Agregar Evento».",
    pasos: ["Entra a «Dashboard Eventos».", "Toca «+ Agregar Evento».", "Llena el nombre, el restaurante, las fechas y la descripción.", "Toca «Guardar»."],
    frases: [
      "crear un evento", "nuevo evento", "agregar un evento", "registrar un evento", "dar de alta un evento",
      "subir un evento", "publicar un evento", "evento de un restaurante", "ticket de evento", "hacer un evento",
    ],
  },
  {
    id: "crear_curso",
    titulo: "Crear un curso o taller gastronómico",
    ubicacion: "Contenidos editoriales › Dashboard Eventos › + Agregar Evento (un curso es un evento)",
    ir: { vista: "evento_nuevo" },
    acceso: "Rol residente",
    resumen:
      "Los cursos y talleres no tienen formulario propio: son eventos. Se crean en Dashboard Eventos con «+ Agregar Evento» y el sitio los manda solo a residente.mx/cursos-talleres cuando el nombre del evento contiene curso, clase, diplomado, taller, workshop, campamento o camp. Si el nombre no trae una de esas palabras, queda como evento normal en /eventos.",
    pasos: [
      "Entra a «Dashboard Eventos» y toca «+ Agregar Evento».",
      "En «Nombre del evento» pon la palabra «Curso» o «Taller» (también sirven clase, diplomado, workshop, campamento).",
      "Llena restaurante, fechas y descripción, y toca «Guardar». Mientras esté activo y no haya vencido, aparece en Cursos y talleres.",
    ],
    frases: [
      "crear un curso", "nuevo curso", "agregar un curso", "subir un curso", "curso gastronomico", "cursos gastronomicos",
      "crear un taller", "nuevo taller", "taller gastronomico", "agregar un taller", "clase de cocina", "diplomado",
      "campamento", "workshop", "cursos y talleres", "donde van los cursos",
    ],
  },
  {
    id: "dashboard_eventos",
    titulo: "Dashboard Eventos (Mis Eventos)",
    ubicacion: "Contenidos editoriales › Dashboard Eventos",
    ir: { vista: "eventos_dashboard" },
    acceso: "Rol residente",
    resumen:
      "Lista «Mis Eventos» con total y filtros. Por evento: «Editar evento» y «Editar Fechas del Evento». Arriba, «+ Agregar Evento» abre el formulario de evento nuevo. Los eventos que la Agenda muestra como tickets se editan aquí.",
    frases: [
      "dashboard eventos", "mis eventos", "lista de eventos", "editar un evento", "cambiar las fechas de un evento",
      "fechas del evento", "borrar un evento", "eliminar un evento", "corregir un evento", "editar un curso", "editar un taller",
    ],
  },
  {
    id: "evento_destacado_vc",
    titulo: "Crear un evento destacado de Vivir y Convivir",
    ubicacion: "Vivir y Convivir › Eventos › Nuevo evento",
    ir: { ruta: "/dashboard-vivir-convivir/eventos/nueva" },
    necesita: ["eventos_vc", "eventos"],
    acceso: "Admin, residente y vendedores",
    resumen:
      "Es el formulario de nota de Vivir y Convivir (categoría y formato) para un evento destacado; es distinto del evento de «Crear un evento».",
    frases: [
      "evento destacado", "nuevo evento destacado", "crear un evento destacado", "evento de vivir y convivir",
      "nota de evento", "evento en vivir y convivir",
    ],
  },
  {
    id: "videos_editoriales",
    titulo: "Videos editoriales",
    ubicacion: "Contenidos editoriales › Videos editoriales",
    ir: { vista: "videos" },
    acceso: ADMIN,
    resumen:
      "Dashboard de Videos. «Video Tienda» (arriba, con las pestañas Videos y Paquetes) es lo de pago; «Videos Editoriales» (abajo) son los videos sin agrupar, activos e inactivos. Es el mismo dashboard que abre «Videotienda».",
    frases: [
      "videos", "videos editoriales", "dashboard de videos", "videos de la revista", "videos de comer y beber",
      "ver los videos", "activar un video", "desactivar un video", "videos activos", "videos inactivos",
      "lo mas nuevo",
    ],
  },
  {
    id: "subir_video",
    titulo: "Subir un video",
    ubicacion: "Contenidos editoriales › Videos editoriales › Nuevo video",
    ir: { vista: "videos" },
    acceso: ADMIN,
    resumen:
      "«Nuevo video» abre el formulario de un video; «Subir tanda» sube varios a la vez; «Nuevo grupo» crea un grupo de videos.",
    pasos: ["Entra a «Videos editoriales».", "Toca «Nuevo video» (uno) o «Subir tanda» (varios)."],
    atajos: [{ texto: "Formulario de nuevo video", ruta: "/videosFormulario" }],
    frases: [
      "subir un video", "crear un video", "nuevo video", "agregar un video", "cargar un video",
      "subir videos", "subir tanda de videos", "subir varios videos", "crear un grupo de videos", "nuevo grupo",
    ],
  },
  {
    id: "comunidad",
    titulo: "Comunidad",
    ubicacion: "Contenidos editoriales › Comunidad",
    ir: { vista: "comunidad" },
    acceso: ADMIN,
    resumen: "Autores de Comunidad: se crean con foto, nombre y cargo (Chef, Sommelier, Periodista…), y se pueden editar o eliminar.",
    pasos: ["Entra a «Comunidad».", "En «Nuevo autor de Comunidad» pon nombre, cargo y foto.", "Toca «Crear Autor»."],
    frases: [
      "comunidad", "autores de comunidad", "crear un autor", "nuevo autor", "agregar un autor", "colaborador editorial",
      "columnista", "foto del autor", "chef sommelier periodista",
    ],
  },
  {
    id: "mediainc",
    titulo: "www.mediainc.net",
    ubicacion: "Contenidos editoriales › www.mediainc.net",
    ir: { vista: "mediainc" },
    acceso: "Admin y residente",
    resumen: "Proyectos de Mediainc: «+ Nuevo Proyecto», Editar y Desactivar.",
    frases: ["mediainc", "media inc", "mediainc.net", "www.mediainc.net", "proyectos de mediainc", "nuevo proyecto", "agregar un proyecto", "desactivar un proyecto"],
  },
  {
    id: "infografias",
    titulo: "Infografías",
    ubicacion: "Contenidos editoriales › Infografías",
    ir: { vista: "infografias" },
    acceso: ADMIN,
    resumen:
      "«Nueva Infografía» (nombre, título, imagen y PDF) y la lista de «Infografías recientes» con Editar, Ver PDF y Eliminar.",
    pasos: ["Entra a «Infografías».", "Llena nombre y título, elige la imagen y el PDF.", "Toca «Crear Infografía»."],
    frases: [
      "infografias", "infografia", "crear una infografia", "subir una infografia", "nueva infografia",
      "pdf de la infografia", "editar una infografia", "eliminar una infografia",
    ],
  },
  {
    id: "etiqueta_restaurantera",
    titulo: "Etiqueta Restaurantera",
    ubicacion: "Contenidos editoriales › Etiqueta Restaurantera",
    ir: { vista: "descargas_b2c" },
    acceso: "Admin y residente",
    resumen: "Abre el reporte de descargas B2C (página aparte).",
    frases: ["etiqueta restaurantera", "descargas b2c", "reporte de descargas", "cuantas descargas", "quien descargo", "descargas"],
  },
  {
    id: "recetas",
    titulo: "Recetas",
    ubicacion: "Contenidos editoriales › Recetas",
    ir: { vista: "recetas" },
    acceso: "Admin, residente y usuarios con permiso de recetas",
    resumen: "Lista de recetas con buscador (por título, autor o descripción) y el botón «Nueva Receta».",
    pasos: ["Entra a «Recetas».", "Toca «Nueva Receta» (o busca una receta existente para editarla)."],
    frases: [
      "recetas", "receta", "crear una receta", "nueva receta", "agregar una receta", "subir una receta",
      "editar una receta", "buscar una receta", "cocina",
    ],
  },
  {
    id: "buscador",
    titulo: "Qué busca el público (buscador del sitio)",
    ubicacion: "Inicio › a la derecha de «Buscar en el dashboard»",
    ir: { vista: "buscador" },
    acceso: "Admin y residente",
    resumen:
      "Administra el buscador de residente.mx: Top búsquedas, clicks por entidad, «+ Nueva Recomendación», Estadísticas, Configuración y búsquedas Sin Resultados (con «Gestionar»).",
    frases: [
      "buscador", "buscador inteligente", "busquedas", "que buscan los usuarios", "que busca el publico", "top busquedas",
      "busquedas sin resultados", "recomendaciones del buscador", "configuracion del buscador",
    ],
  },

  // ───────────────────────── Contenidos de clientes ─────────────────────────
  {
    id: "micrositios",
    titulo: "Micrositios (proveedores de eventos)",
    ubicacion: "Contenidos de clientes › Micrositios › Proveedores VC",
    ir: { vista: "proveedores_eventos" },
    acceso: "Admin, residente y colaboradores de eventos",
    resumen:
      "Proveedores de eventos de Vivir y Convivir con buscador. Por proveedor: Editar micrositio, Ver público, Ver en categoría, Despublicar, Cotizaciones y Eliminar. Arriba hay pestañas: Proveedores VC, Mis Restaurantes y Restaurante.",
    frases: [
      "micrositios", "micrositio", "proveedores", "proveedores de eventos", "proveedores vc", "cotizaciones",
      "despublicar un proveedor", "ver el micrositio publico", "editar un micrositio",
    ],
  },
  {
    id: "crear_proveedor",
    titulo: "Crear un proveedor de eventos",
    ubicacion: "Contenidos de clientes › Micrositios › Proveedores VC › Nuevo proveedor",
    ir: { vista: "proveedores_eventos" },
    acceso: "Admin, residente y colaboradores de eventos",
    resumen: "Se crea con el botón «Nuevo proveedor».",
    pasos: ["Entra a «Micrositios» (Proveedores VC).", "Toca «Nuevo proveedor»."],
    frases: ["crear un proveedor", "nuevo proveedor", "agregar un proveedor", "dar de alta un proveedor", "registrar un proveedor"],
  },
  {
    id: "mis_restaurantes",
    titulo: "Mis Restaurantes / crear un restaurante",
    ubicacion: "Contenidos de clientes › Micrositios › Mis Restaurantes",
    ir: { vista: "mis_restaurantes" },
    acceso: "Admin y vendedores",
    resumen: "Los restaurantes del usuario; si no hay, «Crear Nuevo Restaurante» / «Crear Restaurante».",
    pasos: ["Entra a «Micrositios» y abre «Mis Restaurantes».", "Toca «Crear Nuevo Restaurante»."],
    frases: [
      "mis restaurantes", "crear un restaurante", "nuevo restaurante", "agregar un restaurante",
      "dar de alta un restaurante", "registrar un restaurante", "mis clientes restaurantes",
    ],
  },
  {
    id: "restaurante_link",
    titulo: "Ficha / formulario de un restaurante",
    ubicacion: "Contenidos de clientes › Micrositios › Restaurante",
    ir: { vista: "restaurante_link" },
    acceso: "Admin y residente",
    resumen:
      "Formulario completo de restaurante: tipo de lugar, nivel gastro, tipo de comida, zona, experiencia, ubicación en el mapa y «Generar con IA» / «Refrescar desde Google».",
    frases: [
      "restaurante", "ficha del restaurante", "formulario de restaurante", "editar un restaurante", "zona del restaurante",
      "tipo de comida", "ubicacion del restaurante", "mapa del restaurante", "generar con ia", "google maps del restaurante",
    ],
  },
  {
    id: "entrevistas",
    titulo: "Entrevistas de clientes",
    ubicacion: "Contenidos de clientes › Entrevistas",
    ir: { vista: "entrevistas" },
    acceso: "Admin y residente",
    resumen: "Centro de Entrevistas: las entrevistas que los clientes crean desde su dashboard.",
    frases: ["entrevistas", "entrevistas de clientes", "centro de entrevistas", "entrevista del formulario"],
  },
  {
    id: "noticias_clientes",
    titulo: "Noticias de clientes",
    ubicacion: "Contenidos de clientes › Noticias",
    ir: { vista: "centro" },
    acceso: "Admin y residente",
    resumen: "Centro de Noticias: las notas que los clientes crean desde su dashboard.",
    frases: [
      "noticias de clientes", "notas de clientes", "centro de noticias", "noticia del formulario",
      "nota que mando un cliente", "el cliente creo una nota", "notas de restaurantes", "notas que mandan los clientes",
      "notas que envian los clientes", "notas que crean los clientes", "notas que llegan de clientes",
    ],
  },
  {
    id: "cupones",
    titulo: "Descuentos (cupones)",
    ubicacion: "Contenidos editoriales › Descuentos",
    ir: { vista: "cupones" },
    acceso: "Admin, residente y vendedores",
    resumen:
      "«Mis Cupones» con buscador por nombre de cupón o restaurante. Cada cupón se puede Activar, Desactivar, cambiar su Caducidad, Asignar o Eliminar.",
    frases: [
      "descuentos", "cupones", "cupon", "descuento", "promociones", "ver los cupones", "caducidad de un cupon",
      "asignar un cupon", "desactivar un cupon", "eliminar un cupon", "reactivar un cupon",
    ],
  },
  {
    id: "crear_cupon",
    titulo: "Crear un cupón de descuento",
    ubicacion: "Contenidos editoriales › Descuentos › + Agregar Cupón",
    ir: { vista: "cupones" },
    acceso: "Admin, residente y vendedores",
    resumen: "Se crea con el botón «+ Agregar Cupón», que abre el formulario de cupón nuevo (página /promo).",
    pasos: ["Entra a «Descuentos».", "Toca «+ Agregar Cupón»."],
    atajos: [{ texto: "Formulario de cupón nuevo", ruta: "/promo" }],
    frases: ["crear un cupon", "nuevo cupon", "agregar un cupon", "crear un descuento", "nuevo descuento", "agregar un descuento", "dar de alta un cupon"],
  },

  // ───────────────────────── Servicio al cliente ─────────────────────────
  {
    id: "retorno_inversion",
    titulo: "Retorno de inversión (métricas B2B)",
    ubicacion: "Servicio al cliente › Retorno de inversión",
    ir: { vista: "metricas_b2b" },
    acceso: SUPERADMIN,
    resumen: "Rendimiento de los clientes B2B activos: qué les está dando su inversión.",
    frases: [
      "retorno de inversion", "roi", "rendimiento de clientes", "metricas b2b", "cuanto le sirve a un cliente",
      "resultados de los clientes", "rendimiento de clientes b2b",
    ],
  },
  {
    id: "banners_clientes",
    titulo: "Vistas y clicks de los banners de clientes",
    ubicacion: "Servicio al cliente › Métricas › Banners clientes",
    ir: { vista: "banners_clientes" },
    acceso: SUPERADMIN,
    resumen: "Por cliente: cuántos banners tiene, sus vistas y sus clicks.",
    frases: [
      "metricas", "metricas de banners", "vistas de los banners", "clicks de los banners", "cuantas vistas tiene un banner",
      "estadisticas de banners", "rendimiento de un banner", "banners clientes", "cuantos clicks",
    ],
  },
  {
    id: "usuarios_b2b",
    titulo: "Usuarios B2B (restaurantes clientes)",
    ubicacion: "Servicio al cliente › Métricas › Usuarios B2B",
    ir: { vista: "usuarios_b2b" },
    acceso: SUPERADMIN,
    resumen:
      "Tabla de restaurantes B2B con suscripción, estado, monto, plan, pagos y cuenta. Aquí está «Crear B2B».",
    frases: [
      "usuarios b2b", "clientes b2b", "restaurantes b2b", "crear un b2b", "nuevo cliente b2b", "suscripciones",
      "planes de los clientes", "pagos de los clientes", "quien esta suscrito", "cuentas de clientes",
    ],
  },
  {
    id: "citas_b2b",
    titulo: "Citas de ventas B2B",
    ubicacion: "Servicio al cliente › Métricas › Citas B2B",
    ir: { vista: "citas_b2b" },
    acceso: SUPERADMIN,
    resumen: "Citas agendadas con restaurante, fecha, tiempo restante, monto, vendedor y estado. Se ven en Lista o Calendario, y hay «Ver realizadas».",
    frases: ["citas", "citas b2b", "citas de ventas", "reuniones con clientes", "calendario de citas", "citas agendadas", "citas realizadas"],
  },
  {
    id: "panel_b2b",
    titulo: "Panel B2B (Analytics y anuncios)",
    ubicacion: "Servicio al cliente › Métricas › B2B",
    ir: { vista: "todob2b" },
    acceso: SUPERADMIN,
    resumen: "Panel B2B: historial de Google Analytics por mes, «Anuncios B2B» (crear, editar, borrar) y usuarios B2B.",
    frases: [
      "panel b2b", "google analytics", "analytics", "anuncios b2b", "crear un anuncio", "visitas del sitio",
      "historial de analytics", "todo b2b",
    ],
  },
  {
    id: "restringidos",
    titulo: "Clientes restringidos (Editorial)",
    ubicacion: "Servicio al cliente › Métricas › Restringidos",
    ir: { vista: "vetados" },
    acceso: "Admin, residente y vendedores",
    resumen: "«Clientes Editorial (Restringidos)»: restaurante, teléfono, precio al mes, estado. Botones «+ Nuevo cliente», Editar, Link y Habilitar.",
    frases: ["restringidos", "clientes restringidos", "vetados", "clientes editorial", "habilitar un cliente", "nuevo cliente restringido"],
  },
  {
    id: "reportes_correos",
    titulo: "Reportes de correos de micrositios",
    ubicacion: "Servicio al cliente › Correos",
    ir: { vista: "reportes_correos" },
    acceso: "Admin y residente",
    resumen: "«Reportes Correos Micrositios» con buscador por nombre o correo. Botones Actualizar, «Disparar corte vendedor» y «Disparar corte cliente».",
    frases: [
      "correos", "reportes de correos", "reporte de correo", "corte de correos", "corte vendedor", "corte cliente",
      "correos de micrositios", "cuantos correos llegaron", "disparar corte",
    ],
  },
  {
    id: "codigos",
    titulo: "Códigos de acceso",
    ubicacion: "Servicio al cliente › Códigos",
    ir: { vista: "codigos_admin" },
    acceso: "Admin y residente",
    resumen:
      "«Gestión de Códigos de Acceso»: «Generar Código» (déjalo vacío para autogenerar) y «Códigos Banner (Prueba/Descuento)» con «Generar Código Banner». Cada código se puede eliminar.",
    pasos: ["Entra a «Códigos».", "Toca «Generar Código» (o «Generar Código Banner» para banners)."],
    frases: [
      "codigos", "codigos de acceso", "generar un codigo", "crear un codigo", "codigo de descuento de banner",
      "codigo de prueba", "codigo banner", "regalar un banner", "eliminar un codigo",
    ],
  },
  {
    id: "chatbot",
    titulo: "Chatbot",
    ubicacion: "Servicio al cliente › Chatbot",
    ir: { vista: "chatbot" },
    acceso: SUPERADMIN,
    resumen: "Métricas del chatbot, Conversaciones, Feedback, Estadísticas e Índice.",
    frases: ["chatbot", "bot", "conversaciones del chatbot", "feedback del chatbot", "preguntas del chatbot", "uso del chatbot", "inteligencia artificial"],
  },
  {
    id: "ednl",
    titulo: "EDNL",
    ubicacion: "Servicio al cliente › EDNL",
    ir: { vista: "ednl" },
    acceso: "Admin y residente",
    resumen: "Abre la página de EDNL (página aparte).",
    frases: ["ednl", "e d n l"],
  },

  // ───────────────────────── Productos digitales ─────────────────────────
  {
    id: "banner_tienda",
    titulo: "Banner tienda",
    ubicacion: "Productos digitales › Banner tienda",
    ir: { vista: "banners" },
    acceso: ADMIN,
    resumen:
      "«Gestion de Banners» con pestañas Banners, Slots, Paquetes y Compras; botones «Comprar Banner» y «Nuevo Banner»; por banner: Ver detalle, Editar y Notas.",
    frases: [
      "banner tienda", "banners", "banner", "slots", "paquetes de banners", "compras de banners", "comprar un banner",
      "gestion de banners", "ver los banners", "editar un banner",
    ],
  },
  {
    id: "crear_banner",
    titulo: "Crear un banner",
    ubicacion: "Productos digitales › Banner tienda › Nuevo Banner",
    ir: { vista: "banners" },
    acceso: ADMIN,
    resumen: "Se crea con «Nuevo Banner» (o «Comprar Banner» para registrar una compra).",
    pasos: ["Entra a «Banner tienda».", "Toca «Nuevo Banner»."],
    frases: ["crear un banner", "nuevo banner", "agregar un banner", "subir un banner", "poner un banner", "publicar un banner"],
  },
  {
    id: "videotienda",
    titulo: "Videotienda (videos de pago)",
    ubicacion: "Productos digitales › Videotienda",
    ir: { vista: "productos_videos" },
    acceso: ADMIN,
    resumen:
      "Abre el mismo dashboard de videos, ubicado en «Video Tienda»: pestañas Videos y Paquetes, grupos y su precio.",
    frases: [
      "videotienda", "video tienda", "videos de pago", "videos de paga", "vender videos", "paquetes de videos",
      "precio de un grupo de videos", "tienda de videos", "videos para vender", "precio de un video", "poner precio a un video",
      "cobrar por un video", "cuanto cuesta un video", "armar un paquete de videos",
    ],
  },

  // ───────────────────────── Programadores ─────────────────────────
  {
    id: "subidor",
    titulo: "Subidor de archivos",
    ubicacion: "Programadores › Subidor",
    ir: { vista: "subidor" },
    acceso: ADMIN,
    resumen: "«Subidor General al servidor»: sube una imagen o archivo y devuelve su URL para usarla donde la necesites.",
    pasos: ["Entra a «Subidor».", "Sube el archivo.", "Copia la URL que te devuelve."],
    frases: [
      "subidor", "subir una imagen", "subir una foto", "subir un archivo", "url de una imagen", "link de una imagen",
      "cargar una imagen", "imagen al servidor", "subir un pdf", "hosting de imagenes",
    ],
  },
  {
    id: "usuarios",
    titulo: "Gestión de usuarios de Residente",
    ubicacion: "Programadores › Gestión de usuarios",
    ir: { vista: "usuarios" },
    acceso: SUPERADMIN,
    resumen:
      "Lista de todos los usuarios de Residente con «Filtrar Usuarios» (por nombre o correo), «Nuevo Usuario» y «Ver Página».",
    pasos: ["Entra a «Gestión de usuarios».", "Busca por nombre o correo en «Filtrar Usuarios»."],
    frases: [
      "usuarios", "usuarios de residente", "gestion de usuarios", "ver los usuarios", "lista de usuarios",
      "crear un usuario", "nuevo usuario", "agregar un usuario", "dar de alta un usuario", "buscar un usuario",
      "cuentas de usuarios", "permisos de un usuario", "administradores", "colaboradores", "quien tiene acceso",
    ],
  },

  // ───────────────────────── Páginas sin botón en el menú ─────────────────────────
  {
    id: "dashboard_cliente",
    titulo: "Dashboard del cliente (clientes de media)",
    ubicacion: "Lo ve el cliente al iniciar sesión: página /dashboard-cliente",
    ir: { ruta: "/dashboard-cliente" },
    requiere: { roles: ["cliente_media"] },
    acceso: "Solo cuentas de cliente (rol cliente_media)",
    resumen:
      "El panel del cliente: vistas y clicks de su banner y de sus notas. Desde ahí crea sus notas (/dashboard-cliente/nueva); esas notas llegan a Contenidos de clientes › Noticias.",
    frases: [
      "dashboard del cliente", "panel del cliente", "como crea una nota un cliente", "el cliente crea una nota",
      "vistas del banner de un cliente", "lo que ve el cliente", "cliente media", "nota de un cliente",
    ],
  },
  {
    id: "scraping_google",
    titulo: "Scraping de Google (ratings y sitios web de restaurantes)",
    ubicacion: "Sin botón en el menú: página /scraping-google",
    ir: { ruta: "/scraping-google" },
    requiere: { roles: ["residente"] },
    acceso: "Rol residente",
    resumen:
      "Muestra el rating de Google de los restaurantes y la lista «Restaurantes sin sitio web». Por restaurante se puede volver a scrapear (borra cookies, hace warmup y reintenta) o borrar su scraping.",
    frases: [
      "scraping", "scraping de google", "rating de google", "calificacion de google", "restaurantes sin sitio web",
      "restaurantes sin pagina web", "volver a scrapear", "datos de google",
    ],
  },
  {
    id: "portada_etiquetas",
    titulo: "¿Qué se muestra en la portada y de dónde sale?",
    ubicacion: "Sin botón en el menú: página /portada-etiquetas",
    ir: { ruta: "/portada-etiquetas" },
    requiere: { roles: ["residente"] },
    acceso: "Rol residente",
    resumen:
      "Cada bloque de la portada del sitio público con el filtro real que usa por detrás (etiqueta editorial, tipo de nota o formato de nota). Sirve para entender por qué el título de un bloque no siempre coincide con la etiqueta que se pone en el dashboard de notas.",
    frases: [
      "portada", "que sale en la portada", "bloques de la portada", "etiquetas de la portada", "por que sale esta nota en la portada",
      "de donde sale la portada", "portada etiquetas", "filtro de la portada",
    ],
  },
  {
    id: "preguntas_semanales",
    titulo: "Preguntas semanales",
    ubicacion: "Sin botón en el menú: página /preguntassemanales",
    ir: { ruta: "/preguntassemanales" },
    acceso: INTERNO,
    resumen:
      "Se escribe la pregunta de la semana con su fecha de publicación y de expiración, y abajo queda la lista «Preguntas existentes». La pregunta se muestra en /colaboradores («Envíanos tu consejo editorial»).",
    frases: [
      "preguntas semanales", "pregunta de la semana", "nueva pregunta semanal", "consejo editorial",
      "crear una pregunta", "publicar una pregunta",
    ],
  },
  {
    id: "paginas_instagram",
    titulo: "Instagram History y Foto Newsletter",
    ubicacion: "Sin botón en el menú: páginas /instahistory, /instarecomendaciones y /foto-news",
    ir: { ruta: "/instahistory" },
    acceso: INTERNO,
    resumen:
      "Páginas con el diseño de Instagram History (y de recomendaciones) y de foto para newsletter, que muestran las notas publicadas agrupadas por tipo de nota. No tienen opciones de edición.",
    atajos: [
      { texto: "Instagram recomendaciones", ruta: "/instarecomendaciones" },
      { texto: "Foto Newsletter", ruta: "/foto-news" },
    ],
    frases: [
      "instagram", "insta history", "historia de instagram", "instagram story", "foto newsletter", "foto para el newsletter",
      "recomendaciones de instagram", "imagen para instagram",
    ],
  },

  {
    id: "registro_b2b",
    titulo: "Registro B2B (formulario con planes)",
    ubicacion: "Menú de tu nombre (arriba a la derecha) › Registro B2B",
    ir: { ruta: "/registrob2b" },
    requiere: { roles: ["vendedor"], permisos: ["todos"] },
    acceso: "Rol residente con permiso total, y vendedores",
    resumen: "Abre el formulario de registro B2B con planes. El enlace está en el menú que se despliega al tocar tu nombre de usuario, arriba a la derecha.",
    frases: [
      "registro b2b", "registrar un cliente b2b", "dar de alta un cliente b2b", "alta de cliente b2b", "nuevo cliente b2b",
      "planes b2b", "vender un plan", "contratar un plan",
    ],
  },
  {
    id: "dashboard_b2b",
    titulo: "Dashboard B2B (cuentas de cliente B2B)",
    ubicacion: "Menú de tu nombre (arriba a la derecha) › Dashboard B2B",
    ir: { ruta: "/dashboardb2b" },
    requiere: { roles: ["b2b"] },
    acceso: "Cuentas de cliente B2B",
    resumen: "El panel de las cuentas B2B. Para el resto de usuarios, ese mismo menú de tu nombre dice «Mi Dashboard» y lleva al dashboard de administración.",
    frases: ["dashboard b2b", "panel b2b del cliente", "mi dashboard b2b", "panel del cliente b2b", "mi dashboard"],
  },
  // ───────────────────────── Del dashboard en sí ─────────────────────────
  {
    id: "cambiar_menu",
    titulo: "Cambiar entre menú v1 (tarjetas) y v2 (lateral)",
    ubicacion: "Arriba a la derecha › interruptor «Menú v1 / v2»",
    necesita: ["newsletter", "correos"],
    acceso: INTERNO,
    resumen:
      "El interruptor del encabezado cambia entre el menú de tarjetas (v1) y el menú lateral (v2). En el lateral, el botón «Compactar menú» lo hace angosto.",
    frases: [
      "cambiar el menu", "menu v1", "menu v2", "menu lateral", "menu de tarjetas", "compactar el menu",
      "cambiar de version del menu", "barra lateral", "sidebar",
    ],
  },
  {
    id: "home",
    titulo: "Volver al inicio del dashboard",
    ubicacion: "Menú v2 › Home  |  Menú v1 › ← Volver",
    ir: { vista: "general" },
    necesita: ["notas", "newsletter"],
    acceso: INTERNO,
    resumen: "«Home» (menú lateral) o «← Volver» (menú de tarjetas) llevan a la pantalla con todos los botones. También sirve la flecha de atrás del navegador.",
    frases: ["inicio", "home", "volver", "regresar", "pantalla principal", "todos los botones", "ir al inicio", "menu principal"],
  },
  {
    id: "cerrar_sesion",
    titulo: "Cerrar sesión",
    ubicacion: "Arriba a la derecha › tu nombre › Cerrar Sesión",
    necesita: [],
    acceso: "Cualquier usuario",
    resumen: "Toca tu nombre, arriba a la derecha, y elige «Cerrar Sesión». En celular está en el menú de las tres rayitas.",
    frases: ["cerrar sesion", "salir", "logout", "desconectarme", "salirme de mi cuenta"],
  },
  {
    id: "editar_perfil",
    titulo: "Editar mi perfil",
    ubicacion: "Arriba a la derecha › Editar mi perfil",
    necesita: [],
    acceso: "Colaboradores e invitados",
    resumen: "El botón azul «Editar mi perfil» del encabezado (solo para colaboradores e invitados).",
    frases: ["editar mi perfil", "mi perfil", "cambiar mi foto", "cambiar mis datos", "mis datos"],
  },
  {
    id: "terminos",
    titulo: "Términos y condiciones",
    ubicacion: "Pie de la página del dashboard › Términos y condiciones",
    ir: { ruta: "/terminos-y-condiciones" },
    necesita: [],
    acceso: "Cualquier usuario",
    resumen: "Enlace al pie del dashboard.",
    frases: ["terminos y condiciones", "terminos", "condiciones", "aviso legal", "legal"],
  },
];
