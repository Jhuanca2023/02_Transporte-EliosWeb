import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  Box, Typography, Button, IconButton, TextField,
  Stack, Divider, CircularProgress, Chip, Tooltip,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import EditIcon        from "@mui/icons-material/Edit";
import SaveIcon        from "@mui/icons-material/Save";
import CloseIcon       from "@mui/icons-material/Close";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import MenuBookIcon    from "@mui/icons-material/MenuBook";

import { obtener, actualizar } from "../../../api/web_lookbook.api";
import { obtener as obtenerBanner, actualizar as actualizarBanner } from "../../../api/web_footer_banner.api";
import { BannerCanvas, BannerPanel } from "../footer_banner/FooterBannerIndexPage";
import { toastSuccess, handleErrorMessages } from "../../../components/notify-messages";
import { authJWTConfig } from "app/authJWTConfig";
import { cmsPublicImageUrl } from "app/utils/utils";
import CmsStorageImage from "app/components/cms/CmsStorageImage";
import CmsPanelRoot      from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";

const DomainBackend = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;
const ACCENT = "#8C6B2E";   // dorado Valento (acentos del admin)
const GOLD   = "#e7b669";   // dorado de la web (.lv-accent)
const NAVY   = "#172144";

// Misma resolución que el resto del CMS: en localhost prueba primero el backend local
// (no el dominio de producción del .env), así se ven las imágenes subidas en este equipo.
const imgUrl = (path, preview) => {
  if (preview) return preview;
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("blob")) return path;
  return cmsPublicImageUrl(path) || DomainBackend + path;
};

const DarkField = styled(TextField)(() => ({
  "& .MuiInputBase-root": { backgroundColor: "rgba(255,255,255,0.07)", color: "#f1f5f9", borderRadius: 6 },
  "& .MuiInputBase-input": { color: "#f1f5f9" },
  "& .MuiInputLabel-root": { color: "#94a3b8" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(196,163,90,0.6)" },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: GOLD },
  "& .MuiInputLabel-root.Mui-focused": { color: GOLD },
}));

const SectionTag = styled(Typography)(() => ({
  fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.10em",
  textTransform: "uppercase", color: GOLD, marginBottom: 5, marginTop: 2,
}));

const Sep = () => <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 1.5 }} />;

/* ── Mini upload de imagen ────────────────────────────────────────────────── */
function ImgUpload({ label, src, onChange, height = 120 }) {
  const ref = useRef();
  return (
    <Box>
      <SectionTag>{label}</SectionTag>
      <Box onClick={() => ref.current.click()}
        sx={{
          width: "100%", height, borderRadius: 1, cursor: "pointer", overflow: "hidden",
          border: "2px dashed rgba(255,255,255,0.2)", display: "flex",
          alignItems: "center", justifyContent: "center",
          bgcolor: "rgba(255,255,255,0.05)",
          backgroundImage: src ? `url(${src})` : "none",
          backgroundSize: "cover", backgroundPosition: "center top",
          "&:hover": { borderColor: ACCENT },
        }}>
        {!src && <PhotoCameraIcon sx={{ color: "#475569", fontSize: 28 }} />}
      </Box>
      <input ref={ref} type="file" accept="image/*" hidden
        onChange={e => { const f = e.target.files?.[0]; if (f) onChange(f); }} />
    </Box>
  );
}

