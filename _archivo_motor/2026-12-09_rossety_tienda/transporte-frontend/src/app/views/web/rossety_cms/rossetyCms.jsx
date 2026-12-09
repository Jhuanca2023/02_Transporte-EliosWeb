import { Box, Typography, Button, IconButton, TextField, CircularProgress, Stack, Divider } from "@mui/material";
import { styled } from "@mui/material/styles";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";

/** Piezas compartidas por los editores tipo lienzo de Rossety (Contacto, Nosotros, …). */
export const ACCENT = "#c0392b";

export const ICONOS = [
  ["ph-whatsapp-logo", "WhatsApp"], ["ph-phone", "Teléfono"], ["ph-map-pin", "Ubicación"], ["ph-clock", "Reloj"],
  ["ph-envelope-simple", "Correo"], ["ph-storefront", "Tienda"], ["ph-truck", "Delivery"], ["ph-gift", "Regalo"],
  ["ph-heart", "Corazón"], ["ph-info", "Información"], ["ph-chat-circle-dots", "Chat"], ["ph-credit-card", "Pagos"],
  ["ph-target", "Objetivo"], ["ph-binoculars", "Visión"], ["ph-flower-lotus", "Flor"], ["ph-paw-print", "Peluche"],
  ["ph-crown-simple", "Corona"], ["ph-motorcycle", "Moto"], ["ph-balloon", "Globo"], ["ph-sun", "Sol"],
  ["ph-star", "Estrella"], ["ph-sparkle", "Brillo"], ["ph-handshake", "Compromiso"], ["ph-seal-check", "Calidad"],
];

export const DarkField = styled(TextField)(() => ({
  "& .MuiInputBase-root": { backgroundColor: "rgba(255,255,255,0.07)", color: "#f1f5f9", borderRadius: 6 },
  "& .MuiInputBase-input": { color: "#f1f5f9", WebkitTextFillColor: "#f1f5f9" },
  "& .MuiInputLabel-root": { color: "#94a3b8" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(192,57,43,0.6)" },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT },
  "& .MuiInputLabel-root.Mui-focused": { color: ACCENT },
  "& .MuiSelect-icon": { color: "#94a3b8" },
  "& .MuiFormHelperText-root": { color: "#64748b" },
}));

export const SectionTag = styled(Typography)(() => ({
  fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.10em",
  textTransform: "uppercase", color: ACCENT, marginBottom: 4, marginTop: 2,
}));

export const Sep = () => <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 1.5 }} />;

export const PREVIEW_FONTS = "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Montserrat:wght@400;500;600&display=swap";
export const PHOSPHOR = [
  "https://unpkg.com/@phosphor-icons/web@2.0.3/src/regular/style.css",
  "https://unpkg.com/@phosphor-icons/web@2.0.3/src/fill/style.css",
];

/** Variables, banner rojo y zonas editables: igual que pagehero.css / base.css de la web. */
export const PREVIEW_BASE_CSS = `
.rcc{container-type:inline-size;--red:#d62839;--red-dark:#a3131f;--red-soft:#fdecee;--gold:#f2c140;--cream:#fff8f5;--ink:#2b1a1d;--muted:#7b6a6d;--line:#f0dcdf;--wa:#25d366;font-family:Montserrat,system-ui,sans-serif;font-size:15px;line-height:1.7;color:var(--ink);background:#fff}
.rcc *{box-sizing:border-box}.rcc h1,.rcc h2,.rcc h3,.rcc p,.rcc ul{margin:0;padding:0}.rcc a{color:inherit;text-decoration:none}.rcc li{list-style:none}
.rcc-hero{position:relative;overflow:hidden;isolation:isolate;padding:52px clamp(16px,5.2cqw,100px) 56px;text-align:left;color:var(--ink);background:linear-gradient(120deg,#fff6f6,#ffe9ed)}
.rcc-hero::after{content:'\\273F';position:absolute;z-index:-1;right:9%;top:-75px;font-size:250px;line-height:1;color:rgba(237,120,144,.12);pointer-events:none}
.rcc-crumbs{display:flex;gap:8px;margin-bottom:14px;font-size:12.5px;color:#b8939d}
.rcc-crumbs span:last-child{color:var(--red);font-weight:600}
.rcc-hero h1{font-family:'Playfair Display',Georgia,serif;font-size:clamp(36px,5vw,56px);font-weight:500;line-height:1.15;margin:10px 0;color:var(--ink)}
.rcc-hero p{margin:12px 0 0;max-width:570px;line-height:1.9;font-size:15px;color:var(--muted)}
.rcc-wrap{padding:0 clamp(16px,5.2cqw,100px)}
.rcc-section{padding:64px 0}.rcc-cream{background:var(--cream)}
.rcc-red{background:linear-gradient(120deg,var(--red) 0%,var(--red-dark) 100%);color:#fff}
.rcc-head{text-align:center;max-width:640px;margin:0 auto 36px}
.rcc-eyebrow{display:inline-block;font-size:12px;font-weight:500;letter-spacing:3px;text-transform:uppercase;color:var(--red);margin-bottom:8px}
.rcc-title{font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(32px,4.6vw,46px);font-weight:600;line-height:1.2}
.rcc-zone{position:relative;cursor:pointer;outline-offset:3px}
.rcc-zone:hover{outline:1px dashed var(--gold)}.rcc-zone.is-active{outline:2px solid var(--gold)}
.rcc-zone>.rcc-edit{position:absolute;top:6px;right:6px;z-index:10;width:28px;height:28px;background:var(--gold);color:var(--ink);border:1px solid var(--ink);opacity:.85}
.rcc-zone>.rcc-edit:hover{background:#ffe2a0;opacity:1}
`;

