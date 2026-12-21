import * as React from "react";
import { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { catalogoTipoNotaGet } from "../../../api/catalogoSeccionesGet";
import { useClientesValidos } from "../../../../hooks/useClientesValidos";

let _tipoNotaCache = null;
let _tipoNotaCacheTime = 0;
const _TIPO_NOTA_TTL = 15 * 60 * 1000;

// Opciones por defecto (fallback)
const opcionesDefault = [
  { value: "", label: "Todos los tipos de nota" },
  { value: "mama-de-rocco", label: "Mama de Rocco" },
  { value: "Restaurantes", label: "Restaurantes" },
  { value: "Food & Drink", label: "Food & Drink" },
  { value: "Antojos", label: "Antojos" },
  { value: "Residente", label: "En portada" },
  { value: "Acervo", label: "Acervo" },
];

// Opciones que llegan del catálogo o de los permisos de usuarios y no van en este filtro.
// Solo se esconden de la lista: las notas de esos tipos no se tocan.
const OPCIONES_OCULTAS = new Set([
  "luztopia",
  "hey banco",
  "heybanco",
  "colaborador",
  "vendedor",
  "barrio antiguo",
  "giveaway",
  "notas",
  "heladossultana",
  "helados sultana",
  "otrocliente",
  "viajes",
  "b2b", // tiene su propio botón junto a las marcas
  "residente", // ya está arriba como "En portada"
]);
const nombreNormalizado = (op) => op.label.trim().toLowerCase();
// Quita las ocultas y las repetidas aunque cambien las mayúsculas: queda la primera.
const limpiarOpciones = (lista) => {
  const vistos = new Set();
  return lista.filter((op) => {
    const nombre = nombreNormalizado(op);
    if (OPCIONES_OCULTAS.has(nombre) || vistos.has(nombre)) return false;
    vistos.add(nombre);
    return true;
  });
};

// Función para obtener color de fondo y texto según el tipo de cliente
const getButtonStyles = (tipoCliente) => {
  if (tipoCliente === "barrio-antiguo") {
    return {
      backgroundColor: "#8e24aa",
      color: "#fff",
      borderColor: "#8e24aa",
    }; // Morado
  }
  if (tipoCliente === "mama-de-rocco") {
    return {
      backgroundColor: "#e91e63",
      color: "#fff",
      borderColor: "#e91e63",
    }; // Rosa
  }
  return { backgroundColor: "#fff", color: "#222", borderColor: "#bdbdbd" }; // Default
};

export default function FiltroTipoCliente({ tipoCliente, setTipoCliente }) {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [opciones, setOpciones] = useState(opcionesDefault);
  const [cargando, setCargando] = useState(true);
  const open = Boolean(anchorEl);
  const { clientesValidos } = useClientesValidos(); // Obtener clientes dinámicos

  // Cargar tipos de cliente dinámicamente
  useEffect(() => {
    const cargarTiposCliente = async () => {
      try {
        setCargando(true);
        let data;
        if (_tipoNotaCache && Date.now() - _tipoNotaCacheTime < _TIPO_NOTA_TTL) {
          data = _tipoNotaCache;
        } else {
          data = await catalogoTipoNotaGet();
          _tipoNotaCache = data;
          _tipoNotaCacheTime = Date.now();
        }

        // Crear opciones base con las opciones por defecto
        let opcionesDinamicas = [...opcionesDefault];

        // Agregar tipos estáticos de la API (si no están ya incluidos)
        if (
          data &&
          data.success &&
          Array.isArray(data.data) &&
          data.data.length > 0
        ) {
          const tiposEstaticos = data.data.map((tipo) => ({
            value: tipo.nombre
              .toLowerCase()
              .replace(/\s+/g, "-")
              .replace(/[áéíóúñ]/g, (match) => {
                const acentos = {
                  á: "a",
                  é: "e",
                  í: "i",
                  ó: "o",
                  ú: "u",
                  ñ: "n",
                };
                return acentos[match] || match;
              }),
            label: tipo.nombre,
          }));

          // Solo agregar tipos que no estén ya en las opciones por defecto
          const tiposNuevos = tiposEstaticos.filter(
            (tipo) => !opcionesDinamicas.some((op) => op.value === tipo.value)
          );
          opcionesDinamicas = [...opcionesDinamicas, ...tiposNuevos];
        }

        // Agregar clientes dinámicos (solo los que no estén ya en las opciones por defecto)
        if (clientesValidos && clientesValidos.length > 0) {
          const clientesComoTipos = clientesValidos
            .filter(
              (cliente) =>
                cliente !== "usuario" &&
                cliente !== "todo" &&
                cliente !== "todos"
            )
            .map((cliente) => ({
              value: cliente,
              label: cliente
                .replace(/-/g, " ")
                .replace(/\b\w/g, (l) => l.toUpperCase()),
            }))
            .filter(
              (cliente) =>
                !opcionesDinamicas.some((op) => op.value === cliente.value)
            );
          opcionesDinamicas = [...opcionesDinamicas, ...clientesComoTipos];
        }
        setOpciones(limpiarOpciones(opcionesDinamicas));
      } catch (error) {
        console.error("Error al cargar tipos de cliente:", error);
        // Mantener opciones por defecto en caso de error
        setOpciones(opcionesDefault);
      } finally {
        setCargando(false);
      }
    };

    cargarTiposCliente();
  }, [clientesValidos]); // Dependencia de clientesValidos

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = (value) => {
    setAnchorEl(null);
    if (typeof value === "string") setTipoCliente(value);
  };

  // Para mostrar el label del tipo de cliente seleccionado
  const labelActual =
    (tipoCliente && opciones.find((op) => op.value === tipoCliente)?.label) || "Tipo de nota";

  return (
    <div>
      <Button
        id="tipo-cliente-button"
        aria-controls={open ? "tipo-cliente-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        onClick={handleClick}
        variant="outlined"
        disabled={cargando}
        sx={{
          ...getButtonStyles(tipoCliente),
          fontWeight: "bold",
          fontSize: "0.8750rem", // text-sm
          borderRadius: "0.75rem", // rounded-xl
          paddingLeft: "0.75rem", // px-4
          paddingRight: "0.75rem",
          paddingTop: "0.3rem", // py-2
          paddingBottom: "0.3rem",
          minWidth: 0,
          textTransform: "none",
          boxShadow: "none",
          opacity: cargando ? 0.7 : 1,
          "&:hover": {
            ...getButtonStyles(tipoCliente),
            filter: "brightness(0.95)",
          },
        }}
      >
        {cargando ? "Cargando..." : labelActual}
        <ArrowDropDownIcon sx={{ ml: 0.25 }} />
      </Button>
      <Menu
        id="tipo-cliente-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={() => handleClose()}
        MenuListProps={{
          "aria-labelledby": "tipo-cliente-button",
        }}
      >
        {opciones.map((op) => (
          <MenuItem
            key={op.value}
            selected={tipoCliente === op.value}
            onClick={() => handleClose(op.value)}
          >
            {op.label}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
}
