import React from "react";
import {
  Box, Typography, Chip, IconButton, Tooltip, Avatar,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ArticleIcon from "@mui/icons-material/Article";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import CollectionsBookmarkIcon from "@mui/icons-material/CollectionsBookmark";
import { authJWTConfig } from "app/authJWTConfig";

const DomainBackend = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;

const C = {
  dark: "#1e293b",
  accent: "#8C6B2E",
  border: "#e2e8f0",
  muted: "#94a3b8",
  head: "#f8fafc",
};

const BADGE_COLORS = {
  NUEVO: { bg: "#111", color: "#fff" },
  POPULAR: { bg: "#f4a261", color: "#fff" },
  LIMITADO: { bg: "#6a0572", color: "#fff" },
};

function productCode(p) {
  return String(p.codigo_producto_new || p.codigo_producto || "").trim();
}

function money(v) {
  const n = Number(v);
  return Number.isFinite(n) ? `S/ ${n.toFixed(2)}` : "—";
}

function imgSrc(path) {
  if (!path) return null;
  if (String(path).startsWith("http") || String(path).startsWith("blob")) return path;
  return DomainBackend + path;
}

function isEnColeccion(p) {
  return p?.en_home === true || p?.en_home === 1 || p?.en_home === "S" || p?.en_home === "1";
}

/** Extrae medidas/tallas con stock (sin inventar defaults). */
function medidasDelProducto(p) {
  const raw =
    p?.tallas_variantes != null && p?.tallas_variantes !== ""
      ? p.tallas_variantes
      : (p?.tallas_disponibles ?? p?.medidas ?? null);

  if (raw == null || raw === "" || raw === "[]" || raw === "null") return [];

  const mapItem = (item) => {
    if (typeof item === "string") {
      const talla = item.trim();
      return talla ? { talla, stock: null } : null;
    }
    const talla = String(item?.talla || item?.nombre || "").trim();
    if (!talla) return null;
    const stock = item?.stock != null && item?.stock !== "" ? Number(item.stock) : null;
    return { talla, stock: Number.isFinite(stock) ? Math.max(0, stock) : null };
  };

  if (Array.isArray(raw)) {
    return raw.map(mapItem).filter(Boolean);
  }

  if (typeof raw === "string") {
    const trimmed = raw.trim();
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map(mapItem).filter(Boolean);
      }
    } catch {
      /* CSV legado: S,M,L */
    }
    return trimmed.split(",").map((t) => t.trim()).filter(Boolean).map((talla) => ({ talla, stock: null }));
  }

  return [];
}

/** Stock a mostrar: suma de medidas si existen; si no, stock general. */
function stockVisible(p, medidas) {
  if (medidas.length > 0 && medidas.every((m) => m.stock != null)) {
    return medidas.reduce((acc, m) => acc + (Number(m.stock) || 0), 0);
  }
  return Number(p.stock) || 0;
}

/**
 * Vista tabla de productos para Liam.
 * Los filtros/consultas viven en ProductoFilterBar + listarPaginado (API).
 */
