# Mapa del dashboard de administración

> Generado desde `src/data/mapaDashboard.js` con `npm run mapa`. No se edita a mano: se cambia el .js y se vuelve a generar.
> Lo usa el buscador «Buscar en el dashboard» (arriba en /admin/dashboard) y sirve de contexto para cualquier IA que deba contestar «¿dónde hago X?».

Cómo leerlo: cada bloque es un botón del menú o una tarea. «Dónde» es el camino de botones; «Enlace» es la URL directa
(`?vista=` es la clave del botón). «Lo ve» dice qué usuarios tienen ese botón.

## Contenidos editoriales

### Noticias / Ideas / PACKS
- **Dónde:** Contenidos editoriales › Noticias / Ideas / PACKS
- **Enlace:** `/admin/dashboard?vista=notas`
- **Lo ve:** Admin, residente, colaboradores e invitados con permiso de notas
- **Qué hay:** Lista de las notas de Vivir y Convivir, Sur de Texas y Comer y Beber. Tiene buscador y filtros por tipo de nota, formato, autor, fechas y vistas.
- **Cómo:**
  1. Entra a «Noticias / Ideas / PACKS».
  2. Elige la marca arriba de la lista: Vivir y Convivir, Sur de Texas o Comer y Beber.
  3. Usa «Buscar en todas las notas…» o los filtros (tipo, formato, autor, fechas, vistas).
- **Se pregunta como:** ver las notas, lista de notas, notas publicadas, buscar una nota, encontrar una nota, filtrar notas por autor, notas mas vistas, vistas de las notas, ideas, packs, articulos, posts, publicaciones, comer y beber, beber y comer

### Crear una nota
- **Dónde:** Contenidos editoriales › Noticias / Ideas / PACKS › Nueva Nota
- **Enlace:** `/admin/dashboard?vista=notas`
- **Lo ve:** Admin, residente, colaboradores e invitados con permiso de notas
- **Qué hay:** Las notas se crean desde la lista de «Noticias / Ideas / PACKS» con el botón «Nueva Nota»; la nota queda en la marca que tengas elegida.
- **Cómo:**
  1. Entra a «Noticias / Ideas / PACKS».
  2. Elige la marca de la nota: Vivir y Convivir, Sur de Texas o Comer y Beber.
  3. Toca «Nueva Nota».
- **Atajos:** Nueva nota de Comer y Beber (`/admin/dashboard/nota/nueva`) · Nueva nota de Vivir y Convivir (`/admin/dashboard-vivir-convivir/notas/nueva`) · Nueva nota de Sur de Texas (`/admin/dashboard-sur-de-texas/notas/nueva`)
- **Se pregunta como:** crear una nota, nueva nota, escribir una nota, redactar una nota, agregar una nota, publicar una nota, subir una nota, hacer una nota, crear un articulo, crear un post, nota de vivir y convivir, nota de sur de texas, nota de comer y beber, nota de beber y comer, crear una idea, crear un pack

### Editar o corregir una nota
- **Dónde:** Contenidos editoriales › Noticias / Ideas / PACKS
- **Enlace:** `/admin/dashboard?vista=notas`
- **Lo ve:** Admin, residente, colaboradores e invitados con permiso de notas
- **Qué hay:** Las notas ya publicadas se editan abriéndolas desde la lista de «Noticias / Ideas / PACKS».
- **Cómo:**
  1. Entra a «Noticias / Ideas / PACKS» y elige la marca.
  2. Búscala con «Buscar en todas las notas…».
  3. Ábrela para editarla.
- **Se pregunta como:** editar una nota, modificar una nota, corregir una nota, cambiar una nota, actualizar una nota, cambiar el titulo de una nota, cambiar la foto de una nota, arreglar una nota, borrar una nota, eliminar una nota, despublicar una nota

### Revista digital
- **Dónde:** Contenidos editoriales › Revista digital
- **Enlace:** `/admin/dashboard?vista=tematicas`
- **Lo ve:** Admin y residente
- **Qué hay:** Temáticas de la revista digital con su estado (Vigente, Finalizada, Borrador). Cada temática se puede editar o borrar; ahí se cura su color, su nota destacada (estrella), los restaurantes y el orden de las notas. Tiene la pestaña «Revista digital VC» para la de Vivir y Convivir.
- **Se pregunta como:** revista digital, revista, tematicas, tematica, edicion de la revista, nota destacada, estrella, color de la tematica, orden de las notas de la revista, portada de la revista

### Crear una temática de la revista digital
- **Dónde:** Contenidos editoriales › Revista digital › + Nueva Temática
- **Enlace:** `/admin/dashboard?vista=tematicas`
- **Lo ve:** Admin y residente
- **Qué hay:** Las temáticas nuevas se crean con el botón «+ Nueva Temática» de la Revista digital.
- **Cómo:**
  1. Entra a «Revista digital».
  2. Toca «+ Nueva Temática».
