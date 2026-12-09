import { useState, useEffect } from "react";
import { Box, Typography, Button, CircularProgress, Switch, FormControlLabel } from "@mui/material";

import { obtenerLegal, guardarLegal } from "../../../api/web_legal_rossety.api";
import { toastSuccess, handleErrorMessages, handleErrorMessagesSimple } from "../../../components/notify-messages";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import CmsTinyMceFieldDark from "app/components/cms/CmsTinyMceFieldDark";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";
import { ACCENT, DarkField, EditZone, PreviewHead, PanelShell } from "../rossety_cms/rossetyCms";

const ENCABEZADO = "encabezado";
const CONTENIDO = "contenido";

const PREVIEW_CSS = `
.rcc-hero{padding:34px 0 38px;background:linear-gradient(120deg,#fff6f6,#ffe9ed)}
.rcc-crumbs{font-size:12.5px;color:#b8939d;margin-bottom:12px}.rcc-crumbs b{color:var(--red);font-weight:600}
.rcc-h1{color:#2b1a1d;font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(34px,4.6vw,52px);font-weight:500;line-height:1.15;margin:6px 0}
.rcc .rcc-hero p.rcc-sub{color:#6b5d60 !important;opacity:1 !important}
.rcc-sub{max-width:570px;color:#6b5d60;font-size:15px;line-height:1.9;margin:10px 0 0}
.rcc-date{display:inline-block;margin-top:16px;padding:6px 14px;border-radius:999px;background:#fff;color:var(--red-dark);font-size:12.5px;font-weight:600;box-shadow:0 2px 10px rgba(214,40,57,.12)}
.rcc-legal strong{color:#2b1a1d}.rcc-legal{max-width:860px;margin:0 auto;padding:40px 0 48px;color:#3a2a2d;font-size:16px;line-height:1.9}
.rcc-legal h1,.rcc-legal h2,.rcc-legal h3{font-family:'Cormorant Garamond',Georgia,serif;color:#2b1a1d;line-height:1.25;margin:30px 0 10px}
.rcc-legal h2{font-size:26px;padding-top:6px;border-top:1px solid var(--line)}.rcc-legal h3{font-size:21px}
.rcc-legal h2:first-child,.rcc-legal h1:first-child{margin-top:0;border-top:0}
.rcc-legal p{margin:0 0 14px}.rcc-legal ul,.rcc-legal ol{margin:0 0 16px;padding-left:24px}.rcc-legal li{margin-bottom:6px}.rcc-legal li::marker{color:var(--red)}
.rcc-legal a{color:var(--red);text-decoration:underline}
.rcc-off{display:inline-block;margin:0 0 8px;padding:2px 10px;border-radius:999px;background:#eee;color:#666;font-size:11px}
`;

function Canvas({ doc, active, onEdit }) {
  return (
    <div className="rcc">
      <PreviewHead css={PREVIEW_CSS} />
      <EditZone id={ENCABEZADO} label="Banner y fecha" active={active} onEdit={onEdit}>
        <section className="rcc-hero"><div className="rcc-wrap">
          {doc.activo === "N" && <span className="rcc-off">Página oculta en la web</span>}
          <div className="rcc-crumbs">Inicio / <b>{doc.titulo}</b></div>
          <h1 className="rcc-h1">{doc.titulo}</h1>
          {doc.subtitulo && <p className="rcc-sub">{doc.subtitulo}</p>}
          {doc.actualizado && <span className="rcc-date">Última actualización: {doc.actualizado}</span>}
        </div></section>
      </EditZone>
      <div className="rcc-wrap">
        <EditZone id={CONTENIDO} label="Texto del documento" active={active} onEdit={onEdit}>
          <article className="rcc-legal" dangerouslySetInnerHTML={{ __html: doc.contenido || "<p>Aún no hay contenido. Haz clic para escribirlo.</p>" }} />
        </EditZone>
      </div>
    </div>
  );
}

