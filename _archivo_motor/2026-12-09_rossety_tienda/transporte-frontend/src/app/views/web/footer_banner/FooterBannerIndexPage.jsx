import React, { useEffect, useState, useRef } from "react";
import {
  Box, Typography, Button, IconButton,
  Stack, Divider, CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import EditIcon        from "@mui/icons-material/Edit";
import SaveIcon        from "@mui/icons-material/Save";
import CloseIcon       from "@mui/icons-material/Close";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import TextField       from "@mui/material/TextField";

import { obtener, actualizar } from "../../../api/web_footer_banner.api";
import { toastSuccess, handleErrorMessages } from "../../../components/notify-messages";
import { authJWTConfig } from "app/authJWTConfig";
import { cmsPublicImageUrl } from "app/utils/utils";
import CmsStorageImage from "app/components/cms/CmsStorageImage";
import CmsPanelRoot      from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";

const DomainBackend = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;
const ACCENT = "#8C6B2E";   // dorado Valento (acentos del admin)
const GOLD   = "#e7b669";   // dorado de la web (.lv-footer-banner__sub / span / botón)
const NAVY   = "#172144";

// Título como en la web: saltos de línea y *palabra* en dorado
const renderTitulo = (texto) =>
  String(texto || "").split("\n").map((linea, li, lineas) => (
    <React.Fragment key={li}>
      {linea.split(/(\*[^*]+\*)/g).map((trozo, ti) =>
        /^\*[^*]+\*$/.test(trozo)
          ? <span key={ti} style={{ color: GOLD }}>{trozo.slice(1, -1)}</span>
          : <React.Fragment key={ti}>{trozo}</React.Fragment>
      )}
      {li < lineas.length - 1 ? <br /> : null}
    </React.Fragment>
  ));

// Misma resolución que el resto del CMS: en localhost prueba primero el backend local
// (no el dominio de producción del .env), así se ven las imágenes subidas en este equipo.
const imgUrl = (path, preview) => {
  if (preview) return preview;
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("blob")) return path;
  return cmsPublicImageUrl(path) || DomainBackend + path;
};

// ─── Styled ───────────────────────────────────────────────────────────────────
const DarkField = styled(TextField)(() => ({
  "& .MuiInputBase-root": { backgroundColor: "rgba(255,255,255,0.07)", color: "#f1f5f9", borderRadius: 6 },
  "& .MuiInputBase-input": { color: "#f1f5f9" },
  "& .MuiInputLabel-root": { color: "#94a3b8" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(231,182,105,0.6)" },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: GOLD },
  "& .MuiInputLabel-root.Mui-focused": { color: GOLD },
}));

const SectionTag = styled(Typography)(() => ({
  fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.10em",
  textTransform: "uppercase", color: GOLD, marginBottom: 5, marginTop: 2,
}));

const Sep = () => <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 1.5 }} />;