- **Se pregunta como:** crear una tematica, nueva tematica, agregar tematica, crear una revista, nueva revista digital, nueva edicion de la revista, crear edicion

### Revista digital de Vivir y Convivir
- **Dónde:** Contenidos editoriales › Revista digital › Revista digital VC
- **Enlace:** `/admin/dashboard?vista=revista_vc`
- **Lo ve:** Admin y residente
- **Qué hay:** Las mismas temáticas pero de Vivir y Convivir (pestaña «Revista digital VC»).
- **Se pregunta como:** revista digital vc, revista de vivir y convivir, revista vc, tematicas de vivir y convivir

### Newsletter
- **Dónde:** Contenidos editoriales › Newsletter
- **Enlace:** `/admin/dashboard?vista=newsletter`
- **Lo ve:** Admin y residente
- **Qué hay:** En una sola pantalla: el banner del newsletter (texto e imagen) y las campañas (Preview, Enviar notificaciones, Editar, Eliminar).
- **Se pregunta como:** newsletter, boletin, campanas, campana de correo, correo masivo, mailing, email marketing, enviar un correo a todos, mandar el newsletter

### Crear una campaña de newsletter
- **Dónde:** Contenidos editoriales › Newsletter › + Nueva campaña
- **Enlace:** `/admin/dashboard?vista=newsletter`
- **Lo ve:** Admin y residente
- **Qué hay:** Las campañas se crean con «+ Nueva campaña»; antes de enviarlas hay «Preview».
- **Cómo:**
  1. Entra a «Newsletter».
  2. Toca «+ Nueva campaña».
  3. Revisa con «Preview» antes de enviar.
- **Se pregunta como:** crear una campana, nueva campana, mandar un newsletter, enviar un newsletter, hacer un newsletter, enviar notificaciones, enviar un correo, mandar un correo, preview del correo

### Cambiar el banner del newsletter
- **Dónde:** Contenidos editoriales › Newsletter › Nuevo Banner Newsletter
- **Enlace:** `/admin/dashboard?vista=newsletter`
- **Lo ve:** Admin y residente
- **Qué hay:** El banner tiene «Texto del banner», «Elegir Imagen» y el botón «Actualizar banner».
- **Cómo:**
  1. Entra a «Newsletter».
  2. En «Nuevo Banner Newsletter» escribe el texto y elige la imagen.
  3. Toca «Actualizar banner».
- **Se pregunta como:** banner del newsletter, cambiar el banner del correo, imagen del newsletter, texto del banner, actualizar banner

### Agenda (eventos de Vivir y Convivir)
- **Dónde:** Contenidos editoriales › Agenda
- **Enlace:** `/admin/dashboard?vista=eventos_vc`
- **Lo ve:** Admin y residente
- **Qué hay:** Eventos de Vivir y Convivir con buscador por nombre. Cada evento se puede publicar o activar en la agenda, pasar a borrador o desactivar.
- **Cómo:**
  1. Entra a «Agenda».
  2. Busca el evento por nombre.
  3. Usa «Publicar en agenda» / «Activar en agenda», «Pasar a borrador» o «Desactivar».
- **Se pregunta como:** agenda, eventos, eventos de vivir y convivir, publicar en la agenda, quitar un evento de la agenda, desactivar un evento, activar un evento, calendario de eventos, evento en borrador

### Crear un evento
- **Dónde:** Contenidos editoriales › Crear Evento
- **Enlace:** `/admin/dashboard?vista=evento_nuevo`
- **Lo ve:** Rol residente
- **Qué hay:** Formulario del evento: nombre, información, restaurante, fechas de inicio y fin (o días fijos), descripción y la vista previa del ticket con «Descargar (PNG)» y «Guardar». Los eventos activos y sin vencer salen en residente.mx/eventos. También se abre desde Dashboard Eventos con «+ Agregar Evento».
- **Cómo:**
  1. Entra a «Crear Evento».
  2. Llena el nombre, el restaurante, las fechas y la descripción.
  3. Toca «Guardar».
- **Se pregunta como:** crear un evento, nuevo evento, agregar un evento, registrar un evento, dar de alta un evento, subir un evento, publicar un evento, evento de un restaurante, ticket de evento, hacer un evento

