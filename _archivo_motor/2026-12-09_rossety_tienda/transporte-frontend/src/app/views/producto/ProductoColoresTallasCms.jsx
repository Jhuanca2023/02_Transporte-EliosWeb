import React, { useState } from "react";
import {
  Box, Typography, IconButton, TextField, Chip, Stack, Button, Tooltip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

const ACCENT = "#8C6B2E";

export const PALETA_COLORES_DEFECTO = [
  { hex: "#d51e35", nombre: "Rojo" }, { hex: "#f59ab0", nombre: "Rosa" },
  { hex: "#f4cc46", nombre: "Amarillo" }, { hex: "#ffffff", nombre: "Blanco" },
  { hex: "#f2e3ca", nombre: "Crema" }, { hex: "#a58bd1", nombre: "Lila" },
  { hex: "#3f8b56", nombre: "Verde" }, { hex: "#4b8ac9", nombre: "Azul" },
];

export const TALLAS_POLO_DEFECTO = ["S", "M", "L", "XL", "XXL"];

const normalizeHex = (hex) => {
  let v = (hex || "").trim();
  if (!v) return "#888888";
  if (!v.startsWith("#")) v = `#${v}`;
  if (/^#[0-9a-f]{3}$/i.test(v)) v = "#" + [...v.slice(1)].map(c => c + c).join("");
  return v.slice(0, 7);
};

const toNum = (v, fallback = 0) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : fallback;
};

/** @returns {{ talla: string, precio: string|number, stock: string|number }[]} */
export function parseTallasVariantes(raw, fallbackPrecio = "", fallbackStock = "0") {
  const basePrecio = fallbackPrecio === "" || fallbackPrecio == null ? "" : fallbackPrecio;
  const baseStock = fallbackStock === "" || fallbackStock == null ? "0" : fallbackStock;

  // Array vacío explícito = producto sin tallas
  if (Array.isArray(raw)) {
    if (raw.length === 0) return [];
    return raw.map((item) => {
      if (typeof item === "string") {
        return { talla: item.trim(), precio: basePrecio, stock: baseStock };
      }
      return {
        talla: String(item?.talla || item?.nombre || "").trim(),
        precio: item?.precio ?? basePrecio,
        stock: item?.stock ?? baseStock,
      };
    }).filter((v) => v.talla);
  }

  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed === "" || trimmed === "[]" || trimmed === "null") {
      return [];
    }
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parseTallasVariantes(parsed, basePrecio, baseStock);
      }
    } catch {
      /* CSV legado */
      const list = trimmed.split(",").map((t) => t.trim()).filter(Boolean);
      if (list.length) {
        return list.map((t) => ({ talla: t, precio: basePrecio, stock: baseStock }));
      }
      return [];
    }
  }

  // Sin dato (producto nuevo): por defecto tallas de polo
  if (raw == null) {
    return TALLAS_POLO_DEFECTO.map((t) => ({
      talla: t,
      precio: basePrecio,
      stock: baseStock,
    }));
  }

  return [];
}

/** Compat: lista de nombres de talla. */
export function parseTallasDisponibles(raw) {
  return parseTallasVariantes(raw).map((v) => v.talla);
}

export function serializeColoresDisponibles(colores) {
  return JSON.stringify(
    (colores || []).map((c) => ({
      hex: normalizeHex(c.hex),
      nombre: (c.nombre || "Color").trim(),
    }))
  );
}

export function serializeTallasDisponibles(tallas) {
  const names = (tallas || []).map((t) => (
    typeof t === "string" ? t.trim() : String(t?.talla || "").trim()
  )).filter(Boolean);
  return names.join(",");
}

export function serializeTallasVariantes(tallas) {
  return JSON.stringify(
    (tallas || []).map((t) => ({
      talla: String(t?.talla || "").trim(),
      precio: Math.max(0, toNum(t?.precio, 0)),
      stock: Math.max(0, Math.floor(toNum(t?.stock, 0))),
    })).filter((t) => t.talla)
  );
}

