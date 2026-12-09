import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  Box, Typography, Button, IconButton, TextField,
  CircularProgress, Paper, Grid, Divider, Stack,
  Select, MenuItem, InputLabel, FormControl, Chip, ListSubheader,
  Pagination, InputAdornment, Switch, FormControlLabel,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import AddIcon           from "@mui/icons-material/Add";
import EditIcon          from "@mui/icons-material/Edit";
import SaveIcon          from "@mui/icons-material/Save";
import CloseIcon         from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PhotoCameraIcon   from "@mui/icons-material/PhotoCamera";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import ShoppingBagIcon   from "@mui/icons-material/ShoppingBag";
import StorefrontIcon    from "@mui/icons-material/Storefront";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import SearchIcon        from "@mui/icons-material/Search";
import FilterListIcon    from "@mui/icons-material/FilterList";
import ArticleIcon       from "@mui/icons-material/Article";
import ClearAllIcon      from "@mui/icons-material/ClearAll";
import CheckCircleIcon   from "@mui/icons-material/CheckCircle";
import CollectionsBookmarkIcon from "@mui/icons-material/CollectionsBookmark";
import ProductoFichaTecnicaPanel from "./ProductoFichaTecnicaPanel";
import { injectIntl } from "react-intl";

import { listarPaginado, crear, actualizar, eliminar,
  listar_fotos, crear_fotos, eliminar_fotos, actualizar_foto_orden, actualizar_ficha_tecnica } from "../../api/producto.api";
import {
  clearProductoCodigoFilterIntent,
  getActiveCodigoFilterIntent,
  subscribeProductoCodigoFilter,
} from "app/store/productoQuickFilterStore";
import { listar as listarCategoria } from "../../api/producto_categoria.api";
import { listar_obtener as listarSubcategorias } from "../../api/producto_categoria_sub.api";
import { toggle as toggleColeccionHome } from "../../api/web_home_coleccion.api";
import {
  asignacionProducto as obtenerAsignacionPromo,
  asignarProductoItem,
  quitarProductoItem,
  listarArbol as listarPromoArbol,
} from "../../api/web_promo_bloque.api";
import { handleErrorMessages, toastSuccess, toastError } from "../../components/notify-messages";
import { descriptionToText } from "../../utils/productDescription";
import PromoBloqueAsignarModal from "./PromoBloqueAsignarModal";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import TableRowsIcon from "@mui/icons-material/TableRows";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import { Modal } from "antd";
import { WithLoandingPanel } from "../../utils/withLoandingPanel";
import { authJWTConfig } from "app/authJWTConfig";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";
import ProductoGaleriaCms from "./ProductoGaleriaCms";
import ProductoTablaView from "./ProductoTablaView";
import ProductoColoresTallasCms, {
  parseColoresDisponibles,
  parseTallasVariantes,
  serializeColoresDisponibles,
  serializeTallasDisponibles,
  serializeTallasVariantes,
  PALETA_COLORES_DEFECTO,
} from "./ProductoColoresTallasCms";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";

const DomainBackend = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;
const ACCENT = "#8C6B2E";

const imgUrl = (path, preview) => {
  if (preview) return preview;
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("blob")) return path;
  return DomainBackend + path;
};