### Crear un curso o taller gastronómico
- **Dónde:** Contenidos editoriales › Crear Evento (un curso es un evento)
- **Enlace:** `/admin/dashboard?vista=evento_nuevo`
- **Lo ve:** Rol residente
- **Qué hay:** Los cursos y talleres no tienen formulario propio: son eventos. Se crean en «Crear Evento» y el sitio los manda solo a residente.mx/cursos-talleres cuando el nombre del evento contiene curso, clase, diplomado, taller, workshop, campamento o camp. Si el nombre no trae una de esas palabras, queda como evento normal en /eventos.
- **Cómo:**
  1. Entra a «Crear Evento».
  2. En «Nombre del evento» pon la palabra «Curso» o «Taller» (también sirven clase, diplomado, workshop, campamento).
  3. Llena restaurante, fechas y descripción, y toca «Guardar». Mientras esté activo y no haya vencido, aparece en Cursos y talleres.
- **Se pregunta como:** crear un curso, nuevo curso, agregar un curso, subir un curso, curso gastronomico, cursos gastronomicos, crear un taller, nuevo taller, taller gastronomico, agregar un taller, clase de cocina, diplomado, campamento, workshop, cursos y talleres, donde van los cursos

### Dashboard Eventos (Mis Eventos)
- **Dónde:** Contenidos editoriales › Dashboard Eventos
- **Enlace:** `/admin/dashboard?vista=eventos_dashboard`
- **Lo ve:** Rol residente
- **Qué hay:** Lista «Mis Eventos» con total y filtros. Por evento: «Editar evento» y «Editar Fechas del Evento». Arriba, «+ Agregar Evento» abre el formulario de evento nuevo. Los eventos que la Agenda muestra como tickets se editan aquí.
- **Se pregunta como:** dashboard eventos, mis eventos, lista de eventos, editar un evento, cambiar las fechas de un evento, fechas del evento, borrar un evento, eliminar un evento, corregir un evento, editar un curso, editar un taller

### Videos editoriales
- **Dónde:** Contenidos editoriales › Videos editoriales
- **Enlace:** `/admin/dashboard?vista=videos`
- **Lo ve:** Solo administradores (permiso total)
- **Qué hay:** Dashboard de Videos. «Video Tienda» (arriba, con las pestañas Videos y Paquetes) es lo de pago; «Videos Editoriales» (abajo) son los videos sin agrupar, activos e inactivos. Es el mismo dashboard que abre «Videotienda».
- **Se pregunta como:** videos, videos editoriales, dashboard de videos, videos de la revista, videos de comer y beber, ver los videos, activar un video, desactivar un video, videos activos, videos inactivos, lo mas nuevo

### Subir un video
- **Dónde:** Contenidos editoriales › Videos editoriales › Nuevo video
- **Enlace:** `/admin/dashboard?vista=videos`
- **Lo ve:** Solo administradores (permiso total)
- **Qué hay:** «Nuevo video» abre el formulario de un video; «Subir tanda» sube varios a la vez; «Nuevo grupo» crea un grupo de videos.
- **Cómo:**
  1. Entra a «Videos editoriales».
  2. Toca «Nuevo video» (uno) o «Subir tanda» (varios).
- **Atajos:** Formulario de nuevo video (`/admin/videosFormulario`)
- **Se pregunta como:** subir un video, crear un video, nuevo video, agregar un video, cargar un video, subir videos, subir tanda de videos, subir varios videos, crear un grupo de videos, nuevo grupo

### Comunidad
- **Dónde:** Contenidos editoriales › Comunidad
- **Enlace:** `/admin/dashboard?vista=comunidad`
- **Lo ve:** Solo administradores (permiso total)
- **Qué hay:** Autores de Comunidad: se crean con foto, nombre y cargo (Chef, Sommelier, Periodista…), y se pueden editar o eliminar.
- **Cómo:**
  1. Entra a «Comunidad».
  2. En «Nuevo autor de Comunidad» pon nombre, cargo y foto.
  3. Toca «Crear Autor».
- **Se pregunta como:** comunidad, autores de comunidad, crear un autor, nuevo autor, agregar un autor, colaborador editorial, columnista, foto del autor, chef sommelier periodista

### MediaInc
- **Dónde:** Contenidos editoriales › MediaInc
- **Enlace:** `/admin/dashboard?vista=mediainc`
- **Lo ve:** Admin y residente
- **Qué hay:** Proyectos de Mediainc: «+ Nuevo Proyecto», Editar y Desactivar.
- **Se pregunta como:** mediainc, media inc, proyectos de mediainc, nuevo proyecto, agregar un proyecto, desactivar un proyecto

### Infografías
- **Dónde:** Contenidos editoriales › Infografías
- **Enlace:** `/admin/dashboard?vista=infografias`
- **Lo ve:** Solo administradores (permiso total)
- **Qué hay:** «Nueva Infografía» (nombre, título, imagen y PDF) y la lista de «Infografías recientes» con Editar, Ver PDF y Eliminar.
- **Cómo:**
  1. Entra a «Infografías».
  2. Llena nombre y título, elige la imagen y el PDF.
  3. Toca «Crear Infografía».
