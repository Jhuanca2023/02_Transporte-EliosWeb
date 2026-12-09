import React, { useState, useRef, useCallback, useEffect } from "react";
import { styled, keyframes } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import SubdirectoryArrowRightIcon from "@mui/icons-material/SubdirectoryArrowRight";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import CategoryIcon from "@mui/icons-material/Category";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import TableRowsIcon from "@mui/icons-material/TableRows";
import { authJWTConfig } from "app/authJWTConfig";
import { subir_imagen } from "../../api/producto_categoria.api";
import {
  listar_obtener,
  crear as crear_sub,
  actualizar as actualizar_sub,
  eliminar as eliminar_sub,
} from "../../api/producto_categoria_sub.api";
import { handleErrorMessages, toastSuccess } from "../../components/notify-messages";
import { useIntl } from "react-intl";
import CategoriaTablaView from "./CategoriaTablaView";

const VISTA_KEY = "liam_categoria_vista";
const DomainBackend = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;
const PANEL_W = 360;

// url_imagen puede ser ruta relativa (uploads) o URL absoluta (ej. Unsplash)
const catImgUrl = (path) => {
  if (!path) return null;
  const p = String(path);
  if (/^(https?:|blob:|data:)/i.test(p)) return p;
  return DomainBackend + p.replace(/^\//, "");
};

// ─── Animations ───────────────────────────────────────────────────────────────
const slideIn = keyframes`from { transform: translateX(-100%); } to { transform: translateX(0); }`;
const slideOut = keyframes`from { transform: translateX(0); } to { transform: translateX(-100%); }`;
const fadeIn = keyframes`from { opacity: 0; } to { opacity: 1; }`;

// ─── Styled ───────────────────────────────────────────────────────────────────

const Wrap = styled(Box)({
  position: "relative",
  overflow: "hidden",
  minHeight: "calc(100vh - 160px)",
});

const TopBar = styled(Box)(({ theme }) => ({
  padding: "1.25rem 2rem",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  borderBottom: `2px solid ${theme.palette.primary.main}`,
}));

/** Sliding left panel */
const SidePanel = styled(Box, {
  shouldForwardProp: p => !["open", "closing"].includes(p),
})(({ open, closing }) => ({
  position: "absolute",
  top: 0,
  left: 0,
  width: PANEL_W,
  height: "100%",
  minHeight: "calc(100vh - 210px)",
  backgroundColor: "#fff",
  boxShadow: "4px 0 32px rgba(0,0,0,0.18)",
  zIndex: 200,
  display: "flex",
  flexDirection: "column",
  animation: open
    ? `${slideIn} 0.28s cubic-bezier(0.4,0,0.2,1) forwards`
    : closing
    ? `${slideOut} 0.25s cubic-bezier(0.4,0,0.2,1) forwards`
    : "none",
  transform: open ? "translateX(0)" : "translateX(-100%)",
}));

const PanelHeader = styled(Box)({
  padding: "0 1rem",
  height: 52,
  flexShrink: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  background: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)",
});

const PanelBody = styled(Box)({
  flex: 1,
  overflowY: "auto",
  padding: "1.25rem 1rem",
  display: "flex",
  flexDirection: "column",
  gap: "1.25rem",
});

const PanelFooter = styled(Box)(({ theme }) => ({
  flexShrink: 0,
  padding: "0.75rem 1rem",
  borderTop: `1px solid ${theme.palette.divider}`,
  display: "flex",
  gap: "0.5rem",
}));

const FieldLabel = styled(Typography)({
  fontSize: "0.68rem",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.07em",
  color: "#64748b",
  marginBottom: "0.4rem",
});

const UploadBox = styled(Box, { shouldForwardProp: p => p !== "dragging" })(
  ({ theme, dragging }) => ({
    width: "100%",
    aspectRatio: "4/3",
    borderRadius: "10px",
    border: `2px dashed ${dragging ? theme.palette.primary.main : "#cbd5e1"}`,
    backgroundColor: dragging ? "rgba(37,99,235,0.05)" : "#f8fafc",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    position: "relative",
    overflow: "hidden",
    transition: "border-color 0.2s, background 0.2s",
    "&:hover": { borderColor: theme.palette.primary.main },
  })
);

