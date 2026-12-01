import { useForm, FormProvider } from "react-hook-form";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../Context";
import Login from "../Login";
import useAutoguardado from "../../hooks/useAutoguardado";
import BannerRecuperacion from "../residente/componentes/compFormularioMain/componentes/BannerRecuperacion.jsx";
import {
  defaultValuesProveedor,
  CATEGORIAS_PROVEEDOR,
} from "./constantesProveedorEventos";
import BloqueGeneral from "./secciones/BloqueGeneral";
import EspecializadoPorCategoria from "./secciones/EspecializadoPorCategoria";
import {
  proveedorCrear,
  proveedorActualizar,
  proveedorSubirMedia,
  proveedorToggleStatus,
  mediaUrl,
} from "../api/proveedoresEventosApi";

const MAX_IMG_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_PDF_BYTES = 12 * 1024 * 1024; // 12 MB
const IMG_OK = /^(image\/(jpeg|jpg|png|webp|gif))$/i;

function validarArchivos(values) {
  const errores = [];
  const checkImg = (file, label) => {
    if (!file) return;
    if (!IMG_OK.test(file.type || "")) {
      errores.push(
        `${label}: formato no soportado (${file.type || "desconocido"}). Usa JPG, PNG o WebP.`
      );
    }
    if (file.size > MAX_IMG_BYTES) {
      errores.push(
        `${label}: pesa ${(file.size / 1024 / 1024).toFixed(1)} MB (máx. 10 MB).`
      );
    }
  };
  checkImg(values.logo_file, "Logotipo");
  checkImg(values.foto_principal_file, "Fotografía principal");
  if (Array.isArray(values.galeria_files)) {
    values.galeria_files.forEach((f, i) => checkImg(f, `Galería #${i + 1}`));
  }
  const pdf = values.catalogo_pdf_file;
  if (pdf) {
    if (pdf.type && pdf.type !== "application/pdf") {
      errores.push("El catálogo debe ser un PDF.");
    }
    if (pdf.size > MAX_PDF_BYTES) {
      errores.push(
        `PDF: pesa ${(pdf.size / 1024 / 1024).toFixed(1)} MB (máx. 12 MB).`
      );
    }
  }
  return errores;
}

function armarFormDataMedia(values) {
  const fd = new FormData();
  let tiene = false;
  if (values.logo_file) {
    fd.append("logo", values.logo_file);
    tiene = true;
  }
  if (values.foto_principal_file) {
    fd.append("foto_principal", values.foto_principal_file);
    tiene = true;
  }
  if (Array.isArray(values.galeria_files)) {
    for (const f of values.galeria_files.slice(0, 12)) {
      if (!f) continue;
      fd.append("galeria", f);
      tiene = true;
    }
  }
  if (values.catalogo_pdf_file) {
    fd.append("catalogo_pdf", values.catalogo_pdf_file);
    tiene = true;
  }
  return tiene ? fd : null;
}

function mapProveedorToForm(p) {
  if (!p) return defaultValuesProveedor;
  return {
    ...defaultValuesProveedor,
    ...p,
    categorias_extra: Array.isArray(p.categorias_extra) ? p.categorias_extra : [],
    contratacion: {
      ...defaultValuesProveedor.contratacion,
      ...(p.contratacion || {}),
    },
    contacto: {
      ...defaultValuesProveedor.contacto,
      ...(p.contacto || {}),
    },
    ficha_especializada: p.ficha_especializada || {},
    logo_preview: mediaUrl(p.url_logo),
    foto_principal_preview: mediaUrl(p.foto_principal),
    galeria: Array.isArray(p.galeria) ? p.galeria : [],
    galeria_files: [],
    logo_file: null,
    foto_principal_file: null,
    catalogo_pdf_file: null,
  };
}