- **Se pregunta como:** infografias, infografia, crear una infografia, subir una infografia, nueva infografia, pdf de la infografia, editar una infografia, eliminar una infografia

### Etiqueta Restaurantera
- **Dónde:** Contenidos editoriales › Etiqueta Restaurantera
- **Enlace:** `/admin/dashboard?vista=descargas_b2c`
- **Lo ve:** Admin y residente
- **Qué hay:** Abre el reporte de descargas B2C (página aparte).
- **Se pregunta como:** etiqueta restaurantera, descargas b2c, reporte de descargas, cuantas descargas, quien descargo, descargas

### Recetas
- **Dónde:** Contenidos editoriales › Recetas
- **Enlace:** `/admin/dashboard?vista=recetas`
- **Lo ve:** Admin, residente y usuarios con permiso de recetas
- **Qué hay:** Lista de recetas con buscador (por título, autor o descripción) y el botón «Nueva Receta».
- **Cómo:**
  1. Entra a «Recetas».
  2. Toca «Nueva Receta» (o busca una receta existente para editarla).
- **Se pregunta como:** recetas, receta, crear una receta, nueva receta, agregar una receta, subir una receta, editar una receta, buscar una receta, cocina

### Buscador inteligente del sitio
- **Dónde:** Contenidos editoriales › Buscador
- **Enlace:** `/admin/dashboard?vista=buscador`
- **Lo ve:** Admin y residente
- **Qué hay:** Administra el buscador de residente.mx: Top búsquedas, clicks por entidad, «+ Nueva Recomendación», Estadísticas, Configuración y búsquedas Sin Resultados (con «Gestionar»).
- **Se pregunta como:** buscador, buscador inteligente, busquedas, que buscan los usuarios, top busquedas, busquedas sin resultados, recomendaciones del buscador, configuracion del buscador

## Vivir y Convivir

### Crear un evento destacado de Vivir y Convivir
- **Dónde:** Vivir y Convivir › Eventos › Nuevo evento
- **Enlace:** `/admin/dashboard-vivir-convivir/eventos/nueva`
- **Lo ve:** Admin, residente y vendedores
- **Qué hay:** Es el formulario de nota de Vivir y Convivir (categoría y formato) para un evento destacado; es distinto del evento de «Crear un evento».
- **Se pregunta como:** evento destacado, nuevo evento destacado, crear un evento destacado, evento de vivir y convivir, nota de evento, evento en vivir y convivir

## Contenidos de clientes

### Micrositios (proveedores de eventos)
- **Dónde:** Contenidos de clientes › Micrositios › Proveedores VC
- **Enlace:** `/admin/dashboard?vista=proveedores_eventos`
- **Lo ve:** Admin, residente y colaboradores de eventos
- **Qué hay:** Proveedores de eventos de Vivir y Convivir con buscador. Por proveedor: Editar micrositio, Ver público, Ver en categoría, Despublicar, Cotizaciones y Eliminar. Arriba hay pestañas: Proveedores VC, Mis Restaurantes y Restaurante.
- **Se pregunta como:** micrositios, micrositio, proveedores, proveedores de eventos, proveedores vc, cotizaciones, despublicar un proveedor, ver el micrositio publico, editar un micrositio

### Crear un proveedor de eventos
- **Dónde:** Contenidos de clientes › Micrositios › Proveedores VC › Nuevo proveedor
- **Enlace:** `/admin/dashboard?vista=proveedores_eventos`
- **Lo ve:** Admin, residente y colaboradores de eventos
- **Qué hay:** Se crea con el botón «Nuevo proveedor».
- **Cómo:**
  1. Entra a «Micrositios» (Proveedores VC).
  2. Toca «Nuevo proveedor».
- **Se pregunta como:** crear un proveedor, nuevo proveedor, agregar un proveedor, dar de alta un proveedor, registrar un proveedor

### Mis Restaurantes / crear un restaurante
- **Dónde:** Contenidos de clientes › Micrositios › Mis Restaurantes
- **Enlace:** `/admin/dashboard?vista=mis_restaurantes`
- **Lo ve:** Admin y vendedores
- **Qué hay:** Los restaurantes del usuario; si no hay, «Crear Nuevo Restaurante» / «Crear Restaurante».
- **Cómo:**
  1. Entra a «Micrositios» y abre «Mis Restaurantes».
  2. Toca «Crear Nuevo Restaurante».
- **Se pregunta como:** mis restaurantes, crear un restaurante, nuevo restaurante, agregar un restaurante, dar de alta un restaurante, registrar un restaurante, mis clientes restaurantes

