import { useRef, useState } from "react";
import { Box, Button, CircularProgress, TextField, Typography } from "@mui/material";
import UploadIcon from "@mui/icons-material/FileUploadOutlined";
import UndoIcon from "@mui/icons-material/UndoOutlined";

import { cmsSubirImagen } from "app/api/elio_cms.api";
import { handleErrorMessages } from "app/components/notify-messages";
import { ELIO } from "./elioTheme";

/*
 * Bloque «Buscadores (Google)» del editor de páginas.
 * - Indicador de largo del título y la descripción (verde / amarillo / rojo).
 * - Vista previa del resultado en Google y de la tarjeta al compartir (WhatsApp, Facebook, LinkedIn).
 * Si un campo queda vacío, la web usa el texto de la plantilla: la vista previa lo muestra igual.
 */

const COLORES = { bien: ELIO.green, mejorar: "#d98a00", mal: ELIO.red };
const ETIQUETAS = { bien: "Bien", mejorar: "Mejorable", mal: "Revisar" };

// Rangos recomendados (caracteres): Google corta el título hacia ~60 y la descripción hacia ~160
const REGLAS = {
  titulo: { min: 30, ideal: [40, 60], max: 70 },
  descripcion: { min: 70, ideal: [120, 160], max: 170 },
};

function evaluar(texto, regla) {
  const n = texto.trim().length;
  if (!n) return { nivel: "mal", msg: "Vacío: se usará el texto de la plantilla." };
  if (n < regla.min) return { nivel: "mal", msg: `Muy corto. Recomendado: ${regla.ideal[0]}–${regla.ideal[1]} caracteres.` };
  if (n < regla.ideal[0]) return { nivel: "mejorar", msg: `Un poco corto. Recomendado: ${regla.ideal[0]}–${regla.ideal[1]} caracteres.` };
  if (n <= regla.ideal[1]) return { nivel: "bien", msg: "Buen largo." };
  return { nivel: "mejorar", msg: "Google podría cortarlo con «…»." };
}

function Medidor({ texto, regla }) {
  const n = texto.trim().length;
  const { nivel, msg } = evaluar(texto, regla);
  const pct = Math.min(100, (n / regla.max) * 100);
  return (
    <Box sx={{ mt: 0.75 }}>
      <Box sx={{ position: "relative", height: 6, borderRadius: 3, background: ELIO.soft2, overflow: "hidden" }}>
        {/* zona ideal marcada en la barra */}
        <Box sx={{ position: "absolute", top: 0, bottom: 0, left: `${(regla.ideal[0] / regla.max) * 100}%`,
          width: `${((regla.ideal[1] - regla.ideal[0]) / regla.max) * 100}%`, background: "rgba(79,174,31,.18)" }} />
        <Box sx={{ position: "absolute", top: 0, bottom: 0, left: 0, width: `${pct}%`, background: COLORES[nivel],
          borderRadius: 3, transition: "width 200ms ease, background-color 200ms ease" }} />
      </Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, mt: 0.5, fontSize: 12, color: ELIO.muted }}>
        <span style={{ color: nivel === "bien" ? ELIO.muted : COLORES[nivel] }}>{msg}</span>
        <span style={{ whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{n}/{regla.max}</span>
      </Box>
    </Box>
  );
}

const cortar = (t, max) => (t.length > max ? `${t.slice(0, max).replace(/\s+\S*$/, "")} …` : t);

function VistaGoogle({ url, titulo, descripcion }) {
  let host = "", migas = [], icono = "";
  try {
    const u = new URL(url);
    host = u.host.replace(/^www\./, "");
    migas = u.pathname.split("/").filter(Boolean);
    icono = `${u.origin}/assets/images/brand/favicon.png`;
  } catch { /* URL no válida: se muestra sin ruta */ }
  return (
    <Box sx={{ p: 1.5, borderRadius: "10px", border: `1px solid ${ELIO.line}`, background: "#fff", fontFamily: "Arial, sans-serif" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.75 }}>
        <Box component="img" src={icono} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }}
          sx={{ width: 26, height: 26, p: "3px", borderRadius: "50%", border: "1px solid #ecedef", background: "#f1f3f4", objectFit: "contain" }} />
        <Box sx={{ minWidth: 0, lineHeight: 1.25 }}>
          <Box sx={{ fontSize: 13, color: "#202124" }}>Transportes Elio S.A.C.</Box>
          <Box sx={{ fontSize: 12, color: "#4d5156", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {[`https://${host}`, ...migas].join(" › ")}
          </Box>
        </Box>
      </Box>
      <Box sx={{ fontSize: 18, lineHeight: 1.3, color: "#1a0dab", mb: 0.5, wordBreak: "break-word" }}>{cortar(titulo, 60)}</Box>
      <Box sx={{ fontSize: 13, lineHeight: 1.55, color: "#4d5156", wordBreak: "break-word" }}>{cortar(descripcion, 158)}</Box>
    </Box>
  );
}

