import React, { useEffect, useRef, useState } from "react";
import { injectIntl, useIntl } from "react-intl";
import {
  Box, Paper, Typography, Button, IconButton, TextField,
  Chip, Tooltip, CircularProgress, Dialog, DialogTitle, DialogActions,
  Switch, FormControlLabel, Divider,
} from "@mui/material";
import EditIcon          from "@mui/icons-material/Edit";
import SaveIcon          from "@mui/icons-material/Save";
import CloseIcon         from "@mui/icons-material/Close";
import AddIcon           from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PhotoCameraIcon   from "@mui/icons-material/PhotoCamera";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import InfoOutlinedIcon  from "@mui/icons-material/InfoOutlined";

import { listar, actualizar }          from "../../../api/web_about.api";
import {
  listar as listarCaract,
  crear  as crearCaract,
  actualizar as actualizarCaract,
  eliminar   as eliminarCaract,
} from "../../../api/web_about_caracteristica.api";
import { handleErrorMessages, toastSuccess } from "../../../components/notify-messages";
import { WithLoandingPanel } from "../../../utils/withLoandingPanel";
import { authJWTConfig } from "app/authJWTConfig";

const Domain = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;

/* ══════════════════════════════════════════════════════════
   PALETA ROYAL MASAJES
══════════════════════════════════════════════════════════ */
const C = {
  gold:     "#b8860b",
  pink:     "#cc6b8e",
  pinkDk:   "#a0455e",
  dark:     "#2c1a0e",
  cream:    "#fdf8f5",
  muted:    "#888",
  edit:     "#f97316",   // naranja lápiz
};

/* ══════════════════════════════════════════════════════════
   EDIT ZONE — hover muestra lápiz naranja
══════════════════════════════════════════════════════════ */
function EZ({ id, active, onEdit, children, sx = {}, hint = "" }) {
  const isA = active === id;
  return (
    <Box sx={{
      position: "relative",
      outline: isA ? `2px solid ${C.edit}` : "2px solid transparent",
      outlineOffset: 3,
      borderRadius: "8px",
      transition: "outline .15s",
      "&:hover .ez-pencil": { opacity: 1 },
      ...sx,
    }}>
      {children}
      <Tooltip title={hint || "Editar"} placement="top">
        <Box className="ez-pencil"
          onClick={e => { e.stopPropagation(); onEdit(id); }}
          sx={{
            position: "absolute", top: -11, right: -11,
            width: 28, height: 28, borderRadius: "50%",
            bgcolor: isA ? "#ea580c" : C.edit,
            color: "#fff", display: "flex", alignItems: "center",
            justifyContent: "center", cursor: "pointer", zIndex: 20,
            opacity: isA ? 1 : 0, transition: "opacity .15s",
            boxShadow: "0 2px 10px rgba(249,115,22,.5)",
            "&:hover": { transform: "scale(1.15)", bgcolor: "#ea580c" },
          }}>
          <EditIcon sx={{ fontSize: 13 }} />
        </Box>
      </Tooltip>
    </Box>
  );
}