export default function LegalRossetyIndexPage() {
  const { panelLeft, panelWidth } = useCmsPanelLayout();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [docs, setDocs] = useState([]);
  const [slug, setSlug] = useState(() => (new URLSearchParams(window.location.search).get("doc") === "privacidad" ? "privacidad" : "terminos"));
  const [zone, setZone] = useState(null);
  const [draft, setDraft] = useState(null);
  const panelOpen = zone !== null;
  useCmsPanelPush(panelOpen);

  useEffect(() => {
    obtenerLegal().then(setDocs).catch((e) => handleErrorMessages("Error al cargar", e)).finally(() => setLoading(false));
  }, []);

  const doc = docs.find((d) => d.slug === slug);
  const cerrar = () => { setZone(null); setDraft(null); };
  const cambiarDoc = (s) => { cerrar(); setSlug(s); };
  const abrir = (z) => {
    setDraft(z === ENCABEZADO
      ? { titulo: doc.titulo, subtitulo: doc.subtitulo, actualizado: doc.actualizado, activo: doc.activo }
      : { contenido: doc.contenido });
    setZone(z);
  };

  const guardar = async () => {
    if (zone === ENCABEZADO && !draft.titulo.trim()) { handleErrorMessagesSimple("Falta el título", "Escribe el título de la página."); return; }
    const d = { ...doc, ...draft };
    setSaving(true);
    try {
      setDocs(await guardarLegal({
        slug: d.slug, titulo: d.titulo, subtitulo: d.subtitulo, actualizado: d.actualizado, Activo: d.activo, contenido: d.contenido,
      }));
      toastSuccess("Guardado");
      cerrar();
    } catch (e) { handleErrorMessages("Error al guardar", e); }
    finally { setSaving(false); }
  };

  if (loading || !doc) return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
      <CircularProgress sx={{ color: ACCENT }} />
    </Box>
  );

  const meta = zone === ENCABEZADO
    ? { label: "Banner", sub: "Título, subtítulo y fecha de la página" }
    : { label: "Texto del documento", sub: "Escríbelo completo con el editor" };
  const setD = (patch) => setDraft((p) => ({ ...p, ...patch }));

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f0f4f8" }}>
      <CmsPanelRoot open={panelOpen} panelLeft={panelLeft} panelWidth={panelWidth} sx={{ display: "flex", flexDirection: "column" }}>
        {panelOpen && draft && (
          <PanelShell meta={meta} onClose={cerrar} onSave={guardar} saving={saving}>
            {zone === ENCABEZADO && <>
              <DarkField fullWidth size="small" label="Título de la página" sx={{ mb: 1.5 }} value={draft.titulo} onChange={(e) => setD({ titulo: e.target.value })} />
              <DarkField fullWidth size="small" multiline rows={3} label="Subtítulo" sx={{ mb: 1.5 }} value={draft.subtitulo} onChange={(e) => setD({ subtitulo: e.target.value })} />
              <DarkField fullWidth size="small" label="Última actualización" sx={{ mb: 1.5 }} value={draft.actualizado} onChange={(e) => setD({ actualizado: e.target.value })} placeholder="Octubre de 2026" />
              <FormControlLabel sx={{ color: "#cbd5e1" }} label="Página visible en la web"
                control={<Switch checked={draft.activo === "S"} onChange={(e) => setD({ activo: e.target.checked ? "S" : "N" })} />} />
            </>}
            {zone === CONTENIDO && (
              <CmsTinyMceFieldDark label="Documento completo" height={520} value={draft.contenido} onChange={(v) => setD({ contenido: v })} />
            )}
          </PanelShell>
        )}
      </CmsPanelRoot>

      <Box sx={{ p: 3 }}>
        <Box sx={{ mb: 2 }}>
          <Typography sx={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: ACCENT }}>
            Administrador CMS
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 800, color: "#1e293b" }}>Términos y políticas</Typography>
          <Typography sx={{ fontSize: "0.78rem", color: "#64748b" }}>
            Así se ven las páginas legales del pie de página. Pasa el mouse y haz clic en el lápiz del banner o del texto para editarlos.
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1, mb: 2, flexWrap: "wrap" }}>
          {docs.map((d) => (
            <Button key={d.slug} size="small" onClick={() => cambiarDoc(d.slug)} variant={d.slug === slug ? "contained" : "outlined"}
              sx={{ textTransform: "none", fontSize: "0.78rem", ...(d.slug === slug ? { bgcolor: ACCENT, "&:hover": { bgcolor: "#a93226" } } : { color: ACCENT, borderColor: ACCENT }) }}>
              {d.slug === "terminos" ? "Términos y condiciones" : "Políticas de privacidad"}
            </Button>
          ))}
          <Button size="small" component="a" href={(import.meta.env.VITE_AUTHJWT_DOMAIN || "") + doc.url} target="_blank" rel="noopener"
            sx={{ textTransform: "none", fontSize: "0.72rem", color: "#64748b", ml: "auto" }}>Ver en la web ↗</Button>
        </Box>
        <Box sx={{ overflowX: "auto", borderRadius: 2, border: "1px solid #e0e0e0", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
          <Box sx={{ minWidth: 900 }}>
            <Canvas doc={draft ? { ...doc, ...draft } : doc} active={zone} onEdit={abrir} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