// ─── CANVAS: banner idéntico a la web ─────────────────────────────────────────
export function BannerCanvas({ data, imageSrc, previewSrc, onEdit }) {
  const storagePath = data?.url_imagen || null;
  return (
    <Box
      sx={{
        position: "relative", overflow: "hidden", height: 340,
        bgcolor: "#1a1a1a", cursor: "pointer",
        "&:hover .edit-overlay": { opacity: 1 },
      }}
      onClick={onEdit}
    >
      {/* Imagen de fondo */}
      {(previewSrc || storagePath || imageSrc) ? (
        <CmsStorageImage
          storagePath={storagePath}
          previewSrc={previewSrc || (!storagePath ? imageSrc : null)}
          alt="Footer Banner"
          sx={{
            width: "100%", height: "100%", objectFit: "cover",
            objectPosition: "center 30%", display: "block",
            filter: "brightness(0.55)",
          }}
        />
      ) : (
        <Box sx={{
          width: "100%", height: "100%", display: "flex",
          alignItems: "center", justifyContent: "center",
          background: `linear-gradient(135deg, #121a36, ${NAVY})`,
        }}>
          <PhotoCameraIcon sx={{ fontSize: 52, color: "#444" }} />
        </Box>
      )}

      {/* Overlay gradiente */}
      <Box sx={{
        position: "absolute", inset: 0,
        background: "linear-gradient(to right, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.1) 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        px: 6,
      }}>
        <Box sx={{ textAlign: "center", maxWidth: 700 }}>
          <Typography sx={{
            fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.35em",
            textTransform: "uppercase", color: GOLD, mb: 1.5,
          }}>
            {data.subtitulo || "Semplicemente Valento"}
          </Typography>
          <Typography sx={{
            fontSize: "2.4rem", fontWeight: 400, color: "#fff",
            fontFamily: "'Cinzel Decorative', Georgia, 'Times New Roman', serif",
            textTransform: "uppercase", lineHeight: 1.15, letterSpacing: "0.03em",
            mb: 2.5, textShadow: "0 2px 20px rgba(0,0,0,0.5)",
          }}>
            {renderTitulo(data.titulo || "Ropa *laboral*\nlista para tu logo")}
          </Typography>
          {(data.btn_texto) && (
            <Box sx={{
              display: "inline-block", bgcolor: GOLD, border: `2px solid ${GOLD}`, color: "#fff",
              px: 4.5, py: 1.3, fontSize: "0.68rem", fontWeight: 700,
              letterSpacing: "0.20em", textTransform: "uppercase",
              borderRadius: 0.5, transition: "all .2s",
              "&:hover": { bgcolor: NAVY, borderColor: NAVY },
            }}>
              {data.btn_texto}
            </Box>
          )}
        </Box>
      </Box>

      {/* Hover: indicador editar */}
      <Box className="edit-overlay" sx={{
        position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,0.25)",
        display: "flex", alignItems: "flex-start", justifyContent: "flex-end",
        p: 2, opacity: 0, transition: "opacity .2s",
      }}>
        <Box sx={{
          bgcolor: GOLD, color: NAVY, borderRadius: 2, px: 2, py: 0.8,
          display: "flex", alignItems: "center", gap: 0.8, fontWeight: 700, fontSize: "0.80rem",
        }}>
          <EditIcon fontSize="small" /> Editar banner
        </Box>
      </Box>
    </Box>
  );
}

