import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Box, Typography, Paper, Button, IconButton,
  TextField, CircularProgress, Tooltip, Dialog,
  DialogTitle, DialogContent, DialogActions, Stack, Divider,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import EditIcon              from "@mui/icons-material/Edit";
import DeleteOutlineIcon     from "@mui/icons-material/DeleteOutline";
import SaveIcon              from "@mui/icons-material/Save";
import CloseIcon             from "@mui/icons-material/Close";
import PhotoCameraIcon       from "@mui/icons-material/PhotoCamera";
import ImageOutlinedIcon     from "@mui/icons-material/ImageOutlined";
import GroupsIcon            from "@mui/icons-material/Groups";

import {
  obtener_seccion, actualizar_seccion,
  listar_logos, crear_logo, actualizar_logo, eliminar_logo,
} from "../../../api/web_cliente.api";
import { toastSuccess, handleErrorMessages } from "../../../components/notify-messages";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import CmsStorageImage from "app/components/cms/CmsStorageImage";
import { cmsPublicImageUrlCandidates } from "../../../utils/utils";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";

const LOGO_FALLBACK = "temp02/img/logos/logo-1.png";
const EDIT_BTN = "#1d4ed8";
const EDIT_BTN_HOVER = "#1e40af";

const DEF_SECCION = {
  tag: "Nuestros Clientes",
  titulo: "Marcas que confían en nosotros",
  descripcion: "Empresas y tiendas que eligen la calidad Valento en todo el Perú.",
};

const PageBox = styled(Box)({
  padding: 20,
  minHeight: "100vh",
  backgroundColor: "#f0f4f8",
});

const HeaderCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(1.8, 2.5),
  marginBottom: theme.spacing(2),
  borderRadius: "14px",
  background: "linear-gradient(135deg, #0f172a 0%, #1d4ed8 60%, #f97316 100%)",
  color: "#fff",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: theme.spacing(1),
  boxShadow: "0 6px 28px rgba(15,23,42,0.30)",
}));

const DarkField = styled(TextField)(() => ({
  "& .MuiInputBase-root":               { backgroundColor: "rgba(255,255,255,0.07)", color: "#f1f5f9", borderRadius: 6 },
  "& .MuiInputBase-input":              { color: "#f1f5f9" },
  "& .MuiInputLabel-root":              { color: "#94a3b8" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(249,115,22,0.6)" },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#f97316" },
  "& .MuiInputLabel-root.Mui-focused":  { color: "#f97316" },
}));

const SectionTag = styled(Typography)(() => ({
  fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.10em",
  textTransform: "uppercase", color: "#f97316", marginBottom: 6, marginTop: 2,
}));

const Sep = () => <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 1.5 }} />;

const PanelImgUpload = ({ currentUrl, absoluteUrl, previewSrc, onFile, open }) => {
  const ref = useRef(null);
  useEffect(() => { if (!open && ref.current) ref.current.value = ""; }, [open]);

  const hasImage = Boolean(
    previewSrc || currentUrl || absoluteUrl
    || cmsPublicImageUrlCandidates(currentUrl, absoluteUrl).length > 0
  );

  return (
    <Box sx={{ mb: 2 }}>
      <input type="file" ref={ref} accept="image/*" style={{ display: "none" }}
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); }} />
      <Box onClick={() => ref.current?.click()} sx={{
        width: "100%", aspectRatio: "1/1", maxWidth: 200, mx: "auto",
        borderRadius: "50%", border: "2px dashed rgba(249,115,22,0.45)",
        bgcolor: "rgba(255,255,255,0.04)", display: "flex", alignItems: "center",
        justifyContent: "center", cursor: "pointer", position: "relative", overflow: "hidden",
        "&:hover": { borderColor: "#f97316", bgcolor: "rgba(249,115,22,0.06)" },
        "&:hover .cam-ov": { opacity: hasImage ? 1 : 0 },
      }}>
        {hasImage ? (
          <>
            <CmsStorageImage storagePath={currentUrl} absoluteUrl={absoluteUrl} previewSrc={previewSrc}
              fallbackStoragePaths={[LOGO_FALLBACK]} alt=""
              sx={{ width: "72%", height: "72%", objectFit: "contain", display: "block" }} />
            <Box className="cam-ov" sx={{
              position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,0.52)",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              opacity: 0, transition: "opacity 0.22s", pointerEvents: "none",
            }}>
              <PhotoCameraIcon sx={{ color: "#fff", fontSize: 26 }} />
              <Typography variant="caption" sx={{ color: "#fff", fontSize: "0.62rem", mt: 0.4 }}>
                Cambiar logo
              </Typography>
            </Box>
          </>
        ) : (
          <Stack alignItems="center" spacing={0.5} sx={{ py: 3 }}>
            <PhotoCameraIcon sx={{ color: "#f97316", fontSize: 36 }} />
            <Typography variant="caption" sx={{ color: "#94a3b8", textAlign: "center", px: 2 }}>
              Clic para subir logo de marca
            </Typography>
          </Stack>
        )}
      </Box>
    </Box>
  );
};