export default function ProductoTablaView({
  productos = [],
  categorias = [],
  total = 0,
  onEdit,
  onDelete,
  onFicha,
}) {
  const catName = (id) =>
    categorias.find((c) => String(c.id_producto_categoria) === String(id))?.nombre || "—";

  return (
    <Paper elevation={0} sx={{
      borderRadius: 0, border: "none", overflow: "hidden", bgcolor: "#fff",
    }}>
      <Box sx={{
        px: 2.5, py: 1.5, bgcolor: C.head, borderBottom: `1px solid ${C.border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1,
      }}>
        <Typography sx={{
          fontSize: "0.72rem", fontWeight: 800, color: C.dark,
          textTransform: "uppercase", letterSpacing: 0.5,
        }}>
          Lista de productos — vista tabla
        </Typography>
        <Typography sx={{ fontSize: "0.72rem", color: C.muted }}>
          {productos.length} en esta página · {total} en total
        </Typography>
      </Box>

      {!productos.length ? (
        <Box sx={{ textAlign: "center", py: 8, color: C.muted }}>
          <Inventory2OutlinedIcon sx={{ fontSize: 48, opacity: 0.3, mb: 1 }} />
          <Typography>No hay productos con estos filtros</Typography>
        </Box>
      ) : (
        <TableContainer sx={{ maxHeight: "62vh", width: "100%" }}>
          <Table stickyHeader size="small" sx={{ width: "100%", tableLayout: "fixed" }}>
            <TableHead>
              <TableRow>
                {[
                  { id: "img", label: "Imagen", w: "84px" },
                  { id: "nombre", label: "Producto", w: "18%" },
                  { id: "codigo", label: "Código", w: "10%" },
                  { id: "categoria", label: "Categoría", w: "12%" },
                  { id: "precio", label: "Precio", w: "9%" },
                  { id: "stock", label: "Stock", w: "6%" },
                  { id: "etiqueta", label: "Etiqueta", w: "8%" },
                  { id: "activo", label: "Activo", w: "6%" },
                  { id: "acciones", label: "Acciones", w: "11%" },
                ].map((col) => (
                  <TableCell
                    key={col.id}
                    sx={{
                      width: col.w,
                      bgcolor: C.head, color: C.dark, fontWeight: 800,
                      fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: 0.4,
                      borderBottom: `2px solid ${C.border}`, whiteSpace: "nowrap",
                      ...(col.id === "img" ? { pl: 2.5 } : {}),
                    }}
                  >
                    {col.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {productos.map((p) => {
                const codigo = productCode(p);
                const img = imgSrc(p.url_imagen);
                const medidas = []; // sin tallas/medidas
                const stock = stockVisible(p, medidas);
                const activo = String(p.Activo || p.activo || "S").toUpperCase() === "S";
                const badge = p.etiqueta_badge || p.codigo_barra || "";
                const badgeStyle = BADGE_COLORS[badge] || null;
                const enColeccion = isEnColeccion(p);
                const categoria =
                  p.nombre_categoria ||
                  catName(p.id_producto_categoria) ||
                  "—";

                return (
                  <TableRow
                    key={p.id_producto}
                    hover
                    sx={{
                      "&:hover": { bgcolor: "rgba(196,163,90,0.04)" },
                      "& td": { borderColor: C.border, py: 1.1 },
                    }}
                  >
                    <TableCell sx={{ pl: 2.5 }}>
                      <Avatar
                        variant="rounded"
                        src={img || undefined}
                        alt={p.nombre}
                        onClick={() => onEdit?.(p)}
                        sx={{
                          width: 52, height: 52, bgcolor: "#f8fafc", cursor: "pointer",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          boxShadow: "0 1px 3px rgba(15,23,42,0.08)",
                          transition: "border-color .2s, box-shadow .2s",
                          "&:hover": { borderColor: "#C4A35A", boxShadow: "0 2px 8px rgba(196,163,90,0.35)" },
                          "& img": { objectFit: "cover" },
                        }}
                      >
                        <ImageOutlinedIcon sx={{ color: C.muted, fontSize: 22 }} />
                      </Avatar>
                    </TableCell>

                    <TableCell sx={{ overflow: "hidden" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, minWidth: 0 }}>
                        {enColeccion ? (
                          <Tooltip title="En colección principal">
                            <CollectionsBookmarkIcon sx={{ fontSize: 15, color: C.accent, flexShrink: 0 }} />
                          </Tooltip>
                        ) : null}
                        <Typography
                          onClick={() => onEdit?.(p)}
                          title={p.nombre}
                          sx={{
                            fontWeight: 700, fontSize: "0.84rem", color: C.dark, cursor: "pointer",
                            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                            "&:hover": { color: C.accent },
                          }}
                        >
                          {p.nombre || "—"}
                        </Typography>
                      </Box>
                      {p.descripcion ? (
                        <Typography sx={{
                          fontSize: "0.68rem", color: C.muted, mt: 0.2,
                          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                        }}>
                          {String(p.descripcion).replace(/<[^>]+>/g, " ").slice(0, 80)}
                        </Typography>
                      ) : null}
                    </TableCell>

                    <TableCell sx={{ overflow: "hidden" }}>
                      <Typography sx={{
                        fontSize: "0.75rem", fontWeight: 700, color: C.dark,
                        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      }}>
                        {codigo || "—"}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ overflow: "hidden" }}>
                      <Typography sx={{
                        fontSize: "0.72rem", fontWeight: 700, color: C.accent,
                        textTransform: "uppercase", letterSpacing: 0.3,
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      }}>
                        {categoria}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontWeight: 800, fontSize: "0.84rem", color: C.dark }}>
                        {money(p.precio)}
                      </Typography>
                      {Number(p.precio_old) > Number(p.precio) ? (
                        <Typography sx={{
                          fontSize: "0.68rem", color: C.muted, textDecoration: "line-through",
                        }}>
                          {money(p.precio_old)}
                        </Typography>
                      ) : null}
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        label={stock}
                        title={medidas.length ? `Suma de medidas: ${stock}` : "Stock general"}
                        sx={{
                          fontWeight: 800, fontSize: "0.72rem", height: 24, minWidth: 40,
                          bgcolor: stock <= 0 ? "#fee2e2" : stock <= 5 ? "#fef3c7" : "#dcfce7",
                          color: stock <= 0 ? "#b91c1c" : stock <= 5 ? "#92400e" : "#15803d",
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      {badgeStyle ? (
                        <Chip
                          size="small"
                          label={badge}
                          sx={{
                            fontWeight: 800, fontSize: "0.62rem", height: 22,
                            bgcolor: badgeStyle.bg, color: badgeStyle.color,
                          }}
                        />
                      ) : (
                        <Typography sx={{ fontSize: "0.72rem", color: C.muted }}>—</Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        label={activo ? "Sí" : "No"}
                        sx={{
                          fontWeight: 700, fontSize: "0.65rem", height: 22,
                          bgcolor: activo ? "#dcfce7" : "#f1f5f9",
                          color: activo ? "#15803d" : C.muted,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.4, flexWrap: "nowrap" }}>
                        <Tooltip title="Editar">
                          <IconButton size="small" onClick={() => onEdit?.(p)}
                            sx={{ color: C.dark, "&:hover": { color: C.accent } }}>
                            <EditIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Ficha técnica">
                          <IconButton size="small" onClick={() => onFicha?.(p)}
                            sx={{ color: C.dark, "&:hover": { color: C.accent } }}>
                            <ArticleIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar">
                          <IconButton size="small" onClick={() => onDelete?.(p)}
                            sx={{ color: "#ef4444", "&:hover": { color: "#dc2626" } }}>
                            <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Paper>
  );
}