// ─── PANEL CMS ─────────────────────────────────────────────────────────────────
export function BannerPanel({ data, onChange, onSave, onClose, saving, imageSrc, onImageChange }) {
  const fileRef = useRef();

  return (
    <>
      {/* Header */}
      <Box sx={{ position: "relative", px: 2.5, pt: 2.5, pb: 1.5, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <Typography sx={{ fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: GOLD }}>
          Editar Sección
        </Typography>
        <Typography sx={{ fontSize: "1.05rem", fontWeight: 700, color: "#f1f5f9", lineHeight: 1.2, mt: 0.3 }}>
          Banner sobre el Footer
        </Typography>
        <Typography sx={{ fontSize: "0.72rem", color: "#94a3b8", mt: 0.3 }}>
          Imagen de fondo, título y botón de llamada a la acción
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", top: 12, right: 12, color: "#94a3b8" }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Body */}
      <Box sx={{ flex: 1, overflowY: "auto", px: 2.5, py: 2 }}>

        {/* Imagen */}
        <SectionTag>Imagen de fondo</SectionTag>
        <Box
          onClick={() => fileRef.current.click()}
          sx={{
            width: "100%", height: 120, borderRadius: 1, cursor: "pointer",
            border: "2px dashed rgba(255,255,255,0.2)", overflow: "hidden",
            backgroundImage: imageSrc ? `url(${imageSrc})` : "none",
            backgroundSize: "cover", backgroundPosition: "center 30%",
            display: "flex", alignItems: "center", justifyContent: "center",
            bgcolor: "rgba(255,255,255,0.05)",
            "&:hover": { borderColor: GOLD },
          }}
        >
          {!imageSrc && <PhotoCameraIcon sx={{ color: "#475569", fontSize: 28 }} />}
        </Box>
        <input ref={fileRef} type="file" accept="image/*" hidden
          onChange={e => { const f = e.target.files?.[0]; if (f) onImageChange(f); }} />

        <Sep />

        <SectionTag>Subtítulo (etiqueta pequeña en dorado)</SectionTag>
        <DarkField fullWidth size="small"
          value={data.subtitulo ?? ""}
          onChange={e => onChange("subtitulo", e.target.value)}
          placeholder="Semplicemente Valento"
        />

        <Box mt={1.5} />
        <SectionTag>Título principal (en grande)</SectionTag>
        <DarkField fullWidth size="small" multiline rows={2}
          value={data.titulo ?? ""}
          onChange={e => onChange("titulo", e.target.value)}
          placeholder={"Ropa *laboral*\nlista para tu logo"}
          helperText="Enter = salto de línea. La palabra entre *asteriscos* sale en dorado."
          FormHelperTextProps={{ sx: { color: "#64748b", mx: 0 } }}
        />

        <Sep />

        <SectionTag>Texto del botón</SectionTag>
        <DarkField fullWidth size="small"
          value={data.btn_texto ?? ""}
          onChange={e => onChange("btn_texto", e.target.value)}
          placeholder="Ver Colección"
        />

        <Box mt={1.5} />
        <SectionTag>URL del botón</SectionTag>
        <DarkField fullWidth size="small"
          value={data.btn_url ?? ""}
          onChange={e => onChange("btn_url", e.target.value)}
          placeholder="/tienda"
        />

      </Box>

      {/* Footer */}
      <Box sx={{ px: 2.5, py: 2, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <Stack direction="row" spacing={1}>
          <Button
            fullWidth variant="contained"
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
            onClick={onSave} disabled={saving}
            sx={{ background: `linear-gradient(135deg,${NAVY},#121a36)`, color: "#fff", fontWeight: 700, borderRadius: 1.5, textTransform: "none", "&:hover": { background: `linear-gradient(135deg,${ACCENT},#6b5323)` } }}
          >
            Guardar cambios
          </Button>
          <IconButton onClick={onClose}
            sx={{ border: "1px solid rgba(255,255,255,0.15)", color: "#94a3b8", borderRadius: 1.5, px: 1.5 }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Box>
    </>
  );
}

// ─── PÁGINA ────────────────────────────────────────────────────────────────────
export default function FooterBannerIndexPage() {
  const [data, setData]       = useState({});
  const [image, setImage]     = useState(null);
  const [preview, setPreview] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [saving, setSaving]   = useState(false);

  const { panelLeft, panelWidth } = useCmsPanelLayout();
  useCmsPanelPush(panelOpen);

  useEffect(() => {
    obtener().then(setData).catch(e => handleErrorMessages("Error al cargar", e));
  }, []);

  const onChange = (k, v) => setData(d => ({ ...d, [k]: v }));

  const onImageChange = (file) => {
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const onSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      ["subtitulo", "titulo", "btn_texto", "btn_url"].forEach(k => {
        if (data[k] != null) fd.append(k, data[k]);
      });
      fd.append("Activo", data.Activo ?? "S");
      if (image) fd.append("image", image);

      const res = await actualizar(fd);
      setData(res);
      setImage(null);
      setPreview(null);
      toastSuccess("Banner footer guardado correctamente.");
      setPanelOpen(false);
    } catch (e) {
      handleErrorMessages("Error al guardar", e);
    } finally {
      setSaving(false);
    }
  };

  const imageSrc = imgUrl(data.url_imagen, preview);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f0f4f8" }}>

      {/* Panel CMS */}
      <CmsPanelRoot open={panelOpen} panelLeft={panelLeft} panelWidth={panelWidth}
        sx={{ display: "flex", flexDirection: "column" }}>
        <BannerPanel
          data={data} onChange={onChange}
          onSave={onSave} onClose={() => setPanelOpen(false)}
          saving={saving}
          imageSrc={imageSrc}
          onImageChange={onImageChange}
        />
      </CmsPanelRoot>

      {/* Contenido */}
      <Box sx={{ p: 3 }}>

        {/* Cabecera */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
          <Box>
            <Typography sx={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: ACCENT }}>
              Administrador CMS
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, color: "#1e293b" }}>
              Banner sobre el Footer
            </Typography>
            <Typography sx={{ fontSize: "0.78rem", color: "#64748b" }}>
              Aparece encima del footer en todas las páginas. Haz clic en el banner para editar.
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<EditIcon />}
            onClick={() => setPanelOpen(true)}
            sx={{ background: `linear-gradient(135deg,${NAVY},#121a36)`, color: "#fff", fontWeight: 700, borderRadius: 2, textTransform: "none", px: 3, py: 1.2, "&:hover": { background: `linear-gradient(135deg,${ACCENT},#6b5323)` } }}
          >
            Editar banner
          </Button>
        </Box>

        {/* Canvas */}
        <Box sx={{ borderRadius: 2, overflow: "hidden", boxShadow: "0 2px 16px rgba(15,23,42,0.08)", border: "1px solid #e2e8f0" }}>
          <BannerCanvas
            data={data}
            imageSrc={imageSrc}
            previewSrc={preview}
            onEdit={() => setPanelOpen(true)}
          />
        </Box>

      </Box>
    </Box>
  );
}