/** Dark overlay on canvas when panel is open */
const Backdrop = styled(Box, { shouldForwardProp: p => p !== "visible" })(
  ({ visible }) => ({
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(0,0,0,0.25)",
    zIndex: 100,
    display: visible ? "block" : "none",
    animation: visible ? `${fadeIn} 0.28s ease` : "none",
    cursor: "pointer",
  })
);

/** The categories canvas — shifts right when panel is open */
const Canvas = styled(Box, { shouldForwardProp: p => p !== "shifted" })(
  ({ shifted }) => ({
    transition: "padding-left 0.28s cubic-bezier(0.4,0,0.2,1)",
    padding: "2rem",
    paddingLeft: shifted ? PANEL_W + 24 : "2rem",
  })
);

/** Category grid — exact match of web */
const CatGrid = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "repeat(4, 1fr)",
  gap: "24px",
  [theme.breakpoints.down("lg")]: { gridTemplateColumns: "repeat(3, 1fr)" },
  [theme.breakpoints.down("sm")]: { gridTemplateColumns: "repeat(2, 1fr)" },
}));

const CatItem = styled(Box, { shouldForwardProp: p => p !== "active" })(
  ({ active }) => ({
    cursor: "pointer",
    outline: active ? "3px solid #2563eb" : "3px solid transparent",
    outlineOffset: "3px",
    borderRadius: "4px",
    transition: "outline 0.15s ease",
    "&:hover .cat-img": { transform: "scale(1.04)" },
    "&:hover .cat-name": { color: "#c0392b" },
  })
);

const CatImgWrap = styled(Box)({
  width: "100%",
  aspectRatio: "3/3.5",
  overflow: "hidden",
  backgroundColor: "#f0f2f5",
  position: "relative",
});

const CatName = styled(Typography)({
  textAlign: "center",
  fontSize: "11px",
  letterSpacing: "3px",
  textTransform: "uppercase",
  padding: "14px 4px 4px",
  fontFamily: "'Montserrat', 'Helvetica Neue', sans-serif",
  fontWeight: 500,
  color: "#1a1a1a",
  transition: "color 0.2s",
});

const SubRow = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
  padding: "0.45rem 0.6rem",
  borderRadius: "7px",
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: "#fff",
  marginBottom: "0.35rem",
  "&:hover": { borderColor: "#93c5fd" },
}));

// ─── Component ────────────────────────────────────────────────────────────────

const EMPTY = { nombre: "", Activo: "S", mostrar_panel_principal: "N" };

