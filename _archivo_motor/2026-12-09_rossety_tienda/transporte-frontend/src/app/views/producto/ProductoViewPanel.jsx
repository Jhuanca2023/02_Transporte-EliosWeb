import React, { useEffect, useMemo, useState } from "react";
import {
  Box, Typography, IconButton, TextField, CircularProgress, Divider, Grid, Chip, Avatar, Dialog,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import { authJWTConfig } from "app/authJWTConfig";
import { obtener, listar_fotos } from "../../api/producto.api";
import { listar as listarCategoria } from "../../api/producto_categoria.api";
import { listar_obtener as listarSubcategorias } from "../../api/producto_categoria_sub.api";
import {
  parseColoresDisponibles,
  parseTallasVariantes,
} from "./ProductoColoresTallasCms";
import { handleErrorMessages } from "../../components/notify-messages";

const DomainBackend = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;
const ACCENT = "#8C6B2E";

const imgUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("blob")) return path;
  return DomainBackend + path;
};

const DarkField = styled(TextField)(() => ({
  "& .MuiInputBase-root": { backgroundColor: "rgba(255,255,255,0.07)", color: "#f1f5f9", borderRadius: 6 },
  "& .MuiInputBase-input": { color: "#f1f5f9", WebkitTextFillColor: "#f1f5f9" },
  "& .MuiInputBase-input.Mui-disabled": { color: "#f1f5f9", WebkitTextFillColor: "#f1f5f9", opacity: 1 },
  "& .MuiInputLabel-root": { color: "#94a3b8" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "& .Mui-disabled .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.12)" },
}));

const SectionTag = styled(Typography)(() => ({
  fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.10em",
  textTransform: "uppercase", color: ACCENT, marginBottom: 5, marginTop: 2,
}));

const Sep = () => <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 1.5 }} />;

const ReadField = (props) => (
  <DarkField
    size="small"
    fullWidth
    {...props}
    InputProps={{ readOnly: true, ...(props.InputProps || {}) }}
    inputProps={{ ...(props.inputProps || {}), readOnly: true }}
  />
);

/**
 * Panel lateral (copia visual del CMS de Productos) en modo solo lectura.
 * Usado desde Pedidos al hacer clic en un chip de código de producto.
 */