/* ══════════════════════════════════════════════════════════
   CANVAS PREVIEW — réplica fiel del "Sobre Nosotros" real
══════════════════════════════════════════════════════════ */
function CanvasPreview({ about, caract, active, onEdit }) {
  const imgSrc = about._imgPreview
    || (about.url_imagen ? `${Domain}${about.url_imagen}` : null);
  const img2Src = about._img2Preview
    || (about.url_imagen_2 ? `${Domain}${about.url_imagen_2}` : null);

  return (
    <Box sx={{
      background: C.cream, fontFamily: "'Open Sans', sans-serif",
      userSelect: "none", p: "48px 40px",
    }}>
      <Box sx={{
        display: "flex", gap: "56px", alignItems: "center",
        maxWidth: 1100, mx: "auto", flexWrap: "wrap",
      }}>

        {/* ── IZQUIERDA: Video/Imagen ─────────────────────────── */}
        <EZ id="imagen" active={active} onEdit={onEdit} hint="Cambiar imagen"
          sx={{ flex: "0 0 auto", width: { xs: "100%", md: 320 } }}>
          <Box sx={{
            position: "relative", borderRadius: "16px", overflow: "hidden",
            height: 340, bgcolor: "#1a0a05",
            boxShadow: "0 20px 60px rgba(44,26,14,.25)",
          }}>
            {imgSrc ? (
              <Box component="img" src={imgSrc} alt="About"
                sx={{ width: "100%", height: "100%", objectFit: "cover", opacity: .85 }} />
            ) : (
              <Box sx={{ width: "100%", height: "100%", display: "flex",
                alignItems: "center", justifyContent: "center",
                border: "2px dashed rgba(255,255,255,.2)" }}>
                <ImageOutlinedIcon sx={{ fontSize: 48, color: "rgba(255,255,255,.3)" }} />
              </Box>
            )}
            {/* Overlay degradado */}
            <Box sx={{
              position: "absolute", inset: 0,
              background: "linear-gradient(to top, rgba(44,26,14,.7) 0%, transparent 55%)",
            }} />
            {/* Segunda imagen — esquina inferior derecha */}
            {img2Src && (
              <Box sx={{
                position: "absolute", bottom: 0, right: 0,
                width: 120, height: 120, borderRadius: "12px 0 0 0",
                overflow: "hidden", border: "3px solid #fff",
                boxShadow: "0 4px 16px rgba(0,0,0,.3)",
              }}>
                <Box component="img" src={img2Src} alt="About 2"
                  sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </Box>
            )}
            {!img2Src && (
              <Box sx={{
                position: "absolute", bottom: 0, right: 0,
                width: 120, height: 120, borderRadius: "12px 0 0 0",
                border: "2px dashed rgba(255,255,255,.3)",
                display: "flex", flexDirection: "column", alignItems: "center",
                justifyContent: "center", gap: .5,
              }}>
                <ImageOutlinedIcon sx={{ fontSize: 22, color: "rgba(255,255,255,.4)" }} />
                <Typography sx={{ fontSize: "9px", color: "rgba(255,255,255,.4)", textAlign: "center", px: .5 }}>
                  Imagen 2
                </Typography>
              </Box>
            )}
            {/* Play button — solo si mostrar_video está activo */}
            {(about.mostrar_video == 1 || about.mostrar_video === true) && (
              <Box sx={{
                position: "absolute", bottom: 20, left: 20,
                width: 52, height: 52, borderRadius: "50%",
                bgcolor: "rgba(255,255,255,.15)", backdropFilter: "blur(6px)",
                border: "2px solid rgba(255,255,255,.4)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <PlayCircleOutlineIcon sx={{ fontSize: 28, color: "#fff" }} />
              </Box>
            )}
            {/* Badge dorado */}
            <Box sx={{
              position: "absolute", top: 18, right: -1,
              bgcolor: C.gold, color: "#fff",
              fontSize: "9px", fontWeight: 800, letterSpacing: 1.5,
              textTransform: "uppercase", px: 1.5, py: "5px",
              borderRadius: "6px 0 0 6px",
              boxShadow: "0 2px 8px rgba(0,0,0,.3)",
            }}>
              Premium
            </Box>
          </Box>
        </EZ>

        {/* ── DERECHA: Contenido ──────────────────────────────── */}
        <Box sx={{ flex: 1, minWidth: 260 }}>

          {/* Minitítulo */}
          <EZ id="lema_label" active={active} onEdit={onEdit} hint="Editar etiqueta superior" sx={{ display: "inline-block", mb: 1.5 }}>
            <Typography sx={{
              fontSize: "11px", fontWeight: 800, letterSpacing: "3px",
              textTransform: "uppercase", color: C.gold,
            }}>
              {about.lema_label || "SOBRE NOSOTROS"}
            </Typography>
          </EZ>

          {/* Título principal */}
          <EZ id="titulo" active={active} onEdit={onEdit} hint="Editar título" sx={{ mb: 1.5 }}>
            <Typography sx={{
              fontFamily: "'PT Serif', Georgia, serif",
              fontSize: "clamp(26px, 4vw, 40px)", fontWeight: 700,
              color: C.dark, lineHeight: 1.2,
            }}>
              {about.titulo || "Royal Masajes"}
            </Typography>
          </EZ>

          {/* Descripción */}
          <EZ id="descripcion" active={active} onEdit={onEdit} hint="Editar descripción" sx={{ mb: 2 }}>
            <Typography sx={{ fontSize: ".88rem", color: C.muted, lineHeight: 1.8 }}>
              {about.descripcion || "Descripción de la empresa..."}
            </Typography>
          </EZ>

          {/* Características */}
          <EZ id="caracteristicas" active={active} onEdit={onEdit} hint="Editar características"
            sx={{ mb: 2 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: "14px" }}>
              {caract.length === 0 && (
                <Typography sx={{ fontSize: ".8rem", color: "#bbb", fontStyle: "italic" }}>
                  Sin características — agregar abajo
                </Typography>
              )}
              {caract.map((c, i) => (
                <Box key={c.id || i} sx={{
                  display: "flex", gap: "12px", alignItems: "flex-start",
                  flex: "1 1 200px", p: "14px", borderRadius: "12px",
                  bgcolor: "#fff", boxShadow: "0 2px 12px rgba(0,0,0,.06)",
                  border: "1px solid #f5ece8",
                }}>
                  <Box sx={{
                    width: 42, height: 42, borderRadius: "10px", flexShrink: 0,
                    background: `linear-gradient(135deg, ${C.gold}, #8b6508)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    overflow: "hidden",
                  }}>
                    {c._imgPreview || c.url_imagen ? (
                      <Box component="img"
                        src={c._imgPreview || `${Domain}${c.url_imagen}`}
                        sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <Typography sx={{ fontSize: "18px" }}>✦</Typography>
                    )}
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: ".82rem", fontWeight: 700, color: C.dark, mb: .3 }}>
                      {c.titulo || "Característica"}
                    </Typography>
                    <Typography sx={{ fontSize: ".75rem", color: C.muted, lineHeight: 1.5 }}>
                      {c.descripcion || "Descripción..."}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </EZ>

          {/* Texto extendido */}
          {about.texto_extendido && (
            <EZ id="texto_extendido" active={active} onEdit={onEdit} hint="Editar texto adicional" sx={{ mb: 2 }}>
              <Typography sx={{ fontSize: ".86rem", color: C.muted, lineHeight: 1.75 }}>
                {about.texto_extendido}
              </Typography>
            </EZ>
          )}

          {/* Botón CTA */}
          <EZ id="btn" active={active} onEdit={onEdit} hint="Editar botón" sx={{ display: "inline-block" }}>
            <Box sx={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              background: `linear-gradient(135deg, ${C.gold}, #8b6508)`,
              color: "#fff", fontWeight: 800, fontSize: "13px",
              px: "28px", py: "13px", borderRadius: "50px",
              boxShadow: `0 6px 24px rgba(184,134,11,.35)`,
              cursor: "pointer",
            }}>
              {about.btn_texto || "Me interesa"}
            </Box>
          </EZ>

        </Box>
      </Box>
    </Box>
  );
}

/* ══════════════════════════════════════════════════════════
   CAMPO SIMPLE
══════════════════════════════════════════════════════════ */
const FF = ({ label, value, onChange, multiline = false, rows = 3 }) => (
  <Box sx={{ mb: 1.5 }}>
    <Typography sx={{ fontSize: "10px", fontWeight: 800, color: "#475569",
      textTransform: "uppercase", letterSpacing: .5, mb: .5 }}>
      {label}
    </Typography>
    <TextField fullWidth size="small" value={value || ""} multiline={multiline} rows={multiline ? rows : undefined}
      onChange={e => onChange(e.target.value)}
      sx={{
        "& .MuiInputBase-root": { fontSize: ".82rem", bgcolor: "#f8fafc" },
        "& .MuiOutlinedInput-notchedOutline": { borderColor: "#e2e8f0" },
        "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.edit },
      }} />
  </Box>
);

/* ══════════════════════════════════════════════════════════
   UPLOAD IMAGEN SECUNDARIA
══════════════════════════════════════════════════════════ */
function Img2Upload({ about, onChangeAbout, domain, C }) {
  const ref2 = useRef(null);
  const src2 = about._img2Preview || (about.url_imagen_2 ? `${domain}${about.url_imagen_2}` : null);
  return (
    <>
      <input type="file" ref={ref2} accept="image/*" hidden
        onChange={e => {
          const f = e.target.files?.[0];
          if (!f) return;
          onChangeAbout("_img2File", f);
          const reader = new FileReader();
          reader.onload = ev => onChangeAbout("_img2Preview", ev.target.result);
          reader.readAsDataURL(f);
        }} />
      <Box onClick={() => ref2.current?.click()}
        sx={{ border: `2px dashed ${src2 ? C.edit : "#cbd5e1"}`, borderRadius: "12px",
          height: 110, display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", overflow: "hidden", position: "relative",
          "&:hover": { borderColor: C.edit } }}>
        {src2 ? (
          <Box component="img" src={src2}
            sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Box sx={{ textAlign: "center", color: "#94a3b8" }}>
            <ImageOutlinedIcon sx={{ fontSize: 32, opacity: .4 }} />
            <Typography sx={{ fontSize: ".7rem", mt: .5 }}>Clic para subir imagen 2</Typography>
          </Box>
        )}
        <Box sx={{ position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,.35)",
          display: "flex", alignItems: "center", justifyContent: "center",
          opacity: 0, transition: ".2s", "&:hover": { opacity: 1 } }}>
          <PhotoCameraIcon sx={{ color: "#fff", fontSize: 24 }} />
        </Box>
      </Box>
      {src2 && (
        <Button size="small" startIcon={<DeleteOutlineIcon sx={{ fontSize: 13 }} />}
          onClick={() => { onChangeAbout("_img2Preview", null); onChangeAbout("_img2File", null); }}
          sx={{ mt: .5, color: "#ef4444", textTransform: "none", fontSize: ".75rem" }}>
          Quitar imagen 2
        </Button>
      )}
    </>
  );
}

/* ══════════════════════════════════════════════════════════
   PANEL EDITOR DERECHO
══════════════════════════════════════════════════════════ */
function EditPanel({ zone, about, caract, onChangeAbout, onChangeCaract, onSaveAbout, onSaveCaract, saving }) {
  const imgRef  = useRef(null);
  const charRef = useRef(null);

  const imgSrc = about._imgPreview
    || (about.url_imagen ? `${Domain}${about.url_imagen}` : null);

  const TITLES = {
    imagen:         "🖼️  Imagen / Video",
    lema_label:     "🏷️  Etiqueta superior",
    titulo:         "✏️  Título principal",
    descripcion:    "📝  Descripción",
    texto_extendido:"📄  Texto adicional",
    btn:            "🔘  Botón CTA",
    caracteristicas:"✦  Características",
  };

  const isAboutZone = ["lema_label","titulo","descripcion","texto_extendido","btn","imagen"].includes(zone);
  const handleSave = isAboutZone ? onSaveAbout : onSaveCaract;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Header */}
      <Box sx={{ px: 2.5, py: 1.5, borderBottom: "1px solid #f1f5f9",
        display: "flex", alignItems: "center", gap: 1, bgcolor: "#fafbfc",
        position: "sticky", top: 0, zIndex: 10 }}>
        <Box sx={{ width: 28, height: 28, borderRadius: "8px", bgcolor: "#fff7ed",
          display: "flex", alignItems: "center", justifyContent: "center" }}>
          <EditIcon sx={{ fontSize: 14, color: C.edit }} />
        </Box>
        <Typography sx={{ fontWeight: 800, fontSize: ".85rem", flex: 1, color: "#0f172a" }}>
          {TITLES[zone] || zone}
        </Typography>
      </Box>

      {/* Body */}
      <Box sx={{ flex: 1, overflowY: "auto", px: 2.5, py: 2 }}>

        {/* ── Imagen ── */}
        {zone === "imagen" && (
          <>
            {/* — Imagen principal — */}
            <Typography sx={{ fontSize: "10px", fontWeight: 800, color: "#475569",
              textTransform: "uppercase", letterSpacing: .5, mb: .8 }}>
              Imagen principal (fondo)
            </Typography>
            <input type="file" ref={imgRef} accept="image/*" hidden
              onChange={e => {
                const f = e.target.files?.[0];
                if (!f) return;
                onChangeAbout("_imgFile", f);
                const reader = new FileReader();
                reader.onload = ev => onChangeAbout("_imgPreview", ev.target.result);
                reader.readAsDataURL(f);
              }} />
            <Box onClick={() => imgRef.current?.click()}
              sx={{ border: `2px dashed ${imgSrc ? C.edit : "#cbd5e1"}`, borderRadius: "12px",
                height: 140, display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", overflow: "hidden", position: "relative",
                "&:hover": { borderColor: C.edit } }}>
              {imgSrc ? (
                <Box component="img" src={imgSrc}
                  sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <Box sx={{ textAlign: "center", color: "#94a3b8" }}>
                  <ImageOutlinedIcon sx={{ fontSize: 36, opacity: .4 }} />
                  <Typography sx={{ fontSize: ".7rem", mt: .5 }}>Clic para subir imagen</Typography>
                </Box>
              )}
              <Box sx={{ position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,.35)",
                display: "flex", alignItems: "center", justifyContent: "center",
                opacity: 0, transition: ".2s", "&:hover": { opacity: 1 } }}>
                <PhotoCameraIcon sx={{ color: "#fff", fontSize: 28 }} />
              </Box>
            </Box>
            {imgSrc && (
              <Button size="small" startIcon={<DeleteOutlineIcon sx={{ fontSize: 13 }} />}
                onClick={() => { onChangeAbout("_imgPreview", null); onChangeAbout("_imgFile", null); }}
                sx={{ mt: .5, color: "#ef4444", textTransform: "none", fontSize: ".75rem" }}>
                Quitar imagen
              </Button>
            )}

            {/* — Imagen secundaria (esquina inferior derecha) — */}
            <Divider sx={{ my: 2 }} />
            <Typography sx={{ fontSize: "10px", fontWeight: 800, color: "#475569",
              textTransform: "uppercase", letterSpacing: .5, mb: .8 }}>
              Imagen secundaria (esquina)
            </Typography>
            <Typography sx={{ fontSize: ".7rem", color: "#94a3b8", mb: 1, lineHeight: 1.4 }}>
              Aparece en la esquina inferior derecha superpuesta sobre la imagen principal.
            </Typography>
            <Img2Upload about={about} onChangeAbout={onChangeAbout} domain={Domain} C={C} />

            {/* ── Toggle video ── */}
            <Divider sx={{ my: 2 }} />
            <Box sx={{ bgcolor: "#f8fafc", borderRadius: "12px", p: 1.5, border: "1px solid #e2e8f0" }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={!!(about.mostrar_video == 1 || about.mostrar_video === true)}
                    onChange={e => onChangeAbout("mostrar_video", e.target.checked ? 1 : 0)}
                    size="small"
                    sx={{
                      "& .MuiSwitch-switchBase.Mui-checked": { color: C.edit },
                      "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: C.edit },
                    }}
                  />
                }
                label={
                  <Typography sx={{ fontSize: ".82rem", fontWeight: 700, color: "#0f172a" }}>
                    Mostrar botón de video
                  </Typography>
                }
              />
              <Typography sx={{ fontSize: ".72rem", color: "#64748b", mt: .5, lineHeight: 1.4 }}>
                Activa para mostrar el botón ▶ play sobre la imagen. Cuando esté apagado,
                la imagen se muestra sola sin ningún ícono de video.
              </Typography>

              {/* URL del video — solo cuando toggle ON */}
              {(about.mostrar_video == 1 || about.mostrar_video === true) && (
                <Box sx={{ mt: 1.5 }}>
                  <Typography sx={{ fontSize: "10px", fontWeight: 800, color: "#475569",
                    textTransform: "uppercase", letterSpacing: .5, mb: .5 }}>
                    URL del video (YouTube, Vimeo…)
                  </Typography>
                  <TextField
                    fullWidth size="small"
                    placeholder="https://www.youtube.com/embed/xxx"
                    value={about.url_video || ""}
                    onChange={e => onChangeAbout("url_video", e.target.value)}
                    sx={{
                      "& .MuiInputBase-root": { fontSize: ".8rem", bgcolor: "#fff" },
                      "& .MuiOutlinedInput-notchedOutline": { borderColor: "#e2e8f0" },
                      "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.edit },
                    }}
                  />
                  <Typography sx={{ fontSize: ".7rem", color: "#94a3b8", mt: .4 }}>
                    Ej: https://www.youtube.com/embed/dQw4w9WgXcQ
                  </Typography>
                </Box>
              )}
            </Box>
          </>
        )}

        {/* ── Etiqueta ── */}
        {zone === "lema_label" && (
          <FF label="Etiqueta (ej: SOBRE NOSOTROS)" value={about.lema_label}
            onChange={v => onChangeAbout("lema_label", v)} />
        )}

        {/* ── Título ── */}
        {zone === "titulo" && (
          <FF label="Título principal" value={about.titulo}
            onChange={v => onChangeAbout("titulo", v)} />
        )}

        {/* ── Descripción ── */}
        {zone === "descripcion" && (
          <FF label="Descripción" value={about.descripcion}
            onChange={v => onChangeAbout("descripcion", v)} multiline rows={5} />
        )}

        {/* ── Texto extendido ── */}
        {zone === "texto_extendido" && (
          <FF label="Texto adicional (párrafo extra)" value={about.texto_extendido}
            onChange={v => onChangeAbout("texto_extendido", v)} multiline rows={4} />
        )}

        {/* ── Botón CTA ── */}
        {zone === "btn" && (
          <>
            <FF label="Texto del botón" value={about.btn_texto}
              onChange={v => onChangeAbout("btn_texto", v)} />
            <FF label="URL del botón" value={about.btn_url}
              onChange={v => onChangeAbout("btn_url", v)} />
          </>
        )}

        {/* ── Características ── */}
        {zone === "caracteristicas" && (
          <CaractEditor items={caract} onChangeCaract={onChangeCaract} fileRef={charRef} />
        )}

      </Box>

      {/* Footer guardar */}
      <Box sx={{ px: 2.5, py: 1.5, borderTop: "1px solid #f1f5f9" }}>
        <Button variant="contained" fullWidth startIcon={<SaveIcon sx={{ fontSize: 15 }} />}
          onClick={handleSave} disabled={saving}
          sx={{ textTransform: "none", fontWeight: 800, fontSize: ".85rem",
            bgcolor: C.gold, borderRadius: "10px", py: 1.1,
            boxShadow: `0 4px 16px rgba(184,134,11,.35)`,
            "&:hover": { bgcolor: "#8b6508" } }}>
          {saving ? "Guardando…" : "Guardar cambios"}
        </Button>
      </Box>
    </Box>
  );
}

/* ══════════════════════════════════════════════════════════
   EDITOR DE CARACTERÍSTICAS (dentro del panel)
══════════════════════════════════════════════════════════ */
function CaractEditor({ items, onChangeCaract }) {
  return (
    <Box>
      <Typography sx={{ fontSize: "10px", color: "#64748b", mb: 1.5, lineHeight: 1.5 }}>
        Gestiona los íconos / tarjetas de características que aparecen en la sección.
      </Typography>
      {items.map((c, i) => (
        <CaractItem key={c.id || i} item={c} index={i} onChangeCaract={onChangeCaract} />
      ))}
      <Button size="small" startIcon={<AddIcon sx={{ fontSize: 14 }} />}
        onClick={() => onChangeCaract("add", null)}
        sx={{ textTransform: "none", fontSize: ".78rem", color: C.edit, mt: 1 }}>
        Agregar característica
      </Button>
    </Box>
  );
}

function CaractItem({ item, index, onChangeCaract }) {
  const fileRef = useRef(null);
  const imgSrc  = item._imgPreview || (item.url_imagen ? `${Domain}${item.url_imagen}` : null);

  return (
    <Box sx={{ mb: 2, p: 1.5, bgcolor: "#f8fafc", borderRadius: "12px",
      border: "1px solid #e2e8f0" }}>
      <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
        {/* Mini imagen */}
        <Box onClick={() => fileRef.current?.click()}
          sx={{ width: 52, height: 52, borderRadius: "10px", flexShrink: 0,
            border: `2px dashed ${imgSrc ? C.edit : "#cbd5e1"}`, overflow: "hidden",
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            bgcolor: "#fff", "&:hover": { borderColor: C.edit } }}>
          {imgSrc ? (
            <Box component="img" src={imgSrc} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <ImageOutlinedIcon sx={{ fontSize: 22, color: "#cbd5e1" }} />
          )}
        </Box>
        <input type="file" hidden ref={fileRef} accept="image/*"
          onChange={e => {
            const f = e.target.files?.[0];
            if (!f) return;
            onChangeCaract("img", { index, file: f });
          }} />

        {/* Campos */}
        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: .8 }}>
          <TextField size="small" placeholder="Título" value={item.titulo || ""}
            onChange={e => onChangeCaract("field", { index, key: "titulo", val: e.target.value })}
            sx={{ "& .MuiInputBase-root": { fontSize: ".8rem" } }} />
          <TextField size="small" placeholder="Descripción" value={item.descripcion || ""}
            multiline rows={2}
            onChange={e => onChangeCaract("field", { index, key: "descripcion", val: e.target.value })}
            sx={{ "& .MuiInputBase-root": { fontSize: ".78rem" } }} />
        </Box>

        {/* Eliminar */}
        <IconButton size="small" onClick={() => onChangeCaract("remove", { index })}
          sx={{ color: "#ef4444", flexShrink: 0 }}>
          <DeleteOutlineIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </Box>
    </Box>
  );
}