export function parseColoresDisponibles(raw) {
  // Array vacío explícito = producto sin colores
  if (Array.isArray(raw)) {
    return raw.map((c) => ({
      hex: normalizeHex(c.hex),
      nombre: c.nombre || "Color",
    })).filter((c) => c.hex);
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed === "" || trimmed === "[]" || trimmed === "null") {
      return [];
    }
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parseColoresDisponibles(parsed);
      }
    } catch {
      /* ignore */
    }
  }
  // Sin dato (producto nuevo): sin colores por defecto
  if (raw == null) {
    return [];
  }
  return [];
}

/**
 * Administrador de colores y tallas con precio/stock por medida.
 */
export default function ProductoColoresTallasCms({
  colores,
  tallas,
  colorPrincipal,
  onChange,
  defaultPrecio = "",
  defaultStock = "0",
}) {
  const [nuevaTalla, setNuevaTalla] = useState("");

  const variantes = Array.isArray(tallas) ? tallas : [];

  const setColores = (next) => onChange({ colores: next, tallas: variantes, colorPrincipal });
  const setTallas = (next) => onChange({ colores, tallas: next, colorPrincipal });
  const setColorPrincipal = (hex) => onChange({ colores, tallas: variantes, colorPrincipal: normalizeHex(hex) });

  const updateColor = (index, field, value) => {
    const next = [...(colores || [])];
    const oldHex = normalizeHex(next[index]?.hex);
    next[index] = {
      ...next[index],
      [field]: field === "hex" ? normalizeHex(value) : value,
    };
    if (field === "hex" && normalizeHex(colorPrincipal) === oldHex) {
      onChange({ colores: next, tallas: variantes, colorPrincipal: normalizeHex(value) });
      return;
    }
    setColores(next);
  };

  const addColor = () => {
    setColores([...(colores || []), { hex: "#888888", nombre: "Nuevo color" }]);
  };

  const removeColor = (index) => {
    const next = (colores || []).filter((_, i) => i !== index);
    const stillHasPrincipal = next.some(
      (c) => normalizeHex(c.hex) === normalizeHex(colorPrincipal)
    );
    onChange({
      colores: next,
      tallas: variantes,
      colorPrincipal: stillHasPrincipal ? colorPrincipal : (next[0]?.hex || ""),
    });
  };

  const clearAllColores = () => {
    onChange({ colores: [], tallas: variantes, colorPrincipal: "" });
  };

  const restorePalette = () => {
    onChange({ colores: PALETA_COLORES_DEFECTO.map(c => ({ ...c })), tallas: variantes, colorPrincipal: PALETA_COLORES_DEFECTO[0].hex });
  };

  const hasTalla = (name) => variantes.some((v) => String(v.talla).toUpperCase() === String(name).toUpperCase());

  const toggleTalla = (talla) => {
    const key = String(talla).trim().toUpperCase();
    if (hasTalla(key)) {
      // Permitir dejar el producto sin tallas (precio/stock base)
      setTallas(variantes.filter((v) => String(v.talla).toUpperCase() !== key));
      return;
    }
    setTallas([
      ...variantes,
      { talla: key, precio: defaultPrecio || "", stock: defaultStock || "0" },
    ]);
  };

  const updateVariante = (talla, field, value) => {
    const key = String(talla).toUpperCase();
    setTallas(variantes.map((v) => (
      String(v.talla).toUpperCase() === key ? { ...v, [field]: value } : v
    )));
  };

  const removeVariante = (talla) => {
    const key = String(talla).toUpperCase();
    setTallas(variantes.filter((v) => String(v.talla).toUpperCase() !== key));
  };

  const clearAllTallas = () => setTallas([]);

  const addTallaCustom = () => {
    const t = nuevaTalla.trim().toUpperCase();
    if (!t) return;
    if (!hasTalla(t)) {
      setTallas([
        ...variantes,
        { talla: t, precio: defaultPrecio || "", stock: defaultStock || "0" },
      ]);
    }
    setNuevaTalla("");
  };

  const restoreTallasPolo = () => setTallas(
    TALLAS_POLO_DEFECTO.map((t) => ({
      talla: t,
      precio: defaultPrecio || "",
      stock: defaultStock || "0",
    }))
  );

  const fieldSx = {
    "& .MuiInputBase-root": { fontSize: "0.75rem", color: "#f1f5f9", bgcolor: "rgba(255,255,255,0.06)" },
    "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
    "& .MuiInputLabel-root": { color: "#94a3b8", fontSize: "0.68rem" },
  };

  return (
    <Box>
      {/* ── Colores ── */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.8 }}>
        <Typography sx={{ fontSize: "0.62rem", fontWeight: 700, color: ACCENT, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Colores disponibles (opcionales)
        </Typography>
        <Stack direction="row" spacing={0.5}>
          {(colores || []).length > 0 && (
            <Tooltip title="Quitar todos los colores">
              <IconButton size="small" onClick={clearAllColores} sx={{ color: "#ef4444" }}>
                <DeleteOutlineIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Paleta estándar Valento">
            <IconButton size="small" onClick={restorePalette} sx={{ color: "#94a3b8" }}>
              <RestartAltIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Agregar color">
            <IconButton size="small" onClick={addColor} sx={{ color: ACCENT }}>
              <AddIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      <Typography sx={{ color: "#64748b", fontSize: "0.58rem", mb: 1, lineHeight: 1.35 }}>
        {(colores || []).length
          ? "Código hex o selector. El color marcado es el principal en la tienda."
          : "Sin colores: el producto se vende sin selector de color (ideal para detalles únicos)."}
      </Typography>

      <Stack spacing={0.8} sx={{ mb: 1.5 }}>
        {(colores || []).map((color, index) => {
          const isPrincipal = normalizeHex(colorPrincipal) === normalizeHex(color.hex);
          return (
            <Box
              key={`color-${index}`}
              sx={{
                display: "flex", alignItems: "center", gap: 0.8,
                p: 0.8, borderRadius: "8px",
                border: isPrincipal ? `2px solid ${ACCENT}` : "1px solid rgba(255,255,255,0.12)",
                bgcolor: "rgba(255,255,255,0.04)",
                cursor: "pointer",
              }}
              onClick={() => setColorPrincipal(color.hex)}
            >
              <Box
                component="label"
                sx={{
                  width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
                  border: "2px solid rgba(255,255,255,0.25)",
                  overflow: "hidden", cursor: "pointer", display: "block",
                  bgcolor: normalizeHex(color.hex),
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="color"
                  value={normalizeHex(color.hex)}
                  onChange={(e) => updateColor(index, "hex", e.target.value)}
                  style={{
                    width: "100%", height: "100%", border: "none", padding: 0,
                    cursor: "pointer", background: "transparent",
                  }}
                />
              </Box>
              <TextField
                size="small"
                value={color.nombre || ""}
                placeholder="Nombre del color"
                onChange={(e) => updateColor(index, "nombre", e.target.value)}
                onClick={(e) => e.stopPropagation()}
                sx={{
                  flex: 1,
                  "& .MuiInputBase-root": { fontSize: "0.78rem", color: "#f1f5f9", bgcolor: "rgba(255,255,255,0.06)" },
                  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
                }}
              />
              <TextField
                size="small"
                value={normalizeHex(color.hex)}
                placeholder="#000000"
                onChange={(e) => updateColor(index, "hex", e.target.value)}
                onClick={(e) => e.stopPropagation()}
                sx={{
                  width: 88,
                  "& .MuiInputBase-root": { fontSize: "0.72rem", color: "#94a3b8", bgcolor: "rgba(255,255,255,0.06)" },
                  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
                }}
              />
              <IconButton
                size="small"
                onClick={(e) => { e.stopPropagation(); removeColor(index); }}
                sx={{ color: "#ef4444" }}
              >
                <DeleteOutlineIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
