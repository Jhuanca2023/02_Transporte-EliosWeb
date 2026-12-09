import { useState, useEffect } from "react";
import { Box, Typography, Button, CircularProgress, Switch, FormControlLabel } from "@mui/material";

import { obtenerFaq, guardarFaq, eliminarFaq, ordenarFaq, guardarSeccionFaq } from "../../../api/web_faq_rossety.api";
import { toastSuccess, handleErrorMessages, handleErrorMessagesSimple, confirmAction } from "../../../components/notify-messages";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";
import { ACCENT, DarkField, SectionTag, Sep, EditZone, PreviewHead, PanelShell } from "../rossety_cms/rossetyCms";

const NUEVO = "nuevo";

const PREVIEW_CSS = `
.rcc-faqs{display:grid;grid-template-columns:5fr 7fr;gap:48px;align-items:start}
.rcc-faqs-text{color:var(--muted);font-size:15px;margin:0 0 26px}
.rcc-help{display:flex;align-items:center;gap:14px;padding:18px 20px;border-radius:20px;background:var(--red-soft)}
.rcc-help-ico{width:46px;height:46px;border-radius:50%;background:var(--red);color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;flex:none}
.rcc-help strong{display:block;font-size:15px}.rcc-help small{color:var(--muted);font-size:12.5px}
.rcc-help-btn{margin-left:auto;padding:8px 16px;border-radius:999px;background:var(--red);color:#fff;font-weight:600;font-size:13px}
.rcc-faq-list{display:grid;gap:12px}
.rcc-faq{background:#fff;border:1.5px solid var(--line);border-radius:16px;padding:2px 22px}
.rcc-faq.is-open{border-color:var(--red);box-shadow:0 8px 26px rgba(214,40,57,.09)}
.rcc-faq.is-off{opacity:.45}
.rcc-faq-q{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:17px 0;font-weight:600}
.rcc-faq-q::after{content:'+';flex:none;width:28px;height:28px;border-radius:50%;background:var(--red-soft);color:var(--red);display:flex;align-items:center;justify-content:center;font-size:20px}
.rcc-faq.is-open .rcc-faq-q::after{content:'−';background:var(--red);color:#fff}
.rcc-faq-a{margin:0;padding:0 0 18px;color:var(--muted);font-size:14.5px;line-height:1.75;white-space:pre-line}
.rcc-off{display:inline-block;margin-bottom:6px;padding:2px 10px;border-radius:999px;background:#eee;color:#666;font-size:11px}
.rcc-add{display:flex;align-items:center;justify-content:center;min-height:64px;border:2px dashed var(--red);border-radius:16px;color:var(--red);font-weight:600;background:#fff;cursor:pointer}
.rcc-note{margin-top:14px;text-align:center;color:var(--muted);font-size:12.5px}
@container(max-width:900px){.rcc-faqs{grid-template-columns:1fr}}
`;

function Canvas({ sec, active, onEdit }) {
  return (
    <div className="rcc">
      <PreviewHead css={PREVIEW_CSS} />
      <section className="rcc-section"><div className="rcc-wrap">
        <div className="rcc-faqs">
          <div>
            <EditZone id="seccion" label="Encabezado" active={active} onEdit={onEdit}>
              <span className="rcc-eyebrow">{sec.eyebrow}</span>
              <h2 className="rcc-title" style={{ margin: "6px 0 12px" }}>{sec.titulo}</h2>
              <p className="rcc-faqs-text">{sec.texto}</p>
            </EditZone>
            <div className="rcc-help">
              <span className="rcc-help-ico">💬</span>
              <div><strong>¿Aún tienes dudas?</strong><small>Escríbenos y te ayudamos con tu pedido.</small></div>
              <span className="rcc-help-btn">WhatsApp</span>
            </div>
          </div>
          <div className="rcc-faq-list">
            {sec.items.map((q, i) => (
              <EditZone key={q.id} id={q.id} label="pregunta" active={active} onEdit={onEdit}>
                <div className={"rcc-faq" + (i === 0 ? " is-open" : "") + (q.activo === "N" ? " is-off" : "")}>
                  {q.activo === "N" && <span className="rcc-off">Oculta en la web</span>}
                  <div className="rcc-faq-q">{q.pregunta}</div>
                  {i === 0 && <p className="rcc-faq-a">{q.respuesta}</p>}
                </div>
              </EditZone>
            ))}
            <div className="rcc-add" onClick={() => onEdit(NUEVO)}>+ Agregar pregunta</div>
          </div>
        </div>
        <p className="rcc-note">En la web cada pregunta se despliega al hacer clic; aquí se muestra abierta la primera.</p>
      </div></section>
    </div>
  );
}

