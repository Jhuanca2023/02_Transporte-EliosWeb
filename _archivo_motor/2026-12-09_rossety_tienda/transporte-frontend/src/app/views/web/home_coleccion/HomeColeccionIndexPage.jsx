import React, { useState, useEffect, useCallback } from "react";
import {
  Box, Typography, Button, IconButton, TextField,
  CircularProgress, Chip, Divider, Tooltip, Stack,
  Tabs, Tab, Pagination,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import EditIcon           from "@mui/icons-material/Edit";
import SaveIcon           from "@mui/icons-material/Save";
import CloseIcon          from "@mui/icons-material/Close";
import LayersIcon         from "@mui/icons-material/Layers";
import ImageOutlinedIcon  from "@mui/icons-material/ImageOutlined";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ShoppingBagIcon    from "@mui/icons-material/ShoppingBag";
import CheckCircleIcon    from "@mui/icons-material/CheckCircle";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";
import CollectionsIcon    from "@mui/icons-material/Collections";
import GridViewIcon       from "@mui/icons-material/GridView";

import { listar, toggle, actualizar_seccion } from "../../../api/web_home_coleccion.api";
import { toastSuccess, handleErrorMessages } from "../../../components/notify-messages";
import CmsPanelRoot      from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";
import { authJWTConfig } from "app/authJWTConfig";

const DomainBackend = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;
const ACCENT = "#c0392b";
const PER_PAGE = 8;

const imgUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("blob")) return path;
  return DomainBackend + path;
};

const BADGE_COLORS = {
  NUEVO:    { bg: "#1a1a1a", color: "#fff" },
  POPULAR:  { bg: "#f97316", color: "#fff" },
  LIMITADO: { bg: "#7c3aed", color: "#fff" },
};

const DarkField = styled(TextField)(() => ({
  "& .MuiInputBase-root": { backgroundColor: "rgba(255,255,255,0.07)", color: "#f1f5f9", borderRadius: 6 },
  "& .MuiInputBase-input": { color: "#f1f5f9" },
  "& .MuiInputLabel-root": { color: "#94a3b8" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(192,57,43,0.6)" },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT },
  "& .MuiInputLabel-root.Mui-focused": { color: ACCENT },
}));

const SectionTag = styled(Typography)(() => ({
  fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.10em",
  textTransform: "uppercase", color: ACCENT, marginBottom: 5, marginTop: 2,
}));

const Sep = () => <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 1.5 }} />;

/* ── Zona editable con lápiz (patrón Contacto) ─────────────────────────────── */
function EZ({ id, active, onEdit, children, sx = {}, label }) {
  const isA = active === id;
  return (
    <Box sx={{
      position: "relative",
      outline: isA ? `2.5px solid ${ACCENT}` : "2.5px solid transparent",
      outlineOffset: 3, borderRadius: 1,
      transition: "outline 0.15s",
      "&:hover .ez-btn": { opacity: 1 },
      "&:hover": { outline: isA ? `2.5px solid ${ACCENT}` : `2.5px solid rgba(192,57,43,0.35)` },
      ...sx,
    }}>
      {children}
      <Tooltip title={label || "Editar sección"} placement="top">
        <Box className="ez-btn" onClick={e => { e.stopPropagation(); onEdit(id); }}
          sx={{
            position: "absolute", top: -13, right: -13,
            opacity: isA ? 1 : 0, transition: "opacity 0.15s", zIndex: 30,
            cursor: "pointer",
            bgcolor: isA ? "#a93226" : ACCENT, color: "#fff",
            borderRadius: "50%", width: 30, height: 30,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 3px 12px rgba(192,57,43,0.55)",
            "&:hover": { bgcolor: "#a93226", transform: "scale(1.12)" },
          }}>
          <EditIcon sx={{ fontSize: 14 }} />
        </Box>
      </Tooltip>
    </Box>
  );
}