### Ficha / formulario de un restaurante
- **Dónde:** Contenidos de clientes › Micrositios › Restaurante
- **Enlace:** `/admin/dashboard?vista=restaurante_link`
- **Lo ve:** Admin y residente
- **Qué hay:** Formulario completo de restaurante: tipo de lugar, nivel gastro, tipo de comida, zona, experiencia, ubicación en el mapa y «Generar con IA» / «Refrescar desde Google».
- **Se pregunta como:** restaurante, ficha del restaurante, formulario de restaurante, editar un restaurante, zona del restaurante, tipo de comida, ubicacion del restaurante, mapa del restaurante, generar con ia, google maps del restaurante

### Entrevistas de clientes
- **Dónde:** Contenidos de clientes › Entrevistas
- **Enlace:** `/admin/dashboard?vista=entrevistas`
- **Lo ve:** Admin y residente
- **Qué hay:** Centro de Entrevistas: las entrevistas que los clientes crean desde su dashboard.
- **Se pregunta como:** entrevistas, entrevistas de clientes, centro de entrevistas, entrevista del formulario

### Noticias de clientes
- **Dónde:** Contenidos de clientes › Noticias
- **Enlace:** `/admin/dashboard?vista=centro`
- **Lo ve:** Admin y residente
- **Qué hay:** Centro de Noticias: las notas que los clientes crean desde su dashboard.
- **Se pregunta como:** noticias de clientes, notas de clientes, centro de noticias, noticia del formulario, nota que mando un cliente, el cliente creo una nota, notas de restaurantes, notas que mandan los clientes, notas que envian los clientes, notas que crean los clientes, notas que llegan de clientes

### Descuentos (cupones)
- **Dónde:** Contenidos de clientes › Descuentos
- **Enlace:** `/admin/dashboard?vista=cupones`
- **Lo ve:** Admin, residente y vendedores
- **Qué hay:** «Mis Cupones» con buscador por nombre de cupón o restaurante. Cada cupón se puede Activar, Desactivar, cambiar su Caducidad, Asignar o Eliminar.
- **Se pregunta como:** descuentos, cupones, cupon, descuento, promociones, ver los cupones, caducidad de un cupon, asignar un cupon, desactivar un cupon, eliminar un cupon, reactivar un cupon

### Crear un cupón de descuento
- **Dónde:** Contenidos de clientes › Descuentos › + Agregar Cupón
- **Enlace:** `/admin/dashboard?vista=cupones`
- **Lo ve:** Admin, residente y vendedores
- **Qué hay:** Se crea con el botón «+ Agregar Cupón», que abre el formulario de cupón nuevo (página /promo).
- **Cómo:**
  1. Entra a «Descuentos».
  2. Toca «+ Agregar Cupón».
- **Atajos:** Formulario de cupón nuevo (`/admin/promo`)
- **Se pregunta como:** crear un cupon, nuevo cupon, agregar un cupon, crear un descuento, nuevo descuento, agregar un descuento, dar de alta un cupon

## Servicio al cliente

### Retorno de inversión (métricas B2B)
- **Dónde:** Servicio al cliente › Retorno de inversión
- **Enlace:** `/admin/dashboard?vista=metricas_b2b`
- **Lo ve:** Solo superadmin
- **Qué hay:** Rendimiento de los clientes B2B activos: qué les está dando su inversión.
- **Se pregunta como:** retorno de inversion, roi, rendimiento de clientes, metricas b2b, cuanto le sirve a un cliente, resultados de los clientes, rendimiento de clientes b2b

### Vistas y clicks de los banners de clientes
- **Dónde:** Servicio al cliente › Métricas › Banners clientes
- **Enlace:** `/admin/dashboard?vista=banners_clientes`
- **Lo ve:** Solo superadmin
- **Qué hay:** Por cliente: cuántos banners tiene, sus vistas y sus clicks.
- **Se pregunta como:** metricas, metricas de banners, vistas de los banners, clicks de los banners, cuantas vistas tiene un banner, estadisticas de banners, rendimiento de un banner, banners clientes, cuantos clicks

### Usuarios B2B (restaurantes clientes)
- **Dónde:** Servicio al cliente › Métricas › Usuarios B2B
- **Enlace:** `/admin/dashboard?vista=usuarios_b2b`
- **Lo ve:** Solo superadmin
- **Qué hay:** Tabla de restaurantes B2B con suscripción, estado, monto, plan, pagos y cuenta. Aquí está «Crear B2B».
- **Se pregunta como:** usuarios b2b, clientes b2b, restaurantes b2b, crear un b2b, nuevo cliente b2b, suscripciones, planes de los clientes, pagos de los clientes, quien esta suscrito, cuentas de clientes

