import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Box, Typography, IconButton, Tooltip, CircularProgress, Button,
  TextField, MenuItem, Select, InputLabel, FormControl, Divider,
  Stack, Dialog, DialogTitle, DialogContent, DialogActions, Chip,
  Pagination,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import EditIcon          from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon           from "@mui/icons-material/Add";
import SaveIcon          from "@mui/icons-material/Save";
import CloseIcon         from "@mui/icons-material/Close";
import PhotoCameraIcon   from "@mui/icons-material/PhotoCamera";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import StorefrontIcon    from "@mui/icons-material/Storefront";
import ArticleIcon       from "@mui/icons-material/Article";

import {
  listar_filtro, actualizar, crear, eliminar, actualizar_imagen_principal, actualizar_ficha_tecnica,
} from "../../../api/producto.api";
import { listar as listarCategorias } from "../../../api/producto_categoria.api";
import ProductoColoresTallasCms, {
  PALETA_COLORES_DEFECTO,
  parseColoresDisponibles,
  parseTallasDisponibles,
  serializeColoresDisponibles,
  serializeTallasDisponibles,
} from "../../producto/ProductoColoresTallasCms";
import ProductoFichaTecnicaPanel from "../../producto/ProductoFichaTecnicaPanel";
import { toastSuccess, handleErrorMessages } from "../../../components/notify-messages";
import CmsPanelRoot      from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";
import { authJWTConfig } from "app/authJWTConfig";
import { WithLoandingPanel } from "../../../utils/withLoandingPanel";
import { injectIntl } from "react-intl";

const BASE   = (authJWTConfig.domain || "").replace(/\/$/, "") + "/";
const ACCENT = "#c0392b";
const PER_PAGE = 8;

const imgUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("blob:")) return path;
  return BASE + path;
};

const calcDiscount = (price, old) => {
  if (!old || !price || Number(old) <= Number(price)) return null;
  return Math.round(((old - price) / old) * 100);
};

// ─── Styled ───────────────────────────────────────────────────────────────────
const DarkField = styled(TextField)(() => ({
  "& .MuiInputBase-root": { backgroundColor: "rgba(255,255,255,0.07)", color: "#f1f5f9", borderRadius: 6 },
  "& .MuiInputBase-input": { color: "#f1f5f9" },
  "& .MuiInputLabel-root": { color: "#94a3b8" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(192,57,43,0.6)" },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT },
  "& .MuiInputLabel-root.Mui-focused": { color: ACCENT },
}));

const DarkSelect = styled(Select)(() => ({
  backgroundColor: "rgba(255,255,255,0.07)", color: "#f1f5f9", borderRadius: 6,
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(192,57,43,0.6)" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT },
  "& .MuiSelect-icon": { color: "#94a3b8" },
}));

const SectionTag = styled(Typography)(() => ({
  fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.10em",
  textTransform: "uppercase", color: ACCENT, marginBottom: 4, marginTop: 2,
}));

const Sep = () => <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 1.5 }} />;

/** Dropdowns dentro del panel CMS (z-index 1600): el menú debe quedar por encima. */
const CMS_SELECT_MENU_PROPS = {
  sx: { zIndex: 1700 },
  PaperProps: {
    sx: {
      bgcolor: "#1e293b",
      border: "1px solid rgba(255,255,255,0.12)",
      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      maxHeight: 280,
      "& .MuiMenuItem-root": { color: "#f1f5f9", fontSize: "0.85rem" },
      "& .MuiMenuItem-root:hover": { bgcolor: "rgba(192,57,43,0.22)" },
      "& .MuiMenuItem-root.Mui-selected": { bgcolor: "rgba(192,57,43,0.35)" },
    },
  },
};

// ─── Category filter tab (matching categories.html style) ─────────────────────
const CatTab = ({ label, active, count, onClick }) => (
  <Box
    component="button"
    onClick={onClick}
    sx={{
      display: "flex", alignItems: "center", gap: 0.8,
      width: "100%", textAlign: "left",
      px: 1.5, py: 1, borderRadius: 1,
      border: "none", cursor: "pointer",
      bgcolor: active ? "rgba(192,57,43,0.12)" : "transparent",
      color: active ? ACCENT : "#374151",
      fontWeight: active ? 700 : 500,
      fontSize: "0.82rem",
      borderLeft: active ? `3px solid ${ACCENT}` : "3px solid transparent",
      transition: "all 0.18s",
      "&:hover": { bgcolor: "rgba(192,57,43,0.07)", color: ACCENT },
    }}
  >
    <Box sx={{ flex: 1 }}>{label}</Box>
    <Box sx={{
      fontSize: "0.65rem", fontWeight: 700,
      color: active ? ACCENT : "#9ca3af",
      bgcolor: active ? "rgba(192,57,43,0.1)" : "#f3f4f6",
      px: 0.8, py: 0.2, borderRadius: 1,
    }}>
      {count ?? ""}
    </Box>
  </Box>
);