/* ── Tarjeta de producto ────────────────────────────────────────────────────── */
function ProductCard({ producto: p, onToggle, mode }) {
  const badge = p.etiqueta || p.etiqueta_badge;
  const badgeStyle = badge ? (BADGE_COLORS[badge.toUpperCase()] || null) : null;
  const src = imgUrl(p.url_imagen);
  const precio = parseFloat(p.precio || 0);
  const precioOld = parseFloat(p.precio_old || 0);
  const descuento = (precioOld > precio && precioOld > 0)
    ? Math.round((1 - precio / precioOld) * 100) : 0;
  const isColeccion = mode === "coleccion";

  return (
    <Box onClick={() => onToggle(p.id_producto)}
      sx={{
        borderRadius: "12px", overflow: "hidden",
        border: isColeccion ? `2px solid ${ACCENT}` : "2px solid transparent",
        boxShadow: isColeccion
          ? `0 4px 20px rgba(192,57,43,0.22)` : "0 2px 12px rgba(0,0,0,0.07)",
        cursor: "pointer", transition: "all 0.2s", bgcolor: "#fff",
        "&:hover": {
          boxShadow: "0 6px 24px rgba(0,0,0,0.14)",
          transform: "translateY(-3px)",
          "& .hc-ov": { opacity: 1 },
        },
      }}>

      {/* Imagen */}
      <Box sx={{ position: "relative", paddingTop: "100%", bgcolor: "#f5f5f5" }}>
        {src ? (
          <Box component="img" src={src} alt={p.nombre}
            sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Box sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ImageOutlinedIcon sx={{ fontSize: 40, color: "#ddd" }} />
          </Box>
        )}
        {badgeStyle && (
          <Box sx={{
            position: "absolute", top: 10, left: 10,
            bgcolor: badgeStyle.bg, color: badgeStyle.color,
            px: 1.2, py: 0.3, borderRadius: "20px",
            fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.5px",
            textTransform: "uppercase", zIndex: 2,
          }}>
            {badge.toUpperCase()}
          </Box>
        )}
        {descuento > 0 && (
          <Box sx={{
            position: "absolute", bottom: 10, left: 10,
            bgcolor: ACCENT, color: "#fff", px: 1.2, py: 0.3, borderRadius: "20px",
            fontSize: "0.62rem", fontWeight: 700, zIndex: 2,
          }}>
            {descuento}% DSCTO
          </Box>
        )}
        <Box sx={{
          position: "absolute", top: 8, right: 8, width: 30, height: 30,
          borderRadius: "50%", bgcolor: "rgba(255,255,255,0.9)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 2px 6px rgba(0,0,0,0.12)", zIndex: 2,
        }}>
          <FavoriteBorderIcon sx={{ fontSize: 15, color: "#999" }} />
        </Box>
        {isColeccion && (
          <Box sx={{
            position: "absolute", bottom: 10, right: 10, zIndex: 3,
            bgcolor: ACCENT, color: "#fff", borderRadius: "50%", width: 28, height: 28,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 8px rgba(192,57,43,0.5)",
          }}>
            <CheckCircleIcon sx={{ fontSize: 18 }} />
          </Box>
        )}
        {/* Overlay hover */}
        <Box className="hc-ov" sx={{
          position: "absolute", inset: 0, opacity: 0, transition: "opacity 0.2s",
          bgcolor: isColeccion ? "rgba(192,57,43,0.15)" : "rgba(0,0,0,0.40)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 4,
        }}>
          <Box sx={{
            display: "flex", alignItems: "center", gap: 0.8,
            bgcolor: isColeccion ? ACCENT : "#1e3a5f", color: "#fff",
            borderRadius: "8px", px: 1.5, py: 0.7, fontSize: "0.74rem", fontWeight: 700,
          }}>
            {isColeccion
              ? <><RemoveCircleOutlineIcon sx={{ fontSize: 16 }} /> Quitar de colección</>
              : <><AddCircleOutlineIcon sx={{ fontSize: 16 }} /> Agregar a colección</>
            }
          </Box>
        </Box>
      </Box>

      {/* Info */}
      <Box sx={{ p: 1.8 }}>
        <Typography sx={{
          fontSize: "0.60rem", color: "#888", fontWeight: 600,
          textTransform: "uppercase", letterSpacing: "1px", mb: 0.5,
        }}>
          POLO CAMISERO
        </Typography>
        <Typography sx={{
          fontSize: "0.88rem", fontWeight: 700, color: "#1a1a1a",
          mb: 1.2, lineHeight: 1.3, overflow: "hidden",
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
        }}>
          {p.nombre}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box>
            {precioOld > precio && (
              <Typography component="span" sx={{
                fontSize: "0.75rem", color: "#aaa",
                textDecoration: "line-through", mr: 0.5,
              }}>
                S/ {precioOld.toFixed(2)}
              </Typography>
            )}
            <Typography component="span" sx={{ fontSize: "1rem", fontWeight: 900, color: "#1a1a1a" }}>
              S/ {precio.toFixed(2)}
            </Typography>
          </Box>
          <Box sx={{
            display: "flex", alignItems: "center", gap: 0.5,
            bgcolor: "#1a1a1a", color: "#fff", borderRadius: "6px",
            px: 1.2, py: 0.5, fontSize: "0.68rem", fontWeight: 700,
          }}>
            <ShoppingBagIcon sx={{ fontSize: 12 }} /> Agregar
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

/* ── Encabezado de sección con zona EZ ──────────────────────────────────────── */
function SeccionHeader({ seccion, activeZone, onEdit }) {
  const partes = (seccion?.seccion_titulo || "Nuestra Colección").split(" ");
  const parte1 = partes[0];
  const parte2 = partes.slice(1).join(" ");

  return (
    <Box sx={{ textAlign: "center", pt: 4, pb: 3, px: 3, bgcolor: "#fff",
      borderRadius: "14px 14px 0 0" }}>
      <EZ id="titulo" active={activeZone} onEdit={onEdit} label="✏️ Editar título de la sección"
        sx={{ display: "inline-block" }}>
        <Box sx={{ px: 4, py: 1 }}>
          <Typography sx={{
            fontSize: "0.68rem", color: "#888", fontWeight: 600,
            letterSpacing: "3px", textTransform: "uppercase", mb: 1,
          }}>
            {seccion?.seccion_subtitulo || "Productos destacados"}
          </Typography>
          <Typography sx={{ fontSize: "clamp(1.6rem,4vw,2.2rem)", fontWeight: 900, lineHeight: 1.1 }}>
            <span style={{ color: ACCENT }}>{parte1} </span>
            <span style={{ color: "#1a1a1a" }}>{parte2}</span>
          </Typography>
          <Box sx={{ width: 50, height: 3, bgcolor: ACCENT, mx: "auto", mt: 1, borderRadius: 2 }} />
        </Box>
      </EZ>
    </Box>
  );
}

/* ── Panel CMS lateral ───────────────────────────────────────────────────────── */
function HomeColeccionCmsPanel({ open, panelLeft, seccion, onChange, onSave, saving, onClose }) {
  return (
    <CmsPanelRoot open={open} panelLeft={panelLeft}>
      <Box sx={{
        px: 2, py: 1.5, display: "flex", alignItems: "flex-start", justifyContent: "space-between",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        bgcolor: "rgba(0,0,0,0.25)", position: "sticky", top: 0, zIndex: 1, gap: 1,
      }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ color: ACCENT, fontSize: "0.58rem", fontWeight: 700,
            letterSpacing: "0.08em", textTransform: "uppercase" }}>Sección web</Typography>
          <Typography sx={{ fontWeight: 700, color: "#f1f5f9", lineHeight: 1.3, fontSize: "0.9rem" }}>
            Título de la colección
          </Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.60rem", display: "block" }}>
            Subtítulo y título principal del home
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose}
          sx={{ color: "#94a3b8", flexShrink: 0, "&:hover": { color: ACCENT } }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ px: 2, py: 1.5, flex: 1, overflowY: "auto" }}>
        <SectionTag>Subtítulo</SectionTag>
        <DarkField size="small" fullWidth label="Subtítulo"
          placeholder="ej: Productos destacados"
          value={seccion?.seccion_subtitulo ?? ""}
          onChange={e => onChange({ ...seccion, seccion_subtitulo: e.target.value })}
          sx={{ mb: 1.5 }} />
        <SectionTag>Título principal</SectionTag>
        <DarkField size="small" fullWidth label="Título"
          placeholder="ej: Nuestra Colección"
          value={seccion?.seccion_titulo ?? ""}
          onChange={e => onChange({ ...seccion, seccion_titulo: e.target.value })}
          sx={{ mb: 0.5 }} />
        <Typography sx={{ color: "#64748b", fontSize: "0.62rem", mb: 1.5 }}>
          La primera palabra se mostrará en rojo
        </Typography>
        <Sep />
        <Box sx={{ bgcolor: "rgba(255,255,255,0.05)", borderRadius: 2, p: 1.5 }}>
          <Typography sx={{ color: "#94a3b8", fontSize: "0.65rem", mb: 0.5 }}>Vista previa</Typography>
          <Typography sx={{ fontWeight: 900, fontSize: "1rem", lineHeight: 1.2 }}>
            <span style={{ color: ACCENT }}>
              {(seccion?.seccion_titulo || "Nuestra Colección").split(" ")[0]}{" "}
            </span>
            <span style={{ color: "#f1f5f9" }}>
              {(seccion?.seccion_titulo || "").split(" ").slice(1).join(" ")}
            </span>
          </Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.62rem", mt: 0.3 }}>
            {seccion?.seccion_subtitulo || "Productos destacados"}
          </Typography>
        </Box>
      </Box>

      <Box sx={{
        px: 2, py: 1.5, borderTop: "1px solid rgba(255,255,255,0.08)",
        bgcolor: "rgba(0,0,0,0.25)", position: "sticky", bottom: 0,
      }}>
        <Stack direction="row" spacing={1}>
          <Button fullWidth variant="contained"
            startIcon={saving ? <CircularProgress size={13} color="inherit" /> : <SaveIcon />}
            disabled={saving} onClick={onSave}
            sx={{
              background: `linear-gradient(135deg,${ACCENT},#a93226)`, color: "#fff",
              fontWeight: 700, borderRadius: "9px",
              "&:hover": { background: "linear-gradient(135deg,#a93226,#7b241c)" },
            }}>
            {saving ? "Guardando…" : "Guardar cambios"}
          </Button>
          <Button variant="outlined" onClick={onClose}
            sx={{ borderColor: "rgba(255,255,255,0.20)", color: "#94a3b8", minWidth: 44 }}>
            <CloseIcon fontSize="small" />
          </Button>
        </Stack>
      </Box>
    </CmsPanelRoot>
  );
}

