import React from "react";
import {
  Box, Typography, IconButton, Divider, Stack,
  TextField, Button, Tooltip, Chip,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import CloseIcon       from "@mui/icons-material/Close";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import SaveIcon        from "@mui/icons-material/Save";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import FooterRedesEditor from "./FooterRedesEditor";

const DarkField = styled(TextField)(() => ({
  "& .MuiInputBase-root": {
    backgroundColor: "rgba(255,255,255,0.07)",
    color: "#f1f5f9",
    borderRadius: 6,
  },
  "& .MuiInputBase-input": { color: "#f1f5f9", WebkitTextFillColor: "#f1f5f9" },
  "& .MuiInputBase-input.Mui-disabled": {
    color: "#e2e8f0",
    WebkitTextFillColor: "#e2e8f0",
    opacity: 1,
  },
  "& .MuiInputBase-root.Mui-disabled": {
    backgroundColor: "rgba(255,255,255,0.05)",
    opacity: 1,
  },
  "& .MuiInputLabel-root": { color: "#94a3b8" },
  "& .MuiInputLabel-root.Mui-disabled": { color: "#94a3b8" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(249,115,22,0.6)" },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#cc6b8e" },
  "& .MuiInputLabel-root.Mui-focused": { color: "#cc6b8e" },
}));

const UploadZone = styled(Box, {
  shouldForwardProp: (p) => p !== "hasImg",
})(({ hasImg }) => ({
  border:          `2px dashed ${hasImg ? "#cc6b8e" : "rgba(255,255,255,0.20)"}`,
  borderRadius:    10,
  minHeight:       90,
  display:         "flex",
  flexDirection:   "column",
  alignItems:      "center",
  justifyContent:  "center",
  cursor:          "pointer",
  backgroundColor: hasImg ? "transparent" : "rgba(255,255,255,0.04)",
  overflow:        "hidden",
  position:        "relative",
  transition:      "border-color 0.2s",
  "&:hover":       { borderColor: "#cc6b8e" },
}));

const SectionTag = styled(Typography)(() => ({
  fontSize:      "0.60rem",
  fontWeight:    700,
  letterSpacing: "0.10em",
  textTransform: "uppercase",
  color:         "#cc6b8e",
  marginBottom:  5,
  marginTop:     2,
}));

const Sep = () => (
  <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 1.5 }} />
);

// ─────────────────────────────────────────────────────────────────────────────

const SECTIONS = {
  cta:      { title: "Reserva tu Experiencia",    subtitle: "Título, subtítulo y teléfono de contacto (columna derecha)" },
  marca:    { title: "Logo & Descripción",         subtitle: "Texto de la empresa, logo e iconos de redes (columna izquierda)" },
  imagen:   { title: "Imagen central",             subtitle: "Foto de fondo de la columna central" },
  contacto: { title: "Contacto",                   subtitle: "Teléfonos y correos del footer" },
  footer:   { title: "Barra inferior",             subtitle: "Dirección, redes sociales y copyright" },
};

// ─────────────────────────────────────────────────────────────────────────────

