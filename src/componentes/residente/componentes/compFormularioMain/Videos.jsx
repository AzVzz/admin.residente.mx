import { useState, useEffect } from "react";
import { useAuth } from "../../../Context";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { obtenerVideoPorId, editarVideo } from "../../../api/videosApi";
import { gruposAdminGet } from "../../../api/videoGruposApi";
import { iniciarSubida } from "../../../api/subidasVideoStore";
import { MAX_UPLOAD_BYTES } from "../../../api/videoLimites";
import SeguimientoSubidaVideo from "./SeguimientoSubidaVideo";
import { formatearMB } from "./formatoSubida";

const FormularioVideo = () => {
  const { token, usuario } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams(); // Obtener el ID de la URL si existe
  const [params] = useSearchParams();
  const esNovedadNueva = params.get("novedad") === "1";

  // Determinar si estamos en modo edición
  const esModoEdicion = !!id;

  const [formData, setFormData] = useState({
    imagen: null,
    video: null,
    titulo: "",
    fecha: new Date().toISOString().split("T")[0],
    activo: true, // Por defecto, los videos se crean como activos
    tipo: 'editorial', // Por defecto, los videos se crean como editoriales
    mandar_b2b: false,
    pagina_principal: false,
    crisis_restaurantera: false,
    revista_digital: false,
    lo_mas_nuevo: esNovedadNueva,
    gratis_hasta: "",
    precio_novedad: "",
    grupo_novedad_id: "",
    grupo_novedad_titulo: "",
  });
  const [novedadYaDePago, setNovedadYaDePago] = useState(false);
  const [gruposNovedad, setGruposNovedad] = useState([]);

  const [cargando, setCargando] = useState(false);
  const [cargandoInicial, setCargandoInicial] = useState(esModoEdicion);
  const [error, setError] = useState(null);
  const [imagenPreview, setImagenPreview] = useState(null);
  const [imagenActual, setImagenActual] = useState(null); // Para mostrar la imagen actual en modo edición
  const [tieneArchivo, setTieneArchivo] = useState(false);
  const [nombreVideo, setNombreVideo] = useState("");

  // Verificar autenticación
  if (!token || !usuario) {
    navigate(`/registro`, { replace: true });
    return null;
  }

  // Cargar datos del video si estamos en modo edición
  useEffect(() => {
    if (esModoEdicion && id) {
      cargarVideoParaEditar();
    }
  }, [id, token]);

  const cargarVideoParaEditar = async () => {
    try {
      setCargandoInicial(true);
      setError(null);

      const video = await obtenerVideoPorId(id, token);
      //console.log('Video cargado para editar:', video);

      // Formatear la fecha para el input de tipo date
      const fechaFormateada = video.fecha ? new Date(video.fecha).toISOString().split('T')[0] : '';

      setFormData({
        imagen: null, // No cargar imagen en el input, solo mostrar preview
        video: null,
        titulo: video.titulo || "",
        fecha: fechaFormateada,
        activo: video.activo !== undefined ? video.activo : video.estado,
        tipo: video.tipo || 'editorial',
        mandar_b2b: Boolean(video.mandar_b2b),
        pagina_principal: Boolean(video.pagina_principal),
        crisis_restaurantera: Boolean(video.crisis_restaurantera),
        revista_digital: Boolean(video.revista_digital),
        lo_mas_nuevo: Boolean(video.lo_mas_nuevo),
        gratis_hasta: video.gratis_hasta ? String(video.gratis_hasta).slice(0, 10) : "",
        precio_novedad: video.precio_novedad != null ? String(video.precio_novedad) : "",
        grupo_novedad_id: video.grupo_novedad_id ? String(video.grupo_novedad_id) : "",
        grupo_novedad_titulo: "",
      });
      setNovedadYaDePago(Boolean(video.paquete_novedad_id && video.privado));
      setTieneArchivo(Boolean(video.archivo));

      // Mostrar la imagen actual
      setImagenActual(video.imagen);
      setImagenPreview(video.imagen);

    } catch (err) {
      console.error('Error al cargar video para editar:', err);
      setError('Error al cargar el video para editar');
    } finally {
      setCargandoInicial(false);
    }
  };

  useEffect(() => {
    if (!token || !formData.lo_mas_nuevo) return undefined;
    let vivo = true;
    gruposAdminGet(token)
      .then((lista) => {
        if (!vivo) return;
        setGruposNovedad((Array.isArray(lista) ? lista : []).filter((g) => g.novedad));
      })
      .catch((err) => {
        if (vivo) setError(err.message || "No se pudieron cargar los grupos");
      });
    return () => {
      vivo = false;
    };
  }, [token, formData.lo_mas_nuevo]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImagenChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        imagen: file
      }));

      // Crear preview de la nueva imagen
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagenPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoChange = (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    if (file.size > MAX_UPLOAD_BYTES) {
      setError(
        `El video pesa ${formatearMB(file.size)}. El máximo permitido es ${formatearMB(MAX_UPLOAD_BYTES)}.`,
      );
      input.value = "";
      setFormData((prev) => ({ ...prev, video: null }));
      setNombreVideo("");
      return;
    }

    // Se sube tal cual; el servidor lo comprime.
    setError(null);
    setFormData((prev) => ({ ...prev, video: file }));
    setNombreVideo(`${file.name} (${formatearMB(file.size)})`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError(null);

    try {
      if (!formData.titulo.trim() || !formData.fecha || !formData.tipo) {
        setError("El título, la fecha y el tipo son obligatorios.");
        setCargando(false);
        return;
      }

      if (formData.lo_mas_nuevo && !novedadYaDePago) {
        if (!formData.gratis_hasta) {
          setError("Elige en el calendario hasta qué día el video se ve gratis.");
          setCargando(false);
          return;
        }
        if (!formData.grupo_novedad_id) {
          setError("Elige el grupo al que pasará el video cuando caduque, o crea uno nuevo.");
          setCargando(false);
          return;
        }
        if (formData.grupo_novedad_id === "nuevo" && !(Number(formData.precio_novedad) > 0)) {
          setError("Indica el precio del grupo nuevo.");
          setCargando(false);
          return;
        }
      }

      if (!esModoEdicion && !formData.video) {
        setError("Sube el archivo de video.");
        setCargando(false);
        return;
      }

      const formDataToSend = new FormData();

      if (formData.imagen) {
        formDataToSend.append("imagen", formData.imagen);
      }
      if (formData.video) {
        formDataToSend.append("video", formData.video);
      }

      formDataToSend.append("titulo", formData.titulo.trim());
      formDataToSend.append("fecha", formData.fecha);
      formDataToSend.append("tipo", formData.tipo);
      formDataToSend.append("estado", formData.activo.toString());
      formDataToSend.append("mandar_b2b", formData.mandar_b2b.toString());
      formDataToSend.append("pagina_principal", formData.pagina_principal.toString());
      formDataToSend.append("crisis_restaurantera", formData.crisis_restaurantera.toString());
      formDataToSend.append("revista_digital", formData.revista_digital.toString());
      formDataToSend.append("lo_mas_nuevo", formData.lo_mas_nuevo.toString());
      if (formData.lo_mas_nuevo) {
        formDataToSend.append("gratis_hasta", formData.gratis_hasta);
        if (formData.grupo_novedad_id === "nuevo") {
          formDataToSend.append("crear_grupo_novedad", "true");
          formDataToSend.append("grupo_novedad_titulo", formData.grupo_novedad_titulo.trim());
          formDataToSend.append("precio_novedad", String(formData.precio_novedad));
        } else if (formData.grupo_novedad_id) {
          formDataToSend.append("grupo_novedad_id", String(formData.grupo_novedad_id));
        }
      }

      if (formData.video) {
        // Con archivo: la subida corre aparte (sigue aunque cambies de pantalla)
        // y esta pantalla pasa a mostrar su avance.
        const uploadId = await iniciarSubida({
          formData: formDataToSend,
          token,
          titulo: formData.titulo.trim(),
          esEdicion: esModoEdicion,
          videoId: id,
        });
        if (uploadId) {
          navigate(
            `${esModoEdicion ? `/videosFormulario/${id}` : "/videosFormulario"}?subida=${uploadId}`,
            { replace: true },
          );
          return;
        }
      } else {
        await editarVideo(id, formDataToSend, token);
        alert("¡Video editado exitosamente!");
      }

      navigate("/videosDashboard");

    } catch (err) {
      console.error('Error en el formulario:', err);
      setError(err.message || "Error al procesar el video");
    } finally {
      setCargando(false);
    }
  };

  // Mostrar loading inicial si estamos cargando datos para editar
  if (cargandoInicial) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando video para editar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate("/videosDashboard")}
              className="inline-flex items-center px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FaArrowLeft className="w-5 h-5 mr-2" />
              Regresar
            </button>
            <h1 className="text-3xl font-bold text-gray-900">
              {esModoEdicion
                ? "Editar Video"
                : formData.lo_mas_nuevo
                  ? "Video para Lo más nuevo"
                  : "Crear Nuevo Video"}
            </h1>
          </div>
        </div>

        {/* Formulario */}
        <div className="bg-white rounded-lg shadow p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">
                Título *
              </label>
              <input
                type="text"
                name="titulo"
                value={formData.titulo}
                onChange={handleInputChange}
                placeholder="Título que aparece debajo del video"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">
                {esModoEdicion ? "Reemplazar video (opcional)" : "Archivo de video *"}
              </label>
              <input
                type="file"
                accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
                onChange={handleVideoChange}
                disabled={cargando}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-60"
              />
              <p className="mt-2 text-sm text-gray-500">
                MP4, MOV o WEBM, hasta {formatearMB(MAX_UPLOAD_BYTES)}. Se sube
                tal cual y el servidor se encarga de comprimirlo.
                {nombreVideo ? ` Seleccionado: ${nombreVideo}` : ""}
              </p>
              {esModoEdicion && tieneArchivo && !formData.video && (
                <p className="mt-1 text-sm text-gray-500">
                  Este video ya tiene un archivo. Súbelo de nuevo solo si quieres reemplazarlo.
                </p>
              )}
            </div>

            {/* Imagen */}
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">
                Portada (opcional)
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImagenChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {imagenPreview && (
                  <div className="flex-shrink-0">
                    <img
                      src={imagenPreview}
                      alt="Preview"
                      className="h-20 w-20 rounded-lg object-cover"
                    />
                  </div>
                )}
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Si no subes portada, se toma un frame del video.
              </p>
              {esModoEdicion && imagenActual && !formData.imagen && (
                <p className="mt-2 text-sm text-gray-500">
                  Imagen actual: {imagenActual.split('/').pop()}
                </p>
              )}
            </div>

            {/* Fecha */}
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">
                Fecha del Video *
              </label>
              <input
                type="date"
                name="fecha"
                value={formData.fecha}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {formData.lo_mas_nuevo && (
              <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                <p className="text-base font-medium text-gray-700">Lo más nuevo</p>
                <p className="text-sm text-gray-500">
                  Este video sale en la columna Lo más nuevo de B2B y se puede ver gratis hasta la fecha del calendario. Al día siguiente entra al grupo que elijas y ese grupo se vende con un solo precio.
                </p>
                {novedadYaDePago ? (
                  <p className="text-sm text-gray-700">
                    Ya entró a su grupo de pago. El precio se cambia en la tarjeta del grupo.
                  </p>
                ) : (
                  <>
                    <div>
                      <label className="block text-base font-medium text-gray-700 mb-2">
                        Calendario *
                      </label>
                      <input
                        type="date"
                        name="gratis_hasta"
                        value={formData.gratis_hasta}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        Hasta este día, inclusive, cualquiera puede verlo gratis.
                      </p>
                    </div>
                    <div>
                      <label className="block text-base font-medium text-gray-700 mb-2">
                        Grupo al caducar *
                      </label>
                      <select
                        name="grupo_novedad_id"
                        value={formData.grupo_novedad_id}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      >
                        <option value="">Elige un grupo</option>
                        {gruposNovedad.map((grupo) => (
                          <option key={grupo.id} value={String(grupo.id)}>
                            {grupo.titulo}
                            {grupo.precio
                              ? ` · ${Number(grupo.precio).toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 })}`
                              : ""}
                          </option>
                        ))}
                        <option value="nuevo">Crear grupo nuevo</option>
                      </select>
                      <p className="mt-2 text-sm text-gray-500">
                        Si eliges un grupo que ya existe, este video entra a ese grupo y se vende al precio del grupo.
                      </p>
                    </div>
                    {formData.grupo_novedad_id && formData.grupo_novedad_id !== "nuevo" && (
                      <p className="text-sm text-gray-700">
                        Cuando caduque, se vende junto con ese grupo
                        {(() => {
                          const grupo = gruposNovedad.find((g) => String(g.id) === String(formData.grupo_novedad_id));
                          if (!grupo?.precio) return ".";
                          return ` por ${Number(grupo.precio).toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 })}.`;
                        })()}
                      </p>
                    )}
                    {formData.grupo_novedad_id === "nuevo" && (
                      <>
                        <div>
                          <label className="block text-base font-medium text-gray-700 mb-2">
                            Nombre del grupo
                          </label>
                          <input
                            type="text"
                            name="grupo_novedad_titulo"
                            value={formData.grupo_novedad_titulo}
                            onChange={handleInputChange}
                            placeholder={`Grupo ${gruposNovedad.length + 1}`}
                            maxLength={150}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <p className="mt-2 text-sm text-gray-500">
                            Si lo dejas vacío, se llama Grupo {gruposNovedad.length + 1}.
                          </p>
                        </div>
                        <div>
                          <label className="block text-base font-medium text-gray-700 mb-2">
                            Precio del grupo *
                          </label>
                          <input
                            type="number"
                            name="precio_novedad"
                            min="1"
                            step="0.01"
                            value={formData.precio_novedad}
                            onChange={handleInputChange}
                            placeholder="499"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            required
                          />
                          <p className="mt-2 text-sm text-gray-500">
                            En pesos. Es el precio de todo el grupo, no de un solo video.
                          </p>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Tipo de Video */}
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">Tipo de Video *</label>
              <div className="flex gap-6">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="tipo"
                    value="editorial"
                    checked={formData.tipo === 'editorial'}
                    onChange={handleInputChange}
                    className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-3 text-base text-gray-700">Editorial</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="tipo"
                    value="comercial"
                    checked={formData.tipo === 'comercial'}
                    onChange={handleInputChange}
                    className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-3 text-base text-gray-700">Comercial</span>
                </label>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Selecciona si es contenido editorial (periodístico) o comercial (publicidad)
              </p>
            </div>

            {/* Activo no publica el video: el destino se elige abajo. */}
            <div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="activo"
                  checked={formData.activo}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-base font-medium text-gray-700">
                  Marcar video como activo
                </label>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Activo solo guarda el video. No lo publica en la página oficial.
              </p>
            </div>

            <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-base font-medium text-gray-700">Escoge dónde se muestra</p>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="pagina_principal"
                  checked={formData.pagina_principal}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-base text-gray-700">
                  Página principal
                </label>
              </div>
              <p className="text-sm text-gray-500">
                Márcalo solo si este video debe salir en la página oficial. B2B se elige en la sección de abajo.
              </p>
            </div>

            <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-base font-medium text-gray-700">Revista Digital (main)</p>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="revista_digital"
                  checked={formData.revista_digital}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-base text-gray-700">
                  Mostrar en la Revista Digital del main
                </label>
              </div>
              <p className="text-sm text-gray-500">
                Si lo marcas, este video aparece como la primera diapositiva del carrusel de la Revista Digital en el home. Si hay varios marcados, se usa el más reciente.
              </p>
            </div>

            <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-base font-medium text-gray-700">Publicar en B2B</p>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="mandar_b2b"
                  checked={formData.mandar_b2b}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-base text-gray-700">
                  Mandar a B2B
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="crisis_restaurantera"
                  checked={formData.crisis_restaurantera}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-base text-gray-700">
                  Crisis restaurantera
                </label>
              </div>
              <p className="text-sm text-gray-500">
                Si marcas Crisis restaurantera, el video aparece en esa tira de B2B como una nota. Al abrirlo se reproduce el video.
              </p>
            </div>

            {/* Mensajes de error y éxito */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Botón de envío */}
            <button
              type="submit"
              disabled={cargando || (!formData.video && !esModoEdicion)}
              className={`w-full py-3 px-6 rounded-lg font-medium text-white transition-colors ${
                cargando
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {cargando ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  {formData.video ? "Iniciando la subida…" : "Guardando…"}
                </div>
              ) : (
                esModoEdicion ? "Guardar Cambios" : "Crear Video"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

/**
 * /videosFormulario[/:id]            → formulario.
 * /videosFormulario[/:id]?subida=ID  → avance de esa subida (a donde lleva la
 *                                      barra del dashboard).
 */
const Videos = () => {
  const [params] = useSearchParams();
  const { id } = useParams();
  const subida = params.get("subida");

  if (subida) {
    return (
      <SeguimientoSubidaVideo
        uploadId={subida}
        rutaFormulario={id ? `/videosFormulario/${id}` : "/videosFormulario"}
      />
    );
  }
  return <FormularioVideo />;
};

export default Videos;