### Citas de ventas B2B
- **Dónde:** Servicio al cliente › Métricas › Citas B2B
- **Enlace:** `/admin/dashboard?vista=citas_b2b`
- **Lo ve:** Solo superadmin
- **Qué hay:** Citas agendadas con restaurante, fecha, tiempo restante, monto, vendedor y estado. Se ven en Lista o Calendario, y hay «Ver realizadas».
- **Se pregunta como:** citas, citas b2b, citas de ventas, reuniones con clientes, calendario de citas, citas agendadas, citas realizadas

### Panel B2B (Analytics y anuncios)
- **Dónde:** Servicio al cliente › Métricas › B2B
- **Enlace:** `/admin/dashboard?vista=todob2b`
- **Lo ve:** Solo superadmin
- **Qué hay:** Panel B2B: historial de Google Analytics por mes, «Anuncios B2B» (crear, editar, borrar) y usuarios B2B.
- **Se pregunta como:** panel b2b, google analytics, analytics, anuncios b2b, crear un anuncio, visitas del sitio, historial de analytics, todo b2b

### Clientes restringidos (Editorial)
- **Dónde:** Servicio al cliente › Métricas › Restringidos
- **Enlace:** `/admin/dashboard?vista=vetados`
- **Lo ve:** Admin, residente y vendedores
- **Qué hay:** «Clientes Editorial (Restringidos)»: restaurante, teléfono, precio al mes, estado. Botones «+ Nuevo cliente», Editar, Link y Habilitar.
- **Se pregunta como:** restringidos, clientes restringidos, vetados, clientes editorial, habilitar un cliente, nuevo cliente restringido

### Reportes de correos de micrositios
- **Dónde:** Servicio al cliente › Correos
- **Enlace:** `/admin/dashboard?vista=reportes_correos`
- **Lo ve:** Admin y residente
- **Qué hay:** «Reportes Correos Micrositios» con buscador por nombre o correo. Botones Actualizar, «Disparar corte vendedor» y «Disparar corte cliente».
- **Se pregunta como:** correos, reportes de correos, reporte de correo, corte de correos, corte vendedor, corte cliente, correos de micrositios, cuantos correos llegaron, disparar corte

### Códigos de acceso
- **Dónde:** Servicio al cliente › Códigos
- **Enlace:** `/admin/dashboard?vista=codigos_admin`
- **Lo ve:** Admin y residente
- **Qué hay:** «Gestión de Códigos de Acceso»: «Generar Código» (déjalo vacío para autogenerar) y «Códigos Banner (Prueba/Descuento)» con «Generar Código Banner». Cada código se puede eliminar.
- **Cómo:**
  1. Entra a «Códigos».
  2. Toca «Generar Código» (o «Generar Código Banner» para banners).
- **Se pregunta como:** codigos, codigos de acceso, generar un codigo, crear un codigo, codigo de descuento de banner, codigo de prueba, codigo banner, regalar un banner, eliminar un codigo

### Chatbot
- **Dónde:** Servicio al cliente › Chatbot
- **Enlace:** `/admin/dashboard?vista=chatbot`
- **Lo ve:** Solo superadmin
- **Qué hay:** Métricas del chatbot, Conversaciones, Feedback, Estadísticas e Índice.
- **Se pregunta como:** chatbot, bot, conversaciones del chatbot, feedback del chatbot, preguntas del chatbot, uso del chatbot, inteligencia artificial

### EDNL
- **Dónde:** Servicio al cliente › EDNL
- **Enlace:** `/admin/dashboard?vista=ednl`
- **Lo ve:** Admin y residente
- **Qué hay:** Abre la página de EDNL (página aparte).
- **Se pregunta como:** ednl, e d n l

## Productos digitales

### Banner tienda
- **Dónde:** Productos digitales › Banner tienda
- **Enlace:** `/admin/dashboard?vista=banners`
- **Lo ve:** Solo administradores (permiso total)
- **Qué hay:** «Gestion de Banners» con pestañas Banners, Slots, Paquetes y Compras; botones «Comprar Banner» y «Nuevo Banner»; por banner: Ver detalle, Editar y Notas.
- **Se pregunta como:** banner tienda, banners, banner, slots, paquetes de banners, compras de banners, comprar un banner, gestion de banners, ver los banners, editar un banner

### Crear un banner
- **Dónde:** Productos digitales › Banner tienda › Nuevo Banner
- **Enlace:** `/admin/dashboard?vista=banners`
- **Lo ve:** Solo administradores (permiso total)
- **Qué hay:** Se crea con «Nuevo Banner» (o «Comprar Banner» para registrar una compra).
- **Cómo:**
  1. Entra a «Banner tienda».
  2. Toca «Nuevo Banner».
