import { useState, useEffect, useRef } from "react";
import { Box, Typography, Button, CircularProgress, MenuItem } from "@mui/material";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";

import { obtener, actualizar_pagina } from "../../../api/web_pagina_nosotros.api";
import { toastSuccess, handleErrorMessages } from "../../../components/notify-messages";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";
import {
  ACCENT, ICONOS, DarkField, SectionTag, Sep, EditZone, PreviewHead, PanelShell, PageBar,
} from "../rossety_cms/rossetyCms";

const ZONAS = [
  { id: "hero", label: "Encabezado", sub: "Migas de pan, título y subtítulo" },
  { id: "historia", label: "Historia", sub: "Foto, textos y lista de puntos" },
  { id: "stats", label: "Estadísticas", sub: "Cifras de la franja roja" },
  { id: "valores", label: "Misión, visión y valores", sub: "Tarjetas con icono" },
  { id: "lineas", label: "Líneas de productos", sub: "Accesos a categorías de la tienda" },
];
const zl = id => ZONAS.find(z => z.id === id)?.label || id;

const PREVIEW_CSS = `
.rcc-about{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}
.rcc-about__media{position:relative;border-radius:28px;overflow:hidden;aspect-ratio:4/5;background:var(--red-soft);box-shadow:0 18px 48px rgba(163,19,31,.18);display:flex;align-items:center;justify-content:center;color:var(--red);font-size:48px}
.rcc-about__media img{width:100%;height:100%;object-fit:cover}
.rcc-badge{position:absolute;left:20px;bottom:20px;background:#fff;border-radius:16px;padding:14px 18px;box-shadow:0 6px 24px rgba(163,19,31,.1)}
.rcc-badge strong{display:block;font-size:28px;font-family:'Cormorant Garamond',Georgia,serif;color:var(--red);line-height:1}
.rcc-badge span{font-size:12px;color:var(--muted)}
.rcc-about__text p{margin-top:14px;color:var(--muted);font-size:16px}
.rcc-list{display:grid;gap:10px;margin-top:20px}.rcc-list li{display:flex;gap:10px;font-weight:500}.rcc-list i{color:var(--red);font-size:20px;margin-top:2px}
.rcc-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;text-align:center}
.rcc-stat strong{display:block;font-family:'Cormorant Garamond',Georgia,serif;font-size:44px;line-height:1.1}.rcc-stat span{font-size:14px;opacity:.9}
.rcc-values{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.rcc-value{background:#fff;border-radius:20px;padding:30px 24px;box-shadow:0 2px 16px rgba(43,26,29,.07);border-top:4px solid var(--red)}
.rcc-value i{font-size:34px;color:var(--red)}.rcc-value h3{font-size:18px;font-weight:700;margin:10px 0 6px}.rcc-value p{color:var(--muted);font-size:14.5px}
.rcc-lines{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.rcc-line{display:flex;align-items:center;gap:12px;padding:16px;border-radius:16px;background:#fff;border:1.5px solid var(--line)}
.rcc-line i{font-size:30px;color:var(--red)}.rcc-line strong{display:block;font-size:14px}.rcc-line span{font-size:12px;color:var(--muted)}
@container(max-width:900px){.rcc-about{grid-template-columns:1fr}.rcc-stats{grid-template-columns:repeat(2,1fr)}.rcc-values{grid-template-columns:1fr}.rcc-lines{grid-template-columns:repeat(2,1fr)}}
`;

function Head({ eyebrow, titulo }) {
  return <div className="rcc-head"><span className="rcc-eyebrow">{eyebrow}</span><h2 className="rcc-title">{titulo}</h2></div>;
}