/* ── Página principal ────────────────────────────────────────────────────────── */
export default function HomeColeccionIndexPage() {
  const { panelLeft } = useCmsPanelLayout();
  const [loading,    setLoading]    = useState(true);
  const [saving,     setSaving]     = useState(false);
  const [productos,  setProductos]  = useState([]);
  const [seccion,    setSeccion]    = useState({ seccion_titulo: "Nuestra Colección", seccion_subtitulo: "Productos destacados" });
  const [activeZone, setActiveZone] = useState(null);
  const [tabActivo,  setTabActivo]  = useState(0);   // 0 = Colecciones, 1 = Productos
  const [pagina,     setPagina]     = useState(1);

  const panelOpen = !!activeZone;
  useCmsPanelPush(panelOpen);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listar();
      setProductos(data?.productos ?? []);
      setSeccion(data?.seccion ?? { seccion_titulo: "Nuestra Colección", seccion_subtitulo: "Productos destacados" });
    } catch (e) { handleErrorMessages(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const coleccion = productos.filter(p => p.en_home);
  const restantes = productos.filter(p => !p.en_home);
  const totalPaginas = Math.ceil(restantes.length / PER_PAGE);
  const restantesPagina = restantes.slice((pagina - 1) * PER_PAGE, pagina * PER_PAGE);

  const handleEdit = (zone) => setActiveZone(prev => prev === zone ? null : zone);

  const handleToggle = async (idProducto) => {
    try {
      const res = await toggle({ id_producto: idProducto });
      setProductos(prev => prev.map(p =>
        p.id_producto === idProducto ? { ...p, en_home: res.en_home } : p
      ));
      toastSuccess(res.message);
      if (res.en_home && tabActivo === 1) {
        const nuevosRestantes = productos.filter(p => !p.en_home && p.id_producto !== idProducto);
        const maxPag = Math.ceil(nuevosRestantes.length / PER_PAGE) || 1;
        if (pagina > maxPag) setPagina(maxPag);
      }
    } catch (e) { handleErrorMessages(e); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await actualizar_seccion(seccion);
      toastSuccess("✓ Sección actualizada");
      setActiveZone(null);
    } catch (e) { handleErrorMessages(e); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "70vh" }}>
      <CircularProgress sx={{ color: ACCENT }} />
    </Box>
  );

  return (
    <>
      <HomeColeccionCmsPanel
        open={panelOpen} panelLeft={panelLeft}
        seccion={seccion} onChange={setSeccion}
        onSave={handleSave} saving={saving}
        onClose={() => setActiveZone(null)}
      />

      <Box sx={{ p: 2, minHeight: "100vh", bgcolor: "#f0f4f8" }}>

        {/* ── Toolbar ── */}
        <Box sx={{
          display: "flex", alignItems: "center", gap: 1.5, mb: 2,
          background: "linear-gradient(135deg,#1e3a5f,#2c4f7c)",
          borderRadius: "14px", px: 2.5, py: 1.4,
          boxShadow: "0 4px 20px rgba(30,58,95,0.3)",
        }}>
          <LayersIcon sx={{ color: "#7dd3fc", fontSize: 22 }} />
          <Box flex={1}>
            <Typography sx={{ fontWeight: 800, fontSize: "0.92rem", color: "#f0f9ff", lineHeight: 1 }}>
              Nuestra Colección — Home Grid
            </Typography>
            <Typography sx={{ fontSize: "0.64rem", color: "#7dd3fc", mt: 0.3 }}>
              Pasa el cursor sobre el título y haz clic en ✏️ · Clic en tarjeta para mover entre colección y productos
            </Typography>
          </Box>
          <Chip label={`${coleccion.length} en colección`} size="small"
            sx={{ bgcolor: "rgba(192,57,43,0.25)", color: "#fca5a5",
              fontSize: "0.64rem", height: 22, fontWeight: 700 }} />
          <Chip label={`${restantes.length} en productos`} size="small"
            sx={{ bgcolor: "rgba(125,211,252,0.18)", color: "#7dd3fc",
              fontSize: "0.64rem", height: 22, fontWeight: 700 }} />
        </Box>

        {/* ── Canvas principal ── */}
        <Box sx={{
          borderRadius: "14px", border: "1px solid #e2e8f0",
          boxShadow: "0 6px 30px rgba(30,58,95,0.10)", overflow: "visible",
          position: "relative", mb: 1.5,
        }}>

          {/* Encabezado con lápiz EZ */}
          <SeccionHeader seccion={seccion} activeZone={activeZone} onEdit={handleEdit} />

          {/* ── TABS ── */}
          <Box sx={{ bgcolor: "#fff", borderTop: "1px solid #f0f0f0", px: 3 }}>
            <Tabs
              value={tabActivo}
              onChange={(_, v) => { setTabActivo(v); setPagina(1); }}
              TabIndicatorProps={{ style: { backgroundColor: ACCENT, height: 3, borderRadius: 2 } }}
              sx={{
                "& .MuiTab-root": {
                  textTransform: "none", fontWeight: 700, fontSize: "0.85rem",
                  color: "#64748b", minHeight: 48,
                  "&.Mui-selected": { color: ACCENT },
                },
              }}>
              <Tab
                icon={<CollectionsIcon sx={{ fontSize: 18 }} />}
                iconPosition="start"
                label={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    Colecciones
                    <Box sx={{
                      bgcolor: coleccion.length > 0 ? ACCENT : "#e2e8f0",
                      color: coleccion.length > 0 ? "#fff" : "#94a3b8",
                      borderRadius: "10px", px: 1, fontSize: "0.65rem", fontWeight: 800,
                      lineHeight: "18px", minWidth: 20, textAlign: "center",
                    }}>
                      {coleccion.length}
                    </Box>
                  </Box>
                }
              />
              <Tab
                icon={<GridViewIcon sx={{ fontSize: 18 }} />}
                iconPosition="start"
                label={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    Productos
                    <Box sx={{
                      bgcolor: "#e2e8f0", color: "#64748b",
                      borderRadius: "10px", px: 1, fontSize: "0.65rem", fontWeight: 800,
                      lineHeight: "18px", minWidth: 20, textAlign: "center",
                    }}>
                      {restantes.length}
                    </Box>
                  </Box>
                }
              />
            </Tabs>
          </Box>

          {/* ── Contenido de los TABS ── */}
          <Box sx={{ bgcolor: "#fafafa", borderRadius: "0 0 14px 14px", px: 3, py: 3 }}>

            {/* TAB 0 — COLECCIONES */}
            {tabActivo === 0 && (
              coleccion.length === 0 ? (
                <Box sx={{ textAlign: "center", py: 8, color: "#94a3b8" }}>
                  <CollectionsIcon sx={{ fontSize: 56, opacity: 0.25, mb: 1.5 }} />
                  <Typography sx={{ fontWeight: 700, fontSize: "1rem", mb: 0.5 }}>
                    Aún no hay productos en la colección
                  </Typography>
                  <Typography sx={{ fontSize: "0.8rem" }}>
                    Ve al tab <strong>Productos</strong> y haz clic en una tarjeta para agregarla
                  </Typography>
                </Box>
              ) : (
                <Box sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "repeat(2,1fr)", sm: "repeat(3,1fr)", lg: "repeat(4,1fr)" },
                  gap: 2.5,
                }}>
                  {coleccion.map(p => (
                    <ProductCard key={p.id_producto} producto={p} onToggle={handleToggle} mode="coleccion" />
                  ))}
                </Box>
              )
            )}

            {/* TAB 1 — PRODUCTOS (con paginación) */}
            {tabActivo === 1 && (
              restantes.length === 0 ? (
                <Box sx={{ textAlign: "center", py: 8, color: "#94a3b8" }}>
                  <GridViewIcon sx={{ fontSize: 56, opacity: 0.25, mb: 1.5 }} />
                  <Typography sx={{ fontWeight: 700, fontSize: "1rem", mb: 0.5 }}>
                    Todos los productos están en colección
                  </Typography>
                  <Typography sx={{ fontSize: "0.8rem" }}>
                    Haz clic en un producto del tab <strong>Colecciones</strong> para regresarlo aquí
                  </Typography>
                </Box>
              ) : (
                <>
                  <Box sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "repeat(2,1fr)", sm: "repeat(3,1fr)", lg: "repeat(4,1fr)" },
                    gap: 2.5, mb: 3,
                  }}>
                    {restantesPagina.map(p => (
                      <ProductCard key={p.id_producto} producto={p} onToggle={handleToggle} mode="producto" />
                    ))}
                  </Box>
                  {totalPaginas > 1 && (
                    <Box sx={{ display: "flex", justifyContent: "center" }}>
                      <Pagination
                        count={totalPaginas}
                        page={pagina}
                        onChange={(_, v) => setPagina(v)}
                        sx={{
                          "& .MuiPaginationItem-root": { color: "#64748b" },
                          "& .MuiPaginationItem-root.Mui-selected": {
                            bgcolor: ACCENT, color: "#fff",
                            "&:hover": { bgcolor: "#a93226" },
                          },
                        }}
                      />
                    </Box>
                  )}
                </>
              )
            )}
          </Box>
        </Box>

        {/* ── Chips acceso rápido ── */}
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Box onClick={e => { e.stopPropagation(); handleEdit("titulo"); }}
            sx={{
              display: "flex", alignItems: "center", gap: 0.6, cursor: "pointer",
              px: 1.4, py: 0.6, borderRadius: "10px",
              bgcolor: activeZone === "titulo" ? "#fff0f0" : "#fff",
              border: `1.5px solid ${activeZone === "titulo" ? ACCENT : "#e2e8f0"}`,
              transition: "all 0.15s",
              "&:hover": { borderColor: ACCENT, bgcolor: "#fff0f0" },
            }}>
            <Typography sx={{
              fontSize: "0.73rem",
              fontWeight: activeZone === "titulo" ? 700 : 500,
              color: activeZone === "titulo" ? ACCENT : "#64748b",
            }}>
              ✏️ Título sección
            </Typography>
          </Box>
          <Chip
            label={`${coleccion.length} en colección · ${restantes.length} en productos`}
            size="small"
            sx={{ bgcolor: "#fff", color: "#64748b", fontSize: "0.65rem",
              height: 24, fontWeight: 600, border: "1px solid #e2e8f0" }}
          />
        </Box>

        {/* ── Leyenda ── */}
        <Box sx={{ mt: 1.5, p: 2, bgcolor: "#fff8f8", borderRadius: "10px", border: "1px solid #fde8e8" }}>
          <Typography sx={{ fontSize: "0.72rem", color: "#a07070", lineHeight: 1.9 }}>
            <strong>📚 Tab Colecciones</strong> — Productos que aparecen en el home web. Haz clic en uno para quitarlo.<br />
            <strong>🛍️ Tab Productos</strong> — Los demás productos. Haz clic para agregarlo a la colección del home.<br />
            <strong>✏️ Lápiz en título</strong> — Pasa el cursor sobre el encabezado y haz clic en el lápiz para editar el texto.
          </Typography>
        </Box>

      </Box>
    </>
  );
}
