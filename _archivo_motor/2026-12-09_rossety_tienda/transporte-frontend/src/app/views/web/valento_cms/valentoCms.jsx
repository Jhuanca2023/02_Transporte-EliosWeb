// Piezas compartidas de los editores tipo lienzo de la web Valento (Nosotros, Contacto…).
import React, { useEffect, useRef } from "react";
import { Box, Typography, TextField, Divider } from "@mui/material";
import { styled } from "@mui/material/styles";
import EditIcon          from "@mui/icons-material/Edit";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import { authJWTConfig } from "app/authJWTConfig";

export const DomainBackend = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;

// Colores de la web (temp02/css + footer)
export const GOLD     = "#8C6B2E";   // etiquetas, números, íconos
export const GOLD_LT  = "#e7b669";   // dorado claro (hero, footer)
export const GOLD_CTA = "#b8893a";
export const NAVY     = "#121a36";
export const IVORY    = "#f7f3ec";
export const ACCENT   = GOLD_LT;     // resaltado de zonas y controles del panel
export const SERIF    = "'Cinzel Decorative', Georgia, serif";
export const SANS     = "'Montserrat','Helvetica Neue',sans-serif";

export const imgUrl = (path, preview) => {
  if (preview) return preview;
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("blob")) return path;
  return DomainBackend + path;
};

/** Carga Cinzel Decorative + Montserrat (Google Fonts; el backend no envía CORS para sus fuentes). */
export function useValentoFonts() {
  useEffect(() => {
    const id = "rossety-cinzel-font";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=Montserrat:wght@400;600;700;800&display=swap";
    document.head.appendChild(link);
  }, []);
}

// ─── Texto ↔ HTML (el admin escribe texto; la web recibe HTML) ────────────────
// Títulos: salto de línea → <br>, *palabra* → palabra resaltada en dorado.
export const escapeHtml = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const stripTags  = s => s.replace(/<[^>]*>/g, "");
const decodeHtml = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

export const tituloAHtml = (texto, tag) =>
  escapeHtml(texto || "").replace(/\*([^*]+)\*/g, `<${tag}>$1</${tag}>`).replace(/\n/g, "<br>");
export const htmlATitulo = (html, tag) =>
  decodeHtml(stripTags((html || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(new RegExp(`<${tag}[^>]*>(.*?)</${tag}>`, "gi"), "*$1*")));

// Párrafos separados por una línea en blanco.
export const parrafosAHtml = texto =>
  (texto || "").split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
    .map((p, i) => i === 0 ? `<p>${escapeHtml(p)}</p>` : `<p style="margin-top:14px;">${escapeHtml(p)}</p>`)
    .join("");
export const htmlAParrafos = html => {
  const ps = (html || "").match(/<p[^>]*>([\s\S]*?)<\/p>/gi);
  if (!ps) return decodeHtml(stripTags(html || ""));
  return ps.map(p => decodeHtml(stripTags(p)).trim()).join("\n\n");
};

/** Muestra en el lienzo un título con su palabra dorada (*así*). */
export function TituloRico({ texto, tag, color }) {
  return (texto || "").split("\n").map((linea, i, arr) => (
    <React.Fragment key={i}>
      {linea.split(/(\*[^*]+\*)/g).map((trozo, j) =>
        /^\*[^*]+\*$/.test(trozo)
          ? <span key={j} style={{ color, fontStyle: tag === "em" ? "normal" : undefined }}>{trozo.slice(1, -1)}</span>
          : <React.Fragment key={j}>{trozo}</React.Fragment>)}
      {i < arr.length - 1 && <br />}
    </React.Fragment>
  ));
}

// ─── Controles del panel lateral ──────────────────────────────────────────────
export const DarkField = styled(TextField)(() => ({
  "& .MuiInputBase-root": { backgroundColor: "rgba(255,255,255,0.07)", color: "#f1f5f9", borderRadius: 6 },
  "& .MuiInputBase-input":        { color: "#f1f5f9" },
  "& .MuiInputLabel-root":        { color: "#94a3b8" },
  "& .MuiFormHelperText-root":    { color: "#64748b", marginLeft: 0 },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(231,182,105,0.6)" },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT },
  "& .MuiInputLabel-root.Mui-focused": { color: ACCENT },
}));

export const SectionTag = styled(Typography)(() => ({
  fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.10em",
  textTransform: "uppercase", color: ACCENT, marginBottom: 5, marginTop: 2,
}));

export const Sep = () => <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 1.5 }} />;

/** Zona del lienzo que abre su panel al hacer clic. */
export function EZ({ id, active, onEdit, children, sx = {} }) {
  const isA = active === id;
  return (
    <Box
      onClick={e => { e.stopPropagation(); onEdit(id); }}
      sx={{
        position: "relative", cursor: "pointer",
        outline: isA ? `2px solid ${ACCENT}` : "2px solid transparent",
        outlineOffset: "-2px", transition: "outline 0.15s",
        "&:hover": { outline: `2px solid ${ACCENT}`, "& .ez-btn": { opacity: 1, transform: "scale(1)" } },
        ...sx,
      }}
    >
      {children}
      <Box className="ez-btn" sx={{
        position: "absolute", top: 8, right: 8,
        opacity: isA ? 1 : 0, transform: isA ? "scale(1)" : "scale(0.75)",
        transition: "opacity 0.18s, transform 0.18s", zIndex: 30, pointerEvents: "none",
        bgcolor: NAVY, color: GOLD_LT, border: `1px solid ${GOLD_LT}`,
        borderRadius: "50%", width: 26, height: 26,
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
      }}>
        <EditIcon sx={{ fontSize: 13 }} />
      </Box>
    </Box>
  );
}

/** Selector de imagen con vista previa. */
export function ImgUpload({ src, onSelect, height = 110, label = "Clic para seleccionar" }) {
  const ref = useRef(null);
  return (
    <Box onClick={() => ref.current?.click()} sx={{
      height, borderRadius: "10px", cursor: "pointer", overflow: "hidden",
      display: "flex", alignItems: "center", justifyContent: "center",
      bgcolor: "rgba(255,255,255,0.04)", position: "relative",
      border: src ? `2px dashed ${ACCENT}` : "2px dashed rgba(255,255,255,0.20)",
      "&:hover .cam-ov": { opacity: 1 },
    }}>
      <input ref={ref} type="file" hidden accept="image/*"
        onChange={e => { const f = e.target.files?.[0]; if (f) onSelect(f, URL.createObjectURL(f)); }} />
      {src ? (
        <>
          <Box component="img" src={src} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <Box className="cam-ov" sx={{
            position: "absolute", bottom: 0, left: 0, right: 0, bgcolor: "rgba(0,0,0,0.65)",
            opacity: 0, transition: "opacity 0.2s", py: 0.4, textAlign: "center",
          }}>
            <Typography sx={{ color: "#fff", fontSize: "0.60rem" }}>Cambiar imagen</Typography>
          </Box>
        </>
      ) : (
        <Box sx={{ textAlign: "center", py: 0.5 }}>
          <ImageOutlinedIcon sx={{ fontSize: 24, color: "#475569" }} />
          <Typography sx={{ display: "block", color: "#64748b", fontSize: "0.60rem", mt: 0.3 }}>{label}</Typography>
        </Box>
      )}
    </Box>
  );
}