// ─── Image upload ──────────────────────────────────────────────────────────────
function ImgUpload({ src, onChange, size = 130 }) {
  const ref = useRef();
  return (
    <Box
      onClick={() => ref.current.click()}
      sx={{
        width: "100%", height: size, borderRadius: 2, cursor: "pointer",
        border: `2px dashed ${src ? "rgba(192,57,43,0.5)" : "rgba(255,255,255,0.18)"}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        bgcolor: "rgba(255,255,255,0.04)", overflow: "hidden",
        "&:hover": { borderColor: ACCENT },
        position: "relative",
      }}
    >
      {src
        ? <>
            <Box component="img" src={src} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <Box sx={{
              position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,0.5)",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              opacity: 0, transition: "opacity 0.2s", "&:hover": { opacity: 1 },
            }}>
              <PhotoCameraIcon sx={{ color: "#fff", fontSize: 24 }} />
              <Typography sx={{ color: "#fff", fontSize: "0.60rem", mt: 0.3 }}>Cambiar imagen</Typography>
            </Box>
          </>
        : <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5, color: "#475569" }}>
            <ImageOutlinedIcon sx={{ fontSize: 36, opacity: 0.4 }} />
            <Typography sx={{ fontSize: "0.62rem" }}>Clic para subir imagen</Typography>
          </Box>
      }
      <input ref={ref} type="file" accept="image/*" hidden onChange={e => { if (e.target.files[0]) onChange(e.target.files[0]); }} />
    </Box>
  );
}

// ─── Product Card (canvas, matches categories.html style) ─────────────────────
function ProductCard({ product, onEdit, onDelete, preview }) {
  const [hov, setHov] = useState(false);
  const src = preview || imgUrl(product.url_imagen);
  const discount = calcDiscount(product.precio, product.precio_old);

  return (
    <Box
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      sx={{
        borderRadius: 2, overflow: "hidden", bgcolor: "#fff",
        border: "1px solid #f0f0f0",
        boxShadow: hov ? "0 8px 28px rgba(0,0,0,0.13)" : "0 2px 10px rgba(0,0,0,0.06)",
        transform: hov ? "translateY(-3px)" : "none",
        transition: "all 0.28s ease",
        position: "relative",
        cursor: "pointer",
      }}
    >
      {/* Image block */}
      <Box sx={{ position: "relative", paddingTop: "100%", overflow: "hidden", bgcolor: "#f8f9fa" }}>
        {src
          ? <Box component="img" src={src} alt={product.nombre}
              sx={{
                position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
                transform: hov ? "scale(1.06)" : "scale(1)",
                transition: "transform 0.45s ease",
              }} />
          : <Box sx={{
              position: "absolute", inset: 0, display: "flex",
              alignItems: "center", justifyContent: "center", color: "#ccc",
            }}>
              <ImageOutlinedIcon sx={{ fontSize: 48 }} />
            </Box>
        }

        {/* Discount badge */}
        {discount && (
          <Box sx={{
            position: "absolute", top: 10, left: 10, zIndex: 5,
            bgcolor: ACCENT, color: "#fff",
            fontSize: "0.65rem", fontWeight: 800,
            px: 1, py: 0.3, borderRadius: 0.5,
            letterSpacing: "0.05em",
          }}>
            {discount}% DSCTO
          </Box>
        )}

        {/* Wishlist icon */}
        <Box sx={{
          position: "absolute", top: 10, right: 10, zIndex: 5,
          width: 30, height: 30, borderRadius: "50%",
          bgcolor: "rgba(255,255,255,0.9)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
        }}>
          <FavoriteBorderIcon sx={{ fontSize: 15, color: "#9ca3af" }} />
        </Box>

        {/* Admin overlay buttons */}
        <Box sx={{
          position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,0.45)",
          display: "flex", alignItems: "flex-end", justifyContent: "flex-end",
          p: 1, gap: 0.5,
          opacity: hov ? 1 : 0,
          transition: "opacity 0.25s",
          zIndex: 10,
        }}>
          <Tooltip title="Editar producto">
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); onEdit(product); }}
              sx={{ bgcolor: "#fff", color: ACCENT, width: 30, height: 30,
                "&:hover": { bgcolor: ACCENT, color: "#fff" } }}>
              <EditIcon sx={{ fontSize: 13 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar producto">
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); onDelete(product.id_producto); }}
              sx={{ bgcolor: "rgba(239,68,68,0.9)", color: "#fff", width: 30, height: 30,
                "&:hover": { bgcolor: "#dc2626" } }}>
              <DeleteOutlineIcon sx={{ fontSize: 13 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Info block */}
      <Box sx={{ p: 1.5 }}>
        <Typography sx={{ fontSize: "0.62rem", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", mb: 0.3 }}>
          {product.nombre_categoria || "Producto"}
        </Typography>
        <Typography sx={{
          fontSize: "0.82rem", fontWeight: 700, color: "#111",
          mb: 0.8, lineHeight: 1.3,
          display: "-webkit-box", WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>
          {product.nombre}
        </Typography>

        {/* Prices + cart button */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box>
            {product.precio_old && Number(product.precio_old) > Number(product.precio) && (
              <Typography sx={{ fontSize: "0.68rem", color: "#9ca3af", textDecoration: "line-through", lineHeight: 1 }}>
                S/ {Number(product.precio_old).toFixed(2)}
              </Typography>
            )}
            <Typography sx={{ fontSize: "1rem", fontWeight: 800, color: "#111" }}>
              S/ {Number(product.precio).toFixed(2)}
            </Typography>
          </Box>
          <Box sx={{
            display: "flex", alignItems: "center", gap: 0.5,
            px: 1.2, py: 0.6, borderRadius: 1,
            bgcolor: "#111", color: "#fff",
            fontSize: "0.65rem", fontWeight: 700,
            letterSpacing: "0.05em",
            cursor: "pointer",
          }}>
            <ShoppingBagOutlinedIcon sx={{ fontSize: 12 }} />
            AGREGAR
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

// ─── Edit Panel ───────────────────────────────────────────────────────────────
function EditPanel({ open, panelLeft, panelWidth, product, categories, onClose, onSave, saving, onOpenFicha }) {
  const [form, setForm] = useState({});
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [coloresUi, setColoresUi] = useState([...PALETA_COLORES_DEFECTO]);
  const [tallasUi, setTallasUi] = useState(["S", "M", "L", "XL", "XXL"]);
  const [colorPrincipal, setColorPrincipal] = useState(PALETA_COLORES_DEFECTO[0]?.hex || "#1a2d5a");
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    if (product) {
      setForm({ ...product });
      setImgFile(null);
      setImgPreview(null);
      const cols = parseColoresDisponibles(product.colores_disponibles);
      const tals = parseTallasDisponibles(product.tallas_disponibles);
      setColoresUi(cols);
      setTallasUi(tals);
      setColorPrincipal(product.color || cols[0]?.hex || PALETA_COLORES_DEFECTO[0]?.hex);
    } else {
      setForm({ nombre: "", precio: "", precio_old: "", id_producto_categoria: 6, Activo: "S", descripcion: "" });
      setImgFile(null);
      setImgPreview(null);
      setColoresUi([...PALETA_COLORES_DEFECTO]);
      setTallasUi(["S", "M", "L", "XL", "XXL"]);
      setColorPrincipal(PALETA_COLORES_DEFECTO[0]?.hex);
    }
  }, [product]);

  const imgSrc = imgPreview || imgUrl(form.url_imagen);

  return (
    <CmsPanelRoot open={open} panelLeft={panelLeft} panelWidth={panelWidth}
      sx={{ display: "flex", flexDirection: "column" }}>

      {/* Header */}
      <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <Typography sx={{ fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#f97316" }}>
          {product ? "Editar producto" : "Nuevo producto"}
        </Typography>
        <Typography sx={{ fontSize: "1rem", fontWeight: 700, color: "#f1f5f9", lineHeight: 1.2, mt: 0.3 }}>
          {form.nombre || "Producto"}
        </Typography>
      </Box>

      {/* Body */}
      <Box sx={{ flex: 1, overflowY: "auto", px: 2.5, py: 2 }}>
        <SectionTag>Imagen principal</SectionTag>
        <ImgUpload src={imgSrc} onChange={(file) => {
          setImgFile(file);
          setImgPreview(URL.createObjectURL(file));
        }} />
        <Sep />

        <SectionTag>Nombre del producto</SectionTag>
        <DarkField fullWidth size="small" value={form.nombre || ""} onChange={e => set("nombre", e.target.value)} sx={{ mb: 1.5 }} />

        <SectionTag>Categoría</SectionTag>
        <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
          <DarkSelect
            value={form.id_producto_categoria || ""}
            onChange={e => set("id_producto_categoria", e.target.value)}
            displayEmpty
            MenuProps={CMS_SELECT_MENU_PROPS}>
            <MenuItem value="" sx={{ fontSize: "0.82rem", fontStyle: "italic", color: "#94a3b8" }}>
              Sin categoría
            </MenuItem>
            {categories.map(c => (
              <MenuItem key={c.id_producto_categoria} value={c.id_producto_categoria}
                sx={{ fontSize: "0.82rem", "&:hover": { bgcolor: "rgba(192,57,43,0.15)" } }}>
                {c.nombre}
              </MenuItem>
            ))}
          </DarkSelect>
        </FormControl>

        <SectionTag>Descripción</SectionTag>
        <DarkField fullWidth size="small" multiline rows={2} value={form.descripcion || ""} onChange={e => set("descripcion", e.target.value)} sx={{ mb: 1.5 }} />

        <Sep />
        <SectionTag>Precios</SectionTag>
        <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
          <DarkField fullWidth size="small" label="Precio actual (S/)" type="number"
            value={form.precio || ""} onChange={e => set("precio", e.target.value)} />
          <DarkField fullWidth size="small" label="Precio tachado (S/)" type="number"
            value={form.precio_old || ""} onChange={e => set("precio_old", e.target.value)} />
        </Stack>

        <Sep />
        <SectionTag>Estado</SectionTag>
        <FormControl fullWidth size="small">
          <DarkSelect
            value={form.Activo || "S"}
            onChange={e => set("Activo", e.target.value)}
            MenuProps={CMS_SELECT_MENU_PROPS}>
            <MenuItem value="S" sx={{ fontSize: "0.82rem" }}>Activo</MenuItem>
            <MenuItem value="N" sx={{ fontSize: "0.82rem" }}>Inactivo</MenuItem>
          </DarkSelect>
        </FormControl>

        {form.id_producto && (
          <>
            <Sep />
            <Button fullWidth variant="outlined" size="small"
              startIcon={<ArticleIcon sx={{ fontSize: 16 }} />}
              onClick={() => onOpenFicha?.({ id_producto: form.id_producto, nombre: form.nombre })}
              sx={{ textTransform: "none", borderRadius: "8px",
                borderColor: "#f97316", color: "#f97316",
                bgcolor: "rgba(249,115,22,0.08)",
                "&:hover": { borderColor: "#ea580c", bgcolor: "rgba(249,115,22,0.15)" } }}>
              Abrir Ficha técnica
            </Button>
          </>
        )}
      </Box>

      {/* Footer */}
      <Box sx={{ px: 2.5, py: 2, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <Stack direction="row" spacing={1}>
          <Button fullWidth variant="contained"
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
            onClick={() => onSave(form, imgFile, {
              colores: coloresUi,
              tallas: tallasUi,
              colorPrincipal,
            })} disabled={saving}
            sx={{ background: "linear-gradient(135deg,#c0392b,#e74c3c)", color: "#fff", fontWeight: 700, borderRadius: 1.5, textTransform: "none" }}>
            {saving ? "Guardando…" : "Guardar producto"}
          </Button>
          <IconButton onClick={onClose}
            sx={{ border: "1px solid rgba(255,255,255,0.15)", color: "#94a3b8", borderRadius: 1.5, px: 1.5 }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Box>
    </CmsPanelRoot>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PÁGINA PRINCIPAL
// ══════════════════════════════════════════════════════════════════════════════
function PaginaGaleriaIndexPage(props) {
  const { setLoading } = props;

  const [panelOpen, setPanelOpen] = useState(false);
  const { panelLeft, panelWidth } = useCmsPanelLayout();
  useCmsPanelPush(panelOpen);

  const [products,    setProducts]    = useState([]);
  const [categories,  setCategories]  = useState([]);
  const [total,       setTotal]       = useState(0);
  const [lastPage,    setLastPage]    = useState(1);
  const [page,        setPage]        = useState(1);
  const [catFilter,   setCatFilter]   = useState(null); // null = todos
  const [catCounts,   setCatCounts]   = useState({});   // { id: count }
  const [loadingData, setLoadingData] = useState(true);
  const [saving,      setSaving]      = useState(false);
  const [editProduct, setEditProduct] = useState(null); // null = new
  const [delId,       setDelId]       = useState(null);
  const [editPreview, setEditPreview] = useState(null);
  const [fichaOpen, setFichaOpen] = useState(false);
  const [fichaProducto, setFichaProducto] = useState(null);
  const fichaPanelRef = useRef(null);

  const load = useCallback(async (pg = page, cat = catFilter) => {
    setLoadingData(true);
    try {
      const params = { page: pg, per_page: PER_PAGE, Activo: "S" };
      if (cat) params.id_producto_categoria = cat;
      const res = await listar_filtro(params);
      setProducts(res?.data ?? []);
      setTotal(res?.total ?? 0);
      setLastPage(res?.last_page ?? 1);
    } catch (e) { handleErrorMessages("Error al cargar", e); }
    finally { setLoadingData(false); }
  }, []);

  const loadCounts = useCallback(async (cats) => {
    const counts = {};
    await Promise.all(cats.map(async (c) => {
      try {
        const res = await listar_filtro({ page: 1, per_page: 1, Activo: "S", id_producto_categoria: c.id_producto_categoria });
        counts[c.id_producto_categoria] = res?.total ?? 0;
      } catch {}
    }));
    setCatCounts(counts);
  }, []);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const cats = await listarCategorias();
        setCategories(cats ?? []);
        await Promise.all([load(1, null), loadCounts(cats ?? [])]);
      } catch (e) { handleErrorMessages("Error", e); }
      finally { setLoading(false); }
    };
    init();
  }, []);

  const handleCatChange = (catId) => {
    setCatFilter(catId);
    setPage(1);
    load(1, catId);
  };

  const handlePageChange = (_, pg) => {
    setPage(pg);
    load(pg, catFilter);
  };

  const openEdit = (product) => {
    setEditProduct(product || null);
    setEditPreview(null);
    setPanelOpen(true);
  };

  const closePanel = () => {
    setPanelOpen(false);
    setEditProduct(null);
    setEditPreview(null);
    setFichaOpen(false);
  };

  const openFichaTecnica = (producto) => {
    if (!producto?.id_producto) return;
    setFichaProducto(producto);
    setFichaOpen(true);
  };

  const closeFichaTecnica = () => setFichaOpen(false);

  const handleSave = async (form, imgFile, catalogo = {}) => {
    setSaving(true);
    try {
      const fd = new FormData();
      const isNew = !form.id_producto;

      fd.append("color",                 "");
      fd.append("tallas_disponibles",    serializeTallasDisponibles(catalogo.tallas || []));
      fd.append("colores_disponibles",   "[]");

      if (isNew) {
        fd.append("nombre",                form.nombre || "");
        fd.append("precio",                form.precio || 0);
        fd.append("precio_old",            form.precio_old || "");
        fd.append("id_producto_categoria", form.id_producto_categoria || "");
        fd.append("descripcion",           form.descripcion || "");
        fd.append("Activo",                form.Activo || "S");
        if (imgFile) fd.append("pro_imagen", imgFile);
        const created = await crear(fd);
        form.id_producto = created?.id_producto ?? created?.ID_PRODUCTO ?? form.id_producto;
        toastSuccess("Producto creado");
      } else {
        fd.append("id_producto",           form.id_producto);
        fd.append("nombre",                form.nombre || "");
        fd.append("precio",                form.precio || 0);
        fd.append("precio_old",            form.precio_old || "");
        fd.append("id_producto_categoria", form.id_producto_categoria || "");
        fd.append("descripcion",           form.descripcion || "");
        fd.append("Activo",                form.Activo || "S");
        if (imgFile) fd.append("pro_imagen", imgFile);
        await actualizar(fd);
        toastSuccess("Producto actualizado");
      }

      const idProducto = form.id_producto;
      if (fichaOpen && idProducto && fichaPanelRef.current) {
        const fichas = fichaPanelRef.current.getPayload();
        await actualizar_ficha_tecnica({ id_producto: idProducto, fichas, Activo: "S" });
      }

      if (!fichaOpen) {
        closePanel();
      }
      load(page, catFilter);
      loadCounts(categories);
    } catch (e) { handleErrorMessages("Error al guardar", e); }
    finally { setSaving(false); }
  };

  const doDelete = async () => {
    try {
      await eliminar({ id_producto: delId });
      toastSuccess("Producto eliminado");
      setDelId(null);
      load(page, catFilter);
      loadCounts(categories);
    } catch (e) { handleErrorMessages("Error al eliminar", e); }
  };

  const totalAll = Object.values(catCounts).reduce((a, b) => a + b, 0) || total;
  const activeCatName = categories.find(c => c.id_producto_categoria === catFilter)?.nombre || "Todos los productos";

  return (
    <>
      <EditPanel
        open={panelOpen}
        panelLeft={panelLeft}
        panelWidth={panelWidth}
        product={editProduct}
        categories={categories}
        onClose={closePanel}
        onSave={handleSave}
        saving={saving}
        onOpenFicha={openFichaTecnica}
      />

      <Box sx={{ p: 3, minHeight: "100vh", bgcolor: "#f0f4f8" }}>

        {fichaOpen && fichaProducto?.id_producto ? (
          <ProductoFichaTecnicaPanel
            ref={fichaPanelRef}
            idProducto={fichaProducto.id_producto}
            productoNombre={fichaProducto.nombre}
            onBack={closeFichaTecnica}
          />
        ) : (
        <>
        {/* ── Header bar ── */}
        <Box sx={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          mb: 3, p: "10px 16px", borderRadius: "12px",
          background: "linear-gradient(135deg,#1a1a2e,#c0392b)",
          color: "#fff", boxShadow: "0 4px 18px rgba(192,57,43,0.35)",
        }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <StorefrontIcon sx={{ fontSize: 18, opacity: 0.9 }} />
            <Typography sx={{ fontSize: "0.85rem", fontWeight: 800 }}>Galería Tienda</Typography>
            <Chip label={`${total} producto${total !== 1 ? "s" : ""}`}
              size="small"
              sx={{ height: 20, fontSize: "0.65rem", bgcolor: "rgba(255,255,255,0.18)", color: "#fff", fontWeight: 700, ml: 0.5 }} />
          </Box>
          <Button size="small" variant="contained" startIcon={<AddIcon />}
            onClick={() => openEdit(null)}
            sx={{ bgcolor: "#fff", color: ACCENT, fontWeight: 700, borderRadius: "20px",
              fontSize: "0.75rem", px: 2, "&:hover": { bgcolor: "#f8f8f8" } }}>
            + Agregar producto
          </Button>
        </Box>

        {/* ══ CANVAS ══ */}
        <Box sx={{
          bgcolor: "#fff", borderRadius: "16px",
          border: "1px solid #e5e7eb", overflow: "hidden",
          boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
        }}>

          {/* Title row (like categories.html: "CATÁLOGO → CAMISERO") */}
          {/* Banner igual al de la web (/tienda): degradado rosa, flor decorativa, migas y título serif */}
          <Box sx={{
            position: "relative", overflow: "hidden", isolation: "isolate",
            px: "clamp(16px, 5vw, 80px)", pt: "52px", pb: "56px",
            background: "linear-gradient(120deg, #fff6f6, #ffe9ed)",
            "&::after": {
              content: '"\\273F"', position: "absolute", zIndex: -1, right: "9%", top: "-75px",
              fontSize: 250, lineHeight: 1, color: "rgba(237,120,144,.12)", pointerEvents: "none",
            },
          }}>
            <Box sx={{ display: "flex", gap: 1, mb: "14px", fontSize: "12.5px", color: "#b8939d", fontFamily: "Montserrat, system-ui, sans-serif" }}>
              <span>Inicio</span><span>/</span>
              <Box component="span" sx={{ color: "#d62839", fontWeight: 600 }}>Tienda</Box>
            </Box>
            <Typography component="h1" sx={{
              fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 500,
              fontSize: "clamp(36px, 5vw, 56px)", lineHeight: 1.15, color: "#2b1a1d", my: "10px",
            }}>
              {catFilter === null ? "Toda la tienda" : activeCatName}
            </Typography>
            <Typography sx={{ mt: "12px", maxWidth: 570, lineHeight: 1.9, fontSize: 15, color: "#7b6a6d", fontFamily: "Montserrat, system-ui, sans-serif" }}>
              Filtra por categoría, subcategoría, precio o temporada y pide por WhatsApp.
            </Typography>
            <Typography sx={{ mt: 1, fontSize: "0.78rem", color: "#7b6a6d" }}>
              <Box component="strong">{total}</Box> productos encontrados
            </Typography>
          </Box>

          <Box sx={{ display: "flex" }}>
            {/* ── Left sidebar (category filter) ── */}
            <Box sx={{
              width: 200, flexShrink: 0,
              borderRight: "1px solid #f3f4f6",
              p: 2, bgcolor: "#fff",
            }}>
              <Typography sx={{ fontSize: "0.70rem", fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#374151", mb: 1.5 }}>
                Categorías
              </Typography>

              <CatTab
                label="Todos"
                count={totalAll}
                active={catFilter === null}
                onClick={() => handleCatChange(null)}
              />
              {categories.map(c => (
                <CatTab
                  key={c.id_producto_categoria}
                  label={c.nombre}
                  count={catCounts[c.id_producto_categoria] ?? 0}
                  active={catFilter === c.id_producto_categoria}
                  onClick={() => handleCatChange(c.id_producto_categoria)}
                />
              ))}
            </Box>

            {/* ── Product grid ── */}
            <Box sx={{ flex: 1, p: 3 }}>
              {loadingData ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
                  <CircularProgress sx={{ color: ACCENT }} />
                </Box>
              ) : products.length === 0 ? (
                <Box sx={{ textAlign: "center", py: 8, color: "#aaa" }}>
                  <StorefrontIcon sx={{ fontSize: 56, opacity: 0.15, display: "block", mx: "auto", mb: 2 }} />
                  <Typography sx={{ fontSize: "0.90rem" }}>No hay productos en esta categoría.</Typography>
                  <Button size="small" variant="outlined" startIcon={<AddIcon />}
                    onClick={() => openEdit(null)}
                    sx={{ mt: 2, borderColor: ACCENT, color: ACCENT }}>
                    Agregar producto
                  </Button>
                </Box>
              ) : (
                <>
                  <Box sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: "16px",
                    "@media(max-width:1100px)": { gridTemplateColumns: "repeat(3,1fr)" },
                    "@media(max-width:800px)":  { gridTemplateColumns: "repeat(2,1fr)" },
                  }}>
                    {products.map(p => (
                      <ProductCard
                        key={p.id_producto}
                        product={p}
                        preview={null}
                        onEdit={openEdit}
                        onDelete={setDelId}
                      />
                    ))}
                  </Box>

                  {/* Pagination */}
                  {lastPage > 1 && (
                    <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                      <Pagination
                        count={lastPage}
                        page={page}
                        onChange={handlePageChange}
                        sx={{
                          "& .MuiPaginationItem-root": { fontWeight: 700, fontSize: "0.82rem" },
                          "& .Mui-selected": { bgcolor: `${ACCENT} !important`, color: "#fff" },
                          "& .MuiPaginationItem-root:hover": { bgcolor: "rgba(192,57,43,0.1)" },
                        }}
                      />
                    </Box>
                  )}
                </>
              )}
            </Box>
          </Box>

          {/* Canvas footer info */}
          <Box sx={{
            px: 3, py: 1.5, borderTop: "1px solid #f3f4f6", bgcolor: "#fafafa",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <Typography sx={{ fontSize: "0.65rem", color: "#9ca3af" }}>
              Página {page} de {lastPage} · {PER_PAGE} productos por página
            </Typography>
            <Typography sx={{ fontSize: "0.65rem", color: "#9ca3af" }}>
              Canvas · Preview real del frontend
            </Typography>
          </Box>
        </Box>
        </>
        )}
      </Box>

      {/* Delete confirm */}
      <Dialog open={!!delId} onClose={() => setDelId(null)}>
        <DialogTitle sx={{ fontWeight: 700 }}>¿Eliminar este producto?</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: "#6b7280", fontSize: "0.88rem" }}>
            Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDelId(null)}>Cancelar</Button>
          <Button color="error" variant="contained" onClick={doDelete}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default injectIntl(WithLoandingPanel(PaginaGaleriaIndexPage));