const ClientesCmsPanel = ({
  open, panelLeft, mode, seccion, logo, isNew, preview,
  onSeccionChange, onLogoChange, onFile, onSave, onClose, saving,
}) => (
  <CmsPanelRoot open={open} panelLeft={panelLeft}>
    <Box sx={{
      px: 2, py: 1.5, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1,
      borderBottom: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(0,0,0,0.25)",
      position: "sticky", top: 0, zIndex: 1,
    }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#f1f5f9", fontSize: "0.82rem" }}>
          {mode === "seccion" ? "Editar título de sección" : isNew ? "Nueva marca" : "Editar marca"}
        </Typography>
        <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.60rem", display: "block" }}>
          Sincroniza con la página de inicio
        </Typography>
      </Box>
      <IconButton size="small" onClick={onClose} sx={{ color: "#94a3b8", "&:hover": { color: "#f97316" } }}>
        <CloseIcon fontSize="small" />
      </IconButton>
    </Box>

    <Box sx={{ px: 2, py: 1.5, flex: 1 }}>
      {mode === "seccion" ? (
        <>
          <SectionTag>Encabezado</SectionTag>
          <DarkField size="small" fullWidth label="Etiqueta superior" sx={{ mb: 1.5 }}
            value={seccion?.tag ?? ""} onChange={(e) => onSeccionChange("tag", e.target.value)}
            placeholder="Ej: Nuestros Clientes" />
          <DarkField size="small" fullWidth label="Título principal" sx={{ mb: 1.5 }}
            value={seccion?.titulo ?? ""} onChange={(e) => onSeccionChange("titulo", e.target.value)}
            placeholder="Ej: Marcas que confían en nosotros" />
          <DarkField size="small" fullWidth label="Descripción" multiline rows={3}
            value={seccion?.descripcion ?? ""} onChange={(e) => onSeccionChange("descripcion", e.target.value)} />
        </>
      ) : (
        <>
          <SectionTag>Logo de marca</SectionTag>
          <PanelImgUpload
            currentUrl={logo?.url_imagen ?? null}
            absoluteUrl={logo?.url_imagen_publica ?? null}
            previewSrc={preview}
            onFile={onFile}
            open={open}
          />
          <Sep />
          <SectionTag>Datos</SectionTag>
          <DarkField size="small" fullWidth label="Nombre de la marca" sx={{ mb: 1.5 }}
            value={logo?.nombre ?? ""} onChange={(e) => onLogoChange("nombre", e.target.value)} />
          <DarkField size="small" fullWidth label="Enlace (opcional)"
            value={logo?.url_enlace ?? ""} onChange={(e) => onLogoChange("url_enlace", e.target.value)}
            placeholder="https://..." />
        </>
      )}
    </Box>

    <Box sx={{
      px: 2, py: 1.5, borderTop: "1px solid rgba(255,255,255,0.08)",
      bgcolor: "rgba(0,0,0,0.25)", position: "sticky", bottom: 0,
    }}>
      <Stack direction="row" spacing={1}>
        <Button fullWidth variant="contained"
          startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
          onClick={onSave} disabled={saving}
          sx={{ bgcolor: "#f97316", color: "#fff", fontWeight: 700, "&:hover": { bgcolor: "#ea580c" } }}>
          {saving ? "Guardando..." : "Guardar cambios"}
        </Button>
        <Button variant="outlined" onClick={onClose}
          sx={{ borderColor: "rgba(255,255,255,0.20)", color: "#94a3b8", minWidth: 44 }}>
          <CloseIcon fontSize="small" />
        </Button>
      </Stack>
    </Box>
  </CmsPanelRoot>
);

function EditZone({ id, active, onEdit, children, sx = {}, borderRadius = "8px" }) {
  const isA = active === id;
  return (
    <Box onClick={(e) => { e.stopPropagation(); onEdit(id); }} sx={{
      position: "relative",
      outline: isA ? `2px solid ${EDIT_BTN}` : "2px solid transparent",
      outlineOffset: 4, borderRadius, transition: "outline 0.15s", cursor: "pointer",
      "&:hover": { outline: `2px solid ${EDIT_BTN}`, "& .ez-pencil": { opacity: 1, transform: "scale(1)" } },
      ...sx,
    }}>
      {children}
      <Box className="ez-pencil" sx={{
        position: "absolute", top: 8, right: 8, opacity: isA ? 1 : 0,
        transform: isA ? "scale(1)" : "scale(0.75)", transition: "opacity 0.18s, transform 0.18s", zIndex: 40,
        bgcolor: isA ? EDIT_BTN_HOVER : EDIT_BTN, color: "#fff", borderRadius: "6px",
        width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 2px 8px rgba(29,78,216,0.45)",
      }}>
        <EditIcon sx={{ fontSize: 13 }} />
      </Box>
    </Box>
  );
}

function ClientesCanvas({ seccion, logos, activeId, onEditSeccion, onEditLogo, onDeleteLogo, onAddLogo }) {
  const merged = { ...DEF_SECCION, ...seccion };

  return (
    <Paper elevation={0} sx={{ borderRadius: "14px", border: "1px solid #e2e8f0", overflow: "hidden", bgcolor: "#fff" }}>
      <Box sx={{
        px: 2.5, py: 1.2, borderBottom: "1px solid #f1f5f9",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <Typography sx={{ fontSize: "0.68rem", fontWeight: 700, color: "#64748b", letterSpacing: "0.06em", textTransform: "uppercase" }}>
          Canvas · Vista previa del inicio
        </Typography>
        <Typography sx={{ fontSize: "0.62rem", color: "#94a3b8" }}>
          {logos.length} marca{logos.length !== 1 ? "s" : ""}
        </Typography>
      </Box>

      <Box className="lv-clientes-section" sx={{ py: 5, px: { xs: 2, md: 4 } }}>
        <EditZone id="seccion-head" active={activeId} onEdit={onEditSeccion} borderRadius="12px"
          sx={{ maxWidth: 640, mx: "auto", mb: 4, px: 2 }}>
          <Box sx={{ textAlign: "center" }}>
            <Typography sx={{
              fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.16em",
              textTransform: "uppercase", color: "#922b21", mb: 1,
            }}>
              {merged.tag || DEF_SECCION.tag}
            </Typography>
            <Typography sx={{ fontSize: "1.55rem", fontWeight: 700, color: "#111827", mb: 1, lineHeight: 1.25 }}>
              {merged.titulo || DEF_SECCION.titulo}
            </Typography>
            <Typography sx={{ fontSize: "0.92rem", color: "#6b7280", lineHeight: 1.6 }}>
              {merged.descripcion || DEF_SECCION.descripcion}
            </Typography>
          </Box>
        </EditZone>

        <Box sx={{
          display: "flex", alignItems: "center", justifyContent: "center",
          flexWrap: "wrap", gap: { xs: 2.5, md: 3.5 },
        }}>
          {logos.map((item) => {
            const zoneId = `logo-${item.id}`;
            const hasImage = Boolean(item._preview || item.url_imagen || item.url_imagen_publica);
            return (
              <Box key={item.id} sx={{ position: "relative" }}>
                <EditZone id={zoneId} active={activeId} onEdit={() => onEditLogo(item)} borderRadius="50%">
                  <Box sx={{
                    width: { xs: 88, sm: 100 }, height: { xs: 88, sm: 100 },
                    borderRadius: "50%", border: "2px solid #ececec", bgcolor: "#fafafa",
                    display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
                    boxShadow: activeId === zoneId ? "0 8px 24px rgba(29,78,216,0.15)" : "none",
                  }}>
                    {hasImage ? (
                      <CmsStorageImage storagePath={item.url_imagen} absoluteUrl={item.url_imagen_publica}
                        previewSrc={item._preview} fallbackStoragePaths={[LOGO_FALLBACK]}
                        alt={item.nombre || ""}
                        sx={{ width: "68%", height: "68%", objectFit: "contain", display: "block" }} />
                    ) : (
                      <ImageOutlinedIcon sx={{ fontSize: 32, color: "#cbd5e1" }} />
                    )}
                  </Box>
                </EditZone>
                <Tooltip title="Eliminar marca">
                  <IconButton size="small" onClick={(e) => { e.stopPropagation(); onDeleteLogo(item); }}
                    sx={{
                      position: "absolute", bottom: -2, left: "50%", transform: "translateX(-50%)",
                      bgcolor: "rgba(239,68,68,0.92)", color: "#fff", width: 24, height: 24,
                      opacity: 0, transition: "opacity 0.2s", ".MuiBox-root:hover &": { opacity: 1 },
                      "&:hover": { bgcolor: "#dc2626" },
                    }}>
                    <DeleteOutlineIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            );
          })}

          <Box onClick={onAddLogo} sx={{
            width: { xs: 88, sm: 100 }, height: { xs: 88, sm: 100 }, borderRadius: "50%",
            border: "2px dashed #cbd5e1", display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", cursor: "pointer", gap: 0.5,
            "&:hover": { borderColor: EDIT_BTN, bgcolor: "rgba(29,78,216,0.04)" },
          }}>
            <AddPhotoAlternateIcon sx={{ fontSize: 28, color: "#94a3b8" }} />
            <Typography sx={{ fontSize: "0.58rem", fontWeight: 600, color: "#94a3b8" }}>Agregar</Typography>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}

const CarruselIndexPage = () => {
  const { panelLeft } = useCmsPanelLayout();
  const [seccion, setSeccion] = useState(DEF_SECCION);
  const [logos, setLogos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  useCmsPanelPush(panelOpen);
  const [panelMode, setPanelMode] = useState("logo");
  const [editLogo, setEditLogo] = useState(null);
  const [draftSeccion, setDraftSeccion] = useState(DEF_SECCION);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmItem, setConfirmItem] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [activeZone, setActiveZone] = useState(null);

  const isNewLogo = panelMode === "logo" && !editLogo?.id;

  const canvasSeccion = panelOpen && panelMode === "seccion" ? draftSeccion : seccion;

  const canvasLogos = useMemo(() => {
    if (!panelOpen || panelMode !== "logo" || !editLogo?.id) return logos;
    return logos.map((it) => (
      it.id === editLogo.id
        ? { ...it, nombre: editLogo.nombre ?? it.nombre, _preview: preview }
        : it
    ));
  }, [logos, panelOpen, panelMode, editLogo, preview]);

  const cargar = async () => {
    setLoading(true);
    try {
      const [sec, list] = await Promise.all([obtener_seccion(), listar_logos()]);
      setSeccion({ ...DEF_SECCION, ...(sec || {}) });
      setLogos(list || []);
    } catch (err) {
      handleErrorMessages("Error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const openSeccionPanel = () => {
    setPanelMode("seccion");
    setDraftSeccion({ ...DEF_SECCION, ...seccion });
    setActiveZone("seccion-head");
    setPanelOpen(true);
  };

  const openLogoPanel = (item = null) => {
    setPanelMode("logo");
    setEditLogo(item ? { ...item } : { nombre: "", url_enlace: "", url_imagen: null });
    setFile(null);
    setPreview(null);
    setActiveZone(item?.id ? `logo-${item.id}` : null);
    setPanelOpen(true);
  };

  const closePanel = () => {
    setPanelOpen(false);
    setFile(null);
    setPreview(null);
    setActiveZone(null);
  };

  const handleFile = (f) => {
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(f);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (panelMode === "seccion") {
        await actualizar_seccion({
          tag: draftSeccion.tag || "",
          titulo: draftSeccion.titulo || "",
          descripcion: draftSeccion.descripcion || "",
        });
        toastSuccess("Título publicado en la web");
      } else {
        const fd = new FormData();
        fd.append("nombre", editLogo?.nombre || "");
        fd.append("url_enlace", editLogo?.url_enlace || "");
        if (file) fd.append("image", file);
        if (isNewLogo) await crear_logo(fd);
        else {
          fd.append("id", editLogo.id);
          await actualizar_logo(fd);
        }
        toastSuccess(isNewLogo ? "Marca agregada correctamente" : "Marca actualizada correctamente");
      }
      closePanel();
      cargar();
    } catch (err) {
      handleErrorMessages("Error", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmItem) return;
    setDeleting(true);
    try {
      await eliminar_logo({ id: confirmItem.id });
      toastSuccess("Marca eliminada correctamente");
      setConfirmItem(null);
      if (panelOpen && editLogo?.id === confirmItem.id) closePanel();
      cargar();
    } catch (err) {
      handleErrorMessages("Error", err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <ClientesCmsPanel
        open={panelOpen}
        panelLeft={panelLeft}
        mode={panelMode}
        seccion={draftSeccion}
        logo={editLogo}
        isNew={isNewLogo}
        preview={preview}
        onSeccionChange={(k, v) => setDraftSeccion((p) => ({ ...p, [k]: v }))}
        onLogoChange={(k, v) => setEditLogo((p) => ({ ...p, [k]: v }))}
        onFile={handleFile}
        onSave={handleSave}
        onClose={closePanel}
        saving={saving}
      />

      <PageBox>
        <HeaderCard elevation={0}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{
              width: 42, height: 42, borderRadius: "11px", bgcolor: "rgba(255,255,255,0.15)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <GroupsIcon sx={{ fontSize: 22, color: "#fff" }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1.1 }}>Nuestros clientes</Typography>
              <Typography variant="caption" sx={{ opacity: 0.78 }}>
                Título y carrusel de marcas del inicio · {logos.length} marca{logos.length !== 1 ? "s" : ""}
              </Typography>
            </Box>
          </Box>
          <Button variant="contained" startIcon={<AddPhotoAlternateIcon />} onClick={() => openLogoPanel(null)}
            sx={{
              bgcolor: "rgba(255,255,255,0.18)", color: "#fff", fontWeight: 700,
              borderRadius: 2, border: "1px solid rgba(255,255,255,0.28)",
              "&:hover": { bgcolor: "rgba(255,255,255,0.30)" },
            }}>
            Agregar marca
          </Button>
        </HeaderCard>

        <Typography variant="caption" sx={{
          display: "block", mb: 2, color: "#64748b", fontWeight: 600,
          fontSize: "0.68rem", letterSpacing: "0.06em", textTransform: "uppercase",
        }}>
          Edita el título o cada logo con el lápiz azul · los cambios se publican en la web
        </Typography>

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
            <CircularProgress sx={{ color: "#f97316" }} />
          </Box>
        ) : (
          <ClientesCanvas
            seccion={canvasSeccion}
            logos={canvasLogos}
            activeId={activeZone}
            onEditSeccion={openSeccionPanel}
            onEditLogo={openLogoPanel}
            onDeleteLogo={setConfirmItem}
            onAddLogo={() => openLogoPanel(null)}
          />
        )}
      </PageBox>

      <Dialog open={!!confirmItem} onClose={() => setConfirmItem(null)} maxWidth="xs" fullWidth>
        <DialogTitle>¿Eliminar marca?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Se eliminará permanentemente <strong>"{confirmItem?.nombre || "sin nombre"}"</strong>.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmItem(null)}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained" disabled={deleting}
            startIcon={deleting ? <CircularProgress size={14} color="inherit" /> : <DeleteOutlineIcon />}>
            {deleting ? "Eliminando..." : "Eliminar"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default CarruselIndexPage;