export default function ProductoViewPanel({ open, panelLeft = 0, idProducto, onClose }) {
  const [loading, setLoading] = useState(false);
  const [producto, setProducto] = useState(null);
  const [fotos, setFotos] = useState([]);
  const [catNombre, setCatNombre] = useState("");
  const [subNombre, setSubNombre] = useState("");
  const [zoomSrc, setZoomSrc] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!open || !idProducto) {
        setProducto(null);
        setFotos([]);
        setCatNombre("");
        setSubNombre("");
        return;
      }
      setLoading(true);
      try {
        const rows = await obtener({ id: idProducto });
        const row = Array.isArray(rows) ? rows[0] : rows;
        if (cancelled) return;
        if (!row) {
          setProducto(null);
          setFotos([]);
          return;
        }
        setProducto(row);

        try {
          const fotosRaw = await listar_fotos({ id_producto: idProducto });
          if (!cancelled) {
            const list = Array.isArray(fotosRaw) ? fotosRaw : [];
            setFotos(list.map((f) => ({
              id_producto_foto: f.id_producto_foto ?? f.ID_PRODUCTO_FOTO,
              url_imagen: f.url_imagen ?? f.URL_IMAGEN,
              orden: f.orden ?? f.ORDEN ?? 0,
            })).sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)));
          }
        } catch {
          if (!cancelled) setFotos([]);
        }

        try {
          const cats = await listarCategoria();
          const catList = Array.isArray(cats) ? cats : [];
          const cat = catList.find(
            (c) => String(c.id_producto_categoria) === String(row.id_producto_categoria)
          );
          if (!cancelled) setCatNombre(cat?.nombre || "");

          if (row.id_producto_categoria) {
            const subs = await listarSubcategorias({ id_producto_categoria: row.id_producto_categoria });
            const subList = Array.isArray(subs) ? subs : [];
            const sub = subList.find(
              (s) => String(s.id_producto_categoria_sub) === String(row.id_producto_categoria_sub)
            );
            if (!cancelled) setSubNombre(sub?.nombre || "");
          } else if (!cancelled) {
            setSubNombre("");
          }
        } catch {
          if (!cancelled) {
            setCatNombre("");
            setSubNombre("");
          }
        }
      } catch (e) {
        if (!cancelled) {
          handleErrorMessages("No se pudo cargar el producto", e);
          setProducto(null);
          setFotos([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [open, idProducto]);

  const colores = useMemo(
    () => parseColoresDisponibles(producto?.colores_disponibles),
    [producto]
  );
  const tallas = useMemo(() => {
    if (!producto) return [];
    const raw = producto?.tallas_variantes != null && producto?.tallas_variantes !== ""
      ? producto.tallas_variantes
      : (producto?.tallas_disponibles || null);
    return parseTallasVariantes(raw, producto?.precio ?? "", producto?.stock ?? "0");
  }, [producto]);

  const mainImg = imgUrl(producto?.url_imagen);
  const badge = producto?.etiqueta_badge || producto?.codigo_barra || "";
  const codigoMostrar = producto?.codigo_producto
    || producto?.codigo_producto_new
    || producto?.codigo_barra
    || "—";

  return (
    <CmsPanelRoot open={open} panelLeft={panelLeft}>
      <Box sx={{
        px: 2, py: 1.5,
        display: "flex", alignItems: "flex-start", justifyContent: "space-between",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        bgcolor: "rgba(0,0,0,0.25)", position: "sticky", top: 0, zIndex: 1, gap: 1,
      }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{
            color: "#e7b669", fontSize: "0.58rem", fontWeight: 700,
            letterSpacing: "0.08em", textTransform: "uppercase",
          }}>
            {producto?.id_producto ? `Producto #${producto.id_producto}` : "Producto"}
          </Typography>
          <Typography sx={{ fontWeight: 700, color: "#f1f5f9", lineHeight: 1.3, fontSize: "0.9rem" }}>
            {loading ? "Cargando…" : (producto?.nombre || "Sin nombre")}
          </Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.60rem", display: "block" }}>
            Colección Valento 2027 · Solo lectura
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose}
          sx={{ color: "#94a3b8", flexShrink: 0, "&:hover": { color: "#e7b669" } }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ px: 2, py: 1.5, flex: 1, overflowY: "auto" }}>
        {loading && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress size={28} sx={{ color: "#e7b669" }} />
          </Box>
        )}

        {!loading && !producto && (
          <Typography sx={{ color: "#94a3b8", fontSize: "0.8rem", py: 4, textAlign: "center" }}>
            No se encontró el producto.
          </Typography>
        )}

        {!loading && producto && (
          <>
            <SectionTag>Imagen del producto</SectionTag>
            <Box
              onClick={mainImg ? () => setZoomSrc(mainImg) : undefined}
              sx={{
                height: 140, borderRadius: 2, overflow: "hidden", mb: 1,
                border: "1.5px dashed rgba(231,182,105,0.55)",
                bgcolor: "rgba(255,255,255,0.04)",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: mainImg ? "zoom-in" : "default",
                position: "relative",
                "&:hover .zoom-hint": { opacity: mainImg ? 1 : 0 },
              }}>
              {mainImg ? (
                <>
                  <Box component="img" src={mainImg} alt={producto.nombre || ""}
                    sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <Box className="zoom-hint" sx={{
                    position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
                    bgcolor: "rgba(0,0,0,0.35)", color: "#fff", opacity: 0, transition: "opacity .2s",
                    fontSize: "0.7rem", fontWeight: 600, gap: 0.5,
                  }}>
                    <ZoomInIcon sx={{ fontSize: 18 }} /> Ver completa
                  </Box>
                </>
              ) : (
                <Box sx={{ textAlign: "center", color: "#64748b" }}>
                  <ImageOutlinedIcon sx={{ fontSize: 36, mb: 0.5 }} />
                  <Typography sx={{ fontSize: "0.65rem" }}>Sin imagen</Typography>
                </Box>
              )}
            </Box>

            <Sep />
            <SectionTag>Galería de subimágenes</SectionTag>
            {fotos.length > 0 ? (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 1 }}>
                {fotos.map((f) => {
                  const src = imgUrl(f.url_imagen);
                  return (
                    <Box key={f.id_producto_foto || f.url_imagen}
                      onClick={src ? () => setZoomSrc(src) : undefined}
                      sx={{
                        width: 64, height: 64, borderRadius: 1.5, overflow: "hidden",
                        border: "1px solid rgba(255,255,255,0.12)",
                        bgcolor: "rgba(255,255,255,0.04)",
                        cursor: src ? "zoom-in" : "default",
                        transition: "border-color .15s, transform .15s",
                        "&:hover": src ? { borderColor: ACCENT, transform: "scale(1.05)" } : {},
                      }}>
                      {src && (
                        <Box component="img" src={src} alt=""
                          sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      )}
                    </Box>
                  );
                })}
              </Box>
            ) : (
              <Typography sx={{ color: "#64748b", fontSize: "0.65rem", mb: 1 }}>
                Sin subimágenes adicionales.
              </Typography>
            )}

            <Sep />
            <SectionTag>Código de producto</SectionTag>
            <ReadField label="Código" value={codigoMostrar} sx={{ mb: 1.5 }} />

            <SectionTag>Nombre del producto</SectionTag>
            <ReadField label="Nombre" value={producto.nombre || ""} sx={{ mb: 1.5 }} />

            <SectionTag>Etiqueta (badge)</SectionTag>
            <ReadField label="Etiqueta" value={badge || "Sin etiqueta"} sx={{ mb: 1.5 }} />

            <Grid container spacing={1} sx={{ mb: 0.5 }}>
              <Grid item xs={6}>
                <SectionTag>Precio (S/)</SectionTag>
                <ReadField label="Precio" value={producto.precio ?? ""} />
              </Grid>
              <Grid item xs={6}>
                <SectionTag>Stock</SectionTag>
                <ReadField label="Stock" value={producto.stock ?? ""} />
              </Grid>
            </Grid>

            <SectionTag>Descuento por porcentaje (%)</SectionTag>
            <ReadField
              label="Descuento %"
              value={producto.descuento_porcentaje ?? ""}
              helperText="Configurado en el módulo Productos"
              FormHelperTextProps={{ sx: { color: "#64748b", fontSize: "0.58rem", m: 0, mt: 0.4 } }}
              sx={{ mb: 1.5 }}
            />

            <Sep />
            <SectionTag>Categoría</SectionTag>
            <ReadField label="Categoría" value={catNombre || "—"} sx={{ mb: 1.5 }} />
            {subNombre ? (
              <>
                <SectionTag>Subcategoría</SectionTag>
                <ReadField label="Subcategoría" value={subNombre} sx={{ mb: 1.5 }} />
              </>
            ) : null}

            <SectionTag>Descripción</SectionTag>
            <ReadField
              label="Descripción"
              value={producto.descripcion || ""}
              multiline
              rows={3}
              sx={{ mb: 1.5 }}
            />

            <Sep />
            <SectionTag>Colores</SectionTag>
            {colores.length > 0 ? (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 1.5 }}>
                {colores.map((c, i) => (
                  <Chip
                    key={`${c.hex}-${i}`}
                    size="small"
                    label={c.nombre || c.hex}
                    avatar={
                      <Avatar
                        sx={{
                          bgcolor: c.hex || "#888",
                          width: 22, height: 22,
                          border: "1px solid rgba(255,255,255,0.35)",
                        }}
                      >
                        {" "}
                      </Avatar>
                    }
                    sx={{
                      bgcolor: "rgba(255,255,255,0.08)", color: "#f1f5f9",
                      border: normalizePrincipal(producto?.color, c.hex)
                        ? "1px solid #e7b669" : "1px solid rgba(255,255,255,0.12)",
                    }}
                  />
                ))}
              </Box>
            ) : (
              <Typography sx={{ color: "#64748b", fontSize: "0.65rem", mb: 1.5 }}>Sin colores</Typography>
            )}

            <Sep />
            <SectionTag>Estado</SectionTag>
            <ReadField
              label="Estado"
              value={(producto.Activo || "S") === "S" ? "Activo" : "Inactivo"}
              sx={{ mb: 2 }}
            />
          </>
        )}
      </Box>

      {/* Modal de imagen completa */}
      <Dialog
        open={Boolean(zoomSrc)}
        onClose={() => setZoomSrc(null)}
        maxWidth="lg"
        sx={{ zIndex: 20000 }}
        PaperProps={{ sx: { bgcolor: "transparent", boxShadow: "none", m: 2, overflow: "visible" } }}
      >
        <Box sx={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <IconButton
            onClick={() => setZoomSrc(null)}
            sx={{
              position: "absolute", top: -16, right: -16, zIndex: 1,
              bgcolor: "#fff", color: ACCENT, boxShadow: 3,
              "&:hover": { bgcolor: "#fde8e6" },
            }}
          >
            <CloseIcon />
          </IconButton>
          {zoomSrc && (
            <Box
              component="img"
              src={zoomSrc}
              alt="Imagen del producto"
              onClick={() => setZoomSrc(null)}
              sx={{
                maxWidth: "90vw", maxHeight: "88vh",
                objectFit: "contain", borderRadius: 2, bgcolor: "#fff",
                boxShadow: "0 20px 60px rgba(0,0,0,0.5)", cursor: "zoom-out",
              }}
            />
          )}
        </Box>
      </Dialog>
    </CmsPanelRoot>
  );
}

function normalizePrincipal(a, b) {
  const n = (v) => String(v || "").trim().toLowerCase();
  return n(a) && n(a) === n(b);
}
