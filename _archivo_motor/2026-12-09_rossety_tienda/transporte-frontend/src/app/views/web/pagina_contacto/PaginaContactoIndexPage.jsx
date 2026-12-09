import React, { useState, useEffect } from "react";
import {
  Box, Typography, Button, IconButton, TextField, CircularProgress, Stack, Divider, MenuItem,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import SaveIcon  from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon  from "@mui/icons-material/Edit";

import { obtener, actualizar } from "../../../api/web_pagina_contacto.api";
import { toastSuccess, handleErrorMessages } from "../../../components/notify-messages";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";

const ACCENT = "#c0392b";

// Mismos valores por defecto que app/Support/RossetyContacto.php (el backend ya los devuelve mezclados).
const ICONOS = [
  ["ph-whatsapp-logo", "WhatsApp"], ["ph-phone", "Teléfono"], ["ph-map-pin", "Ubicación"], ["ph-clock", "Reloj"],
  ["ph-envelope-simple", "Correo"], ["ph-storefront", "Tienda"], ["ph-truck", "Delivery"], ["ph-gift", "Regalo"],
  ["ph-heart", "Corazón"], ["ph-info", "Información"], ["ph-chat-circle-dots", "Chat"], ["ph-credit-card", "Pagos"],
];

const ZONAS = [
  { id: "hero", label: "Encabezado", sub: "Migas de pan, título y subtítulo" },
  { id: "tarjetas", label: "Tarjetas de contacto", sub: "WhatsApp, teléfono, dirección, horario…" },
  { id: "formulario", label: "Formulario", sub: "Textos, motivos y mensaje de WhatsApp" },
  { id: "mapa", label: "Mapa", sub: "Mapa de Google Maps" },
  { id: "reclamos", label: "Libro de reclamaciones", sub: "Datos del proveedor que se muestran en la hoja de reclamación" },
];

const DarkField = styled(TextField)(() => ({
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

const SectionTag = styled(Typography)(() => ({
  fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.10em",
  textTransform: "uppercase", color: ACCENT, marginBottom: 4, marginTop: 2,
}));

const Sep = () => <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 1.5 }} />;

// ─── Vista previa: réplica de /contacto (resources/views/web/rossety/contacto.blade.php) ──
const PREVIEW_FONTS = "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Montserrat:wght@400;500;600&display=swap";
const PREVIEW_CSS = `
.rcc{container-type:inline-size;--red:#d62839;--red-dark:#a3131f;--red-soft:#fdecee;--gold:#f2c140;--cream:#fff8f5;--ink:#2b1a1d;--muted:#7b6a6d;--line:#f0dcdf;--wa:#25d366;font-family:Montserrat,system-ui,sans-serif;font-size:15px;line-height:1.7;color:var(--ink);background:#fff}
.rcc *{box-sizing:border-box}.rcc h1,.rcc h2,.rcc h3,.rcc p{margin:0}.rcc a{color:inherit;text-decoration:none}
.rcc-hero{position:relative;overflow:hidden;isolation:isolate;padding:52px clamp(16px,5.2cqw,100px) 56px;text-align:left;color:var(--ink);background:linear-gradient(120deg,#fff6f6,#ffe9ed)}
.rcc-hero::after{content:'\\273F';position:absolute;z-index:-1;right:9%;top:-75px;font-size:250px;line-height:1;color:rgba(237,120,144,.12);pointer-events:none}
.rcc-crumbs{display:flex;gap:8px;margin-bottom:14px;font-size:12.5px;color:#b8939d}
.rcc-crumbs span:last-child{color:var(--red);font-weight:600}
.rcc-hero h1{font-family:'Playfair Display',Georgia,serif;font-size:clamp(36px,5vw,56px);font-weight:500;line-height:1.15;margin:10px 0;color:var(--ink)}
.rcc-hero p{margin:12px 0 0;max-width:570px;line-height:1.9;font-size:15px;color:var(--muted)}
.rcc-wrap{padding:0 clamp(16px,5.2cqw,100px)}
.rcc-section{padding:64px 0 24px}
.rcc-contact{display:grid;grid-template-columns:1fr 1.2fr;gap:40px;align-items:start}
.rcc-cards{display:grid;gap:16px}
.rcc-info{display:flex;gap:16px;align-items:flex-start;background:#fff;border:1.5px solid var(--line);border-radius:18px;padding:20px}
.rcc-info__icon{flex:none;width:52px;height:52px;border-radius:14px;background:var(--red-soft);color:var(--red);display:flex;align-items:center;justify-content:center;font-size:26px}
.rcc-info h3{font-size:15px;font-weight:600}.rcc-info p{color:var(--muted);font-size:14px}
.rcc-form{background:#fff;border-radius:24px;padding:32px;box-shadow:0 18px 48px rgba(163,19,31,.18);border:1.5px solid var(--line)}
.rcc-form h2{font-family:'Cormorant Garamond',Georgia,serif;font-size:34px;font-weight:600;margin-bottom:4px}
.rcc-form__sub{color:var(--muted);margin-bottom:22px;font-size:14px}
.rcc-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.rcc-field{display:flex;flex-direction:column;gap:6px}.rcc-full{grid-column:1/-1}
.rcc-label{font-size:13px;font-weight:600}
.rcc-control{border-radius:12px;border:1.5px solid var(--line);padding:12px 14px;font-size:14px;background:var(--cream);color:#9a8a8d;min-height:46px}
.rcc-area{min-height:130px}
.rcc-btn{margin-top:18px;display:flex;align-items:center;justify-content:center;gap:8px;padding:14px;border-radius:999px;background:var(--wa);color:#fff;font-weight:600}
.rcc-hint{font-size:12.5px;color:var(--muted);margin-top:10px}
.rcc-map{margin-top:40px;border-radius:24px;overflow:hidden;border:1.5px solid var(--line);height:380px;background:var(--cream);display:flex;align-items:center;justify-content:center;color:var(--muted)}
.rcc-map iframe{width:100%;height:100%;border:0;pointer-events:none}
.rcc-zone{position:relative;cursor:pointer;outline-offset:3px}
.rcc-zone:hover{outline:1px dashed var(--gold)}.rcc-zone.is-active{outline:2px solid var(--gold)}
.rcc-zone>.rcc-edit{position:absolute;top:6px;right:6px;z-index:10;width:28px;height:28px;background:var(--gold);color:var(--ink);border:1px solid var(--ink);opacity:.85}
.rcc-zone>.rcc-edit:hover{background:#ffe2a0;opacity:1}
@container(max-width:900px){.rcc-contact{grid-template-columns:1fr}.rcc-grid{grid-template-columns:1fr}}
`;

function EditZone({ id, active, onEdit, children, style }) {
  const label = ZONAS.find(z => z.id === id)?.label || id;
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

const lineas = t => String(t || "").split(/\r\n|\r|\n/).map(l => l.trim()).filter(Boolean);

function ContactoCanvas({ cfg, redes, active, onEdit }) {
  const { hero, form, mapa, cards } = cfg;
  const iframeOk = String(mapa.src || "").trim() !== "";
  return (
    <div className="rcc">
      <link rel="stylesheet" href={PREVIEW_FONTS} />
      <link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.0.3/src/fill/style.css" />
      <style>{PREVIEW_CSS}</style>

      <EditZone id="hero" active={active} onEdit={onEdit}>
        <section className="rcc-hero">
          <div className="rcc-crumbs"><span>Inicio</span><span>/</span><span>{hero.crumb}</span></div>
          <h1>{hero.titulo}</h1>
          <p>{hero.subtitulo}</p>
        </section>
      </EditZone>

      <section className="rcc-section">
        <div className="rcc-wrap rcc-contact">
          <EditZone id="tarjetas" active={active} onEdit={onEdit}>
            <div className="rcc-cards">
              {cards.map((c, i) => (
                <div className="rcc-info" key={i}>
                  <div className="rcc-info__icon"><i className={"ph-fill " + (c.icono || "ph-info")} /></div>
                  <div>
                    <h3>{c.titulo}</h3>
                    <p>{lineas(c.texto).map((l, j) => <React.Fragment key={j}>{j > 0 && <br />}{l}</React.Fragment>)}</p>
                  </div>
                </div>
              ))}
              {redes.length > 0 && (
                <div className="rcc-info">
                  <div className="rcc-info__icon"><i className="ph-fill ph-share-network" /></div>
                  <div>
                    <h3>{cfg.redes_titulo}</h3>
                    <p>{redes.map(r => r.etiqueta || r.tipo).join(" · ")}</p>
                  </div>
                </div>
              )}
            </div>
          </EditZone>

          <EditZone id="formulario" active={active} onEdit={onEdit}>
            <div className="rcc-form">
              <h2>{form.titulo}</h2>
              <p className="rcc-form__sub">{form.subtitulo}</p>
              <div className="rcc-grid">
                <div className="rcc-field"><span className="rcc-label">{form.label_nombre}</span><div className="rcc-control">{form.ph_nombre}</div></div>
                <div className="rcc-field"><span className="rcc-label">{form.label_email}</span><div className="rcc-control">{form.ph_email}</div></div>
                <div className="rcc-field"><span className="rcc-label">{form.label_telefono}</span><div className="rcc-control">{form.ph_telefono}</div></div>
                <div className="rcc-field"><span className="rcc-label">{form.label_motivo}</span><div className="rcc-control">{form.motivos[0] || ""}</div></div>
                <div className="rcc-field"><span className="rcc-label">{form.label_fecha}</span><div className="rcc-control">dd/mm/aaaa</div></div>
                <div className="rcc-field rcc-full"><span className="rcc-label">{form.label_mensaje}</span><div className="rcc-control rcc-area">{form.ph_mensaje}</div></div>
              </div>
              <div className="rcc-btn"><i className="ph-fill ph-paper-plane-tilt" />{form.boton}</div>
              <p className="rcc-hint">{form.hint}</p>
            </div>
          </EditZone>
        </div>

        <div className="rcc-wrap">
          <EditZone id="mapa" active={active} onEdit={onEdit}>
            <div className="rcc-map">
              {iframeOk ? <iframe title={mapa.titulo} src={mapa.src} loading="lazy" /> : "Sin mapa configurado"}
            </div>
          </EditZone>
        </div>

        <div className="rcc-wrap" style={{ marginTop: 40 }}>
          <EditZone id="reclamos" active={active} onEdit={onEdit}>
            <div className="rcc-info" style={{ display: "block" }}>
              <h3>Libro de Reclamaciones · datos del proveedor</h3>
              <p>
                {cfg.reclamos.razon_social}
                {cfg.reclamos.ruc ? ` · RUC ${cfg.reclamos.ruc}` : ""}
                {cfg.reclamos.domicilio ? ` · ${cfg.reclamos.domicilio}` : " · (domicilio del Footer)"}
              </p>
            </div>
          </EditZone>
        </div>
      </section>
    </div>
  );
}

// ─── Panel de edición ─────────────────────────────────────────────────────────
function ContactoPanel({ zone, cfg, setCfg, onClose, onSave, saving }) {
  const meta = ZONAS.find(z => z.id === zone) || {};
  const setIn = (grupo, key, value) => setCfg(p => ({ ...p, [grupo]: { ...p[grupo], [key]: value } }));
  const F = (grupo, key, label, extra = {}) => (
    <DarkField key={key} fullWidth size="small" label={label} value={cfg[grupo][key] ?? ""}
      onChange={e => setIn(grupo, key, e.target.value)} sx={{ mb: 1.5 }} {...extra} />
  );
  const setCard = (i, patch) => setCfg(p => ({ ...p, cards: p.cards.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));
  const moveCard = (i, d) => setCfg(p => {
    const cards = [...p.cards]; const j = i + d;
    if (j < 0 || j >= cards.length) return p;
    [cards[i], cards[j]] = [cards[j], cards[i]];
    return { ...p, cards };
  });

  return (
    <>
      <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <Typography sx={{ fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#f97316" }}>
          Editar sección
        </Typography>
        <Typography sx={{ fontSize: "1.05rem", fontWeight: 700, color: "#f1f5f9", lineHeight: 1.2, mt: 0.3 }}>{meta.label}</Typography>
        <Typography sx={{ fontSize: "0.65rem", color: "#64748b" }}>{meta.sub}</Typography>
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", px: 2.5, py: 2 }}>
        {zone === "hero" && <>
          {F("hero", "crumb", "Texto de la miga de pan")}
          {F("hero", "titulo", "Título")}
          {F("hero", "subtitulo", "Subtítulo", { multiline: true, rows: 2 })}
        </>}

        {zone === "tarjetas" && <>
          <Typography sx={{ fontSize: "0.65rem", color: "#64748b", mb: 1.2, lineHeight: 1.5 }}>
            La primera línea del texto es el enlace (si pones uno). Cada línea siguiente se muestra debajo.
          </Typography>
          {cfg.cards.map((c, i) => (
            <Box key={i} sx={{ mb: 1.5, p: 1.2, borderRadius: 1, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(255,255,255,0.02)" }}>
              <Box sx={{ display: "flex", gap: 0.5, mb: 1 }}>
                <DarkField select size="small" label="Icono" value={c.icono || "ph-info"} sx={{ minWidth: 130 }}
                  onChange={e => setCard(i, { icono: e.target.value })}>
                  {ICONOS.map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
                </DarkField>
                <DarkField size="small" fullWidth label="Título" value={c.titulo || ""} onChange={e => setCard(i, { titulo: e.target.value })} />
              </Box>
              <DarkField size="small" fullWidth multiline rows={3} label="Texto (una línea por renglón)" value={c.texto || ""}
                onChange={e => setCard(i, { texto: e.target.value })} sx={{ mb: 1 }} />
              <DarkField size="small" fullWidth label="Enlace de la 1.ª línea" placeholder="tel:+51999999999 o https://…" value={c.url || ""}
                onChange={e => setCard(i, { url: e.target.value })} />
              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 0.5 }}>
                <Button size="small" disabled={i === 0} onClick={() => moveCard(i, -1)} sx={{ color: "#94a3b8", minWidth: 0 }}>↑</Button>
                <Button size="small" disabled={i === cfg.cards.length - 1} onClick={() => moveCard(i, 1)} sx={{ color: "#94a3b8", minWidth: 0 }}>↓</Button>
                <Button size="small" onClick={() => setCfg(p => ({ ...p, cards: p.cards.filter((_, j) => j !== i) }))}
                  sx={{ color: "#e74c3c", textTransform: "none", fontSize: "0.72rem" }}>Eliminar</Button>
              </Box>
            </Box>
          ))}
          <Button size="small" onClick={() => setCfg(p => ({ ...p, cards: [...p.cards, { icono: "ph-info", titulo: "", texto: "", url: "" }] }))}
            sx={{ color: ACCENT, textTransform: "none", fontSize: "0.72rem" }}>+ Agregar tarjeta</Button>
          <Sep />
          <SectionTag>Redes sociales</SectionTag>
          <DarkField fullWidth size="small" label="Título de la tarjeta de redes" value={cfg.redes_titulo ?? ""}
            onChange={e => setCfg(p => ({ ...p, redes_titulo: e.target.value }))} />
          <Typography sx={{ fontSize: "0.62rem", color: "#64748b", mt: 0.8, lineHeight: 1.5 }}>
            Las redes se toman del Footer (Administrador ▸ Footer ▸ Redes sociales).
          </Typography>
        </>}

        {zone === "formulario" && <>
          <SectionTag>Encabezado</SectionTag>
          {F("form", "titulo", "Título")}
          {F("form", "subtitulo", "Texto", { multiline: true, rows: 2 })}
          <Sep />
          <SectionTag>Campos</SectionTag>
          {F("form", "label_nombre", "Etiqueta nombre")}{F("form", "ph_nombre", "Ejemplo nombre")}
          {F("form", "label_email", "Etiqueta correo")}{F("form", "ph_email", "Ejemplo correo")}
          {F("form", "label_telefono", "Etiqueta teléfono")}{F("form", "ph_telefono", "Ejemplo teléfono")}
          {F("form", "label_motivo", "Etiqueta motivo")}
          <DarkField fullWidth size="small" multiline rows={4} label="Motivos (uno por línea)" sx={{ mb: 1.5 }}
            value={(cfg.form.motivos || []).join("\n")}
            onChange={e => setIn("form", "motivos", e.target.value.split(/\r?\n/))} />
          {F("form", "label_fecha", "Etiqueta fecha")}
          {F("form", "label_mensaje", "Etiqueta mensaje")}{F("form", "ph_mensaje", "Ejemplo mensaje", { multiline: true, rows: 2 })}
          <Sep />
          <SectionTag>Botón y pie</SectionTag>
          {F("form", "boton", "Texto del botón")}
          {F("form", "hint", "Texto bajo el botón")}
          <Sep />
          <Typography sx={{ fontSize: "0.62rem", color: "#64748b", lineHeight: 1.5 }}>
            El formulario guarda las consultas en Mensajes recibidos. Desde esa bandeja puedes responder por WhatsApp al celular del cliente.
          </Typography>
        </>}

        {zone === "reclamos" && <>
          {F("reclamos", "razon_social", "Razón social")}
          {F("reclamos", "ruc", "RUC", { helperText: "Vacío = no se muestra." })}
          {F("reclamos", "domicilio", "Domicilio", { multiline: true, rows: 2, helperText: "Vacío = se usa la dirección del Footer." })}
        </>}

        {zone === "mapa" && <>
          {F("mapa", "titulo", "Título accesible del mapa")}
          {F("mapa", "src", "URL del mapa (embed)", {
            multiline: true, rows: 4,
            helperText: "Ej. https://www.google.com/maps?q=Tu+direccion&output=embed. También puedes pegar el iframe de Google Maps: se usará su src. Vacío = sin mapa.",
          })}
        </>}
      </Box>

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

// Si pegan el <iframe …>, nos quedamos con su src.
const normalizarMapa = v => {
  const m = String(v || "").match(/src=["']([^"']+)["']/i);
  return (m ? m[1] : String(v || "")).trim();
};

// ─── PÁGINA PRINCIPAL ─────────────────────────────────────────────────────────
export default function PaginaContactoIndexPage() {
  const { panelLeft, panelWidth } = useCmsPanelLayout();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cfg, setCfg] = useState(null);
  const [redes, setRedes] = useState([]);
  const [zone, setZone] = useState(null);
  const panelOpen = !!zone;
  useCmsPanelPush(panelOpen);

  const load = async () => {
    try {
      const data = await obtener();
      setCfg(data?.rossety ?? null);
      setRedes((data?.redes ?? []).filter(r => String(r.url || "").trim()));
    } catch (e) { handleErrorMessages("Error al cargar", e); }
  };

  useEffect(() => { setLoading(true); load().finally(() => setLoading(false)); }, []);

  const guardar = async () => {
    setSaving(true);
    try {
      const body = {
        ...cfg,
        form: { ...cfg.form, motivos: (cfg.form.motivos || []).map(m => m.trim()).filter(Boolean) },
        mapa: { ...cfg.mapa, src: normalizarMapa(cfg.mapa.src) },
      };
      const fd = new FormData();
      fd.append("rossety_contacto", JSON.stringify(body));
      await actualizar(fd);
      toastSuccess("Página Contacto guardada");
      await load();
      setZone(null);
    } catch (e) { handleErrorMessages("Error al guardar", e); }
    finally { setSaving(false); }
  };

  if (loading || !cfg) return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
      <CircularProgress sx={{ color: ACCENT }} />
    </Box>
  );

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f0f4f8" }}>
      <CmsPanelRoot open={panelOpen} panelLeft={panelLeft} panelWidth={panelWidth} sx={{ display: "flex", flexDirection: "column" }}>
        {panelOpen && (
          <ContactoPanel zone={zone} cfg={cfg} setCfg={setCfg} onClose={() => setZone(null)} onSave={guardar} saving={saving} />
        )}
      </CmsPanelRoot>

      <Box sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3, flexWrap: "wrap", gap: 1 }}>
          <Box>
            <Typography sx={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: ACCENT }}>
              Administrador CMS
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, color: "#1e293b" }}>Contacto de Rossety</Typography>
            <Typography sx={{ fontSize: "0.78rem", color: "#64748b" }}>
              Así se ve en la web. Haz clic en un bloque o en su lápiz para editarlo.
            </Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            {ZONAS.map(z => (
              <Button key={z.id} size="small" onClick={() => setZone(z.id)}
                sx={{ fontSize: "0.68rem", textTransform: "none", color: ACCENT, border: `1px solid ${ACCENT}`, borderRadius: 1.5, px: 1.5 }}>
                {z.label}
              </Button>
            ))}
            <Button size="small" variant="contained" onClick={guardar} disabled={saving} startIcon={<SaveIcon sx={{ fontSize: 14 }} />}
              sx={{ fontSize: "0.68rem", textTransform: "none", bgcolor: ACCENT, "&:hover": { bgcolor: "#a93226" } }}>
              Guardar todo
            </Button>
          </Box>
        </Box>

        <Box sx={{ overflowX: "auto", borderRadius: 2, border: "1px solid #e0e0e0", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
          <Box sx={{ minWidth: 900 }}>
            <ContactoCanvas cfg={cfg} redes={redes} active={zone} onEdit={setZone} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