/* ── Zona editable con lápiz (patrón Contacto) ──────────────────────────── */
function EZ({ id, active, onEdit, children, sx = {}, label }) {
  const isA = active === id;
  return (
    <Box sx={{
      position: "relative",
      outline: isA ? `2.5px solid ${ACCENT}` : "2.5px solid transparent",
      outlineOffset: 3, borderRadius: 1,
      transition: "outline 0.15s",
      "&:hover .ez-btn": { opacity: 1 },
      "&:hover": { outline: isA ? `2.5px solid ${ACCENT}` : `2.5px solid rgba(196,163,90,0.35)` },
      ...sx,
    }}>
      {children}
      <Tooltip title={label || "Editar sección"} placement="top">
        <Box className="ez-btn" onClick={e => { e.stopPropagation(); onEdit(id); }}
          sx={{
            position: "absolute", top: 10, right: 10,
            opacity: isA ? 1 : 0, transition: "opacity 0.15s", zIndex: 30,
            cursor: "pointer",
            bgcolor: isA ? "#6b5323" : ACCENT, color: "#fff",
            borderRadius: "50%", width: 30, height: 30,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 3px 12px rgba(196,163,90,0.55)",
            "&:hover": { bgcolor: "#6b5323", transform: "scale(1.12)" },
          }}>
          <EditIcon sx={{ fontSize: 14 }} />
        </Box>
      </Tooltip>
    </Box>
  );
}