export const lineas = t => String(t || "").split(/\r\n|\r|\n/).map(l => l.trim()).filter(Boolean);

export function EditZone({ id, label, active, onEdit, children, style }) {
  return (
    <div className={"rcc-zone" + (active === id ? " is-active" : "")} style={style} onClick={() => onEdit(id)}>
      {children}
      <IconButton className="rcc-edit" size="small" title={"Editar " + label} aria-label={"Editar " + label}
        onClick={e => { e.stopPropagation(); onEdit(id); }}>
        <EditIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </div>
  );
}

/** Carga de fuentes e iconos + estilos de la vista previa. */
export function PreviewHead({ css }) {
  return (
    <>
      <link rel="stylesheet" href={PREVIEW_FONTS} />
      {PHOSPHOR.map(h => <link key={h} rel="stylesheet" href={h} />)}
      <style>{PREVIEW_BASE_CSS + css}</style>
    </>
  );
}

/** Marco del panel lateral (título + contenido con scroll + botones). */
export function PanelShell({ meta, onClose, onSave, saving, children }) {
  return (
    <>
      <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <Typography sx={{ fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#f97316" }}>
          Editar sección
        </Typography>
        <Typography sx={{ fontSize: "1.05rem", fontWeight: 700, color: "#f1f5f9", lineHeight: 1.2, mt: 0.3 }}>{meta.label}</Typography>
        <Typography sx={{ fontSize: "0.65rem", color: "#64748b" }}>{meta.sub}</Typography>
      </Box>
      <Box sx={{ flex: 1, overflowY: "auto", px: 2.5, py: 2 }}>{children}</Box>
      <Box sx={{ px: 2.5, py: 2, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <Stack direction="row" spacing={1}>
          <Button fullWidth variant="contained" onClick={onSave} disabled={saving}
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
            sx={{ background: "linear-gradient(135deg,#c0392b,#e74c3c)", color: "#fff", fontWeight: 700, borderRadius: 1.5, textTransform: "none" }}>
            Guardar cambios
          </Button>
          <IconButton onClick={onClose} sx={{ border: "1px solid rgba(255,255,255,0.15)", color: "#94a3b8", borderRadius: 1.5, px: 1.5 }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Box>
    </>
  );
}

/** Cabecera de página del admin: título + botones de zona + guardar todo. */
export function PageBar({ titulo, zonas, onZone, onSave, saving }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3, flexWrap: "wrap", gap: 1 }}>
      <Box>
        <Typography sx={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: ACCENT }}>
          Administrador CMS
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: 800, color: "#1e293b" }}>{titulo}</Typography>
        <Typography sx={{ fontSize: "0.78rem", color: "#64748b" }}>
          Así se ve en la web. Haz clic en un bloque o en su lápiz para editarlo.
        </Typography>
      </Box>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        {zonas.map(z => (
          <Button key={z.id} size="small" onClick={() => onZone(z.id)}
            sx={{ fontSize: "0.68rem", textTransform: "none", color: ACCENT, border: `1px solid ${ACCENT}`, borderRadius: 1.5, px: 1.5 }}>
            {z.label}
          </Button>
        ))}
        <Button size="small" variant="contained" onClick={onSave} disabled={saving} startIcon={<SaveIcon sx={{ fontSize: 14 }} />}
          sx={{ fontSize: "0.68rem", textTransform: "none", bgcolor: ACCENT, "&:hover": { bgcolor: "#a93226" } }}>
          Guardar todo
        </Button>
      </Box>
    </Box>
  );
}