function VistaCompartir({ url, titulo, descripcion, imagen }) {
  let host = "";
  try { host = new URL(url).host.replace(/^www\./, ""); } catch { /* sin dominio */ }
  return (
    <Box sx={{ borderRadius: "10px", overflow: "hidden", border: `1px solid ${ELIO.line}`, background: "#f0f2f5" }}>
      <Box sx={{ aspectRatio: "1200 / 630", background: ELIO.soft2, display: "grid", placeItems: "center" }}>
        {imagen
          ? <Box component="img" src={imagen} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          : <Typography sx={{ fontSize: 12, color: ELIO.muted }}>Sin imagen</Typography>}
      </Box>
      <Box sx={{ px: 1.25, py: 1, fontFamily: "Arial, sans-serif" }}>
        <Box sx={{ fontSize: 11, color: "#65676b", textTransform: "uppercase" }}>{host}</Box>
        <Box sx={{ fontSize: 14, fontWeight: 700, color: "#050505", lineHeight: 1.3, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{titulo}</Box>
        <Box sx={{ fontSize: 12, color: "#65676b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{descripcion}</Box>
      </Box>
    </Box>
  );
}

const subtitulo = { fontSize: 12, fontWeight: 700, color: ELIO.muted, letterSpacing: ".04em", textTransform: "uppercase", mb: 0.75 };

export default function SeoPanel({ seo, setSeo, info, onSave }) {
  const ref = useRef(null);
  const [subiendo, setSubiendo] = useState(false);
  const plantilla = info?.seo_plantilla || {};
  const url = info?.url_publica || info?.web_url || "";

  const titulo = seo.titulo_seo.trim() || plantilla.titulo || "";
  const descripcion = seo.descripcion_seo.trim() || plantilla.descripcion || "";
  const absoluta = (src) => {
    if (!src) return "";
    if (/^https?:\/\//i.test(src)) return src;
    try { return new URL(src.replace(/^\/?/, "/"), url).href; } catch { return src; }
  };
  const imagen = absoluta(seo.og_imagen.trim()) || plantilla.imagen || "";

  const estados = [evaluar(seo.titulo_seo, REGLAS.titulo).nivel, evaluar(seo.descripcion_seo, REGLAS.descripcion).nivel];
  const general = estados.includes("mal") ? "mal" : estados.includes("mejorar") ? "mejorar" : "bien";

  const subir = async (file) => {
    if (!file) return;
    if (!/^image\/(jpeg|png)$/.test(file.type)) {
      handleErrorMessages("Imagen para compartir", "Use JPG o PNG: WhatsApp y Facebook no siempre muestran WEBP.", true);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      handleErrorMessages("Imagen para compartir", "La imagen no puede superar 5 MB.", true);
      return;
    }
    setSubiendo(true);
    try {
      const r = await cmsSubirImagen(file);
      setSeo({ ...seo, og_imagen: r.src });
      if (r.width && r.height && (r.width < 1200 || Math.abs(r.width / r.height - 1.91) > 0.2)) {
        handleErrorMessages("Imagen para compartir",
          `Se subió (${r.width}×${r.height}), pero lo ideal es 1200×630 px para que no se recorte.`, true);
      }
    } catch (e) {
      handleErrorMessages("No se pudo subir la imagen", e);
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <Box sx={{ display: "grid", gap: 1.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, p: 1, borderRadius: "10px", background: ELIO.soft }}>
        <Box sx={{ width: 10, height: 10, borderRadius: "50%", background: COLORES[general], flex: "none" }} />
        <Typography sx={{ fontSize: 13, color: ELIO.text, flex: 1 }}>
          Estado para Google: <b style={{ color: COLORES[general] }}>{ETIQUETAS[general]}</b>
        </Typography>
      </Box>

      <Box>
        <TextField fullWidth size="small" label="Título en Google" value={seo.titulo_seo} inputProps={{ maxLength: REGLAS.titulo.max }}
          placeholder={plantilla.titulo || ""} onChange={(e) => setSeo({ ...seo, titulo_seo: e.target.value })} />
        <Medidor texto={seo.titulo_seo} regla={REGLAS.titulo} />
      </Box>

      <Box>
        <TextField fullWidth size="small" multiline minRows={3} label="Descripción en Google" value={seo.descripcion_seo}
          inputProps={{ maxLength: REGLAS.descripcion.max }} placeholder={plantilla.descripcion || ""}
          onChange={(e) => setSeo({ ...seo, descripcion_seo: e.target.value })} />
        <Medidor texto={seo.descripcion_seo} regla={REGLAS.descripcion} />
      </Box>

      <Box>
        <Typography sx={subtitulo}>Así se verá en Google</Typography>
        <VistaGoogle url={url} titulo={titulo} descripcion={descripcion} />
      </Box>

      <Box>
        <Typography sx={subtitulo}>Al compartir el enlace</Typography>
        <VistaCompartir url={url} titulo={titulo} descripcion={descripcion} imagen={imagen} />
        <input ref={ref} type="file" hidden accept="image/jpeg,image/png"
          onChange={(e) => { subir(e.target.files?.[0]); e.target.value = ""; }} />
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 0.75 }}>
          <Button size="small" startIcon={subiendo ? <CircularProgress size={14} /> : <UploadIcon />} disabled={subiendo}
            onClick={() => ref.current?.click()} sx={{ textTransform: "none", fontWeight: 600, color: ELIO.blue }}>
            Cambiar imagen
          </Button>
          {seo.og_imagen && (
            <Button size="small" startIcon={<UndoIcon />} onClick={() => setSeo({ ...seo, og_imagen: "" })}
              sx={{ textTransform: "none", fontWeight: 600, color: ELIO.muted }}>
              Usar la imagen de la página
            </Button>
          )}
        </Box>
        <Typography sx={{ fontSize: 12, color: ELIO.muted }}>JPG o PNG de 1200×630 px. Es la foto que aparece en WhatsApp, Facebook y LinkedIn.</Typography>
      </Box>

      <Button variant="contained" size="small" onClick={onSave} disableElevation
        sx={{ justifySelf: "start", textTransform: "none", fontWeight: 600, background: ELIO.blue }}>
        Guardar datos de buscadores
      </Button>
    </Box>
  );
}