/* ── Canvas: sección lookbook idéntica a la web ─────────────────────────── */
function LookbookCanvas({ data, previewLat, activeZone, onEdit }) {
  const lateralSrc = imgUrl(data.url_imagen_lateral || data.url_imagen, previewLat);

  return (
    <Box sx={{ bgcolor: "#fff", fontFamily: "'Montserrat', sans-serif", overflow: "visible",
      borderRadius: "14px" }}>

      {/* ── ZONA: Título ── */}
      <EZ id="titulo" active={activeZone} onEdit={onEdit} label="✏️ Editar título y subtítulo"
        sx={{ borderRadius: "14px 14px 0 0" }}>
        <Box sx={{ textAlign: "center", pt: 5, pb: 3, borderBottom: "1px solid #f0f0f0" }}>
          <Typography sx={{
            fontSize: "0.62rem", fontWeight: 600, letterSpacing: "0.22em",
            color: "#999", textTransform: "uppercase", mb: 0.5,
          }}>
            {data.subtitulo || "Desde Zaragoza, 1994"}
          </Typography>
          <Typography sx={{ fontSize: "2.2rem", fontWeight: 400, lineHeight: 1.1,
            fontFamily: "'Cinzel Decorative', Georgia, 'Times New Roman', serif" }}>
            <Box component="span" sx={{ color: GOLD }}>
              {data.titulo || "#Valento"}
            </Box>{" "}
            <Box component="span" sx={{ color: NAVY }}>
              {data.titulo_accent || "Stile"}
            </Box>
          </Typography>
          <Box sx={{ position: "relative", width: 300, maxWidth: "70%", height: 3, bgcolor: "#e8e8e8", mx: "auto", mt: 1.5 }}>
            <Box sx={{ position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", width: 60, height: 3, bgcolor: GOLD }} />
          </Box>
        </Box>
      </EZ>

      {/* ── Cuerpo: texto izquierda + imagen derecha ── */}
      <Box sx={{ display: "flex", minHeight: 480 }}>

        {/* Columna izquierda — texto (zona editable) */}
        <EZ id="contenido" active={activeZone} onEdit={onEdit} label="✏️ Editar descripción y botón"
          sx={{ flex: "0 0 42%" }}>
          <Box sx={{ display: "flex", alignItems: "center", height: "100%", px: 6, py: 5 }}>
            <Box>
              <Typography sx={{
                fontSize: "1.6rem", fontWeight: 400, color: NAVY,
                fontFamily: "'Cinzel Decorative', Georgia, 'Times New Roman', serif",
                lineHeight: 1.15, mb: 2.5,
              }}>
                1994<br />#Valento
              </Typography>
              <Typography sx={{ fontSize: "0.88rem", color: "#555", lineHeight: 1.85, mb: 3.5 }}>
                {data.descripcion || "Descripción del lookbook..."}
              </Typography>
              <Box sx={{
                display: "inline-block", bgcolor: NAVY, color: "#fff",
                px: 4, py: 1.4, fontSize: "0.72rem", fontWeight: 700,
                letterSpacing: "0.10em", textTransform: "uppercase",
                borderRadius: "50px", cursor: "default",
                transition: "background .2s",
                "&:hover": { bgcolor: ACCENT },
              }}>
                {data.btn_texto || "Ver Colección"}
              </Box>
            </Box>
          </Box>
        </EZ>

        {/* Columna derecha — imagen (zona editable) */}
        <EZ id="imagen" active={activeZone} onEdit={onEdit} label="✏️ Editar imagen, texto y enlace"
          sx={{ flex: "0 0 58%", minHeight: 480 }}>
          <Box sx={{
            position: "relative", overflow: "hidden",
            minHeight: 480, bgcolor: "#e8e8e8", height: "100%",
            cursor: "default", borderRadius: "6px",
            boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
          }}>
            {lateralSrc ? (
              <CmsStorageImage
                storagePath={data.url_imagen_lateral || data.url_imagen}
                previewSrc={previewLat}
                fallbackStoragePaths={data.url_imagen_lateral && data.url_imagen ? [data.url_imagen] : []}
                alt="Lookbook"
                sx={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top", display: "block" }} />
            ) : (
              <Box sx={{ width: "100%", height: "100%", minHeight: 480,
                display: "flex", alignItems: "center", justifyContent: "center" }}>
                <PhotoCameraIcon sx={{ fontSize: 48, color: "#ccc" }} />
              </Box>
            )}

            {/* Texto grande inferior */}
            <Box sx={{
              position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 3,
              background: "linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 60%)",
              p: 3, pointerEvents: "none",
            }}>
              <Typography sx={{
                color: "#fff", fontSize: "2.4rem", fontWeight: 900,
                lineHeight: 1.05, letterSpacing: "-0.02em",
                textShadow: "0 2px 16px rgba(0,0,0,0.4)",
                whiteSpace: "pre-line",
              }}>
                {data.imagen_lateral_texto || "Valento"}
              </Typography>
            </Box>

            {/* Chip URL visible en preview */}
            <Chip
              size="small"
              label={data.imagen_lateral_url ? `🔗 ${data.imagen_lateral_url}` : "Sin enlace"}
              sx={{
                position: "absolute", top: 12, left: 12, zIndex: 4,
                bgcolor: data.imagen_lateral_url ? "rgba(23,33,68,0.80)" : "rgba(140,107,46,0.90)",
                color: "#fff", fontSize: "0.62rem", fontWeight: 600,
                maxWidth: "70%",
                "& .MuiChip-label": { overflow: "hidden", textOverflow: "ellipsis" },
              }}
            />
          </Box>
        </EZ>

      </Box>
    </Box>
  );
}

/* ── Panel CMS lateral ───────────────────────────────────────────────────── */
function LookbookPanel({ zone, data, onChange, onSave, onClose, saving, previewLat, setPreviewLat, setImageLateral }) {
  const handleLateral = (file) => {
    setImageLateral(file);
    setPreviewLat(URL.createObjectURL(file));
  };
  const lateralSrc = imgUrl(data.url_imagen_lateral || data.url_imagen, previewLat);

  return (
    <>
      <Box sx={{
        px: 2, py: 1.5, display: "flex", alignItems: "flex-start", justifyContent: "space-between",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        bgcolor: "rgba(0,0,0,0.25)", position: "sticky", top: 0, zIndex: 1, gap: 1,
      }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ color: GOLD, fontSize: "0.58rem", fontWeight: 700,
            letterSpacing: "0.08em", textTransform: "uppercase" }}>Sección web</Typography>
          <Typography sx={{ fontWeight: 700, color: "#f1f5f9", lineHeight: 1.3, fontSize: "0.9rem" }}>
            {zone === "titulo"   ? "Título y subtítulo" :
             zone === "contenido" ? "Descripción y botón" :
             zone === "imagen"    ? "Imagen lateral" : "Lookbook Home"}
          </Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.60rem", display: "block" }}>
            {zone === "titulo"   ? "Encabezado superior del lookbook" :
             zone === "contenido" ? "Texto descriptivo y llamada a la acción" :
             zone === "imagen"    ? "Foto, texto grande y enlace de redirección" : "Edita el contenido del lookbook"}
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose}
          sx={{ color: "#94a3b8", flexShrink: 0, "&:hover": { color: GOLD } }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 1.5 }}>

        {/* ZONA TÍTULO */}
        {(zone === "titulo" || zone === null) && (
          <>
            <SectionTag>Subtítulo pequeño</SectionTag>
            <DarkField fullWidth size="small" value={data.subtitulo ?? ""}
              onChange={e => onChange("subtitulo", e.target.value)} placeholder="Desde Zaragoza, 1994"
              sx={{ mb: 1.5 }} />
            <SectionTag>Título — parte dorada</SectionTag>
            <DarkField fullWidth size="small" value={data.titulo ?? ""}
              onChange={e => onChange("titulo", e.target.value)} placeholder="#Valento"
              sx={{ mb: 1.5 }} />
            <SectionTag>Título — parte azul</SectionTag>
            <DarkField fullWidth size="small" value={data.titulo_accent ?? ""}
              onChange={e => onChange("titulo_accent", e.target.value)} placeholder="Stile"
              sx={{ mb: 1.5 }} />
            {zone === "titulo" && <Sep />}
          </>
        )}

        {/* ZONA CONTENIDO */}
        {(zone === "contenido" || zone === null) && (
          <>
            <SectionTag>Descripción</SectionTag>
            <DarkField fullWidth size="small" multiline rows={5}
              value={data.descripcion ?? ""}
              onChange={e => onChange("descripcion", e.target.value)}
              placeholder="Texto descriptivo de la sección..."
              sx={{ mb: 1.5 }} />
            <SectionTag>Texto del botón</SectionTag>
            <DarkField fullWidth size="small" value={data.btn_texto ?? ""}
              onChange={e => onChange("btn_texto", e.target.value)} placeholder="Ver Colección"
              sx={{ mb: 1.5 }} />
            <SectionTag>URL del botón</SectionTag>
            <DarkField fullWidth size="small" value={data.btn_url ?? ""}
              onChange={e => onChange("btn_url", e.target.value)} placeholder="/tienda"
              sx={{ mb: 1.5 }} />
            {zone === "contenido" && <Sep />}
          </>
        )}

        {/* ZONA IMAGEN */}
        {(zone === "imagen" || zone === null) && (
          <>
            <ImgUpload label="Imagen lateral (foto)" src={lateralSrc}
              onChange={handleLateral} height={150} />
            <Sep />
            <SectionTag>Texto grande sobre la imagen</SectionTag>
            <DarkField fullWidth size="small"
              value={data.imagen_lateral_texto ?? ""}
              onChange={e => onChange("imagen_lateral_texto", e.target.value)}
              placeholder="Valento"
              helperText="Aparece abajo sobre la foto (como en la web)"
              FormHelperTextProps={{ sx: { color: "#64748b", mx: 0 } }}
              sx={{ mb: 1.5 }} />
            <SectionTag>URL de redirección</SectionTag>
            <DarkField fullWidth size="small"
              value={data.imagen_lateral_url ?? ""}
              onChange={e => onChange("imagen_lateral_url", e.target.value)}
              placeholder="/tienda o https://..."
              helperText="Vacío = no redirige (muestra aviso en la web)"
              FormHelperTextProps={{ sx: { color: "#64748b", mx: 0 } }}
              sx={{ mb: 1.5 }} />
          </>
        )}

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
              background: `linear-gradient(135deg,${NAVY},#121a36)`, color: "#fff",
              fontWeight: 700, borderRadius: "9px",
              "&:hover": { background: `linear-gradient(135deg,${ACCENT},#6b5323)` },
            }}>
            {saving ? "Guardando…" : "Guardar cambios"}
          </Button>
          <Button variant="outlined" onClick={onClose}
            sx={{ borderColor: "rgba(255,255,255,0.20)", color: "#94a3b8", minWidth: 44 }}>
            <CloseIcon fontSize="small" />
          </Button>
        </Stack>
      </Box>
    </>
  );
}