/* ══════════════════════════════════════════════════════════
   PÁGINA PRINCIPAL
══════════════════════════════════════════════════════════ */
const AboutIndexPage = (props) => {
  const { setLoading } = props;
  const intl = useIntl();

  const [aboutData,  setAboutData]  = useState(null);      // registro principal
  const [caractData, setCaractData] = useState([]);         // características
  const [aboutDraft, setAboutDraft] = useState({});         // cambios sin guardar
  const [caractDraft,setCaractDraft]= useState(null);       // null = sin cambios
  const [activeZone, setActiveZone] = useState(null);
  const [saving,     setSaving]     = useState(false);
  const [delTarget,  setDelTarget]  = useState(null);
  const panelRef = useRef(null);

  /* Merged about */
  const about  = { ...(aboutData || {}), ...aboutDraft };
  /* Merged caract */
  const caract = caractDraft ?? caractData;

  /* ── Carga inicial ── */
  const load = async () => {
    setLoading(true);
    try {
      const [abouts, caracts] = await Promise.all([listar(), listarCaract()]);
      const ab = Array.isArray(abouts)  ? abouts[0]  : abouts;
      const ca = Array.isArray(caracts) ? caracts     : [caracts];
      setAboutData(ab  || {});
      setCaractData(ca || []);
    } catch (err) {
      handleErrorMessages(intl.formatMessage({ id: "COMMON.ACTION.TITULO.ALERTA" }), err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  /* ── Manejador de cambios about ── */
  const handleChangeAbout = (field, val) =>
    setAboutDraft(p => ({ ...p, [field]: val }));

  /* ── Manejador de cambios características ── */
  const handleChangeCaract = (action, payload) => {
    const base = caractDraft ?? [...caractData];
    if (action === "add") {
      setCaractDraft([...base, { titulo: "", descripcion: "", _new: true }]);
    } else if (action === "remove") {
      const updated = [...base];
      updated.splice(payload.index, 1);
      setCaractDraft(updated);
    } else if (action === "field") {
      const updated = base.map((c, i) =>
        i === payload.index ? { ...c, [payload.key]: payload.val } : c
      );
      setCaractDraft(updated);
    } else if (action === "img") {
      const updated = base.map((c, i) => {
        if (i !== payload.index) return c;
        const reader = new FileReader();
        reader.onload = ev => {
          setCaractDraft(prev => (prev ?? base).map((x, xi) =>
            xi === payload.index ? { ...x, _imgPreview: ev.target.result } : x
          ));
        };
        reader.readAsDataURL(payload.file);
        return { ...c, _imgFile: payload.file };
      });
      setCaractDraft(updated);
    }
  };

  /* ── Guardar about ── */
  const handleSaveAbout = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("id_about",        aboutData?.id_about || 1);
      fd.append("titulo",          about.titulo        || "");
      fd.append("lema_label",      about.lema_label    || "");
      fd.append("subtitulo",       about.lema_label    || about.subtitulo || "");
      fd.append("descripcion",     about.descripcion   || "");
      fd.append("texto_extendido", about.texto_extendido || "");
      fd.append("btn_texto",       about.btn_texto     || "");
      fd.append("btn_url",         about.btn_url       || "");
      fd.append("url_video",       about.url_video     || "");
      fd.append("mostrar_video",   (about.mostrar_video == 1 || about.mostrar_video === true) ? "1" : "0");
      fd.append("Activo",          "S");
      if (about._imgFile)  fd.append("image",  about._imgFile);
      if (about._img2File) fd.append("image2", about._img2File);

      await actualizar(fd);
      toastSuccess("Sección 'Sobre Nosotros' actualizada ✓");
      setAboutDraft({});
      load();
    } catch (err) {
      handleErrorMessages(intl.formatMessage({ id: "COMMON.ACTION.TITULO.ALERTA" }), err);
    } finally {
      setSaving(false);
    }
  };

  /* ── Guardar características ── */
  const handleSaveCaract = async () => {
    if (!caractDraft) { toastSuccess("Sin cambios en características"); return; }
    setSaving(true);
    try {
      for (const c of caractDraft) {
        const fd = new FormData();
        if (c._new) {
          fd.append("titulo",      c.titulo      || "");
          fd.append("descripcion", c.descripcion || "");
          if (c._imgFile) fd.append("image", c._imgFile);
          await crearCaract(fd);
        } else if (c.id) {
          fd.append("id",          c.id);
          fd.append("titulo",      c.titulo      || "");
          fd.append("descripcion", c.descripcion || "");
          if (c._imgFile) fd.append("image", c._imgFile);
          await actualizarCaract(fd);
        }
      }
      // Eliminar los que se quitaron
      const removedIds = caractData
        .filter(old => !caractDraft.some(n => n.id === old.id))
        .map(x => x.id);
      for (const id of removedIds) {
        await eliminarCaract({ id });
      }

      toastSuccess("Características actualizadas ✓");
      setCaractDraft(null);
      load();
    } catch (err) {
      handleErrorMessages(intl.formatMessage({ id: "COMMON.ACTION.TITULO.ALERTA" }), err);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (zone) => {
    setActiveZone(p => p === zone ? null : zone);
    setTimeout(() => { panelRef.current?.scrollTo({ top: 0, behavior: "smooth" }); }, 60);
  };

  const hasDraft = Object.keys(aboutDraft).length > 0 || caractDraft !== null;

  /* ═══════════════════════════════════════════════════════ */
  return (
    <Box sx={{ p: 2, minHeight: "100vh", bgcolor: "#f0f4f8" }}>

      {/* ── Toolbar ── */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2,
        bgcolor: "#0f172a", borderRadius: "12px", px: 2.5, py: 1.2 }}>
        <InfoOutlinedIcon sx={{ color: C.pink, fontSize: 20 }} />
        <Box flex={1}>
          <Typography sx={{ fontWeight: 800, fontSize: ".9rem", color: "#f1f5f9", lineHeight: 1 }}>
            Editor de "Sobre Nosotros" — Canvas
          </Typography>
          <Typography sx={{ fontSize: ".65rem", color: "#64748b" }}>
            Haz clic en ✏️ sobre cualquier elemento para editarlo en tiempo real
          </Typography>
        </Box>
        <Chip label="Tiempo real" size="small"
          sx={{ bgcolor: "rgba(204,107,142,.15)", color: C.pink, fontSize: ".65rem", height: 22 }} />
        {hasDraft && (
          <Button size="small" variant="outlined"
            onClick={() => { setAboutDraft({}); setCaractDraft(null); }}
            sx={{ textTransform: "none", fontSize: ".75rem", color: "#94a3b8",
              borderColor: "#334155", borderRadius: "8px" }}>
            Descartar
          </Button>
        )}
      </Box>

      {/* ── Body: canvas + panel ── */}
      <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>

        {/* Canvas */}
        <Box sx={{ flex: 1 }} onClick={() => activeZone && setActiveZone(null)}>
          <Paper elevation={0} sx={{ borderRadius: "12px", overflow: "hidden",
            border: "1px solid #e2e8f0", boxShadow: "0 4px 20px rgba(0,0,0,.08)" }}>
            {aboutData !== null ? (
              <CanvasPreview
                about={about}
                caract={caract}
                active={activeZone}
                onEdit={handleEdit}
              />
            ) : (
              <Box sx={{ p: 6, textAlign: "center" }}>
                <CircularProgress size={28} sx={{ color: C.gold }} />
              </Box>
            )}
          </Paper>

          {/* Leyenda de zonas */}
          <Box sx={{ mt: 1.5, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            {[
              { label: "🖼️ Imagen",          zone: "imagen" },
              { label: "🏷️ Etiqueta",         zone: "lema_label" },
              { label: "✏️ Título",            zone: "titulo" },
              { label: "📝 Descripción",       zone: "descripcion" },
              { label: "✦ Características",    zone: "caracteristicas" },
              { label: "📄 Texto adicional",   zone: "texto_extendido" },
              { label: "🔘 Botón CTA",         zone: "btn" },
            ].map(({ label, zone }) => (
              <Box key={zone} onClick={() => handleEdit(zone)}
                sx={{ display: "flex", alignItems: "center", gap: .6,
                  cursor: "pointer", px: 1.2, py: .5, borderRadius: "8px",
                  bgcolor: activeZone === zone ? "#fff7ed" : "#fff",
                  border: `1px solid ${activeZone === zone ? C.edit : "#e2e8f0"}`,
                  "&:hover": { borderColor: C.edit } }}>
                <Typography sx={{ fontSize: ".72rem",
                  fontWeight: activeZone === zone ? 700 : 400,
                  color: activeZone === zone ? C.edit : "#64748b" }}>
                  {label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Panel editor derecho */}
        {activeZone && (
          <Box ref={panelRef} sx={{
            width: 360, flexShrink: 0,
            bgcolor: "#fff", borderRadius: "12px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 4px 20px rgba(0,0,0,.08)",
            maxHeight: "80vh", overflowY: "auto",
            position: "sticky", top: 16,
          }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end",
              px: 1.5, pt: 1 }}>
              <IconButton size="small" onClick={() => setActiveZone(null)}
                sx={{ color: "#94a3b8" }}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
            <EditPanel
              zone={activeZone}
              about={about}
              caract={caract}
              onChangeAbout={handleChangeAbout}
              onChangeCaract={handleChangeCaract}
              onSaveAbout={handleSaveAbout}
              onSaveCaract={handleSaveCaract}
              saving={saving}
            />
          </Box>
        )}
      </Box>

      {/* Diálogo confirmar eliminar */}
      <Dialog open={Boolean(delTarget)} onClose={() => setDelTarget(null)}>
        <DialogTitle>¿Eliminar característica?</DialogTitle>
        <DialogActions>
          <Button onClick={() => setDelTarget(null)}>Cancelar</Button>
          <Button color="error" onClick={async () => {
            await eliminarCaract({ id: delTarget.id });
            setDelTarget(null);
            load();
          }}>
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default injectIntl(WithLoandingPanel(AboutIndexPage));
