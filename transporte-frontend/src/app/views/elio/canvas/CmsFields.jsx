import { useRef, useState } from "react";
import { Autocomplete, Box, Button, CircularProgress, TextField, Typography } from "@mui/material";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import UploadIcon from "@mui/icons-material/FileUploadOutlined";
import { cmsSubirImagen } from "app/api/elio_cms.api";
import { handleErrorMessages } from "app/components/notify-messages";
import { ELIO } from "./elioTheme";

export const ENLACES = [
  { label: "Inicio", value: "/" },
  { label: "Nosotros", value: "/nosotros" },
  { label: "Nosotros · Gestión integrada", value: "/nosotros#sgi" },
  { label: "Servicios", value: "/servicios" },
  { label: "Servicios · Combustibles", value: "/servicios#combustibles" },
  { label: "Servicios · Carga general", value: "/servicios#carga-general" },
  { label: "Servicios · Escolta", value: "/servicios#escolta" },
  { label: "Servicios · Unidades", value: "/servicios#unidades" },
  { label: "Contacto", value: "/contacto" },
  { label: "Contacto · Formulario de cotización", value: "/contacto#cotizar" },
  { label: "Bolsa de trabajo", value: "/bolsa-trabajo" },
  { label: "Bolsa de trabajo · Postular", value: "/bolsa-trabajo#postular" },
];

export const ICONOS = [
  "truck", "fuel", "container", "warehouse", "shield-check", "badge-check", "calendar-check", "umbrella", "map-pin",
  "route", "map", "phone", "mail", "message-square-text", "file-text", "users", "user-check", "hard-hat", "graduation-cap",
  "clipboard-check", "leaf", "heart-pulse", "award", "gauge", "wrench", "settings", "clock", "check-circle", "flame",
  "droplet", "package", "building-2", "factory", "handshake", "target", "eye", "star", "zap", "navigation", "radio",
  "siren", "car", "briefcase", "send", "facebook", "youtube", "linkedin", "instagram", "globe", "arrow-up-right",
];

const label = { fontSize: 12, fontWeight: 600, color: ELIO.muted, mb: 0.6, display: "block", letterSpacing: ".01em" };

export function FieldLabel({ children }) {
  return <Typography component="span" sx={label}>{children}</Typography>;
}

/** Texto simple o título (Enter = nueva línea, *palabra* = resaltado) */
export function TextRole({ role, onChange, autoFocus }) {
  const isTitle = role.kind === "title";
  return (
    <TextField
      fullWidth size="small" multiline minRows={isTitle ? 2 : 1} maxRows={10}
      value={role.value ?? ""}
      autoFocus={autoFocus}
      onChange={(e) => onChange(e.target.value)}
      helperText={isTitle ? "Enter: nueva línea · *palabra*: resaltada" : undefined}
      inputProps={{ maxLength: 1500 }}
    />
  );
}

export function LinkRole({ role, onChange }) {
  return (
    <Autocomplete
      freeSolo size="small" options={ENLACES}
      getOptionLabel={(o) => (typeof o === "string" ? o : o.value)}
      renderOption={(props, o) => (
        <li {...props} key={o.value}>
          <Box>
            <Typography fontSize={13} fontWeight={600} color={ELIO.ink}>{o.label}</Typography>
            <Typography fontSize={11.5} color={ELIO.muted}>{o.value}</Typography>
          </Box>
        </li>
      )}
      inputValue={role.value ?? ""}
      onInputChange={(_, v, reason) => { if (reason !== "reset" || v) onChange(v); }}
      onChange={(_, v) => onChange(typeof v === "string" ? v : v?.value ?? "")}
      renderInput={(p) => <TextField {...p} placeholder="/contacto#cotizar o https://…" />}
    />
  );
}

export function IconRole({ role, onChange }) {
  return (
    <Autocomplete
      freeSolo size="small" options={ICONOS}
      inputValue={role.value ?? ""}
      onInputChange={(_, v) => onChange(String(v || "").toLowerCase().replace(/[^a-z0-9-]/g, ""))}
      renderInput={(p) => <TextField {...p} helperText="Nombre del ícono (lucide.dev/icons)" />}
    />
  );
}