const FooterCmsPanel = ({
  open,
  panelLeft = 0,
  section,
  datos,
  onChange,
  onSave,
  onClose,
  previewLogoMenu,
  previewLogoFooter,
  imgMenuUrl,
  imgFooterUrl,
  previewImgCentro,
  imgCentroUrl,
  inputLogoMenuRef,
  inputLogoFooterRef,
  inputImgCentroRef,
  onLogoMenuChange,
  onLogoFooterChange,
  onImgCentroChange,
  onDocumentOpen,      // (id) => void  para abrir modales de documentos
}) => {
  const meta = SECTIONS[section] || SECTIONS.cta;

  // Campo de texto genérico
  const F = (label, key, multiline = false, rows = 3, ph = "") => (
    <DarkField
      key={key}
      size="small"
      fullWidth
      label={label}
      value={datos?.[key] ?? ""}
      multiline={multiline}
      rows={multiline ? rows : undefined}
      placeholder={ph}
      onChange={(e) => onChange(key, e.target.value)}
      sx={{ mb: 1.5 }}
    />
  );

  // Bloque de logo upload
  const LogoUpload = ({ previewUrl, storedUrl, inputRef, onFileChange, label, previewFlag }) => (
    <>
      <SectionTag>{label}</SectionTag>
      <UploadZone hasImg={!!(previewUrl || storedUrl)} onClick={() => inputRef.current?.click()} sx={{ mb: 1 }}>
        {(previewUrl || storedUrl) ? (
          <>
            <img
              src={previewUrl || storedUrl}
              alt={label}
              style={{ maxHeight: 70, maxWidth: "90%", objectFit: "contain", padding: 6 }}
            />
            <Box sx={{
              position: "absolute", bottom: 0, left: 0, right: 0,
              bgcolor: "rgba(0,0,0,0.65)", py: 0.4, textAlign: "center",
            }}>
              <Typography variant="caption" sx={{ color: "#fff", fontSize: "0.58rem" }}>
                Cambiar imagen
              </Typography>
            </Box>
          </>
        ) : (
          <Box sx={{ textAlign: "center", py: 0.5 }}>
            <CloudUploadIcon sx={{ fontSize: 24, color: "#475569" }} />
            <Typography variant="caption" sx={{ display: "block", color: "#64748b", fontSize: "0.60rem", mt: 0.3 }}>
              Clic para seleccionar
            </Typography>
          </Box>
        )}
      </UploadZone>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml,.jpg,.jpeg,.jfif,.png,.webp" style={{ display: "none" }} onChange={onFileChange} />
      {previewFlag && (
        <Typography variant="caption" sx={{ color: "#cc6b8e", fontSize: "0.60rem", mb: 1, display: "block" }}>
          ✓ Lista para guardar
        </Typography>
      )}
    </>
  );

  return (
    <CmsPanelRoot open={open} panelLeft={panelLeft}>

      {/* ── Cabecera ─────────────────────────────────────────────────── */}
      <Box sx={{
        px: 2, py: 1.5,
        display: "flex", alignItems: "flex-start", justifyContent: "space-between",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        bgcolor: "rgba(0,0,0,0.25)",
        position: "sticky", top: 0, zIndex: 1,
        gap: 1,
      }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#f1f5f9", lineHeight: 1.3 }}>
            {meta.title}
          </Typography>
          <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.60rem", display: "block" }}>
            {meta.subtitle}
          </Typography>
        </Box>
        <Tooltip title="Cerrar editor">
          <IconButton size="small" onClick={onClose}
            sx={{ color: "#94a3b8", flexShrink: 0, "&:hover": { color: "#cc6b8e" } }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* ── Campos ───────────────────────────────────────────────────── */}
      <Box sx={{ px: 2, py: 1.5, flex: 1 }}>

        {/* ══ CTA — Reserva tu Experiencia ══════════════════════════ */}
        {section === "cta" && (<>
          <SectionTag>Título (columna derecha)</SectionTag>
          {F("Título principal", "footer_cta_titulo", true, 2,
            "RESERVA TU EXPERIENCIA")}

          <SectionTag>Subtítulo</SectionTag>
          {F("Subtítulo", "footer_cta_subtitulo", false, 1,
            "¿Lista para reservar tu experiencia?")}

          <Sep />
          <SectionTag>Teléfono / WhatsApp principal</SectionTag>
          {F("Teléfono visible (ej: +51 964 381 275)", "contacto_telefono", false, 1, "+51 964 381 275")}

          <Sep />
          <SectionTag>Mensaje de WhatsApp (todo el sitio)</SectionTag>
          {F("Mensaje al abrir WhatsApp", "whatsapp_mensaje", true, 4,
            "¡Hola! Quisiera reservar una sesión de masaje en Royal Masajes.")}
          <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.60rem", display: "block", mb: 1.5 }}>
            Este texto se envía automáticamente en el botón flotante, header, footer y demás enlaces de WhatsApp.
          </Typography>
        </>)}

        {/* ══ MARCA / LOGO ═══════════════════════════════════════════ */}
        {section === "marca" && (<>
          <SectionTag>Título de la columna</SectionTag>
          {F("Título", "titulo_sobre_nosotros", false, 1, "Sobre Nosotros")}

          <SectionTag>Descripción</SectionTag>
          {F("Texto Sobre Nosotros", "descripcion_footer", true, 6,
            "En J&H Importaciones, distribuimos y fabricamos productos de alta calidad...")}

          <SectionTag>Etiqueta de redes (columna 1)</SectionTag>
          {F("Texto antes de iconos", "etiqueta_redes", false, 1, "Nuestras Redes:")}

          <Sep />
          <LogoUpload
            label="Logo pie de página (opcional)"
            previewUrl={previewLogoFooter}
            storedUrl={imgFooterUrl}
            inputRef={inputLogoFooterRef}
            onFileChange={onLogoFooterChange}
            previewFlag={!!previewLogoFooter}
          />
        </>)}

        {/* ══ IMAGEN CENTRAL ═══════════════════════════════════════════ */}
        {section === "imagen" && (<>
          <SectionTag>Imagen central del footer</SectionTag>
          <Typography variant="caption" sx={{ color: "#94a3b8", fontSize: "0.62rem", display: "block", mb: 1.5 }}>
            Foto decorativa que aparece en la columna central del pie de página. Se superpone sobre el fondo oscuro.
          </Typography>
          <LogoUpload
            label="Subir imagen central"
            previewUrl={previewImgCentro}
            storedUrl={imgCentroUrl}
            inputRef={inputImgCentroRef}
            onFileChange={onImgCentroChange}
            previewFlag={!!previewImgCentro}
          />
          <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.60rem", display: "block", mt: 0.5 }}>
            Recomendado: imagen vertical, formato JPG/PNG/WebP. Se mostrará centrada en la columna.
          </Typography>
        </>)}

        {/* ══ CONTACTO ═══════════════════════════════════════════════ */}
        {section === "contacto" && (<>
          <SectionTag>Llámanos</SectionTag>
          {F("Título sección", "titulo_llamanos", false, 1, "Llámanos")}
          {F("Teléfonos (uno por línea)", "footer_telefonos", true, 5,
            "981629466\n958444413\n992886659")}
          <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.60rem", display: "block", mb: 1.5 }}>
            Cada línea se muestra como Cel: en el sitio. El primero también se usa como contacto principal.
          </Typography>

          <Sep />
          <SectionTag>Escríbenos</SectionTag>
          {F("Título sección", "titulo_escribenos", false, 1, "Escríbenos un mensaje")}
          {F("Correos (uno por línea)", "footer_emails", true, 4,
            "correo1@hotmail.com\ncorreo2@hotmail.com")}

          <Sep />
          <SectionTag>Teléfono WhatsApp</SectionTag>
          {F("Celular principal (51 + 9 dígitos)", "contacto_telefono", false, 1, "981629466")}
          <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.60rem", display: "block", mb: 1.5 }}>
            El mensaje de WhatsApp se configura en la sección «Llamada a Acción» del panel.
          </Typography>
        </>)}

        {/* ══ PIE DE PÁGINA ══════════════════════════════════════════ */}
        {section === "footer" && (<>
          <SectionTag>Ubícanos</SectionTag>
          {F("Título sección", "titulo_ubicacion", false, 1, "Ubícanos")}
          {F("Dirección completa", "contacto_direccion", true, 3,
            "Jr. Junín 1776 interior 20, Cercado de Lima...")}

          <Sep />
          <SectionTag>Redes sociales (iconos ordenados)</SectionTag>
          <FooterRedesEditor
            redes={datos?.footer_redes ?? []}
            onChange={(list) => onChange("footer_redes", list)}
          />

          <Sep />
          <SectionTag>Copyright</SectionTag>
          {F("Texto pie (derecha del ©)", "texto_copyright", false, 1, "Web creada por valentostile")}

          <Sep />
          <SectionTag>Horarios (opcional)</SectionTag>
          {F("Horarios", "nuestros_horarios", true, 3, "Lun–Vie: 9am–6pm")}

          <Sep />
          <SectionTag>Redes legacy (referencia)</SectionTag>
          {F("Facebook",  "red_social_facebook",  false, 1, "https://facebook.com/...")}
          {F("TikTok",    "red_social_tiktok",    false, 1, "https://tiktok.com/@...")}

          <Sep />
          <SectionTag>URL del mapa (iframe)</SectionTag>
          {F("Embed del mapa", "url_mapa", true, 4, '<iframe src="https://maps.google.com/..." />')}

          <Sep />
          <SectionTag>Documentos legales</SectionTag>
          <Stack direction="row" flexWrap="wrap" gap={0.8} sx={{ mb: 1 }}>
            {[
              { label: "Servicio al cliente",    id: 1 },
              { label: "Términos & Condiciones", id: 2 },
              { label: "Política privacidad",    id: 3 },
              { label: "Delivery Info",          id: 4 },
              { label: "Devoluciones",           id: 5 },
              { label: "Garantía",               id: 6 },
            ].map(({ label, id }) => (
              <Chip
                key={id}
                label={label}
                size="small"
                variant="outlined"
                onClick={() => onDocumentOpen?.(id)}
                sx={{
                  fontSize: "0.58rem",
                  color: "#94a3b8",
                  borderColor: "rgba(255,255,255,0.20)",
                  "&:hover": { borderColor: "#cc6b8e", color: "#cc6b8e" },
                }}
              />
            ))}
          </Stack>
        </>)}

      </Box>

      {/* ── Botón Guardar fijo al fondo ──────────────────────────────── */}
      <Box sx={{
        px: 2, py: 1.5,
        borderTop: "1px solid rgba(255,255,255,0.08)",
        bgcolor: "rgba(0,0,0,0.25)",
        position: "sticky", bottom: 0,
      }}>
        <Stack direction="row" spacing={1}>
          <Button
            fullWidth variant="contained"
            startIcon={<SaveIcon />}
            onClick={onSave}
            sx={{
              background: "linear-gradient(135deg,#cc6b8e,#a0455e)",
              color: "#fff", fontWeight: 700,
              "&:hover": { background: "linear-gradient(135deg,#a0455e,#7a2a3e)" },
            }}
          >
            Guardar cambios
          </Button>
          <Button
            variant="outlined"
            onClick={onClose}
            sx={{ borderColor: "rgba(255,255,255,0.20)", color: "#94a3b8", minWidth: 44 }}
          >
            <CloseIcon fontSize="small" />
          </Button>
        </Stack>
      </Box>

    </CmsPanelRoot>
  );
};

export default FooterCmsPanel;