export default function FaqRossetyIndexPage() {
  const { panelLeft, panelWidth } = useCmsPanelLayout();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sec, setSec] = useState(null);
  const [zone, setZone] = useState(null);     // "seccion" | "nuevo" | id de pregunta
  const [draft, setDraft] = useState(null);
  const [heading, setHeading] = useState({ eyebrow: "", titulo: "", texto: "" });
  const panelOpen = zone !== null;
  useCmsPanelPush(panelOpen);

  const aplicar = (data) => {
    setSec(data);
    setHeading({ eyebrow: data.eyebrow, titulo: data.titulo, texto: data.texto });
    return data;
  };
  const load = async () => {
    try { return aplicar(await obtenerFaq()); } catch (e) { handleErrorMessages("Error al cargar", e); return null; }
  };
  useEffect(() => { setLoading(true); load().finally(() => setLoading(false)); }, []);

  const abrir = (id) => {
    if (id === NUEVO) setDraft({ id: null, pregunta: "", respuesta: "", activo: "S" });
    else if (id !== "seccion") setDraft({ ...sec.items.find((q) => q.id === id) });
    setZone(id);
  };
  const cerrar = () => { setZone(null); setDraft(null); };

  const guardar = async () => {
    setSaving(true);
    try {
      if (zone === "seccion") {
        if (!heading.titulo.trim()) { handleErrorMessagesSimple("Falta el título", "Escribe el título de la sección."); setSaving(false); return; }
        aplicar(await guardarSeccionFaq(heading));
        toastSuccess("Encabezado guardado");
      } else {
        if (!draft.pregunta.trim() || !draft.respuesta.trim()) { handleErrorMessagesSimple("Faltan datos", "Escribe la pregunta y su respuesta."); setSaving(false); return; }
        aplicar(await guardarFaq({ id: draft.id, pregunta: draft.pregunta, respuesta: draft.respuesta, Activo: draft.activo }));
        toastSuccess("Pregunta guardada");
      }
      cerrar();
    } catch (e) { handleErrorMessages("Error al guardar", e); }
    finally { setSaving(false); }
  };

  const borrar = async () => {
    const r = await confirmAction("¿Eliminar esta pregunta?", "Sí, eliminar", "Cancelar");
    if (!r?.isConfirmed) return;
    setSaving(true);
    try { aplicar(await eliminarFaq(draft.id)); toastSuccess("Pregunta eliminada"); cerrar(); }
    catch (e) { handleErrorMessages("Error al eliminar", e); }
    finally { setSaving(false); }
  };

  const mover = async (d) => {
    const ids = sec.items.map((q) => q.id);
    const i = ids.indexOf(draft.id), j = i + d;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    try { aplicar(await ordenarFaq(ids)); } catch (e) { handleErrorMessages("Error al ordenar", e); }
  };

  if (loading || !sec) return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
      <CircularProgress sx={{ color: ACCENT }} />
    </Box>
  );

  const meta = zone === "seccion"
    ? { label: "Encabezado", sub: "Etiqueta, título y texto de la sección" }
    : { label: zone === NUEVO ? "Nueva pregunta" : "Pregunta", sub: "Aparece en el inicio, debajo de las opiniones" };
  const pos = draft?.id ? sec.items.findIndex((q) => q.id === draft.id) : -1;
  const setD = (patch) => setDraft((p) => ({ ...p, ...patch }));

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f0f4f8" }}>
      <CmsPanelRoot open={panelOpen} panelLeft={panelLeft} panelWidth={panelWidth} sx={{ display: "flex", flexDirection: "column" }}>
        {panelOpen && (
          <PanelShell meta={meta} onClose={cerrar} onSave={guardar} saving={saving}>
            {zone === "seccion" && <>
              <DarkField fullWidth size="small" label="Etiqueta superior" sx={{ mb: 1.5 }} value={heading.eyebrow}
                onChange={(e) => setHeading((h) => ({ ...h, eyebrow: e.target.value }))} />
              <DarkField fullWidth size="small" label="Título" sx={{ mb: 1.5 }} value={heading.titulo}
                onChange={(e) => setHeading((h) => ({ ...h, titulo: e.target.value }))} />
              <DarkField fullWidth size="small" multiline rows={3} label="Texto de apoyo" value={heading.texto}
                onChange={(e) => setHeading((h) => ({ ...h, texto: e.target.value }))} />
            </>}

            {zone !== "seccion" && draft && <>
              <SectionTag>Pregunta</SectionTag>
              <DarkField fullWidth size="small" multiline rows={2} label="Pregunta" sx={{ mb: 1.5 }} value={draft.pregunta} onChange={(e) => setD({ pregunta: e.target.value })} />
              <DarkField fullWidth size="small" multiline rows={7} label="Respuesta" sx={{ mb: 1.5 }} value={draft.respuesta} onChange={(e) => setD({ respuesta: e.target.value })} />
              <FormControlLabel sx={{ color: "#cbd5e1" }} label="Visible en la web"
                control={<Switch checked={draft.activo === "S"} onChange={(e) => setD({ activo: e.target.checked ? "S" : "N" })} />} />
              {draft.id && <>
                <Sep />
                <SectionTag>Orden en la lista</SectionTag>
                <Button size="small" disabled={pos <= 0} onClick={() => mover(-1)} sx={{ color: "#94a3b8", textTransform: "none" }}>↑ Subir</Button>
                <Button size="small" disabled={pos >= sec.items.length - 1} onClick={() => mover(1)} sx={{ color: "#94a3b8", textTransform: "none" }}>Bajar ↓</Button>
                <Box sx={{ mt: 1 }}>
                  <Button size="small" onClick={borrar} sx={{ color: "#e74c3c", textTransform: "none" }}>Eliminar pregunta</Button>
                </Box>
              </>}
            </>}
          </PanelShell>
        )}
      </CmsPanelRoot>

      <Box sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3, flexWrap: "wrap", gap: 1 }}>
          <Box>
            <Typography sx={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: ACCENT }}>
              Administrador CMS
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, color: "#1e293b" }}>Preguntas frecuentes</Typography>
            <Typography sx={{ fontSize: "0.78rem", color: "#64748b" }}>
              Así se ven en el inicio, debajo de las opiniones. Haz clic en el encabezado o en una pregunta para editarla.
            </Typography>
          </Box>
          <Button size="small" variant="contained" onClick={() => abrir(NUEVO)}
            sx={{ fontSize: "0.72rem", textTransform: "none", bgcolor: ACCENT, "&:hover": { bgcolor: "#a93226" } }}>
            + Agregar pregunta
          </Button>
        </Box>
        <Box sx={{ overflowX: "auto", borderRadius: 2, border: "1px solid #e0e0e0", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
          <Box sx={{ minWidth: 900 }}>
            <Canvas sec={sec} active={zone} onEdit={abrir} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