export function ImageRole({ role, onChange }) {
  const ref = useRef(null);
  const [subiendo, setSubiendo] = useState(false);
  const [preview, setPreview] = useState(role.preview);
  const v = role.value || { src: "", alt: "" };

  const subir = async (file) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) {
      handleErrorMessages("Imagen", "Use una imagen JPG, PNG, WEBP o GIF.", true);
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      handleErrorMessages("Imagen", "La imagen no puede superar 8 MB.", true);
      return;
    }
    setSubiendo(true);
    try {
      const r = await cmsSubirImagen(file);
      setPreview(r.url);
      onChange({ ...v, src: r.src }, r.url);
    } catch (e) {
      handleErrorMessages("No se pudo subir la imagen", e);
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <Box>
      <Box
        onClick={() => ref.current?.click()}
        sx={{
          position: "relative", borderRadius: "10px", overflow: "hidden", cursor: "pointer",
          border: `1px solid ${ELIO.line}`, background: ELIO.soft, aspectRatio: "16 / 9",
          display: "grid", placeItems: "center",
          "&:hover .cms-img-over": { opacity: 1 },
        }}
      >
        {preview || role.preview ? (
          <img src={preview || role.preview} alt="" style={{ width: "100%", height: "100%", objectFit: "contain", background: "#fff" }} />
        ) : (
          <ImageOutlinedIcon sx={{ color: ELIO.muted }} />
        )}
        <Box className="cms-img-over" sx={{
          position: "absolute", inset: 0, display: "grid", placeItems: "center", opacity: subiendo ? 1 : 0,
          background: "rgba(13,44,71,.55)", color: "#fff", transition: "opacity 160ms ease", fontSize: 13, fontWeight: 600,
        }}>
          {subiendo ? <CircularProgress size={22} sx={{ color: "#fff" }} /> : "Cambiar imagen"}
        </Box>
      </Box>
      <input ref={ref} type="file" hidden accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={(e) => { subir(e.target.files?.[0]); e.target.value = ""; }} />
      <Button size="small" startIcon={<UploadIcon />} onClick={() => ref.current?.click()} disabled={subiendo}
        sx={{ mt: 1, textTransform: "none", fontWeight: 600, color: ELIO.blue }}>
        Subir otra imagen
      </Button>
      <TextField
        fullWidth size="small" sx={{ mt: 1 }}
        label="Descripción de la imagen"
        helperText="Para lectores de pantalla y buscadores"
        value={v.alt ?? ""}
        onChange={(e) => onChange({ ...v, alt: e.target.value })}
        inputProps={{ maxLength: 250 }}
      />
    </Box>
  );
}

/** Un elemento editable (texto, botón, imagen…) con todos sus campos */
export function GroupEditor({ group, onRole, focused, innerRef }) {
  const r = group.roles;
  return (
    <Box ref={innerRef} sx={{
      p: 1.5, borderRadius: "12px", border: `1px solid ${focused ? ELIO.blue : ELIO.line}`,
      background: focused ? "rgba(0,98,160,.04)" : "#fff",
      boxShadow: focused ? "0 0 0 3px rgba(0,98,160,.12)" : "none",
      transition: "border-color 160ms ease, box-shadow 160ms ease",
      display: "grid", gap: 1.2,
    }}>
      <FieldLabel>{group.label}</FieldLabel>
      {r.img && <ImageRole role={r.img} onChange={(v, url) => onRole("img", r.img.key, v, url)} />}
      {r.t && <TextRole role={r.t} autoFocus={focused} onChange={(v) => onRole("t", r.t.key, v)} />}
      {r.icon && (<Box><FieldLabel>Ícono</FieldLabel><IconRole role={r.icon} onChange={(v) => onRole("icon", r.icon.key, v)} /></Box>)}
      {r.href && (<Box><FieldLabel>Enlace</FieldLabel><LinkRole role={r.href} onChange={(v) => onRole("href", r.href.key, v)} /></Box>)}
      {r.cap && (
        <TextField size="small" fullWidth label="Leyenda de la foto" value={r.cap.value ?? ""}
          onChange={(e) => onRole("cap", r.cap.key, e.target.value)} inputProps={{ maxLength: 120 }} />
      )}
      {r.vid && (
        <TextField size="small" fullWidth label="Video de YouTube (enlace o código)" value={r.vid.value ?? ""}
          onChange={(e) => onRole("vid", r.vid.key, e.target.value)} />
      )}
    </Box>
  );
}