export default function FormularioProveedorEventos({ proveedor, esEdicion }) {
  const { usuario, token } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const borradorParam = searchParams.get("borrador");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);
  const [okMsg, setOkMsg] = useState(null);

  const defaults = useMemo(
    () => mapProveedorToForm(proveedor),
    [proveedor]
  );

  const methods = useForm({
    defaultValues: defaults,
    mode: "onChange",
  });

  const { watch, handleSubmit, reset } = methods;

  const { borradorPendiente, recuperar, descartar, limpiar } = useAutoguardado({
    tipo: "proveedor_eventos",
    watch,
    reset,
    recordId: proveedor?.id,
    borradorParam,
    getTitulo: (v) => v?.nombre_comercial || "Proveedor eventos",
    listo: true,
  });

  if (!usuario || !token) return <Login />;

  const categoria = watch("categoria");
  const catLabel =
    CATEGORIAS_PROVEEDOR.find((c) => c.slug === categoria)?.label || categoria;

  const onSubmit = async (values, publicar = false) => {
    setGuardando(true);
    setError(null);
    setOkMsg(null);
    try {
      const problemasArchivo = validarArchivos(values);
      if (problemasArchivo.length) {
        throw new Error(problemasArchivo.join(" "));
      }

      // 1) Guardar datos en JSON liviano (sin base64).
      // 2) Subir archivos por multipart a /media (evita Failed to fetch por payload gigante).
      // 3) Si pide publicar, cambiar status después de tener foto.
      const payload = {
        nombre_comercial: values.nombre_comercial,
        anio_fundacion: values.anio_fundacion,
        descripcion: values.descripcion,
        frase_especialidad: values.frase_especialidad,
        municipio: values.municipio,
        direccion: values.direccion,
        municipios_cobertura: values.municipios_cobertura,
        atiende_fuera_nl: values.atiende_fuera_nl,
        cobra_traslado: values.cobra_traslado,
        tipos_evento: values.tipos_evento,
        contratacion: values.contratacion,
        contacto: values.contacto,
        video_url: values.video_url,
        categoria: values.categoria,
        categorias_extra: [],
        ficha_especializada: values.ficha_especializada || {},
        acepta_veracidad: values.acepta_veracidad,
        url_logo: values.url_logo || undefined,
        foto_principal: values.foto_principal || undefined,
        galeria: values.galeria || [],
        catalogo_pdf:
          typeof values.catalogo_pdf === "string" &&
          !values.catalogo_pdf.startsWith("blob:")
            ? values.catalogo_pdf
            : undefined,
        status: 0,
      };

      let saved;
      if (esEdicion && proveedor?.slug) {
        saved = await proveedorActualizar(token, proveedor.slug, payload);
      } else {
        saved = await proveedorCrear(token, payload);
      }

      const formData = armarFormDataMedia(values);
      if (formData && saved?.id) {
        saved = await proveedorSubirMedia(token, saved.id, formData);
      }

      if (publicar && usuario?.rol === "residente" && saved?.id) {
        saved = await proveedorToggleStatus(token, saved.id, 1);
      }

      limpiar();
      setOkMsg(
        publicar
          ? "Guardado y enviado a publicación."
          : "Borrador guardado correctamente."
      );
      if (!esEdicion && saved?.slug) {
        navigate(`/formulario-proveedor-eventos/${saved.slug}`, {
          replace: true,
        });
      }
    } catch (e) {
      setError(e.message || "Error al guardar");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <FormProvider {...methods}>
      <div className="max-w-[1080px] mx-auto px-4 sm:px-0 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
          <div>
            <p className="text-xs uppercase tracking-wide text-neutral-500 mb-1">
              Vivir y Convivir · Proveedores
            </p>
            <h1 className="font-haas text-2xl sm:text-3xl font-semibold">
              {esEdicion ? "Editar micrositio" : "Nuevo micrositio de proveedor"}
            </h1>
            <p className="text-sm text-neutral-600 mt-1">
              Categoría activa: <strong>{catLabel}</strong>
            </p>
          </div>
          <div className="flex gap-2 text-sm">
            <Link
              to="/proveedores-eventos"
              className="rounded-lg border border-neutral-300 px-3 py-2 hover:bg-neutral-50"
            >
              Ver listado
            </Link>
            {proveedor?.slug ? (
              <a
                href={`https://residente.mx/proveedores-eventos/${proveedor.slug}?preview=1`}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-neutral-300 px-3 py-2 hover:bg-neutral-50"
              >
                Vista previa
              </a>
            ) : null}
          </div>
        </div>

        {borradorPendiente ? (
          <BannerRecuperacion
            borrador={borradorPendiente}
            onRecuperar={recuperar}
            onDescartar={descartar}
          />
        ) : null}

        {error ? (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}
        {okMsg ? (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {okMsg}
          </div>
        ) : null}

        <form
          onSubmit={handleSubmit((v) => onSubmit(v, false))}
          className="space-y-2"
        >
          <BloqueGeneral />
          <EspecializadoPorCategoria />

          <div className="mt-8 pt-6 border-t border-neutral-200 flex flex-wrap gap-2 justify-end">
            <button
              type="submit"
              disabled={guardando}
              className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium disabled:opacity-50"
            >
              {guardando ? "Guardando…" : "Guardar borrador"}
            </button>
            {usuario?.rol === "residente" ? (
              <button
                type="button"
                disabled={guardando}
                onClick={handleSubmit((v) => onSubmit(v, true))}
                className="rounded-lg bg-neutral-900 text-white px-4 py-2 text-sm font-medium disabled:opacity-50"
              >
                Guardar y publicar
              </button>
            ) : null}
          </div>
        </form>
      </div>
    </FormProvider>
  );
}