function NosotrosCanvas({ cfg, imgPreview, active, onEdit }) {
  const { hero, historia: hi, stats, valores, lineas } = cfg;
  const img = imgPreview || hi.imagen_url;
  const Z = (id, children) => <EditZone id={id} label={zl(id)} active={active} onEdit={onEdit}>{children}</EditZone>;
  return (
    <div className="rcc">
      <PreviewHead css={PREVIEW_CSS} />
      {Z("hero", (
        <section className="rcc-hero">
          <div className="rcc-crumbs"><span>Inicio</span><span>/</span><span>{hero.crumb}</span></div>
          <h1>{hero.titulo}</h1>
          <p>{hero.subtitulo}</p>
        </section>
      ))}

      {Z("historia", (
        <section className="rcc-section"><div className="rcc-wrap rcc-about">
          <div className="rcc-about__media">
            {img ? <img src={img} alt={hi.imagen_alt} /> : <i className="ph ph-image" />}
            {(hi.badge_num || hi.badge_txt) && <div className="rcc-badge"><strong>{hi.badge_num}</strong><span>{hi.badge_txt}</span></div>}
          </div>
          <div className="rcc-about__text">
            <span className="rcc-eyebrow">{hi.eyebrow}</span>
            <h2 className="rcc-title">{hi.titulo}</h2>
            {hi.parrafos.filter(p => p.trim()).map((p, i) => <p key={i}>{p}</p>)}
            <ul className="rcc-list">
              {hi.lista.filter(l => l.trim()).map((l, i) => <li key={i}><i className="ph-fill ph-check-circle" />{l}</li>)}
            </ul>
          </div>
        </div></section>
      ))}

      {Z("stats", (
        <section className="rcc-section rcc-red"><div className="rcc-wrap rcc-stats">
          {stats.map((s, i) => <div className="rcc-stat" key={i}><strong>{s.num}</strong><span>{s.label}</span></div>)}
        </div></section>
      ))}

      {Z("valores", (
        <section className="rcc-section rcc-cream"><div className="rcc-wrap">
          <Head eyebrow={valores.eyebrow} titulo={valores.titulo} />
          <div className="rcc-values">
            {valores.items.map((v, i) => (
              <div className="rcc-value" key={i}><i className={"ph " + (v.icono || "ph-heart")} /><h3>{v.titulo}</h3><p>{v.texto}</p></div>
            ))}
          </div>
        </div></section>
      ))}

      {Z("lineas", (
        <section className="rcc-section"><div className="rcc-wrap">
          <Head eyebrow={lineas.eyebrow} titulo={lineas.titulo} />
          <div className="rcc-lines">
            {lineas.items.map((l, i) => (
              <div className="rcc-line" key={i}><i className={"ph " + (l.icono || "ph-gift")} /><div><strong>{l.titulo}</strong><span>{l.sub}</span></div></div>
            ))}
          </div>
        </div></section>
      ))}
    </div>
  );
}