- **Se pregunta como:** crear un banner, nuevo banner, agregar un banner, subir un banner, poner un banner, publicar un banner

### Videotienda (videos de pago)
- **Dónde:** Productos digitales › Videotienda
- **Enlace:** `/admin/dashboard?vista=productos_videos`
- **Lo ve:** Solo administradores (permiso total)
- **Qué hay:** Abre el mismo dashboard de videos, ubicado en «Video Tienda»: pestañas Videos y Paquetes, grupos y su precio.
- **Se pregunta como:** videotienda, video tienda, videos de pago, videos de paga, vender videos, paquetes de videos, precio de un grupo de videos, tienda de videos, videos para vender, precio de un video, poner precio a un video, cobrar por un video, cuanto cuesta un video, armar un paquete de videos

## Programadores

### Subidor de archivos
- **Dónde:** Programadores › Subidor
- **Enlace:** `/admin/dashboard?vista=subidor`
- **Lo ve:** Solo administradores (permiso total)
- **Qué hay:** «Subidor General al servidor»: sube una imagen o archivo y devuelve su URL para usarla donde la necesites.
- **Cómo:**
  1. Entra a «Subidor».
  2. Sube el archivo.
  3. Copia la URL que te devuelve.
- **Se pregunta como:** subidor, subir una imagen, subir una foto, subir un archivo, url de una imagen, link de una imagen, cargar una imagen, imagen al servidor, subir un pdf, hosting de imagenes

### Gestión de usuarios de Residente
- **Dónde:** Programadores › Gestión de usuarios
- **Enlace:** `/admin/dashboard?vista=usuarios`
- **Lo ve:** Solo superadmin
- **Qué hay:** Lista de todos los usuarios de Residente con «Filtrar Usuarios» (por nombre o correo), «Nuevo Usuario» y «Ver Página».
- **Cómo:**
  1. Entra a «Gestión de usuarios».
  2. Busca por nombre o correo en «Filtrar Usuarios».
- **Se pregunta como:** usuarios, usuarios de residente, gestion de usuarios, ver los usuarios, lista de usuarios, crear un usuario, nuevo usuario, agregar un usuario, dar de alta un usuario, buscar un usuario, cuentas de usuarios, permisos de un usuario, administradores, colaboradores, quien tiene acceso

## Lo ve el cliente al iniciar sesión: página /dashboard-cliente

### Dashboard del cliente (clientes de media)
- **Dónde:** Lo ve el cliente al iniciar sesión: página /dashboard-cliente
- **Enlace:** `/admin/dashboard-cliente`
- **Lo ve:** Solo cuentas de cliente (rol cliente_media)
- **Qué hay:** El panel del cliente: vistas y clicks de su banner y de sus notas. Desde ahí crea sus notas (/dashboard-cliente/nueva); esas notas llegan a Contenidos de clientes › Noticias.
- **Se pregunta como:** dashboard del cliente, panel del cliente, como crea una nota un cliente, el cliente crea una nota, vistas del banner de un cliente, lo que ve el cliente, cliente media, nota de un cliente

## Sin botón en el menú: página /scraping-google

### Scraping de Google (ratings y sitios web de restaurantes)
- **Dónde:** Sin botón en el menú: página /scraping-google
- **Enlace:** `/admin/scraping-google`
- **Lo ve:** Rol residente
- **Qué hay:** Muestra el rating de Google de los restaurantes y la lista «Restaurantes sin sitio web». Por restaurante se puede volver a scrapear (borra cookies, hace warmup y reintenta) o borrar su scraping.
- **Se pregunta como:** scraping, scraping de google, rating de google, calificacion de google, restaurantes sin sitio web, restaurantes sin pagina web, volver a scrapear, datos de google

## Sin botón en el menú: página /portada-etiquetas

### ¿Qué se muestra en la portada y de dónde sale?
- **Dónde:** Sin botón en el menú: página /portada-etiquetas
- **Enlace:** `/admin/portada-etiquetas`
- **Lo ve:** Rol residente
- **Qué hay:** Cada bloque de la portada del sitio público con el filtro real que usa por detrás (etiqueta editorial, tipo de nota o formato de nota). Sirve para entender por qué el título de un bloque no siempre coincide con la etiqueta que se pone en el dashboard de notas.
- **Se pregunta como:** portada, que sale en la portada, bloques de la portada, etiquetas de la portada, por que sale esta nota en la portada, de donde sale la portada, portada etiquetas, filtro de la portada

## Sin botón en el menú: página /preguntassemanales