const CategoriaListPage = ({
  listarCategorias,
  agregarCategoria,
  actualizarCategoria,
  eliminarRegistro,
  refreshCategorias,
}) => {
  const intl = useIntl();

  // Panel
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelClosing, setPanelClosing] = useState(false);
  const [panelMode, setPanelMode] = useState("idle"); // idle | create | edit

  // Selected category
  const [selected, setSelected] = useState(null);

  // Form
  const [form, setForm] = useState(EMPTY);
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  // Subcategories
  const [subs, setSubs] = useState([]);
  const [subsLoading, setSubsLoading] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [addVal, setAddVal] = useState("");

  // Vista cards / tabla (persiste; por defecto tabla como en Productos)
  const [vista, setVista] = useState(() => {
    try {
      const saved = localStorage.getItem(VISTA_KEY);
      return saved === "cards" ? "cards" : "tabla";
    } catch {
      return "tabla";
    }
  });
  const setVistaPersist = useCallback((next) => {
    setVista(next);
    try {
      localStorage.setItem(VISTA_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);
  const [addSaving, setAddSaving] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editVal, setEditVal] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const addRef = useRef(null);
  const editRef = useRef(null);

  // ── Panel controls ──────────────────────────────────────────────────────────
  const openPanel = useCallback(() => {
    setPanelClosing(false);
    setPanelOpen(true);
  }, []);

  const closePanel = useCallback(() => {
    setPanelClosing(true);
    setPanelOpen(false);
    setTimeout(() => {
      setPanelClosing(false);
      setPanelMode("idle");
      setSelected(null);
      setImgFile(null);
      setImgPreview(null);
      setSubs([]);
      setAddOpen(false);
      setEditId(null);
    }, 270);
  }, []);

  // ── Select category ─────────────────────────────────────────────────────────
  const selectCat = useCallback(
    (cat) => {
      setSelected(cat);
      setForm({
        nombre: cat.nombre || "",
        Activo: cat.Activo || "S",
        mostrar_panel_principal: cat.mostrar_panel_principal === "S" ? "S" : "N",
      });
      setImgFile(null);
      setImgPreview(null);
      setAddOpen(false);
      setEditId(null);
      setPanelMode("edit");
      openPanel();
      // Load subcategories
      setSubsLoading(true);
      setSubs([]);
      listar_obtener({ id_producto_categoria: cat.id_producto_categoria })
        .then((d) => setSubs(d || []))
        .catch(() => {})
        .finally(() => setSubsLoading(false));
    },
    [openPanel]
  );

  // ── Start create ────────────────────────────────────────────────────────────
  const startCreate = useCallback(() => {
    setSelected(null);
    setForm(EMPTY);
    setImgFile(null);
    setImgPreview(null);
    setSubs([]);
    setPanelMode("create");
    openPanel();
  }, [openPanel]);

  // ── Image ───────────────────────────────────────────────────────────────────
  const pickFile = useCallback((file) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = (e) => setImgPreview(e.target.result);
    r.readAsDataURL(file);
    setImgFile(file);
  }, []);

  // ── Save ────────────────────────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    const nombre = form.nombre.trim();
    if (!nombre) return;
    setSaving(true);
    try {
      if (panelMode === "create") {
        const created = await agregarCategoria({
          nombre,
          Activo: form.Activo,
          mostrar_panel_principal: form.mostrar_panel_principal,
        });
        if (imgFile && created?.id_producto_categoria) {
          await subir_imagen(created.id_producto_categoria, imgFile);
          if (refreshCategorias) await refreshCategorias(false);
        }
        closePanel();
      } else if (panelMode === "edit" && selected) {
        await actualizarCategoria({
          ...selected,
          nombre,
          Activo: form.Activo,
          mostrar_panel_principal: form.mostrar_panel_principal,
        });
        if (imgFile) {
          await subir_imagen(selected.id_producto_categoria, imgFile);
          if (refreshCategorias) await refreshCategorias(false);
        }
        setImgFile(null);
        setImgPreview(null);
      }
    } catch (err) {
      handleErrorMessages("Error", err);
    } finally {
      setSaving(false);
    }
  }, [form, panelMode, selected, imgFile, agregarCategoria, actualizarCategoria, closePanel, refreshCategorias]);

  // ── Delete ──────────────────────────────────────────────────────────────────
  const handleDelete = useCallback(() => {
    if (!selected) return;
    if (!window.confirm(`¿Eliminar la categoría "${selected.nombre}"?`)) return;
    eliminarRegistro(selected, true);
    closePanel();
  }, [selected, eliminarRegistro, closePanel]);

  const handleDeleteFromTable = useCallback((cat) => {
    if (!cat) return;
    if (!window.confirm(`¿Eliminar la categoría "${cat.nombre}"?`)) return;
    eliminarRegistro(cat, true);
    if (selected?.id_producto_categoria === cat.id_producto_categoria) {
      closePanel();
    }
  }, [eliminarRegistro, selected, closePanel]);

  // ── Subcategory CRUD ────────────────────────────────────────────────────────
  const refreshSubs = useCallback(() => {
    if (!selected) return;
    listar_obtener({ id_producto_categoria: selected.id_producto_categoria })
      .then((d) => setSubs(d || []))
      .catch(() => {});
  }, [selected]);

  const handleAddSub = useCallback(async () => {
    const nombre = addVal.trim();
    if (!nombre || !selected) return;
    setAddSaving(true);
    try {
      await crear_sub({ id_producto_categoria: selected.id_producto_categoria, nombre, Activo: "S" });
      toastSuccess(intl.formatMessage({ id: "COMMON.ACTION.MENSAJE.REGISTRO" }));
      setAddVal("");
      setAddOpen(false);
      refreshSubs();
    } catch (err) { handleErrorMessages("Error", err); }
    finally { setAddSaving(false); }
  }, [addVal, selected, refreshSubs, intl]);

  const handleEditSub = useCallback(async (sub) => {
    const nombre = editVal.trim();
    if (!nombre) return;
    setEditSaving(true);
    try {
      await actualizar_sub({ id: sub.id_producto_categoria_sub, nombre, Activo: "S" });
      toastSuccess(intl.formatMessage({ id: "COMMON.ACTION.MENSAJE.ACTUALIZADO" }));
      setEditId(null);
      refreshSubs();
    } catch (err) { handleErrorMessages("Error", err); }
    finally { setEditSaving(false); }
  }, [editVal, refreshSubs, intl]);

  const handleDeleteSub = useCallback(async (sub) => {
    try {
      await eliminar_sub({ id: sub.id_producto_categoria_sub });
      toastSuccess(intl.formatMessage({ id: "COMMON.ACTION.DELETE" }));
      refreshSubs();
    } catch (err) { handleErrorMessages("Error", err); }
  }, [refreshSubs, intl]);

  useEffect(() => {
    if (addOpen && addRef.current) addRef.current.focus();
  }, [addOpen]);
  useEffect(() => {
    if (editId !== null && editRef.current) editRef.current.focus();
  }, [editId]);

  // ── Sync selected with updated list (url_imagen refresh) ────────────────────
  useEffect(() => {
    if (selected && panelMode === "edit") {
      const fresh = listarCategorias.find(
        (c) => c.id_producto_categoria === selected.id_producto_categoria
      );
      if (fresh) setSelected(fresh);
    }
  }, [listarCategorias]); // eslint-disable-line

  const displayImg =
    imgPreview || catImgUrl(selected?.url_imagen);

  const isPanelVisible = panelOpen || panelClosing;

  return (
    <Wrap>
      {/* ── Top bar ── */}
      <TopBar>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <CategoryIcon color="primary" sx={{ fontSize: 26 }} />
          <Typography variant="h5" fontWeight={700} sx={{ fontFamily: "'Montserrat', sans-serif" }}>
            Categorías
          </Typography>
          <Chip
            label={listarCategorias.length}
            size="small"
            color="primary"
            sx={{ fontWeight: 700, height: 22 }}
          />
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={startCreate}
          sx={{
            borderRadius: "10px",
            textTransform: "none",
            fontWeight: 600,
            background: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)",
            px: 2.5,
            py: 0.9,
          }}
        >
          Nueva Categoría
        </Button>
      </TopBar>

      {/* ── Backdrop overlay ── */}
      <Backdrop visible={isPanelVisible} onClick={closePanel} />

      {/* ══ LEFT PANEL — CMS sidebar ══ */}
      {isPanelVisible && (
        <SidePanel open={panelOpen} closing={panelClosing}>
          {/* Header */}
          <PanelHeader>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0 }}>
              <CategoryIcon sx={{ color: "#fff", fontSize: 18, flexShrink: 0 }} />
              <Typography
                noWrap
                sx={{
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  fontFamily: "'Montserrat', sans-serif",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                {panelMode === "create"
                  ? "Nueva Categoría"
                  : selected?.nombre || "Editar"}
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={closePanel}
              sx={{
                color: "rgba(255,255,255,0.8)",
                flexShrink: 0,
                "&:hover": { color: "#fff", bgcolor: "rgba(255,255,255,0.15)" },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </PanelHeader>

          {/* Body */}
          <PanelBody>
            {/* ── Image upload ── */}
            <Box>
              <FieldLabel>Imagen de la categoría</FieldLabel>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/jpg,image/webp"
                style={{ display: "none" }}
                onChange={(e) => pickFile(e.target.files?.[0])}
              />
              <UploadBox
                dragging={dragging}
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f?.type.startsWith("image/")) pickFile(f);
                }}
              >
                {displayImg ? (
                  <>
                    <img
                      src={displayImg}
                      alt="preview"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <Box
                      sx={{
                        position: "absolute", bottom: 0, left: 0, right: 0,
                        py: 0.7,
                        background: "rgba(0,0,0,0.55)",
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5,
                      }}
                    >
                      <PhotoCameraIcon sx={{ color: "#fff", fontSize: 13 }} />
                      <Typography sx={{ color: "#fff", fontSize: "10px", fontWeight: 600 }}>
                        Cambiar imagen
                      </Typography>
                    </Box>
                  </>
                ) : (
                  <Box sx={{ textAlign: "center", px: 2 }}>
                    <CloudUploadOutlinedIcon
                      sx={{
                        fontSize: 40, mb: 0.75,
                        opacity: dragging ? 0.9 : 0.3,
                        color: dragging ? "primary.main" : "inherit",
                        transition: "all 0.2s",
                      }}
                    />
                    <Typography variant="caption" display="block" fontWeight={700}
                      color={dragging ? "primary.main" : "text.secondary"}>
                      {dragging ? "¡Suelta aquí!" : "Arrastra o haz clic"}
                    </Typography>
                    <Typography sx={{ fontSize: "10px", color: "text.disabled", mt: 0.3 }}>
                      JPG · PNG · WEBP
                    </Typography>
                  </Box>
                )}
              </UploadBox>
              {imgFile && (
                <Box sx={{ mt: 0.75 }}>
                  <LinearProgress
                    variant="determinate"
                    value={100}
                    sx={{ height: 3, borderRadius: 2, bgcolor: "#dcfce7", "& .MuiLinearProgress-bar": { bgcolor: "#16a34a" } }}
                  />
                  <Typography sx={{ fontSize: "10px", color: "#16a34a", fontWeight: 600, mt: 0.4 }}>
                    ✓ Nueva imagen lista
                  </Typography>
                </Box>
              )}
            </Box>

            <Divider />

            {/* ── Fields ── */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Box>
                <FieldLabel>Nombre de la categoría *</FieldLabel>
                <TextField
                  size="small"
                  fullWidth
                  value={form.nombre}
                  onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
                  onKeyDown={(e) => e.key === "Enter" && handleSave()}
                  error={!form.nombre.trim()}
                  helperText={!form.nombre.trim() ? "Requerido" : ""}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px" } }}
                />
              </Box>

              <Box
                sx={{
                  p: 1.25,
                  borderRadius: "10px",
                  border: "1px solid",
                  borderColor: form.mostrar_panel_principal === "S" ? "rgba(37,99,235,0.35)" : "#e2e8f0",
                  bgcolor: form.mostrar_panel_principal === "S" ? "rgba(37,99,235,0.04)" : "#f8fafc",
                }}
              >
                <FormControlLabel
                  sx={{ m: 0, width: "100%", alignItems: "flex-start" }}
                  control={
                    <Switch
                      size="small"
                      checked={form.mostrar_panel_principal === "S"}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          mostrar_panel_principal: e.target.checked ? "S" : "N",
                        }))
                      }
                      sx={{ mt: 0.2 }}
                    />
                  }
                  label={
                    <Box sx={{ ml: 0.5 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <HomeOutlinedIcon sx={{ fontSize: 15, color: "#2563eb" }} />
                        <Typography sx={{ fontSize: "0.82rem", fontWeight: 700, color: "#1e293b", lineHeight: 1.2 }}>
                          Mostrar en panel principal
                        </Typography>
                      </Box>
                      <Typography sx={{ fontSize: "0.68rem", color: "#64748b", mt: 0.35, lineHeight: 1.35 }}>
                        Si está activo, esta categoría aparece en la sección Categorías del inicio de la web.
                      </Typography>
                    </Box>
                  }
                />
              </Box>

              <Box>
                <FieldLabel>Estado</FieldLabel>
                <TextField
                  select size="small" fullWidth
                  value={form.Activo}
                  onChange={(e) => setForm((p) => ({ ...p, Activo: e.target.value }))}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px" } }}
                >
                  <MenuItem value="S">
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                      <CheckCircleIcon sx={{ fontSize: 15, color: "#16a34a" }} />
                      Activo
                    </Box>
                  </MenuItem>
                  <MenuItem value="N">
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                      <CloseIcon sx={{ fontSize: 15, color: "#dc2626" }} />
                      Inactivo
                    </Box>
                  </MenuItem>
                </TextField>
              </Box>
            </Box>

            {/* ── Subcategories (edit only) ── */}
            {panelMode === "edit" && selected && (
              <>
                <Divider />
                <Box>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.6 }}>
                      <SubdirectoryArrowRightIcon sx={{ fontSize: 15, color: "#64748b" }} />
                      <FieldLabel sx={{ mb: 0 }}>Subcategorías</FieldLabel>
                      <Chip
                        label={subs.length}
                        size="small"
                        sx={{ height: 16, fontSize: "10px", fontWeight: 700, ml: 0.5 }}
                      />
                    </Box>
                    {!addOpen && (
                      <Button
                        size="small"
                        startIcon={<AddIcon sx={{ fontSize: "14px !important" }} />}
                        onClick={() => { setAddOpen(true); setAddVal(""); }}
                        sx={{ fontSize: "0.72rem", textTransform: "none", borderRadius: "7px", py: 0.3, minWidth: "auto" }}
                      >
                        Agregar
                      </Button>
                    )}
                  </Box>

                  {/* Add row */}
                  {addOpen && (
                    <Box sx={{
                      display: "flex", gap: 0.5, mb: 1, p: 1,
                      borderRadius: "8px", border: "1px dashed", borderColor: "primary.main",
                      bgcolor: "rgba(37,99,235,0.03)",
                    }}>
                      <TextField
                        inputRef={addRef}
                        size="small" fullWidth
                        placeholder="Nombre subcategoría..."
                        value={addVal}
                        onChange={(e) => setAddVal(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleAddSub();
                          if (e.key === "Escape") { setAddOpen(false); setAddVal(""); }
                        }}
                        sx={{
                          "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "0.8rem", height: 30 },
                          "& .MuiOutlinedInput-input": { py: 0.5, px: 1 },
                        }}
                      />
                      <Tooltip title="Guardar (Enter)">
                        <span>
                          <IconButton size="small" color="primary" onClick={handleAddSub}
                            disabled={addSaving || !addVal.trim()}>
                            {addSaving ? <CircularProgress size={14} /> : <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />}
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Cancelar (Esc)">
                        <IconButton size="small" onClick={() => { setAddOpen(false); setAddVal(""); }}>
                          <CloseIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  )}

                  {/* List */}
                  {subsLoading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                      <CircularProgress size={20} />
                    </Box>
                  ) : subs.length === 0 ? (
                    <Typography sx={{ fontSize: "0.78rem", color: "text.disabled", textAlign: "center", py: 1.5 }}>
                      Sin subcategorías
                    </Typography>
                  ) : (
                    <Box>
                      {subs.map((sub, idx) => (
                        <SubRow
                          key={sub.id_producto_categoria_sub}
                          sx={editId === sub.id_producto_categoria_sub ? { borderColor: "primary.main", bgcolor: "rgba(37,99,235,0.04)" } : {}}
                        >
                          <Box sx={{
                            minWidth: 20, height: 20, borderRadius: "50%",
                            bgcolor: "#1e3c72", color: "#fff",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: "9px", fontWeight: 700, flexShrink: 0,
                          }}>
                            {idx + 1}
                          </Box>

                          {editId === sub.id_producto_categoria_sub ? (
                            <TextField
                              inputRef={editRef}
                              size="small" value={editVal} fullWidth
                              onChange={(e) => setEditVal(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleEditSub(sub);
                                if (e.key === "Escape") setEditId(null);
                              }}
                              sx={{
                                "& .MuiOutlinedInput-root": { borderRadius: "5px", fontSize: "0.78rem", height: 26 },
                                "& .MuiOutlinedInput-input": { py: 0.3, px: 0.75 },
                              }}
                            />
                          ) : (
                            <Typography sx={{ flex: 1, fontSize: "0.78rem", fontWeight: 500 }} noWrap>
                              {sub.nombre}
                            </Typography>
                          )}

                          <Box sx={{ display: "flex", gap: 0.1, flexShrink: 0 }}>
                            {editId === sub.id_producto_categoria_sub ? (
                              <>
                                <Tooltip title="Guardar">
                                  <span>
                                    <IconButton size="small" color="primary"
                                      onClick={() => handleEditSub(sub)}
                                      disabled={editSaving || !editVal.trim()}>
                                      {editSaving ? <CircularProgress size={12} /> : <CheckCircleOutlineIcon sx={{ fontSize: 15 }} />}
                                    </IconButton>
                                  </span>
                                </Tooltip>
                                <Tooltip title="Cancelar">
                                  <IconButton size="small" onClick={() => setEditId(null)}>
                                    <CloseIcon sx={{ fontSize: 14 }} />
                                  </IconButton>
                                </Tooltip>
                              </>
                            ) : (
                              <>
                                <Tooltip title="Editar">
                                  <IconButton size="small"
                                    sx={{ color: "#3b82f6", p: 0.4 }}
                                    onClick={() => { setEditId(sub.id_producto_categoria_sub); setEditVal(sub.nombre); }}>
                                    <EditIcon sx={{ fontSize: 14 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Eliminar">
                                  <IconButton size="small" color="error"
                                    sx={{ p: 0.4 }}
                                    onClick={() => handleDeleteSub(sub)}>
                                    <DeleteIcon sx={{ fontSize: 14 }} />
                                  </IconButton>
                                </Tooltip>
                              </>
                            )}
                          </Box>
                        </SubRow>
                      ))}
                    </Box>
                  )}
                </Box>
              </>
            )}
          </PanelBody>

          {/* Footer */}
          <PanelFooter>
            <Button
              variant="contained"
              startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
              onClick={handleSave}
              disabled={saving || !form.nombre.trim()}
              fullWidth
              sx={{
                borderRadius: "9px", textTransform: "none", fontWeight: 600,
                background: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)",
              }}
            >
              {saving ? "Guardando..." : panelMode === "create" ? "Crear Categoría" : "Guardar Cambios"}
            </Button>
            {panelMode === "edit" && (
              <Tooltip title="Eliminar categoría">
                <IconButton
                  color="error"
                  onClick={handleDelete}
                  sx={{
                    border: "1px solid", borderColor: "error.light",
                    borderRadius: "9px", px: 1.5,
                    flexShrink: 0,
                  }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </PanelFooter>
        </SidePanel>
      )}

      {/* ══ CANVAS — cards o tabla ══ */}
      <Canvas shifted={panelOpen}>
        <Box sx={{
          mb: 1.5, display: "flex", alignItems: "center", justifyContent: "space-between",
          gap: 1.5, flexWrap: "wrap",
          bgcolor: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0",
          px: 1.5, py: 1,
        }}>
          <Typography sx={{ fontSize: "0.78rem", color: "#475569", fontWeight: 600 }}>
            Vista de categorías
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

        {listarCategorias.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 10, color: "text.disabled" }}>
            <CategoryIcon sx={{ fontSize: 64, opacity: 0.15, mb: 1.5 }} />
            <Typography fontFamily="'Montserrat', sans-serif" letterSpacing={3}
              textTransform="uppercase" fontSize="0.75rem">
              Sin categorías registradas
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={startCreate}
              sx={{ mt: 2.5, borderRadius: "10px", textTransform: "none", background: "linear-gradient(135deg,#1e3c72,#2a5298)" }}>
              Agregar primera categoría
            </Button>
          </Box>
        ) : vista === "tabla" ? (
          <Paper elevation={0} sx={{
            borderRadius: "12px", overflow: "hidden",
            border: "1px solid #e0e0e0", boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
          }}>
            <CategoriaTablaView
              categorias={listarCategorias}
              activeId={panelOpen ? selected?.id_producto_categoria : null}
              onEdit={selectCat}
              onDelete={handleDeleteFromTable}
            />
          </Paper>
        ) : (
          <CatGrid>
            {listarCategorias.map((cat) => {
              const imgSrc = catImgUrl(cat.url_imagen);
              const isActive =
                selected?.id_producto_categoria === cat.id_producto_categoria && panelOpen;
              const inactiva = String(cat.Activo || "S").toUpperCase() !== "S";
              return (
                <CatItem
                  key={cat.id_producto_categoria}
                  active={isActive}
                  onClick={() => selectCat(cat)}
                  sx={inactiva ? { opacity: 0.6, "& .cat-img": { filter: "grayscale(1)" } } : undefined}
                >
                  <CatImgWrap>
                    {/* Placeholder siempre debajo: queda visible si no hay imagen o si falla la carga */}
                    <Box sx={{
                      position: "absolute", inset: 0,
                      display: "flex", flexDirection: "column",
                      alignItems: "center", justifyContent: "center",
                      bgcolor: "#f0f2f5", color: "#94a3b8", gap: 0.5,
                    }}>
                      <PhotoCameraIcon sx={{ fontSize: 36, opacity: 0.25 }} />
                      <Typography sx={{ fontSize: "10px", opacity: 0.5 }}>Sin imagen</Typography>
                    </Box>
                    {imgSrc && (
                      <img
                        className="cat-img"
                        src={imgSrc}
                        alt={cat.nombre}
                        onError={(e) => { e.currentTarget.style.display = "none"; }}
                        style={{
                          position: "relative",
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          transition: "transform 0.4s cubic-bezier(0.4,0,0.2,1)",
                          display: "block",
                        }}
                      />
                    )}
                    {inactiva && (
                      <Chip
                        label="Inactiva"
                        size="small"
                        sx={{
                          position: "absolute", top: 8, right: 8, height: 22,
                          fontSize: "0.62rem", fontWeight: 700,
                          bgcolor: "rgba(100,116,139,0.92)", color: "#fff",
                        }}
                      />
                    )}
                    {/* Active indicator */}
                    {isActive && (
                      <Box sx={{
                        position: "absolute", inset: 0,
                        border: "3px solid #2563eb",
                        pointerEvents: "none",
                      }} />
                    )}
                    {cat.mostrar_panel_principal === "S" && (
                      <Chip
                        icon={<HomeOutlinedIcon sx={{ fontSize: "12px !important", color: "#fff !important" }} />}
                        label="Inicio"
                        size="small"
                        sx={{
                          position: "absolute",
                          top: 8,
                          left: 8,
                          height: 22,
                          fontSize: "0.62rem",
                          fontWeight: 700,
                          bgcolor: "rgba(37,99,235,0.92)",
                          color: "#fff",
                          "& .MuiChip-icon": { ml: 0.5 },
                        }}
                      />
                    )}
                  </CatImgWrap>
                  <CatName className="cat-name">
                    {cat.nombre}
                  </CatName>
                </CatItem>
              );
            })}
          </CatGrid>
        )}
      </Canvas>
    </Wrap>
  );
};

export default CategoriaListPage;