// ─── Estilos ──────────────────────────────────────────────────────────────────
const DarkField = styled(TextField)(() => ({
  "& .MuiInputBase-root": { backgroundColor: "rgba(255,255,255,0.07)", color: "#f1f5f9", borderRadius: 6 },
  "& .MuiInputBase-input": {
    color: "#f1f5f9",
    "&.Mui-disabled": {
      WebkitTextFillColor: "rgba(255,255,255,0.85)",
      color: "rgba(255,255,255,0.85)"
    }
  },
  "& .MuiInputLabel-root": { color: "#94a3b8" },
  "& .MuiInputLabel-root.Mui-disabled": { color: "rgba(255,255,255,0.5)" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(196,163,90,0.6)" },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT },
  "& .MuiInputLabel-root.Mui-focused": { color: ACCENT },
}));

const DarkSelect = styled(Select)(() => ({
  color: "#f1f5f9",
  backgroundColor: "rgba(255,255,255,0.07)",
  borderRadius: 6,
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(196,163,90,0.6)" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT },
  "& .MuiSelect-icon": { color: "#94a3b8" },
}));

const SectionTag = styled(Typography)(() => ({
  fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.10em",
  textTransform: "uppercase", color: ACCENT, marginBottom: 5, marginTop: 2,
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
      "& .MuiMenuItem-root:hover": { bgcolor: "rgba(196,163,90,0.22)" },
      "& .MuiMenuItem-root.Mui-selected": { bgcolor: "rgba(196,163,90,0.35)" },
    },
  },
};

const BADGE_COLORS = {
  NUEVO:    { bg: "#1a1a1a", color: "#fff" },
  POPULAR:  { bg: "#f4a261", color: "#fff" },
  LIMITADO: { bg: "#7c3aed", color: "#fff" },
};

const PER_PAGE = 12;

const EMPTY_FILTERS = {
  nombre: "",
  codigo_producto: "",
  sin_modelo: "",
  id_producto_categoria: "",
  Activo: "",
  etiqueta_badge: "",
  en_home: "",
  precio_min: "",
  precio_max: "",
  stock_min: "",
  stock_max: "",
  orden: "reciente",
  /** Valor: "" | "bloque:{id}" | "item:{id}" */
  promo_filtro: "",
};

const isEnColeccionPrincipal = (p) =>
  p?.en_home === true || p?.en_home === 1 || p?.en_home === "1" || p?.en_home === "S";

/** Oferta visible en cards: % del producto o asignación en Bloques. */
const resolveOfertaVisual = (p) => {
  const asignaciones = Array.isArray(p?.promo_asignaciones) ? p.promo_asignaciones : [];
  const asig = asignaciones[0] || null;
  const pctProd = Number(p?.descuento_porcentaje);
  const hasPctProd = Number.isFinite(pctProd) && pctProd > 0;

  if (asig && (Number(asig.descuento_porcentaje) > 0 || (asig.oferta_label && /[x×]/i.test(asig.oferta_label)))) {
    const pctBloque = Number(asig.descuento_porcentaje);
    const hasPctBloque = Number.isFinite(pctBloque) && pctBloque > 0;
    const pctLabel = hasPctBloque
      ? `${String(pctBloque).replace(/\.0+$/, "")}% DSCTO`
      : (asig.oferta_label || null);
    const sub = asig.submodulo || "Submódulo";
    const bloque = asig.bloque || "Bloque";
    return {
      fromBloque: true,
      pct: hasPctBloque ? pctBloque : null,
      badgeLabel: pctLabel || "OFERTA BLOQUE",
      sideLabel: pctLabel
        ? `${pctLabel} · ${sub}`
        : `Oferta: ${sub} · ${bloque}`,
      asignacion: asig,
    };
  }

  if (hasPctProd) {
    const pctLabel = `${String(pctProd).replace(/\.0+$/, "")}% DSCTO`;
    return {
      fromBloque: false,
      pct: pctProd,
      badgeLabel: pctLabel,
      sideLabel: `${pctLabel} (producto)`,
      asignacion: null,
    };
  }

  return { fromBloque: false, pct: null, badgeLabel: null, sideLabel: null, asignacion: null };
};

const filterFieldSx = {
  "& .MuiInputBase-root": { fontSize: "0.82rem", bgcolor: "#fff", borderRadius: "8px" },
  "& .MuiInputLabel-root": { fontSize: "0.78rem" },
};

// ─── Estilo dinámico para los menús desplegables de filtros ────────────────────
const filterMenuProps = {
  MenuListProps: { dense: true },
  PaperProps: {
    elevation: 0,
    sx: {
      mt: 0.75,
      maxHeight: 360,
      borderRadius: "14px",
      border: "1px solid #e2e8f0",
      background: "linear-gradient(180deg,#ffffff 0%,#fbfcfe 100%)",
      boxShadow: "0 18px 40px rgba(15,23,42,0.16)",
      overflow: "hidden",
      "& .MuiList-root": { px: 0.75, py: 0.75 },
      "& .MuiMenuItem-root": {
        fontSize: "0.82rem",
        borderRadius: "9px",
        mb: 0.25,
        px: 1.25,
        py: 0.75,
        color: "#334155",
        transition: "background-color .15s ease, color .15s ease, transform .15s ease",
        "& em": { color: "#94a3b8", fontStyle: "normal" },
        "&:hover": {
          bgcolor: "rgba(196,163,90,0.08)",
          color: ACCENT,
          transform: "translateX(3px)",
        },
        "&.Mui-selected": {
          bgcolor: "rgba(196,163,90,0.12)",
          color: ACCENT,
          fontWeight: 700,
          "& em": { color: ACCENT },
          "&:hover": { bgcolor: "rgba(196,163,90,0.16)" },
        },
      },
      "& .MuiListSubheader-root": {
        fontSize: "0.68rem",
        fontWeight: 800,
        textTransform: "uppercase",
        letterSpacing: "0.07em",
        color: ACCENT,
        lineHeight: "32px",
        bgcolor: "#fef2f2",
        borderRadius: "8px",
        my: 0.5,
      },
    },
  },
};

// ─── Barra de filtros e-commerce ───────────────────────────────────────────────
function ProductoFilterBar({ filters, onChange, onSearch, onClear, categorias, promoArbol = [] }) {
  const set = (k, v) => onChange({ ...filters, [k]: v });

  return (
    <Paper elevation={0} sx={{
      mb: 2, p: 2, borderRadius: "12px",
      border: "1px solid #e2e8f0",
      background: "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
      boxShadow: "0 2px 12px rgba(15,23,42,0.06)",
    }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
        <FilterListIcon sx={{ fontSize: 18, color: ACCENT }} />
        <Typography sx={{ fontWeight: 700, fontSize: "0.82rem", color: "#1e293b", letterSpacing: "0.04em" }}>
          Filtros de catálogo
        </Typography>
      </Box>

      <Grid container spacing={1.5}>
        <Grid item xs={12} md={4}>
          <TextField fullWidth size="small" label="Nombre del producto"
            value={filters.nombre} onChange={e => set("nombre", e.target.value)}
            placeholder="Buscar por nombre o descripción"
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18, color: "#94a3b8" }} /></InputAdornment> }}
            sx={filterFieldSx}
            onKeyDown={e => e.key === "Enter" && onSearch()}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <TextField fullWidth size="small" label="Código de producto"
            value={filters.codigo_producto} onChange={e => set("codigo_producto", e.target.value)}
            placeholder="SKU, código o barcode"
            sx={filterFieldSx}
            onKeyDown={e => e.key === "Enter" && onSearch()}
          />
        </Grid>
        <Grid item xs={6} md={2} sx={{ display: "flex", alignItems: "center" }}>
          <FormControlLabel
            control={<Switch size="small" checked={filters.sin_modelo === "1"}
              onChange={e => set("sin_modelo", e.target.checked ? "1" : "")} />}
            label="Solo sin modelo"
            sx={{ m: 0, "& .MuiTypography-root": { fontSize: "0.78rem" } }}
          />
        </Grid>
        <Grid item xs={6} md={2}>
          <FormControl fullWidth size="small" sx={filterFieldSx}>
            <InputLabel>Categoría</InputLabel>
            <Select label="Categoría" value={filters.id_producto_categoria}
              onChange={e => set("id_producto_categoria", e.target.value)}
              MenuProps={filterMenuProps}>
              <MenuItem value=""><em>Todas</em></MenuItem>
              {categorias.map(c => (
                <MenuItem key={c.id_producto_categoria} value={c.id_producto_categoria}>{c.nombre}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={6} md={1.5}>
          <FormControl fullWidth size="small" sx={filterFieldSx}>
            <InputLabel>Estado</InputLabel>
            <Select label="Estado" value={filters.Activo} onChange={e => set("Activo", e.target.value)} MenuProps={filterMenuProps}>
              <MenuItem value=""><em>Todos</em></MenuItem>
              <MenuItem value="S">Activos</MenuItem>
              <MenuItem value="N">Inactivos</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={6} md={1.5}>
          <FormControl fullWidth size="small" sx={filterFieldSx}>
            <InputLabel>Etiqueta</InputLabel>
            <Select label="Etiqueta" value={filters.etiqueta_badge} onChange={e => set("etiqueta_badge", e.target.value)} MenuProps={filterMenuProps}>
              <MenuItem value=""><em>Todas</em></MenuItem>
              <MenuItem value="NUEVO">Nuevo</MenuItem>
              <MenuItem value="POPULAR">Popular</MenuItem>
              <MenuItem value="LIMITADO">Limitado</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={6} md={1.5}>
          <TextField fullWidth size="small" label="Precio mín." type="number"
            value={filters.precio_min} onChange={e => set("precio_min", e.target.value)} sx={filterFieldSx} />
        </Grid>
        <Grid item xs={6} md={1.5}>
          <TextField fullWidth size="small" label="Precio máx." type="number"
            value={filters.precio_max} onChange={e => set("precio_max", e.target.value)} sx={filterFieldSx} />
        </Grid>
        <Grid item xs={6} md={1.5}>
          <TextField fullWidth size="small" label="Stock mín." type="number"
            value={filters.stock_min} onChange={e => set("stock_min", e.target.value)} sx={filterFieldSx} />
        </Grid>
        <Grid item xs={6} md={1.5}>
          <TextField fullWidth size="small" label="Stock máx." type="number"
            value={filters.stock_max} onChange={e => set("stock_max", e.target.value)} sx={filterFieldSx} />
        </Grid>
        <Grid item xs={12} md={2.5}>
          <FormControl fullWidth size="small" sx={filterFieldSx}>
            <InputLabel>Ordenar por</InputLabel>
            <Select label="Ordenar por" value={filters.orden} onChange={e => set("orden", e.target.value)} MenuProps={filterMenuProps}>
              <MenuItem value="reciente">Más recientes</MenuItem>
              <MenuItem value="nombre_asc">Nombre A → Z</MenuItem>
              <MenuItem value="nombre_desc">Nombre Z → A</MenuItem>
              <MenuItem value="precio_asc">Precio menor</MenuItem>
              <MenuItem value="precio_desc">Precio mayor</MenuItem>
              <MenuItem value="stock_asc">Stock menor</MenuItem>
              <MenuItem value="stock_desc">Stock mayor</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={3}>
          <FormControl fullWidth size="small" sx={filterFieldSx}>
            {/* shrink + notched: "Todos" se muestra con valor vacío (displayEmpty), la etiqueta va arriba */}
            <InputLabel shrink>Bloque / submódulo</InputLabel>
            <Select
              label="Bloque / submódulo"
              notched
              value={filters.promo_filtro || ""}
              onChange={e => set("promo_filtro", e.target.value)}
              MenuProps={filterMenuProps}
              displayEmpty
              renderValue={(selected) => {
                if (!selected) return "Todos";
                for (const bloque of promoArbol) {
                  const bloqueNombre = bloque.subtitulo_seccion || bloque.titulo_seccion || `Bloque #${bloque.id_promo_bloque}`;
                  if (selected === `bloque:${bloque.id_promo_bloque}`) return `${bloqueNombre} · Todo el bloque`;
                  const item = (bloque.items || []).find(it => selected === `item:${it.id_promo_item}`);
                  if (item) return `${bloqueNombre} · ${item.nombre || "Submódulo"}`;
                }
                return "Todos";
              }}
            >
              <MenuItem value=""><em>Todos</em></MenuItem>
              {promoArbol.flatMap((bloque) => {
                const bloqueNombre = bloque.subtitulo_seccion || bloque.titulo_seccion || `Bloque #${bloque.id_promo_bloque}`;
                return [
                  <ListSubheader key={`hdr-${bloque.id_promo_bloque}`}>
                    {bloqueNombre}
                  </ListSubheader>,
                  <MenuItem
                    key={`bloque-${bloque.id_promo_bloque}`}
                    value={`bloque:${bloque.id_promo_bloque}`}
                  >
                    Todo el bloque
                  </MenuItem>,
                  ...(bloque.items || []).map((item) => (
                    <MenuItem
                      key={`item-${item.id_promo_item}`}
                      value={`item:${item.id_promo_item}`}
                      sx={{ pl: 3 }}
                    >
                      {item.nombre || "Submódulo"}
                    </MenuItem>
                  )),
                ];
              })}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={6} sx={{ display: "flex", gap: 1, alignItems: "center", justifyContent: { xs: "stretch", md: "flex-end" } }}>
          <Button variant="outlined" startIcon={<ClearAllIcon />} onClick={onClear}
            sx={{ textTransform: "none", borderRadius: "8px", borderColor: "#cbd5e1", color: "#64748b" }}>
            Limpiar
          </Button>
          <Button variant="contained" startIcon={<SearchIcon />} onClick={onSearch}
            sx={{ textTransform: "none", borderRadius: "8px", fontWeight: 700,
              background: `linear-gradient(135deg, #172144, #121a36)`,
              "&:hover": { background: "linear-gradient(135deg,#8C6B2E,#6b5323)" } }}>
            Buscar
          </Button>
        </Grid>
      </Grid>
    </Paper>
  );
}

// ─── Upload de imagen ─────────────────────────────────────────────────────────
function ImgUpload({ src, onSelect, height = 90 }) {
  const ref = useRef(null);
  return (
    <Box onClick={() => ref.current?.click()} sx={{
      height, borderRadius: "10px", cursor: "pointer", overflow: "hidden",
      display: "flex", alignItems: "center", justifyContent: "center",
      bgcolor: "rgba(255,255,255,0.04)", position: "relative",
      border: src ? "2px dashed #e7b669" : "2px dashed rgba(255,255,255,0.20)",
      "&:hover": { borderColor: ACCENT },
      "&:hover .cam-ov": { opacity: 1 },
    }}>
      <input ref={ref} type="file" hidden accept="image/*"
        onChange={e => { const f = e.target.files?.[0]; if (f) onSelect(f, URL.createObjectURL(f)); }} />
      {src ? (
        <>
          <Box component="img" src={src} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <Box className="cam-ov" sx={{
            position: "absolute", bottom: 0, left: 0, right: 0,
            bgcolor: "rgba(0,0,0,0.65)", opacity: 0, transition: "opacity 0.2s",
            py: 0.4, textAlign: "center",
          }}>
            <Typography sx={{ color: "#fff", fontSize: "0.58rem" }}>Cambiar imagen</Typography>
          </Box>
        </>
      ) : (
        <Box sx={{ textAlign: "center" }}>
          <ImageOutlinedIcon sx={{ fontSize: 24, color: "#475569" }} />
          <Typography sx={{ display: "block", color: "#64748b", fontSize: "0.60rem", mt: 0.3 }}>
            Clic para seleccionar
          </Typography>
        </Box>
      )}
    </Box>
  );
}

// ─── CANVAS — grid de productos idéntico al web ───────────────────────────────
function ColeccionCanvas({ productos, activeId, activePreview, onEdit, categorias, total }) {
  const getCatName = (id) => categorias.find(c => c.id_producto_categoria === id)?.nombre || "—";

  return (
    <Box sx={{ fontFamily: "'Montserrat','Helvetica Neue',sans-serif", bgcolor: "#fff", p: { xs: 2, md: 4 } }}>

      {/* Título sección — igual al web */}
      <Box sx={{ textAlign: "center", mb: 4 }}>
        <Typography sx={{ fontSize: "0.68rem", color: "#888", fontWeight: 600,
          letterSpacing: "3px", textTransform: "uppercase", mb: 1 }}>
         Lista de Productos
        </Typography>
        <Typography sx={{ fontSize: "0.72rem", color: "#888", mt: 0.8 }}>
          {total} producto{total === 1 ? "" : "s"} en catálogo
        </Typography>
        <Box sx={{ width: 50, height: 3, bgcolor: ACCENT, mx: "auto", mt: 1, borderRadius: 2 }} />
      </Box>

      {/* Grid de tarjetas */}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(3, 1fr)", lg: "repeat(4, 1fr)" }, gap: 2.5 }}>
        {productos.length === 0 ? (
          <Box sx={{ gridColumn: "1 / -1", textAlign: "center", py: 8, color: "#94a3b8" }}>
            <ImageOutlinedIcon sx={{ fontSize: 48, opacity: 0.35, mb: 1 }} />
            <Typography sx={{ fontSize: "0.9rem" }}>No hay productos con estos filtros</Typography>
          </Box>
        ) : productos.map(p => {
          const isActive = activeId === p.id_producto;
          const badge = p.etiqueta_badge || p.codigo_barra;
          const badgeStyle = BADGE_COLORS[badge] || null;
          const src = imgUrl(p.url_imagen, isActive ? activePreview : null);

          return (
            <Box key={p.id_producto}
              onClick={() => onEdit(p)}
              sx={{
                borderRadius: "12px", overflow: "hidden",
                border: isActive
                  ? `2px solid ${ACCENT}`
                   : "2px solid transparent",
                boxShadow: isActive
                  ? `0 4px 20px rgba(196,163,90,0.3)`
                  : "0 2px 12px rgba(0,0,0,0.08)",
                cursor: "pointer", transition: "all 0.2s",
                bgcolor: "#fff",
                "&:hover": {
                  boxShadow: "0 6px 24px rgba(0,0,0,0.15)",
                  transform: "translateY(-3px)",
                  "& .card-edit-btn": { opacity: 1 },
                },
              }}>

              {/* Imagen */}
              <Box sx={{ position: "relative", paddingTop: "100%", bgcolor: "#f5f5f5" }}>
                {src ? (
                  <Box component="img" src={src} alt={p.nombre}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      const fallback = e.currentTarget.nextElementSibling;
                      if (fallback) fallback.style.display = "flex";
                    }}
                    sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                ) : null}
                <Box sx={{
                  position: "absolute", inset: 0, display: src ? "none" : "flex",
                  alignItems: "center", justifyContent: "center",
                }}>
                  <ImageOutlinedIcon sx={{ fontSize: 40, color: "#ddd" }} />
                </Box>
                {/* Etiquetas superiores izquierda */}
                <Box sx={{
                  position: "absolute", top: 8, left: 8, zIndex: 3,
                  display: "flex", flexDirection: "column", gap: 0.5, alignItems: "flex-start",
                  maxWidth: "calc(100% - 48px)",
                }}>

                  {badgeStyle && (
                    <Box sx={{
                      bgcolor: badgeStyle.bg, color: badgeStyle.color,
                      px: 1.2, py: 0.3, borderRadius: "4px",
                      fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.5px",
                      textTransform: "uppercase",
                    }}>
                      {badge}
                    </Box>
                  )}
                </Box>
                {/* Favorito */}
                <Box sx={{
                  position: "absolute", top: 8, right: 8,
                  width: 30, height: 30, borderRadius: "50%",
                  bgcolor: "rgba(255,255,255,0.9)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
                }}>
                  <FavoriteBorderIcon sx={{ fontSize: 15, color: "#999" }} />
                </Box>

                {/* Editar overlay */}
                <Box className="card-edit-btn" sx={{
                  position: "absolute", inset: 0,
                  bgcolor: "rgba(196,163,90,0.15)", opacity: 0, transition: "opacity 0.2s",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Box sx={{ bgcolor: ACCENT, color: "#fff", borderRadius: "8px",
                    px: 1.5, py: 0.6, fontSize: "0.72rem", fontWeight: 700,
                    display: "flex", alignItems: "center", gap: 0.5 }}>
                    <EditIcon sx={{ fontSize: 13 }} /> Editar
                  </Box>
                </Box>
                {(() => {
                  const oferta = resolveOfertaVisual(p);
                  if (!oferta.badgeLabel) return null;
                  return (
                    <Box sx={{
                      position: "absolute", bottom: 10, left: 10, zIndex: 3,
                      bgcolor: oferta.fromBloque ? "#ea580c" : ACCENT, color: "#fff",
                      px: 1, py: 0.35, borderRadius: "999px",
                      fontSize: "0.62rem", fontWeight: 800, letterSpacing: "0.04em",
                      boxShadow: "0 2px 8px rgba(196,163,90,0.45)",
                      maxWidth: "78%",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {oferta.badgeLabel}
                    </Box>
                  );
                })()}
              </Box>

              {/* Cuerpo */}
              <Box sx={{ p: 1.8 }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.6, mb: 0.5 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, flexWrap: "wrap", minWidth: 0 }}>
                    <Typography sx={{ fontSize: "0.60rem", color: "#888", fontWeight: 600,
                      textTransform: "uppercase", letterSpacing: "1px" }}>
                      {getCatName(p.id_producto_categoria)}
                    </Typography>

                  </Box>
                  <Typography
                    title={p.codigo_producto_new || p.codigo_producto || ""}
                    sx={{
                      flexShrink: 0,
                      fontSize: "0.62rem",
                      fontWeight: 800,
                      color: "#475569",
                      bgcolor: "#f1f5f9",
                      border: "1px solid #e2e8f0",
                      borderRadius: "4px",
                      px: 0.7,
                      py: 0.2,
                      letterSpacing: "0.02em",
                      maxWidth: "46%",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {p.codigo_producto_new || p.codigo_producto || "—"}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: "0.88rem", fontWeight: 700, color: "#1a1a1a",
                  mb: 0.6, lineHeight: 1.3,
                  overflow: "hidden", display: "-webkit-box",
                  WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                  {p.nombre}
                </Typography>
                {(() => {
                  const oferta = resolveOfertaVisual(p);
                  if (!oferta.sideLabel) return <Box sx={{ mb: 0.6 }} />;
                  return (
                    <Box sx={{
                      mb: 1,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.5,
                      maxWidth: "100%",
                      bgcolor: oferta.fromBloque ? "rgba(234,88,12,0.10)" : "rgba(196,163,90,0.10)",
                      border: `1px solid ${oferta.fromBloque ? "rgba(234,88,12,0.35)" : "rgba(196,163,90,0.35)"}`,
                      color: oferta.fromBloque ? "#c2410c" : ACCENT,
                      borderRadius: "6px",
                      px: 0.9, py: 0.35,
                    }}>
                      <ViewModuleIcon sx={{ fontSize: 12, flexShrink: 0 }} />
                      <Typography sx={{
                        fontSize: "0.62rem", fontWeight: 700, lineHeight: 1.25,
                        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                      }}>
                        {oferta.sideLabel}
                      </Typography>
                    </Box>
                  );
                })()}
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  {(() => {
                    const precio = parseFloat(p.precio || 0);
                    const oferta = resolveOfertaVisual(p);
                    const pct = oferta.pct;
                    const hasPct = Number.isFinite(pct) && pct > 0;
                    const precioFinal = hasPct
                      ? Math.round(precio * (1 - pct / 100) * 100) / 100
                      : precio;
                    return (
                      <Box>
                        {hasPct && (
                          <Typography sx={{
                            fontSize: "0.72rem", color: "#94a3b8",
                            textDecoration: "line-through", lineHeight: 1.1,
                          }}>
                            S/ {precio.toFixed(2)}
                          </Typography>
                        )}
                        <Typography sx={{ fontSize: "1rem", fontWeight: 900, color: "#1a1a1a" }}>
                          S/ {precioFinal.toFixed(2)}
                        </Typography>
                      </Box>
                    );
                  })()}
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
        })}
      </Box>
    </Box>
  );
}

// ─── PANEL CMS ────────────────────────────────────────────────────────────────
function ProductoCmsPanel({ open, panelLeft, producto, categorias,
  onSave, onDelete, onClose, saving,
  onImgPreviewChange, onCollectionToggle, collectionToggling,
  fotos, fotosLoading, onAddFoto, onDeleteFoto, onReorderFotos,
  onPromoAsignacionChange, descripcionCompartida, onDescripcionChange }) {

  const isNew = !producto?.id_producto;
  const [form,    setForm]    = useState({});
  const [imgFile, setImgFile] = useState(null);
  const [imgPrev, setImgPrev] = useState(null);
  const [coloresUi, setColoresUi] = useState([]);
  const [tallasUi,  setTallasUi]  = useState([]);
  const [colorPrincipal, setColorPrincipal] = useState("");
  const [subcategorias, setSubcategorias] = useState([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  // idle | loading | ready — evita parpadeo del combobox
  const [subsStatus, setSubsStatus] = useState("idle");
  const [promoAsignacion, setPromoAsignacion] = useState(null);
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [promoSaving, setPromoSaving] = useState(false);

  const abrirAsignacionBloque = () => setPromoModalOpen(true);

  useEffect(() => {
    setForm(producto ? { ...producto } : {
      nombre: "", precio: "", stock: "1", descuento_porcentaje: "",
      id_producto_categoria: "", id_producto_categoria_sub: "",
      descripcion: "", etiqueta_badge: "", Activo: "S",
    });
    setImgFile(null);
    setImgPrev(null);
    setSubcategorias([]);
    setSubsStatus("idle");
    setLoadingSubs(false);
    setPromoAsignacion(null);
    setPromoModalOpen(false);
    onImgPreviewChange?.(null);
    if (producto?.id_producto || producto?.nombre) {
      const cols = parseColoresDisponibles(producto?.colores_disponibles);
      setColoresUi(cols);
      setTallasUi([]); // el negocio no maneja tallas
      setColorPrincipal(producto?.color || cols[0]?.hex || "");
    } else {
      setColoresUi([]);
      setTallasUi([]);
      setColorPrincipal("");
    }
    if (producto?.id_producto) {
      obtenerAsignacionPromo({ id_producto: producto.id_producto })
        .then((row) => setPromoAsignacion(row || null))
        .catch(() => setPromoAsignacion(null));
    }
  }, [producto]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cargar subcategorías cuando cambia la categoría seleccionada
  useEffect(() => {
    const idCat = form.id_producto_categoria;
    if (!idCat) {
      setSubcategorias([]);
      setLoadingSubs(false);
      setSubsStatus("idle");
      return;
    }
    let cancelled = false;
    setSubcategorias([]);
    setLoadingSubs(true);
    setSubsStatus("loading");
    listarSubcategorias({ id_producto_categoria: idCat })
      .then((rows) => {
        if (cancelled) return;
        const list = Array.isArray(rows) ? rows : [];
        setSubcategorias(list);
        const subId = form.id_producto_categoria_sub;
        if (subId && !list.some(s => String(s.id_producto_categoria_sub) === String(subId))) {
          setForm(p => ({ ...p, id_producto_categoria_sub: "" }));
        }
        setSubsStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setSubcategorias([]);
        setSubsStatus("ready");
      })
      .finally(() => {
        if (!cancelled) setLoadingSubs(false);
      });
    return () => { cancelled = true; };
  }, [form.id_producto_categoria]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (descripcionCompartida !== undefined) setForm(prev => prev.descripcion === descripcionCompartida ? prev : { ...prev, descripcion: descripcionCompartida });
  }, [descripcionCompartida, producto]);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleCategoriaChange = (idCategoria) => {
    setSubcategorias([]);
    setSubsStatus(idCategoria ? "loading" : "idle");
    setLoadingSubs(!!idCategoria);
    setForm(p => ({
      ...p,
      id_producto_categoria: idCategoria,
      id_producto_categoria_sub: "",
    }));
  };

  const handleSelectImg = (file, url) => {
    setImgFile(file);
    setImgPrev(url);
    onImgPreviewChange?.(url);
  };

  return (
    <CmsPanelRoot open={open} panelLeft={panelLeft}>

      {/* Cabecera */}
      <Box sx={{
        px: 2, py: 1.5,
        display: "flex", alignItems: "flex-start", justifyContent: "space-between",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        bgcolor: "rgba(0,0,0,0.25)", position: "sticky", top: 0, zIndex: 1, gap: 1,
      }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ color: "#e7b669", fontSize: "0.58rem", fontWeight: 700,
            letterSpacing: "0.08em", textTransform: "uppercase" }}>
            {isNew ? "Nuevo producto" : `Producto #${form.id_producto}`}
          </Typography>
          <Typography sx={{ fontWeight: 700, color: "#f1f5f9", lineHeight: 1.3, fontSize: "0.9rem" }}>
            {isNew ? "Agregar producto" : form.nombre || "Editar producto"}
          </Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.60rem", display: "block" }}>
            Catálogo Rossety
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose}
          sx={{ color: "#94a3b8", flexShrink: 0, "&:hover": { color: "#e7b669" } }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Campos */}
      <Box sx={{ px: 2, py: 1.5, flex: 1, overflowY: "auto" }}>

        <SectionTag>Imagen del producto {isNew ? "*" : ""}</SectionTag>
        <ImgUpload src={imgPrev || imgUrl(form.url_imagen, null)}
          onSelect={handleSelectImg} />
        {isNew && (
          <Typography sx={{ color: "#94a3b8", fontSize: "0.60rem", mt: 0.5, mb: 0.5 }}>
            Obligatoria al crear el producto.
          </Typography>
        )}

        {!isNew && (
          <>
            <Sep />
            <SectionTag>Galería de subimágenes</SectionTag>
            <Typography sx={{ color: "#64748b", fontSize: "0.62rem", mb: 1, lineHeight: 1.35 }}>
              Imágenes adicionales del producto. Arrastra para reordenar.
            </Typography>
            <ProductoGaleriaCms
              idProducto={form.id_producto}
              fotos={fotos}
              loading={fotosLoading}
              onAdd={onAddFoto}
              onDelete={onDeleteFoto}
              onReorder={onReorderFotos}
            />
          </>
        )}

        <Sep />

        <SectionTag>Nombre del producto {isNew ? "*" : ""}</SectionTag>
        <DarkField size="small" fullWidth label="Nombre" value={form.nombre || ""}
          onChange={e => set("nombre", e.target.value)} sx={{ mb: 1.5 }}
          required={isNew} />

        <SectionTag>Modelo / código</SectionTag>
        <DarkField size="small" fullWidth label="Modelo" value={form.codigo_producto_new || ""}
          placeholder="Ej. A2601" helperText="Se muestra en la web como «Modelo» y se puede buscar en los filtros."
          onChange={e => set("codigo_producto_new", e.target.value)} sx={{ mb: 1.5 }} />

        <SectionTag>Sección principal (Temporada)</SectionTag>
        <FormControlLabel sx={{ mb: 1.5, ml: 0, color: "#cbd5e1", "& .MuiTypography-root": { fontSize: "0.78rem" } }}
          control={<Switch size="small" checked={form.en_temporada === "S"}
            onChange={e => set("en_temporada", e.target.checked ? "S" : "N")} />}
          label="Mostrar en la sección principal de la home (máx. 4 productos)" />

        <SectionTag>Etiqueta (badge)</SectionTag>
        <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
          <DarkSelect value={form.etiqueta_badge || form.codigo_barra || ""}
            onChange={e => set("etiqueta_badge", e.target.value)}
            displayEmpty
            MenuProps={CMS_SELECT_MENU_PROPS}>
            <MenuItem value=""><em>Sin etiqueta</em></MenuItem>
            <MenuItem value="NUEVO">🟢 NUEVO</MenuItem>
            <MenuItem value="POPULAR">🟠 POPULAR</MenuItem>
            <MenuItem value="LIMITADO">🟣 LIMITADO</MenuItem>
          </DarkSelect>
        </FormControl>

        <Grid container spacing={2} sx={{ mb: 0.5 }}>
          <Grid item xs={6}>
            <SectionTag>Precio (S/) {isNew ? "*" : ""}</SectionTag>
            <DarkField size="small" fullWidth label="Precio" type="number"
              value={form.precio || ""} onChange={e => set("precio", e.target.value)}
              inputProps={{ min: 0, step: "0.01" }}
              required={isNew}
              helperText={tallasUi.length ? "Referencia al agregar nuevas tallas" : (isNew ? "Obligatorio al crear" : "Precio del producto")}
              FormHelperTextProps={{ sx: { color: "#64748b", fontSize: "0.58rem", m: 0, mt: 0.4 } }} />
          </Grid>
          <Grid item xs={6}>
            <SectionTag>
              {tallasUi.length ? "Stock total" : `Stock ${isNew ? "*" : ""}`}
            </SectionTag>
            <DarkField size="small" fullWidth
              label={tallasUi.length ? "Stock (automático)" : "Stock"}
              type="number"
              value={form.stock ?? "1"}
              onChange={e => {
                if (tallasUi.length === 0) {
                  const v = e.target.value;
                  // No permitir vacío al crear: si borra, vuelve a 1
                  if (isNew && (v === "" || v === null)) {
                    set("stock", "1");
                    return;
                  }
                  const n = parseInt(v, 10);
                  if (v !== "" && Number.isFinite(n) && n < 1) {
                    set("stock", "1");
                    return;
                  }
                  set("stock", v);
                }
              }}
              onBlur={() => {
                if (!isNew || tallasUi.length > 0) return;
                const n = parseInt(form.stock, 10);
                if (!Number.isFinite(n) || n < 1) set("stock", "1");
              }}
              inputProps={{ min: tallasUi.length ? 0 : 1, step: 1 }}
              InputProps={{ readOnly: tallasUi.length > 0 }}
              required={isNew && tallasUi.length === 0}
              disabled={tallasUi.length > 0}
              helperText={
                tallasUi.length
                  ? "Bloqueado: con medidas el stock es la suma de cada talla (abajo)"
                  : (isNew ? "Por defecto 1 · mínimo 1 · no vacío" : "Stock del producto (sin medidas)")
              }
              FormHelperTextProps={{
                sx: {
                  color: tallasUi.length ? "#fbbf24" : "#64748b",
                  "&.Mui-disabled": { color: tallasUi.length ? "#fbbf24" : "#64748b" },
                  fontSize: "0.58rem", m: 0, mt: 0.4,
                },
              }}
            />
          </Grid>
        </Grid>

        <SectionTag>Descuento del producto (%)</SectionTag>
        <DarkField fullWidth size="small" type="number" value={form.descuento_porcentaje ?? ""}
          onChange={e => set("descuento_porcentaje", e.target.value)}
          inputProps={{ min: 0, max: 100, step: "0.01" }}
          helperText="Se aplica al precio en tienda y carrito. Si hay una oferta activa en el grupo, esa oferta tiene prioridad; no se suman descuentos."
          FormHelperTextProps={{ sx: { color: "#94a3b8", fontSize: "0.65rem", m: 0, mt: 0.6 } }} sx={{ mb: 1.5 }} />
        <Typography sx={{ color: "#94a3b8", fontSize: "0.7rem", mb: 1.5 }}>
          Para mostrar este producto en inicio, asigna una promoción con destino a un carrusel existente o selecciónalo desde su módulo (Más pedidos, Ramos, Temporada o Hot Wheels).
        </Typography>

        <Sep />

        <SectionTag>Precio por cantidad</SectionTag>
        <FormControlLabel sx={{ color: '#e2e8f0', mb: 1 }} label="Activar precio por cantidad" control={<Switch checked={form.precio_cantidad_activo ?? (Number(form.precio_cantidad_desde) >= 2 && Number(form.precio_cantidad_unitario) > 0)} onChange={e => setForm(p => ({ ...p, precio_cantidad_activo: e.target.checked, precio_cantidad_desde: e.target.checked ? (p.precio_cantidad_desde || 3) : null, precio_cantidad_unitario: e.target.checked ? (p.precio_cantidad_unitario || '') : null }))} />} />
        {(form.precio_cantidad_activo ?? (Number(form.precio_cantidad_desde) >= 2 && Number(form.precio_cantidad_unitario) > 0)) && <>
          <DarkField fullWidth size="small" label="A partir de cuántas unidades" type="number" value={form.precio_cantidad_desde ?? ''} onChange={e => set('precio_cantidad_desde', e.target.value)} InputLabelProps={{ shrink: true }} inputProps={{ min: 2, step: 1 }} sx={{ mb: 1.5 }} />
          <DarkField fullWidth size="small" label="Precio por unidad (S/)" type="number" value={form.precio_cantidad_unitario ?? ''} onChange={e => set('precio_cantidad_unitario', e.target.value)} InputLabelProps={{ shrink: true }} inputProps={{ min: 0.01, step: 0.01 }} sx={{ mb: 1.5 }} />
          <Typography sx={{ color: '#cbd5e1', fontSize: '0.75rem', mb: 2 }}>Ejemplo: desde 3 unidades a S/ 12 cada una, 3 cuestan S/ 36 y 4 cuestan S/ 48. Aplica a todas las unidades del mismo producto. Si hay otra oferta, se aplica el total más bajo sin sumar descuentos.</Typography>
        </>}
        <Sep />
        <SectionTag>Categoría</SectionTag>
        <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
          <DarkSelect
            value={form.id_producto_categoria ?? ""}
            displayEmpty
            onChange={e => handleCategoriaChange(e.target.value)}
            MenuProps={CMS_SELECT_MENU_PROPS}>
            <MenuItem value=""><em>Seleccionar categoría</em></MenuItem>
            {categorias.map(c => (
              <MenuItem key={c.id_producto_categoria} value={c.id_producto_categoria}>
                {c.nombre}
              </MenuItem>
            ))}
          </DarkSelect>
        </FormControl>

        {/* Loading primero; el combobox solo aparece si hay subcategorías */}
        {subsStatus === "loading" && (
          <Box sx={{
            mb: 1.5, px: 1.5, py: 1.4, borderRadius: "8px",
            bgcolor: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.10)",
            display: "flex", alignItems: "center", gap: 1.2,
          }}>
            <CircularProgress size={16} sx={{ color: "#e7b669" }} />
            <Box>
              <Typography sx={{ color: "#f1f5f9", fontSize: "0.72rem", fontWeight: 600, lineHeight: 1.2 }}>
                Verificando subcategorías…
              </Typography>
              <Typography sx={{ color: "#64748b", fontSize: "0.58rem", mt: 0.2 }}>
                Un momento mientras se carga la categoría
              </Typography>
            </Box>
          </Box>
        )}

        {subsStatus === "ready" && subcategorias.length > 0 && (
          <>
            <SectionTag>Subcategoría</SectionTag>
            <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
              <DarkSelect
                value={form.id_producto_categoria_sub ?? ""}
                displayEmpty
                disabled={loadingSubs}
                onChange={e => set("id_producto_categoria_sub", e.target.value)}
                MenuProps={CMS_SELECT_MENU_PROPS}>
                <MenuItem value=""><em>Seleccionar subcategoría</em></MenuItem>
                {subcategorias.map(s => (
                  <MenuItem key={s.id_producto_categoria_sub} value={s.id_producto_categoria_sub}>
                    {s.nombre}
                  </MenuItem>
                ))}
              </DarkSelect>
            </FormControl>
          </>
        )}

        <SectionTag>Grupo de promociones Rossety</SectionTag>
        <Box sx={{
          mb: 1.5, p: 1.4, borderRadius: "10px",
          bgcolor: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.12)",
        }}>
          {promoAsignacion ? (
            <Box sx={{ mb: 1.2 }}>
              <Typography sx={{ color: "#e7b669", fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Asignado
              </Typography>
              <Typography sx={{ color: "#f1f5f9", fontSize: "0.82rem", fontWeight: 700, lineHeight: 1.25, mt: 0.3 }}>
                {promoAsignacion.item_nombre || "Submódulo"}
              </Typography>
              <Typography sx={{ color: "#94a3b8", fontSize: "0.68rem", mt: 0.2 }}>
                Bloque: {promoAsignacion.bloque_titulo || "—"}
              </Typography>
              {(promoAsignacion.oferta_label
                || (Number(promoAsignacion.descuento_porcentaje) > 0
                  && `${String(Number(promoAsignacion.descuento_porcentaje)).replace(/\.0+$/, "")}% DSCTO`)) && (
                <Box sx={{
                  mt: 0.8, display: "inline-flex", alignItems: "center", gap: 0.5,
                  bgcolor: "rgba(231,182,105,0.15)", border: "1px solid rgba(231,182,105,0.4)",
                  color: "#f3d9a5", borderRadius: "6px", px: 0.9, py: 0.35,
                }}>
                  <Typography sx={{ fontSize: "0.68rem", fontWeight: 800 }}>
                    Oferta: {promoAsignacion.oferta_label
                      || `${String(Number(promoAsignacion.descuento_porcentaje)).replace(/\.0+$/, "")}% DSCTO`}
                  </Typography>
                </Box>
              )}
            </Box>
          ) : (
            <Typography sx={{ color: "#64748b", fontSize: "0.72rem", mb: 1.2, lineHeight: 1.4 }}>
              Elige un grupo para mostrar este detalle en las promociones de Rossety. La categoría del producto se mantiene.
            </Typography>
          )}
          <Stack direction="row" spacing={1}>
            <Button
              fullWidth size="small" variant="outlined"
              startIcon={<ViewModuleIcon sx={{ fontSize: 16 }} />}
              onClick={abrirAsignacionBloque}
              sx={{
                borderColor: "rgba(231,182,105,0.55)", color: "#f3d9a5",
                textTransform: "none", fontWeight: 700, fontSize: "0.72rem",
                "&:hover": { borderColor: "#e7b669", bgcolor: "rgba(231,182,105,0.08)" },
              }}
            >
              {promoAsignacion ? "Cambiar grupo" : "Asignar a promoción"}
            </Button>
            {promoAsignacion && (
              <IconButton
                size="small"
                disabled={promoSaving}
                onClick={async () => {
                  if (!form.id_producto) {
                    setPromoAsignacion(null);
                    onPromoAsignacionChange?.(null);
                    return;
                  }
                  setPromoSaving(true);
                  try {
                    await quitarProductoItem({
                      id_producto: form.id_producto,
                      id_promo_item: promoAsignacion.id_promo_item,
                    });
                    setPromoAsignacion(null);
                    onPromoAsignacionChange?.(null);
                    toastSuccess("Asignación de bloque eliminada");
                  } catch (e) {
                    handleErrorMessages("No se pudo quitar la asignación", e);
                  } finally {
                    setPromoSaving(false);
                  }
                }}
                sx={{ border: "1px solid rgba(255,255,255,0.15)", color: "#94a3b8", borderRadius: 1.5 }}
                title="Quitar asignación"
              >
                <LinkOffIcon fontSize="small" />
              </IconButton>
            )}
          </Stack>
        </Box>

        <PromoBloqueAsignarModal
          open={promoModalOpen}
          onClose={() => setPromoModalOpen(false)}
          selectedItemId={promoAsignacion?.id_promo_item}
          confirmLoading={promoSaving}
          onConfirm={async (meta) => {

            // Producto nuevo: guardar selección local hasta el Save
            if (!form.id_producto) {
              setPromoAsignacion({
                id_promo_item: meta.id_promo_item,
                id_promo_bloque: meta.id_promo_bloque,
                item_nombre: meta.item_nombre,
                bloque_titulo: meta.bloque_titulo,
                _pending: true,
              });
              setPromoModalOpen(false);
              toastSuccess("Promoción seleccionada. Guarda el producto para aplicar.");
              return;
            }
            setPromoSaving(true);
            try {

              const res = await asignarProductoItem({
                id_producto: form.id_producto,
                id_promo_item: meta.id_promo_item,
              });
              setPromoAsignacion({
                id_promo_item: res?.id_promo_item ?? meta.id_promo_item,
                id_promo_bloque: res?.id_promo_bloque ?? meta.id_promo_bloque,
                item_nombre: res?.item_nombre ?? meta.item_nombre,
                bloque_titulo: res?.bloque_titulo ?? meta.bloque_titulo,
                tipo_oferta: res?.tipo_oferta ?? meta.tipo_oferta,
                descuento_porcentaje: res?.descuento_porcentaje ?? meta.descuento_porcentaje,
                oferta_label: res?.oferta_label ?? meta.oferta_label,
              });
              setPromoModalOpen(false);
              onPromoAsignacionChange?.(true);
              toastSuccess("Producto asignado a la promoción");
            } catch (e) {
              handleErrorMessages("No se pudo asignar a la promoción", e);
            } finally {
              setPromoSaving(false);
            }
          }}
        />

        <SectionTag>Descripción</SectionTag>
        <DarkField size="small" fullWidth multiline rows={3} label="Descripción" value={descriptionToText(form.descripcion)} onChange={e => { set("descripcion", e.target.value); onDescripcionChange?.(e.target.value); }} sx={{ mb: 1.5 }} />

        <Sep />

        <SectionTag>Estado</SectionTag>
        <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
          <DarkSelect value={form.Activo || "S"}
            onChange={e => set("Activo", e.target.value)}
            MenuProps={CMS_SELECT_MENU_PROPS}>
            <MenuItem value="S">✅ Activo</MenuItem>
            <MenuItem value="N">❌ Inactivo</MenuItem>
          </DarkSelect>
        </FormControl>

        <>
            <Sep />
            <Button fullWidth variant="outlined" size="small"
              disabled={saving}
              startIcon={saving ? <CircularProgress size={13} color="inherit" /> : <ArticleIcon sx={{ fontSize: 16 }} />}
              onClick={() => onSave(form, imgFile, {
                colores: coloresUi, tallas: tallasUi, colorPrincipal,
                promoAsignacion, abrirFicha: true,
              })}
              sx={{ textTransform: "none", borderRadius: "8px", mb: 1.5,
                borderColor: "#e7b669", color: "#e7b669",
                bgcolor: "rgba(231,182,105,0.08)",
                "&:hover": { borderColor: "#ea580c", bgcolor: "rgba(231,182,105,0.15)" } }}>
              {isNew ? "Guardar y abrir ficha técnica" : "Abrir ficha técnica"}
            </Button>
        </>

        {!isNew && (
          <>
            <Sep />
            <Button fullWidth variant="outlined" color="error" size="small"
              startIcon={<DeleteOutlineIcon sx={{ fontSize: 15 }} />}
              onClick={() => onDelete(form)}
              sx={{ textTransform: "none", borderRadius: "8px", borderColor: "#ef4444",
                color: "#ef4444", "&:hover": { bgcolor: "rgba(239,68,68,0.1)" } }}>
              Eliminar producto
            </Button>
          </>
        )}
      </Box>

      {/* Footer */}
      <Box sx={{ px: 2, py: 1.5,
        borderTop: "1px solid rgba(255,255,255,0.08)",
        bgcolor: "rgba(0,0,0,0.25)", position: "sticky", bottom: 0 }}>
        <Stack direction="row" spacing={1}>
          <Button fullWidth variant="contained"
            startIcon={saving ? <CircularProgress size={13} color="inherit" /> : <SaveIcon />}
            disabled={saving}
            onClick={() => {
              if (isNew) {
                const faltantes = [];
                if (!imgFile) faltantes.push("fotografía principal");
                if (!String(form.nombre || "").trim()) faltantes.push("nombre");
                const precioStr = String(form.precio ?? "").trim();
                const precioNum = parseFloat(precioStr);
                if (precioStr === "" || !Number.isFinite(precioNum) || precioNum < 0) {
                  faltantes.push("precio");
                }
                const stockStr = String(form.stock ?? "").trim();
                const stockNum = parseInt(stockStr, 10);
                if (tallasUi.length === 0 && (stockStr === "" || !Number.isFinite(stockNum) || stockNum < 1)) {
                  faltantes.push("stock (mínimo 1, no vacío)");
                }
                if (tallasUi.length > 0) {
                  const sinStockTalla = tallasUi.every((t) => {
                    const n = parseInt(t?.stock, 10);
                    return !Number.isFinite(n) || n < 0;
                  });
                  if (sinStockTalla) faltantes.push("stock por medida");
                }
                if (faltantes.length) {
                  toastError(`Para crear un producto es obligatorio: ${faltantes.join(", ")}.`);
                  return;
                }
              }
              onSave(form, imgFile, {
                colores: coloresUi,
                tallas: tallasUi,
                colorPrincipal,
                promoAsignacion,
              });
            }}
            sx={{ background: `linear-gradient(135deg, #172144, #121a36)`, color: "#fff",
              fontWeight: 700, borderRadius: "9px",
              "&:hover": { background: "linear-gradient(135deg,#8C6B2E,#6b5323)" } }}>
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

// ─── PÁGINA PRINCIPAL ─────────────────────────────────────────────────────────
const ProductoIndexPage = (props) => {
  const { panelLeft } = useCmsPanelLayout();
  const { setLoading } = props;
  const location = useLocation();

  const [saving,      setSaving]      = useState(false);
  const [productos,   setProductos]   = useState([]);
  const [categorias,  setCategorias]  = useState([]);
  const [promoArbol,  setPromoArbol]  = useState([]);
  const [selected,    setSelected]    = useState(null);
  const [filters,     setFilters]     = useState(EMPTY_FILTERS);
  const [applied,     setApplied]     = useState(EMPTY_FILTERS);
  const [page,        setPage]        = useState(1);
  const [pagination,  setPagination]  = useState({ total: 0, last_page: 1, from: 0, to: 0 });
  const [vista, setVista] = useState(() => {
    try {
      const saved = localStorage.getItem("liam_producto_vista");
      return saved === "cards" ? "cards" : "tabla";
    } catch {
      return "tabla";
    }
  });
  const [fotos,       setFotos]       = useState([]);
  const [fotosLoading, setFotosLoading] = useState(false);
  const [fichaOpen, setFichaOpen] = useState(false);
  const [fichaProducto, setFichaProducto] = useState(null);
  const [descripcionDraft, setDescripcionDraft] = useState(null);
  const [canvasImgPrev, setCanvasImgPrev] = useState(null);
  const [collectionToggling, setCollectionToggling] = useState(false);
  const fichaPanelRef = useRef(null);
  const panelOpen = typeof selected === "object" && selected !== null;
  /** Descarta respuestas de listado obsoletas (evita que una carga vacía pise el filtro). */
  const loadSeqRef = useRef(0);
  const bootstrappedRef = useRef(false);

  const setVistaPersist = (next) => {
    setVista(next);
    try {
      localStorage.setItem("liam_producto_vista", next);
    } catch {
      /* ignore */
    }
  };

  useCmsPanelPush(panelOpen);

  // Mantener selected.url_imagen al día tras recargar el listado
  useEffect(() => {
    if (!selected?.id_producto) return;
    const fresh = productos.find(p => p.id_producto === selected.id_producto);
    if (fresh && fresh.url_imagen !== selected.url_imagen) {
      setSelected(prev => (prev?.id_producto === fresh.id_producto ? { ...prev, ...fresh } : prev));
    }
  }, [productos]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadFotos = async (idProducto) => {
    if (!idProducto) {
      setFotos([]);
      return;
    }
    try {
      const result = await listar_fotos({ id_producto: idProducto });
      const rows = Array.isArray(result) ? result : [];
      setFotos(rows.map(f => ({
        id_producto_foto: f.id_producto_foto ?? f.ID_PRODUCTO_FOTO,
        id_producto:      f.id_producto ?? f.ID_PRODUCTO,
        url_imagen:       f.url_imagen ?? f.URL_IMAGEN,
        orden:            f.orden ?? f.ORDEN ?? 0,
      })));
    } catch (e) {
      handleErrorMessages("Error al cargar galería", e);
      setFotos([]);
    }
  };

  useEffect(() => {
    if (selected?.id_producto) {
      loadFotos(selected.id_producto);
    } else {
      setFotos([]);
    }
  }, [selected?.id_producto]);

  const agregarFotoProducto = async (file) => {
    const idProducto = selected?.id_producto;
    if (!idProducto || !file) return;
    setFotosLoading(true);
    try {
      const fd = new FormData();
      fd.append("id_producto", idProducto);
      fd.append("image", file);
      const res = await crear_fotos(fd);
      if (!res?.success) {
        throw new Error(res?.message || res?.result?.message || "No se pudo guardar la imagen");
      }
      toastSuccess("Imagen agregada a la galería");
      await loadFotos(idProducto);
    } catch (e) {
      handleErrorMessages("Error al agregar imagen", e);
    } finally {
      setFotosLoading(false);
    }
  };

  const eliminarRegistroFotos = async (dataRow) => {
    const idFoto = dataRow?.id_producto_foto;
    const idProducto = selected?.id_producto;
    if (!idFoto || !idProducto) return;
    setFotosLoading(true);
    try {
      await eliminar_fotos({ id_producto_foto: idFoto });
      toastSuccess("Imagen eliminada");
      await loadFotos(idProducto);
    } catch (e) {
      handleErrorMessages("Error al eliminar imagen", e);
    } finally {
      setFotosLoading(false);
    }
  };

  const actualizarOrdenFoto = async (dataRow) => {
    const idProducto = selected?.id_producto;
    if (!idProducto) return;
    try {
      const items = dataRow.map(item => ({
        id_producto_foto: item.id_producto_foto,
        orden: item.orden,
      }));
      await actualizar_foto_orden({ items });
    } catch (e) {
      handleErrorMessages("Error al reordenar galería", e);
      await loadFotos(idProducto);
    }
  };

  const buildParams = (pageNum, filterState) => {
    const p = { page: pageNum, per_page: PER_PAGE, orden: filterState.orden || "reciente" };
    if (filterState.nombre) p.nombre = filterState.nombre;
    if (filterState.codigo_producto) p.codigo_producto = filterState.codigo_producto;
    if (filterState.sin_modelo === "1") p.sin_modelo = 1;
    if (filterState.id_producto_categoria) p.id_producto_categoria = filterState.id_producto_categoria;
    if (filterState.Activo) p.Activo = filterState.Activo;
    if (filterState.etiqueta_badge) p.etiqueta_badge = filterState.etiqueta_badge;
    if (filterState.en_home) p.en_home = filterState.en_home;
    if (filterState.precio_min !== "") p.precio_min = filterState.precio_min;
    if (filterState.precio_max !== "") p.precio_max = filterState.precio_max;
    if (filterState.stock_min !== "") p.stock_min = filterState.stock_min;
    if (filterState.stock_max !== "") p.stock_max = filterState.stock_max;
    const promo = String(filterState.promo_filtro || "");
    if (promo.startsWith("bloque:")) {
      p.id_promo_bloque = promo.slice(7);
    } else if (promo.startsWith("item:")) {
      p.id_promo_item = promo.slice(5);
    }
    return p;
  };

  const loadPage = async (pageNum = 1, filterState = applied) => {
    const seq = ++loadSeqRef.current;
    try {
      const result = await listarPaginado(buildParams(pageNum, filterState));
      if (seq !== loadSeqRef.current) return; // respuesta vieja: no pisar el filtro activo
      setProductos(result?.data || []);
      setPagination({
        total: result?.total ?? 0,
        last_page: result?.last_page ?? 1,
        from: result?.from ?? 0,
        to: result?.to ?? 0,
      });
      setPage(result?.page ?? pageNum);
    } catch (e) {
      if (seq !== loadSeqRef.current) return;
      handleErrorMessages("Error al cargar productos", e);
    }
  };

  const loadCategorias = async () => {
    try {
      const cats = await listarCategoria();
      setCategorias(Array.isArray(cats) ? cats : []);
    } catch (e) { /* categorías opcionales para filtros */ }
  };

  const loadPromoArbol = async () => {
    try {
      const arbol = await listarPromoArbol();
      setPromoArbol(Array.isArray(arbol) ? arbol : []);
    } catch (e) { /* bloques opcionales para filtros */ }
  };

  useEffect(() => {
    if (bootstrappedRef.current) return;
    bootstrappedRef.current = true;

    const codigoIntent = getActiveCodigoFilterIntent();
    const initial = codigoIntent
      ? { ...EMPTY_FILTERS, codigo_producto: codigoIntent }
      : EMPTY_FILTERS;
    if (codigoIntent) {
      setFilters(initial);
      setApplied(initial);
    }
    setLoading(true);
    Promise.all([loadPage(1, initial), loadCategorias(), loadPromoArbol()])
      .finally(() => setLoading(false));
    // Solo bootstrap una vez (keep-alive / Strict Mode)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep-alive de pestañas: al volver a Productos, refrescar categorías creadas en otra pestaña
  useEffect(() => {
    const path = (location.pathname || "").replace(/\/$/, "") || "/";
    if (path !== "/producto/index") return;
    loadCategorias();
    loadPromoArbol();
  }, [location.pathname]);

  const handleSearch = () => {
    setApplied({ ...filters });
    setLoading(true);
    loadPage(1, filters).finally(() => setLoading(false));
  };

  const handleClearFilters = () => {
    clearProductoCodigoFilterIntent();
    setFilters(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
    setLoading(true);
    loadPage(1, EMPTY_FILTERS).finally(() => setLoading(false));
  };

  // Buscador del sidebar (pestaña ya abierta / keep-alive): aplicar código al vuelo
  useEffect(() => {
    return subscribeProductoCodigoFilter((codigo) => {
      const value = String(codigo || "").trim();
      if (!value) return;
      const next = { ...EMPTY_FILTERS, codigo_producto: value };
      setFilters(next);
      setApplied(next);
      setLoading(true);
      loadPage(1, next).finally(() => setLoading(false));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePageChange = (_, value) => {
    setLoading(true);
    loadPage(value, applied).finally(() => setLoading(false));
  };

  const openEdit = (producto) => {
    setDescripcionDraft(null);
    setCanvasImgPrev(null);
    // Refrescar categorías al abrir crear/editar (por si se crearon en otra pestaña)
    loadCategorias();
    // null = nuevo, objeto = editar
    setSelected(producto === null ? {} : producto);
  };

  const closePanel = () => {
    setCanvasImgPrev(null);
    setSelected(false);
    setFichaOpen(false);
  };

  const openFichaTecnica = (producto) => {
    if (!producto?.id_producto) return;
    setFichaProducto(producto);
    setFichaOpen(true);
    if (!selected?.id_producto || selected.id_producto !== producto.id_producto) {
      setSelected(producto);
    }
  };

  const closeFichaTecnica = () => {
    setFichaOpen(false);
  };

  const onSave = async (form, imgFile, catalogo = {}) => {
    if (fichaOpen && fichaPanelRef.current) {
      const payload = fichaPanelRef.current.getPayload();
      if (!payload) { handleErrorMessages("Ficha pendiente", new Error("Espera a que la ficha termine de cargar.")); return; }
      setSaving(true);
      try {
        await actualizar_ficha_tecnica({ id_producto: fichaProducto.id_producto, rossety_ficha: true, ...payload });
        setFichaProducto(prev => ({ ...prev, descripcion: payload.descripcion_producto }));
        setSelected(prev => prev?.id_producto === fichaProducto.id_producto ? { ...prev, descripcion: payload.descripcion_producto } : prev);
        toastSuccess("Descripción, Entrega y Pagos guardados");
        await loadPage(page, applied);
      } catch (e) { handleErrorMessages("Error al guardar ficha técnica", e); }
      finally { setSaving(false); }
      return;
    }
    if ((catalogo.colores || []).some(c => !/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(c.hex))) { toastError('Revisa los códigos de los colores: usa un color válido del selector.'); return; }
    const isCreate = !form?.id_producto;
    const pctSave = Number(form?.descuento_porcentaje);
    const quantityPricingActive = form.precio_cantidad_activo ?? (Number(form.precio_cantidad_desde) >= 2 && Number(form.precio_cantidad_unitario) > 0);
    if (quantityPricingActive && (!Number.isInteger(Number(form.precio_cantidad_desde)) || Number(form.precio_cantidad_desde) < 2 || Number(form.precio_cantidad_desde) > 100000)) {
      toastError('Indica una cantidad mínima entera entre 2 y 100000 unidades.'); return;
    }
    if (quantityPricingActive && (!Number.isFinite(Number(form.precio_cantidad_unitario)) || Number(form.precio_cantidad_unitario) < 0.01 || Number(form.precio_cantidad_unitario) >= Number(form.precio))) {
      toastError('El precio por cantidad debe ser mayor a cero y menor al precio normal.'); return;
    }

    if (!Number.isFinite(pctSave) || pctSave < 0 || pctSave > 100) { toastError('El descuento debe estar entre 0 y 100 %.'); return; }
    if (isCreate) {
      const faltantes = [];
      if (!imgFile) faltantes.push("fotografía principal");
      if (!String(form?.nombre || "").trim()) faltantes.push("nombre");
      const precioStr = String(form?.precio ?? "").trim();
      const precioNum = parseFloat(precioStr);
      if (precioStr === "" || !Number.isFinite(precioNum) || precioNum < 0) {
        faltantes.push("precio");
      }
      const stockStr = String(form?.stock ?? "").trim();
      const stockNum = parseInt(stockStr, 10);
      const tallasSave = catalogo?.tallas || [];
      if ((!tallasSave || tallasSave.length === 0) && (stockStr === "" || !Number.isFinite(stockNum) || stockNum < 1)) {
        faltantes.push("stock (mínimo 1, no vacío)");
      }
      if (faltantes.length) {
        toastError(`Para crear un producto es obligatorio: ${faltantes.join(", ")}.`);
        return;
      }
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("nombre",                  form.nombre || "");
      fd.append("precio",                  form.precio || "");
      fd.append('precio_cantidad_desde', quantityPricingActive ? (form.precio_cantidad_desde ?? '') : '');
      fd.append('precio_cantidad_unitario', quantityPricingActive ? (form.precio_cantidad_unitario ?? '') : '');
      fd.append("stock",                   form.stock || (isCreate ? "1" : "0"));
      fd.append("descuento_porcentaje",    form.descuento_porcentaje === "" || form.descuento_porcentaje == null
        ? ""
        : String(form.descuento_porcentaje));
      fd.append("id_producto_categoria",   form.id_producto_categoria || "");
      fd.append("id_producto_categoria_sub", form.id_producto_categoria_sub || "");
      fd.append("descripcion",             form.descripcion || "");
      fd.append("codigo_producto_new",     form.codigo_producto_new || "");
      fd.append("en_temporada",            form.en_temporada === "S" ? "S" : "N");
      fd.append("etiqueta_badge",          form.etiqueta_badge || form.codigo_barra || "");
      fd.append("Activo",                  form.Activo || "S");
      fd.append("color",                   "");
      fd.append("tallas_disponibles",    serializeTallasDisponibles(catalogo.tallas || []));
      fd.append("tallas_variantes",      serializeTallasVariantes(catalogo.tallas || []));
      fd.append("colores_disponibles",   "[]");
      if (imgFile) fd.append("pro_imagen", imgFile);

      let idProducto = form.id_producto;
      if (idProducto) {
        fd.append("id_producto", idProducto);
        const updated = await actualizar(fd);
        if (updated?.success === false) throw new Error(updated.message || updated.result?.message || "No se pudo guardar el producto.");
      } else {
        const created = await crear(fd);
        if (created?.success === false) throw new Error(created.message || created.result?.message || "No se pudo crear el producto.");
        idProducto = created?.id_producto ?? created?.ID_PRODUCTO ?? null;
        if (!idProducto) throw new Error("El servidor no devolvió el identificador del producto creado.");
      }

      // Asignar a submódulo de bloque (Ofertas) si hay selección pendiente o explícita
      const promoSel = catalogo?.promoAsignacion;
      if (idProducto && promoSel?.id_promo_item) {
        try {
          await asignarProductoItem({
            id_producto: idProducto,
            id_promo_item: promoSel.id_promo_item,
          });
        } catch (e) {
          handleErrorMessages("Producto guardado, pero falló la asignación al bloque", e);
        }
      }

      // Guardado anterior de módulos arbitrarios, desactivado.
      //       if (fichaOpen && idProducto && fichaPanelRef.current) {
      //         const fichas = fichaPanelRef.current.getPayload();
      //         await actualizar_ficha_tecnica({ id_producto: idProducto, fichas, Activo: "S" });
      //       }
      //
      //
      toastSuccess("Guardado correctamente");

      setCanvasImgPrev(null);

      if (catalogo.abrirFicha && idProducto) {
        const productoGuardado = {
          ...form, id_producto: idProducto,
          color: "",
          colores_disponibles: "[]",
        };
        setSelected(productoGuardado);
        openFichaTecnica(productoGuardado);
      } else if (!fichaOpen) {
        closePanel();
      }

      setLoading(true);
      await loadPage(page, applied);
      setLoading(false);
    } catch (e) { handleErrorMessages("Error al guardar", e); }
    finally { setSaving(false); }
  };

  const onDelete = (form) => {
    if (!form?.id_producto) return;
    Modal.confirm({
      title: "Eliminar producto",
      content: `¿Eliminar «${form.nombre || "producto"}»? Esta acción no se puede deshacer.`,
      okText: "Eliminar",
      okType: "danger",
      cancelText: "Cancelar",
      zIndex: 1800,
      onOk: async () => {
        try {
          setLoading(true);
          await eliminar({ id_producto: form.id_producto });
          toastSuccess("Producto eliminado");
          if (selected?.id_producto === form.id_producto) closePanel();
          await loadPage(page, applied);
        } catch (e) {
          handleErrorMessages("Error al eliminar", e);
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const handleCollectionToggle = async (idProducto) => {
    if (!idProducto) return;
    setCollectionToggling(true);
    try {
      const res = await toggleColeccionHome({ id_producto: idProducto });
      const en_home = !!res.en_home;
      setProductos(prev => prev.map(p =>
        p.id_producto === idProducto ? { ...p, en_home } : p
      ));
      setSelected(prev =>
        prev?.id_producto === idProducto ? { ...prev, en_home } : prev
      );
      if (applied.en_home === "S" && !en_home) {
        setLoading(true);
        loadPage(page, applied).finally(() => setLoading(false));
      } else if (applied.en_home === "N" && en_home) {
        setLoading(true);
        loadPage(page, applied).finally(() => setLoading(false));
      }
      toastSuccess(en_home ? "Producto agregado a la colección" : "Producto quitado de la colección");
    } catch (e) {
      handleErrorMessages("Error al actualizar la colección", e);
    } finally {
      setCollectionToggling(false);
    }
  };

  return (
    <>
      {/* Panel CMS */}
      <ProductoCmsPanel
        open={panelOpen} panelLeft={panelLeft}
        producto={selected || null}
        descripcionCompartida={descripcionDraft?.id === (selected?.id_producto ?? "nuevo") ? descripcionDraft.value : undefined}
        onDescripcionChange={value => setDescripcionDraft({ id: selected?.id_producto ?? "nuevo", value })}
        categorias={categorias}
        onSave={onSave} onDelete={onDelete}
        onClose={closePanel} saving={saving}
        onImgPreviewChange={setCanvasImgPrev}
        onCollectionToggle={handleCollectionToggle}
        collectionToggling={collectionToggling}
        fotos={fotos}
        fotosLoading={fotosLoading}
        onAddFoto={agregarFotoProducto}
        onDeleteFoto={eliminarRegistroFotos}
        onReorderFotos={actualizarOrdenFoto}
        onPromoAsignacionChange={() => {
          loadPage(page, applied);
        }}
      />

      <Box sx={{ p: 2.5, minHeight: "100vh", bgcolor: "#f0f4f8" }}>

        {/* Toolbar */}
        <Paper elevation={0} sx={{
          display: "flex", alignItems: "center", gap: 1.5, mb: 2,
          background: fichaOpen
            ? "linear-gradient(135deg, #1e293b 0%, #334155 100%)"
            : "linear-gradient(135deg, #121a36 0%, #172144 100%)",
          borderRadius: "14px", px: 2.5, py: 1.4,
          boxShadow: "0 6px 25px rgba(44,26,14,0.35)",
        }}>
          <Box sx={{ width: 40, height: 40, borderRadius: "10px",
            bgcolor: "rgba(255,255,255,0.15)",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            {fichaOpen
              ? <ArticleIcon sx={{ color: "#fff", fontSize: 22 }} />
              : <StorefrontIcon sx={{ color: "#fff", fontSize: 22 }} />}
          </Box>
          <Box flex={1}>
            <Typography sx={{ fontWeight: 700, fontSize: "1rem", color: "#fff", lineHeight: 1.1 }}>
              {fichaOpen ? "Ficha técnica — Catálogo Rossety" : "Catálogo Rossety — Productos"}
            </Typography>
            <Typography sx={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.65)", mt: 0.2 }}>
              {fichaOpen
                ? `${fichaProducto?.nombre || "Producto"} · Módulos de ficha técnica del detalle web`
                : vista === "tabla"
                  ? "Vista tabla · Usa los filtros para consultar el catálogo"
                  : "Haz clic en una tarjeta para editarla · Canvas idéntico al sitio web"}
            </Typography>
          </Box>
          {!fichaOpen && (
            <>
              <Chip label={`${pagination.total} productos`} size="small"
                sx={{ bgcolor: "rgba(196,163,90,0.25)", color: "#f3d9a5", fontWeight: 700,
                  fontSize: "12px", border: "1px solid rgba(196,163,90,0.4)" }} />
              <Button variant="contained" size="small"
                startIcon={<AddIcon />} onClick={() => openEdit(null)}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: "10px",
                  background: `linear-gradient(135deg, #172144, #121a36)`,
                  "&:hover": { background: "linear-gradient(135deg,#8C6B2E,#6b5323)" } }}>
                Nuevo producto
              </Button>
            </>
          )}
        </Paper>

        {fichaOpen && fichaProducto?.id_producto ? (
          <ProductoFichaTecnicaPanel
            ref={fichaPanelRef}
            idProducto={fichaProducto.id_producto}
            productoNombre={fichaProducto.nombre}
            productoDescripcion={fichaProducto.descripcion}
            descripcionCompartida={descripcionDraft?.id === fichaProducto.id_producto ? descripcionDraft.value : undefined}
            onDescripcionChange={value => setDescripcionDraft({ id: fichaProducto.id_producto, value })}
            onBack={closeFichaTecnica}
          />
        ) : (
          <>
        <ProductoFilterBar
          filters={filters}
          onChange={setFilters}
          onSearch={handleSearch}
          onClear={handleClearFilters}
          categorias={categorias}
          promoArbol={promoArbol}
        />

        <Box sx={{
          mb: 1.5, display: "flex", alignItems: "center", justifyContent: "space-between",
          gap: 1.5, flexWrap: "wrap",
          bgcolor: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0",
          px: 1.5, py: 1,
        }}>
          <Typography sx={{ fontSize: "0.78rem", color: "#475569", fontWeight: 600 }}>
            Vista del catálogo
          </Typography>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={vista}
            onChange={(_, v) => v && setVistaPersist(v)}
            sx={{
              bgcolor: "#f8fafc",
              borderRadius: "10px",
              "& .MuiToggleButton-root": {
                border: "none",
                px: 1.5,
                py: 0.6,
                textTransform: "none",
                fontSize: 12,
                fontWeight: 700,
                color: "#64748b",
                gap: 0.5,
                "&.Mui-selected": {
                  bgcolor: "#111",
                  color: "#fff",
                  "&:hover": { bgcolor: "#222" },
                },
              },
            }}
          >
            <ToggleButton value="cards">
              <ViewModuleIcon sx={{ fontSize: 16 }} /> Cards
            </ToggleButton>
            <ToggleButton value="tabla">
              <TableRowsIcon sx={{ fontSize: 16 }} /> Tabla
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Canvas / Tabla — mismos filtros y paginación API */}
        <Paper elevation={0} sx={{ borderRadius: "12px", overflow: "hidden",
          border: "1px solid #e0e0e0", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
          {vista === "tabla" ? (
            <ProductoTablaView
              productos={productos}
              categorias={categorias}
              total={pagination.total}
              onEdit={openEdit}
              onFicha={openFichaTecnica}
              onDelete={onDelete}
            />
          ) : (
            <ColeccionCanvas
              productos={productos}
              activeId={selected?.id_producto}
              activePreview={canvasImgPrev}
              onEdit={openEdit}
              categorias={categorias}
              total={pagination.total}
            />
          )}

          <Box sx={{
            px: 2.5, py: 2, borderTop: "1px solid #eef2f7",
            bgcolor: "#fafbfc",
            display: "flex", flexWrap: "wrap", alignItems: "center",
            justifyContent: "space-between", gap: 2,
          }}>
            <Typography sx={{ fontSize: "0.8rem", color: "#64748b" }}>
              {pagination.total > 0
                ? `Mostrando ${pagination.from}–${pagination.to} de ${pagination.total} productos`
                : "Sin resultados"}
            </Typography>
            {pagination.last_page > 1 && (
              <Pagination
                count={pagination.last_page}
                page={page}
                onChange={handlePageChange}
                color="primary"
                shape="rounded"
                size="medium"
                sx={{
                  "& .MuiPaginationItem-root.Mui-selected": {
                    bgcolor: ACCENT,
                    "&:hover": { bgcolor: "#6b5323" },
                  },
                }}
              />
            )}
          </Box>
        </Paper>
          </>
        )}
      </Box>
    </>
  );
};

export default injectIntl(WithLoandingPanel(ProductoIndexPage));