### Preguntas semanales
- **Dónde:** Sin botón en el menú: página /preguntassemanales
- **Enlace:** `/admin/preguntassemanales`
- **Lo ve:** Equipo interno de Residente
- **Qué hay:** Se escribe la pregunta de la semana con su fecha de publicación y de expiración, y abajo queda la lista «Preguntas existentes». La pregunta se muestra en /colaboradores («Envíanos tu consejo editorial»).
- **Se pregunta como:** preguntas semanales, pregunta de la semana, nueva pregunta semanal, consejo editorial, crear una pregunta, publicar una pregunta

## Sin botón en el menú: páginas /instahistory, /instarecomendaciones y /foto-news

### Instagram History y Foto Newsletter
- **Dónde:** Sin botón en el menú: páginas /instahistory, /instarecomendaciones y /foto-news
- **Enlace:** `/admin/instahistory`
- **Lo ve:** Equipo interno de Residente
- **Qué hay:** Páginas con el diseño de Instagram History (y de recomendaciones) y de foto para newsletter, que muestran las notas publicadas agrupadas por tipo de nota. No tienen opciones de edición.
- **Atajos:** Instagram recomendaciones (`/admin/instarecomendaciones`) · Foto Newsletter (`/admin/foto-news`)
- **Se pregunta como:** instagram, insta history, historia de instagram, instagram story, foto newsletter, foto para el newsletter, recomendaciones de instagram, imagen para instagram

## Menú de tu nombre (arriba a la derecha)

### Registro B2B (formulario con planes)
- **Dónde:** Menú de tu nombre (arriba a la derecha) › Registro B2B
- **Enlace:** `/admin/registrob2b`
- **Lo ve:** Rol residente con permiso total, y vendedores
- **Qué hay:** Abre el formulario de registro B2B con planes. El enlace está en el menú que se despliega al tocar tu nombre de usuario, arriba a la derecha.
- **Se pregunta como:** registro b2b, registrar un cliente b2b, dar de alta un cliente b2b, alta de cliente b2b, nuevo cliente b2b, planes b2b, vender un plan, contratar un plan

### Dashboard B2B (cuentas de cliente B2B)
- **Dónde:** Menú de tu nombre (arriba a la derecha) › Dashboard B2B
- **Enlace:** `/admin/dashboardb2b`
- **Lo ve:** Cuentas de cliente B2B
- **Qué hay:** El panel de las cuentas B2B. Para el resto de usuarios, ese mismo menú de tu nombre dice «Mi Dashboard» y lleva al dashboard de administración.
- **Se pregunta como:** dashboard b2b, panel b2b del cliente, mi dashboard b2b, panel del cliente b2b, mi dashboard

## Arriba a la derecha

### Cambiar entre menú v1 (tarjetas) y v2 (lateral)
- **Dónde:** Arriba a la derecha › interruptor «Menú v1 / v2»
- **Lo ve:** Equipo interno de Residente
- **Qué hay:** El interruptor del encabezado cambia entre el menú de tarjetas (v1) y el menú lateral (v2). En el lateral, el botón «Compactar menú» lo hace angosto.
- **Se pregunta como:** cambiar el menu, menu v1, menu v2, menu lateral, menu de tarjetas, compactar el menu, cambiar de version del menu, barra lateral, sidebar

### Cerrar sesión
- **Dónde:** Arriba a la derecha › Cerrar sesión
- **Lo ve:** Cualquier usuario
- **Qué hay:** El botón rojo «Cerrar sesión» del encabezado.
- **Se pregunta como:** cerrar sesion, salir, logout, desconectarme, salirme de mi cuenta

### Editar mi perfil
- **Dónde:** Arriba a la derecha › Editar mi perfil
- **Lo ve:** Colaboradores e invitados
- **Qué hay:** El botón azul «Editar mi perfil» del encabezado (solo para colaboradores e invitados).
- **Se pregunta como:** editar mi perfil, mi perfil, cambiar mi foto, cambiar mis datos, mis datos

## Menú v2

### Volver al inicio del dashboard
- **Dónde:** Menú v2 › Home  |  Menú v1 › ← Volver
- **Enlace:** `/admin/dashboard?vista=general`
- **Lo ve:** Equipo interno de Residente
- **Qué hay:** «Home» (menú lateral) o «← Volver» (menú de tarjetas) llevan a la pantalla con todos los botones. También sirve la flecha de atrás del navegador.
- **Se pregunta como:** inicio, home, volver, regresar, pantalla principal, todos los botones, ir al inicio, menu principal

## Pie de la página del dashboard

### Términos y condiciones
- **Dónde:** Pie de la página del dashboard › Términos y condiciones
- **Enlace:** `/admin/terminos-y-condiciones`
- **Lo ve:** Cualquier usuario
- **Qué hay:** Enlace al pie del dashboard.
- **Se pregunta como:** terminos y condiciones, terminos, condiciones, aviso legal, legal