// ─── Editor de listas de objetos ──────────────────────────────────────────────
function ItemsEditor({ items, onChange, campos, nuevo, addLabel }) {
  const set = (i, patch) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const move = (i, d) => {
    const j = i + d; if (j < 0 || j >= items.length) return;
    const a = [...items]; [a[i], a[j]] = [a[j], a[i]]; onChange(a);
  };
  return (
    <Box>
      {items.map((it, i) => (
        <Box key={i} sx={{ mb: 1.5, p: 1.2, borderRadius: 1, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(255,255,255,0.02)" }}>
          {campos.map(c => c.tipo === "icono" ? (
            <DarkField key={c.key} select size="small" fullWidth label={c.label} value={it[c.key] || ""} sx={{ mb: 1 }}
              onChange={e => set(i, { [c.key]: e.target.value })}>
              {ICONOS.map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
            </DarkField>
          ) : (
            <DarkField key={c.key} size="small" fullWidth label={c.label} value={it[c.key] ?? ""} sx={{ mb: 1 }}
              multiline={!!c.rows} rows={c.rows} onChange={e => set(i, { [c.key]: e.target.value })} />
          ))}
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button size="small" disabled={i === 0} onClick={() => move(i, -1)} sx={{ color: "#94a3b8", minWidth: 0 }}>↑</Button>
            <Button size="small" disabled={i === items.length - 1} onClick={() => move(i, 1)} sx={{ color: "#94a3b8", minWidth: 0 }}>↓</Button>
            <Button size="small" onClick={() => onChange(items.filter((_, j) => j !== i))}
              sx={{ color: "#e74c3c", textTransform: "none", fontSize: "0.72rem" }}>Eliminar</Button>
          </Box>
        </Box>
      ))}
      <Button size="small" onClick={() => onChange([...items, nuevo])} sx={{ color: ACCENT, textTransform: "none", fontSize: "0.72rem" }}>
        {addLabel}
      </Button>
    </Box>
  );
}

function ImgUpload({ src, onSelect, disabled }) {
  const ref = useRef();
  return (
    <Box onClick={() => !disabled && ref.current.click()} sx={{
      width: "100%", height: 150, borderRadius: 1, cursor: disabled ? "wait" : "pointer", overflow: "hidden", mb: 1.5,
      border: "2px dashed rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center",
      bgcolor: "rgba(255,255,255,0.05)", "&:hover": { borderColor: ACCENT },
    }}>
      {src ? <Box component="img" src={src} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
        : <Box sx={{ textAlign: "center", color: "#64748b" }}><PhotoCameraIcon /><Typography sx={{ fontSize: "0.68rem" }}>Haz clic para subir la foto</Typography></Box>}
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={disabled} hidden onChange={e => { const file = e.target.files[0]; e.target.value = ""; if (file) onSelect(file); }} />
    </Box>
  );
}

function NosotrosPanel({ zone, cfg, setCfg, imgSrc, onImg, onClose, onSave, saving }) {
  const meta = ZONAS.find(z => z.id === zone) || {};
  const setIn = (grupo, patch) => setCfg(p => ({ ...p, [grupo]: { ...p[grupo], ...patch } }));
  const F = (grupo, key, label, extra = {}) => (
    <DarkField key={key} fullWidth size="small" label={label} value={cfg[grupo][key] ?? ""}
      onChange={e => setIn(grupo, { [key]: e.target.value })} sx={{ mb: 1.5 }} {...extra} />
  );
  const hi = cfg.historia;

  return (
    <PanelShell meta={meta} onClose={onClose} onSave={onSave} saving={saving}>
      {zone === "hero" && <>
        {F("hero", "crumb", "Texto de la miga de pan")}
        {F("hero", "titulo", "Título")}
        {F("hero", "subtitulo", "Subtítulo", { multiline: true, rows: 2 })}
      </>}

      {zone === "historia" && <>
        <SectionTag>Foto</SectionTag>
        <ImgUpload src={imgSrc} onSelect={onImg} disabled={saving} />
        {F("historia", "imagen_alt", "Descripción de la foto (accesibilidad)")}
        <Sep />
        <SectionTag>Insignia sobre la foto</SectionTag>
        {F("historia", "badge_num", "Cifra")}{F("historia", "badge_txt", "Texto")}
        <Sep />
        <SectionTag>Textos</SectionTag>
        {F("historia", "eyebrow", "Etiqueta superior")}
        {F("historia", "titulo", "Título")}
        <DarkField fullWidth size="small" multiline rows={8} label="Párrafos (separa con una línea en blanco)" sx={{ mb: 1.5 }}
          value={hi.parrafos.join("\n\n")} onChange={e => setIn("historia", { parrafos: e.target.value.split(/\n\s*\n/) })} />
        <DarkField fullWidth size="small" multiline rows={6} label="Lista de puntos (uno por línea)" sx={{ mb: 1.5 }}
          value={hi.lista.join("\n")} onChange={e => setIn("historia", { lista: e.target.value.split(/\r?\n/) })} />
      </>}

      {zone === "stats" && (
        <ItemsEditor items={cfg.stats} onChange={stats => setCfg(p => ({ ...p, stats }))} addLabel="+ Agregar cifra"
          nuevo={{ num: "", label: "" }} campos={[{ key: "num", label: "Cifra (ej. +500)" }, { key: "label", label: "Texto" }]} />
      )}

      {zone === "valores" && <>
        {F("valores", "eyebrow", "Etiqueta superior")}{F("valores", "titulo", "Título")}
        <Sep />
        <ItemsEditor items={cfg.valores.items} onChange={items => setIn("valores", { items })} addLabel="+ Agregar tarjeta"
          nuevo={{ icono: "ph-heart", titulo: "", texto: "" }}
          campos={[{ key: "icono", label: "Icono", tipo: "icono" }, { key: "titulo", label: "Título" }, { key: "texto", label: "Texto", rows: 4 }]} />
      </>}

      {zone === "lineas" && <>
        {F("lineas", "eyebrow", "Etiqueta superior")}{F("lineas", "titulo", "Título")}
        <Sep />
        <ItemsEditor items={cfg.lineas.items} onChange={items => setIn("lineas", { items })} addLabel="+ Agregar línea"
          nuevo={{ icono: "ph-gift", titulo: "", sub: "", url: "/tienda" }}
          campos={[{ key: "icono", label: "Icono", tipo: "icono" }, { key: "titulo", label: "Nombre" },
            { key: "sub", label: "Texto pequeño (ej. 5 subcategorías)" }, { key: "url", label: "Enlace (ej. /tienda?cat=ramos)" }]} />
      </>}
    </PanelShell>
  );
}

// ─── PÁGINA PRINCIPAL ─────────────────────────────────────────────────────────
export default function PaginaNosotrosIndexPage() {
  const { panelLeft, panelWidth } = useCmsPanelLayout();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cfg, setCfg] = useState(null);
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [zone, setZone] = useState(null);
  const panelOpen = !!zone;
  useCmsPanelPush(panelOpen);

  const load = async () => {
    try {
      const data = await obtener();
      setCfg(data?.rossety ?? null);
    } catch (e) { handleErrorMessages("Error al cargar", e); }
  };
  useEffect(() => { setLoading(true); load().finally(() => setLoading(false)); }, []);

  useEffect(() => () => {
    if (imgPreview) URL.revokeObjectURL(imgPreview);
  }, [imgPreview]);

  const seleccionarImagen = file => {
    if (saving) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type) || file.size > 20 * 1024 * 1024) {
      handleErrorMessages("Imagen no válida", new Error("Selecciona una imagen JPG, PNG, WebP o GIF de hasta 20 MB."));
      return;
    }
    setImgFile(file);
    setImgPreview(URL.createObjectURL(file));
  };

  const guardar = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const body = {
        ...cfg,
        historia: {
          ...cfg.historia,
          parrafos: cfg.historia.parrafos.map(s => s.trim()).filter(Boolean),
          lista: cfg.historia.lista.map(s => s.trim()).filter(Boolean),
        },
      };
      const fd = new FormData();
      fd.append("rossety_nosotros", JSON.stringify(body));
      if (imgFile) fd.append("nosotros_image", imgFile);
      const saved = await actualizar_pagina(fd);
      if (!saved?.rossety) throw new Error("No se recibió la configuración guardada.");
      setCfg(saved.rossety);
      toastSuccess("Página Nosotros guardada");
      setImgFile(null); setImgPreview(null);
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
          <NosotrosPanel zone={zone} cfg={cfg} setCfg={setCfg} onClose={() => setZone(null)} onSave={guardar} saving={saving}
            imgSrc={imgPreview || cfg.historia.imagen_url}
            onImg={seleccionarImagen} />
        )}
      </CmsPanelRoot>

      <Box sx={{ p: 3 }}>
        <PageBar titulo="Nosotros de Rossety" zonas={ZONAS} onZone={setZone} onSave={guardar} saving={saving} />
        <Box sx={{ overflowX: "auto", borderRadius: 2, border: "1px solid #e0e0e0", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
          <Box sx={{ minWidth: 900 }}>
            <NosotrosCanvas cfg={cfg} imgPreview={imgPreview} active={zone} onEdit={setZone} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