/* ── Página principal ────────────────────────────────────────────────────── */
export default function LookbookIndexPage() {
  const [data,          setData]          = useState({});
  const [imageLateral,  setImageLateral]  = useState(null);
  const [previewLat,    setPreviewLat]    = useState(null);
  const [activeZone,    setActiveZone]    = useState(null);
  const [saving,        setSaving]        = useState(false);
  // Banner sobre el footer (web_footer_banner) — se edita en esta misma pantalla
  const [banner,        setBanner]        = useState({});
  const [bannerImage,   setBannerImage]   = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [savingBanner,  setSavingBanner]  = useState(false);

  const { panelLeft } = useCmsPanelLayout();
  const panelOpen = !!activeZone;
  useCmsPanelPush(panelOpen);

  useEffect(() => {
    obtener().then(setData).catch(e => handleErrorMessages("Error al cargar", e));
    obtenerBanner().then(setBanner).catch(e => handleErrorMessages("Error al cargar el banner", e));
  }, []);

  const onChangeBanner = (k, v) => setBanner(b => ({ ...b, [k]: v }));
  const onBannerImage = (file) => {
    setBannerImage(file);
    setBannerPreview(URL.createObjectURL(file));
  };
  const onSaveBanner = async () => {
    setSavingBanner(true);
    try {
      const fd = new FormData();
      ["subtitulo", "titulo", "btn_texto", "btn_url"].forEach(k => {
        if (banner[k] != null) fd.append(k, banner[k]);
      });
      fd.append("Activo", banner.Activo ?? "S");
      if (bannerImage) fd.append("image", bannerImage);
      const res = await actualizarBanner(fd);
      setBanner(res);
      setBannerImage(null);
      setBannerPreview(null);
      toastSuccess("Banner del footer guardado correctamente.");
      setActiveZone(null);
    } catch (e) {
      handleErrorMessages("Error al guardar el banner", e);
    } finally {
      setSavingBanner(false);
    }
  };
  const bannerSrc = imgUrl(banner.url_imagen, bannerPreview);

  const onChange = (k, v) => setData(d => ({ ...d, [k]: v }));
  const handleEdit = (zone) => setActiveZone(prev => prev === zone ? null : zone);

  const onSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      ["subtitulo","titulo","titulo_accent","descripcion","btn_texto","btn_url",
       "imagen_lateral_texto","imagen_lateral_cta","imagen_lateral_url"].forEach(k => {
        if (data[k] != null) fd.append(k, data[k]);
      });
      fd.append("Activo", data.Activo ?? "S");
      if (imageLateral) fd.append("image_lateral", imageLateral);

      const res = await actualizar(fd);
      setData(res);
      setImageLateral(null);
      setPreviewLat(null);
      toastSuccess("Lookbook guardado correctamente.");
      setActiveZone(null);
    } catch (e) {
      handleErrorMessages("Error al guardar", e);
    } finally {
      setSaving(false);
    }
  };

  const ZONES = [
    { id: "titulo",    label: "✏️ Título" },
    { id: "contenido", label: "✏️ Descripción" },
    { id: "imagen",    label: "✏️ Imagen lateral" },
    { id: "banner",    label: "✏️ Banner del footer" },
  ];

  return (
    <>
      <CmsPanelRoot open={panelOpen} panelLeft={panelLeft}
        sx={{ display: "flex", flexDirection: "column" }}>
        {activeZone === "banner" ? (
          <BannerPanel
            data={banner} onChange={onChangeBanner}
            onSave={onSaveBanner} onClose={() => setActiveZone(null)}
            saving={savingBanner}
            imageSrc={bannerSrc}
            onImageChange={onBannerImage}
          />
        ) : (
        <LookbookPanel
          zone={activeZone}
          data={data} onChange={onChange}
          onSave={onSave} onClose={() => setActiveZone(null)}
          saving={saving}
          previewLat={previewLat}
          setPreviewLat={setPreviewLat}
          setImageLateral={setImageLateral}
        />
        )}
      </CmsPanelRoot>

      <Box sx={{ p: 2, minHeight: "100vh", bgcolor: "#f0f4f8" }}>

        {/* Toolbar */}
        <Box sx={{
          display: "flex", alignItems: "center", gap: 1.5, mb: 2,
          background: `linear-gradient(135deg,#121a36,${NAVY})`,
          borderRadius: "14px", px: 2.5, py: 1.4,
          boxShadow: "0 4px 20px rgba(23,33,68,0.3)",
        }}>
          <MenuBookIcon sx={{ color: GOLD, fontSize: 22 }} />
          <Box flex={1}>
            <Typography sx={{ fontWeight: 800, fontSize: "0.92rem", color: "#f0f9ff", lineHeight: 1 }}>
              Lookbook y banner del footer
            </Typography>
            <Typography sx={{ fontSize: "0.64rem", color: "#f3d9a5", mt: 0.3 }}>
              Pasa el cursor sobre cada sección y haz clic en ✏️ para editarla
            </Typography>
          </Box>
          {activeZone && (
            <Button size="small" variant="outlined" onClick={() => setActiveZone(null)}
              sx={{ textTransform: "none", fontSize: "0.72rem", color: GOLD,
                borderColor: "rgba(255,255,255,0.2)", borderRadius: "8px" }}>
              Cerrar panel
            </Button>
          )}
        </Box>

        {/* Canvas */}
        <Box sx={{
          borderRadius: "14px", border: "1px solid #e2e8f0",
          boxShadow: "0 6px 30px rgba(30,58,95,0.10)", overflow: "visible",
          position: "relative", mb: 1.5,
        }}>
          <LookbookCanvas
            data={data} previewLat={previewLat}
            activeZone={activeZone} onEdit={handleEdit}
          />
        </Box>

        {/* Banner sobre el footer (igual que la web, justo después del lookbook) */}
        <Typography sx={{ fontSize: "0.66rem", fontWeight: 700, letterSpacing: "0.12em",
          textTransform: "uppercase", color: ACCENT, mt: 2.5, mb: 1 }}>
          Banner antes del footer
        </Typography>
        <Box sx={{
          borderRadius: "14px", overflow: "hidden", mb: 1.5,
          border: "1px solid #e2e8f0",
          outline: activeZone === "banner" ? `2.5px solid ${GOLD}` : "2.5px solid transparent",
          outlineOffset: 3, transition: "outline 0.15s",
          boxShadow: "0 6px 30px rgba(23,33,68,0.10)",
        }}>
          <BannerCanvas data={banner} imageSrc={bannerSrc} previewSrc={bannerPreview} onEdit={() => handleEdit("banner")} />
        </Box>

        {/* Chips acceso rápido */}
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          {ZONES.map(({ id, label }) => (
            <Box key={id} onClick={e => { e.stopPropagation(); handleEdit(id); }}
              sx={{
                display: "flex", alignItems: "center", gap: 0.6, cursor: "pointer",
                px: 1.4, py: 0.6, borderRadius: "10px",
                bgcolor: activeZone === id ? "#fbf7ef" : "#fff",
                border: `1.5px solid ${activeZone === id ? ACCENT : "#e2e8f0"}`,
                transition: "all 0.15s",
                "&:hover": { borderColor: ACCENT, bgcolor: "#fbf7ef" },
              }}>
              <Typography sx={{
                fontSize: "0.73rem",
                fontWeight: activeZone === id ? 700 : 500,
                color: activeZone === id ? ACCENT : "#64748b",
              }}>
                {label}
              </Typography>
            </Box>
          ))}
        </Box>

      </Box>
    </>
  );
}
