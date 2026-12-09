import { useState, useEffect, useRef } from "react";
import { Box, Typography, Button, CircularProgress, MenuItem, Switch, FormControlLabel } from "@mui/material";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import ContentPasteIcon from "@mui/icons-material/ContentPaste";
import CloudUploadIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import FormatQuoteIcon from "@mui/icons-material/FormatQuote";
import ChatIcon from "@mui/icons-material/ChatOutlined";

import {
  listarRossety, crear, actualizar, eliminar, actualizarSeccionRossety, ordenarRossety,
} from "../../../api/web_testimonios.api";
import { toastSuccess, handleErrorMessages, handleErrorMessagesSimple, confirmAction } from "../../../components/notify-messages";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";
import { ACCENT, DarkField, SectionTag, Sep, EditZone, PreviewHead, PanelShell } from "../rossety_cms/rossetyCms";

const NUEVO = "nuevo";

const PREVIEW_CSS = `
.rcc-quotes{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.rcc-quote{background:#fff;border-radius:20px;padding:26px;box-shadow:0 2px 16px rgba(43,26,29,.07);height:100%}
.rcc-quote.is-off{opacity:.45}
.rcc-stars{color:var(--gold);font-size:18px;margin-bottom:8px}
.rcc-quote p.t{font-size:15px}
.rcc-who{margin-top:18px;display:flex;align-items:center;gap:14px;font-weight:600;font-size:15px}
.rcc-who small{display:block;font-weight:400;color:var(--muted);font-size:13px}
.rcc-avatar{width:52px;height:52px;flex:none;border-radius:50%;object-fit:cover;object-position:center 20%;border:2px solid var(--red-soft);box-shadow:0 0 0 2px var(--red);background:var(--red-soft)}
.rcc-add{display:flex;align-items:center;justify-content:center;min-height:180px;border:2px dashed var(--red);border-radius:20px;color:var(--red);font-weight:600;background:#fff}
.rcc-off{display:inline-block;margin-bottom:8px;padding:2px 10px;border-radius:999px;background:#eee;color:#666;font-size:11px}
.rcc-note{margin-top:14px;text-align:center;color:var(--muted);font-size:12.5px}
.rcc-quote.rcc-shotcard{padding:10px;display:flex;align-items:center;position:relative}
.rcc-shotcard img{display:block;width:100%;height:auto;border-radius:14px}
.rcc-link{position:absolute;right:16px;bottom:16px;padding:4px 10px;border-radius:999px;background:var(--red);color:#fff;font-size:11px;font-weight:700}
@container(max-width:900px){.rcc-quotes{grid-template-columns:1fr}}
`;

function Canvas({ sec, active, onEdit, preview }) {
  return (
    <div className="rcc">
      <PreviewHead css={PREVIEW_CSS} />
      <section className="rcc-section rcc-cream"><div className="rcc-wrap">
        <EditZone id="seccion" label="Encabezado" active={active} onEdit={onEdit}>
          <div className="rcc-head" style={{ marginBottom: 0 }}>
            <span className="rcc-eyebrow">{sec.eyebrow}</span>
            <h2 className="rcc-title">{sec.titulo}</h2>
          </div>
        </EditZone>
        <div className="rcc-quotes" style={{ marginTop: 36 }}>
          {sec.items.map(q => (
            <EditZone key={q.id} id={q.id} label={"reseña de " + q.nombre} active={active} onEdit={onEdit}>
              {q.tipo === "captura" ? (
                <div className={"rcc-quote rcc-shotcard" + (q.activo === "N" ? " is-off" : "")}>
                  <img src={preview[q.id] || q.captura} alt={q.nombre} />
                  {q.enlace && <span className="rcc-link">↗ Abre un enlace</span>}
                  {q.activo === "N" && <span className="rcc-off" style={{ position: "absolute", left: 16, top: 16 }}>Oculta en la web</span>}
                </div>
              ) : (
              <div className={"rcc-quote" + (q.activo === "N" ? " is-off" : "")}>
                {q.activo === "N" && <span className="rcc-off">Oculta en la web</span>}
                <div className="rcc-stars">{"★".repeat(q.estrellas)}</div>
                <p className="t">"{q.texto}"</p>
                <p className="rcc-who">
                  {(preview[q.id] || q.avatar) ? <img className="rcc-avatar" src={preview[q.id] || q.avatar} alt="" /> : <span className="rcc-avatar" />}
                  <span>{q.nombre}<small>{q.ciudad}</small></span>
                </p>
              </div>
              )}
            </EditZone>
          ))}
          <div className="rcc-add" style={{ cursor: "pointer" }} onClick={() => onEdit(NUEVO)}>+ Agregar reseña</div>
        </div>
        <p className="rcc-note">En la web las reseñas se muestran en carrusel (3 a la vez en escritorio) y avanzan solas.</p>
      </div></section>
    </div>
  );
}

function ImgUpload({ src, onSelect }) {
  const ref = useRef();
  return (
    <Box onClick={() => ref.current.click()} sx={{
      width: 96, height: 96, borderRadius: "50%", cursor: "pointer", overflow: "hidden", mb: 1.5,
      border: "2px dashed rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center",
      bgcolor: "rgba(255,255,255,0.05)", "&:hover": { borderColor: ACCENT },
    }}>
      {src ? <Box component="img" src={src} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
        : <PhotoCameraIcon sx={{ color: "#64748b" }} />}
      <input ref={ref} type="file" accept="image/*" hidden onChange={e => e.target.files[0] && onSelect(e.target.files[0])} />
    </Box>
  );
}

// Imagen de evidencia: subir, arrastrar o pegar (Ctrl+V / botón «Pegar imagen»)
function CapturaUpload({ src, onSelect, onClear }) {
  const ref = useRef();
  const [drag, setDrag] = useState(false);
  const [aviso, setAviso] = useState("");

  const tomar = (f) => {
    if (f && /^image\//.test(f.type)) { setAviso(""); onSelect(f); } else setAviso("El archivo debe ser una imagen (JPG, PNG, WEBP o GIF).");
  };
  const pegar = async () => {
    try {
      const items = await navigator.clipboard.read();
      for (const it of items) {
        const tipo = it.types.find((x) => x.startsWith("image/"));
        if (tipo) { const b = await it.getType(tipo); tomar(new File([b], "captura-pegada." + tipo.split("/")[1], { type: tipo })); return; }
      }
      setAviso("No hay ninguna imagen en el portapapeles. Copia una captura y vuelve a intentarlo.");
    } catch { setAviso("El navegador no dejó leer el portapapeles. Presiona Ctrl+V con esta pantalla abierta."); }
  };

  return (
    <>
      <Box onClick={() => ref.current.click()} tabIndex={0}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); tomar(e.dataTransfer.files?.[0]); }}
        sx={{
          minHeight: 150, maxHeight: 280, overflow: "hidden", borderRadius: "10px", cursor: "pointer", mb: 1,
          border: "2px dashed " + (drag ? ACCENT : "rgba(255,255,255,0.25)"), bgcolor: drag ? "rgba(231,76,60,.1)" : "rgba(255,255,255,0.04)",
          display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 0.5, "&:hover": { borderColor: ACCENT },
        }}>
        {src
          ? <Box component="img" src={src} alt="" sx={{ width: "100%", height: "100%", objectFit: "contain", display: "block", bgcolor: "#fff" }} />
          : <>
              <CloudUploadIcon sx={{ color: "#64748b", fontSize: 34 }} />
              <Typography sx={{ color: "#94a3b8", fontSize: "0.75rem", textAlign: "center", px: 2 }}>
                Haz clic para subir, arrastra la imagen aquí o pégala con Ctrl+V
              </Typography>
            </>}
        <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { tomar(e.target.files[0]); e.target.value = ""; }} />
      </Box>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        <Button size="small" variant="outlined" startIcon={<ContentPasteIcon />} onClick={pegar}
          sx={{ textTransform: "none", color: ACCENT, borderColor: "rgba(231,76,60,.5)", fontSize: "0.72rem" }}>Pegar imagen</Button>
        <Button size="small" variant="outlined" startIcon={<CloudUploadIcon />} onClick={() => ref.current.click()}
          sx={{ textTransform: "none", color: "#cbd5e1", borderColor: "rgba(255,255,255,.25)", fontSize: "0.72rem" }}>Subir imagen</Button>
        {src && <Button size="small" startIcon={<DeleteOutlineIcon />} onClick={onClear} sx={{ textTransform: "none", color: "#f59e0b", fontSize: "0.72rem" }}>Quitar</Button>}
      </Box>
      {aviso && <Typography sx={{ color: "#fca5a5", fontSize: "0.68rem", mt: 0.75 }}>{aviso}</Typography>}
    </>
  );
}

export default function TestimoniosIndexPage() {
  const { panelLeft, panelWidth } = useCmsPanelLayout();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sec, setSec] = useState(null);
  const [zone, setZone] = useState(null);       // "seccion" | "nuevo" | id de reseña
  const [draft, setDraft] = useState(null);     // copia editable de la reseña abierta
  const [heading, setHeading] = useState({ eyebrow: "", titulo: "" });
  const [file, setFile] = useState(null);
  const [shot, setShot] = useState(null);       // imagen de evidencia elegida (tipo captura)
  const [preview, setPreview] = useState({});
  const panelOpen = zone !== null;
  useCmsPanelPush(panelOpen);

  const load = async () => {
    try {
      const data = await listarRossety();
      setSec(data);
      setHeading({ eyebrow: data.eyebrow, titulo: data.titulo });
      return data;
    } catch (e) { handleErrorMessages("Error al cargar", e); return null; }
  };
  useEffect(() => { setLoading(true); load().finally(() => setLoading(false)); }, []);

  useEffect(() => {
    if (!panelOpen || draft?.tipo !== "captura") return undefined;
    const onPaste = (e) => {
      const f = Array.from(e.clipboardData?.files || []).find((x) => /^image\//.test(x.type));
      if (!f) return;
      e.preventDefault();
      setShot(f); setPreview((p) => ({ ...p, __shot: URL.createObjectURL(f) }));
      toastSuccess("Imagen pegada");
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [panelOpen, draft?.tipo]);

  const abrir = id => {
    setFile(null); setShot(null);
    if (id === NUEVO) setDraft({ id: null, tipo: "texto", nombre: "", ciudad: "", texto: "", estrellas: 5, avatar: "", captura: "", enlace: "", activo: "S" });
    else if (id !== "seccion") setDraft({ ...sec.items.find(q => q.id === id) });
    setZone(id);
  };
  const cerrar = () => { setZone(null); setDraft(null); setFile(null); setShot(null); };

  const guardar = async () => {
    setSaving(true);
    try {
      if (zone === "seccion") {
        await actualizarSeccionRossety({ eyebrow: heading.eyebrow, titulo: heading.titulo });
        toastSuccess("Encabezado guardado");
      } else {
        const esCaptura = draft.tipo === "captura";
        if (esCaptura) {
          if (!shot && !draft.captura) { handleErrorMessagesSimple("Falta la imagen", "Sube, arrastra o pega la imagen de evidencia."); setSaving(false); return; }
        } else if (!draft.nombre.trim() || !draft.texto.trim()) {
          handleErrorMessagesSimple("Faltan datos", "Escribe el nombre y la opinión."); setSaving(false); return;
        }
        const fd = new FormData();
        fd.append("tipo", esCaptura ? "captura" : "texto");
        fd.append("nombre", draft.nombre || "");
        fd.append("Activo", draft.activo);
        fd.append("url_enlace", esCaptura ? (draft.enlace || "").trim() : "");
        if (esCaptura) {
          if (shot) fd.append("captura", shot);
        } else {
          fd.append("subtitulo", draft.ciudad || "");
          fd.append("testimonio", draft.texto);
          fd.append("calificacion", draft.estrellas);
          if (file) fd.append("image", file);
        }
        if (draft.id) {
          fd.append("id_testimonio", draft.id);
          await actualizar(fd);
        } else {
          fd.append("badge_seccion", "rossety");
          fd.append("seccion_titulo", heading.titulo);
          fd.append("seccion_eyebrow", heading.eyebrow);
          await crear(fd);
        }
        toastSuccess("Reseña guardada");
      }
      setPreview({});
      await load();
      cerrar();
    } catch (e) { handleErrorMessages("Error al guardar", e); }
    finally { setSaving(false); }
  };

  const borrar = async () => {
    const r = await confirmAction("¿Eliminar esta reseña?", "Sí, eliminar", "Cancelar");
    if (!r?.isConfirmed) return;
    setSaving(true);
    try {
      await eliminar({ id_testimonio: draft.id });
      toastSuccess("Reseña eliminada");
      await load(); cerrar();
    } catch (e) { handleErrorMessages("Error al eliminar", e); }
    finally { setSaving(false); }
  };

  const mover = async d => {
    const ids = sec.items.map(q => q.id);
    const i = ids.indexOf(draft.id), j = i + d;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    try { await ordenarRossety(ids); await load(); } catch (e) { handleErrorMessages("Error al ordenar", e); }
  };

  if (loading || !sec) return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
      <CircularProgress sx={{ color: ACCENT }} />
    </Box>
  );

  const meta = zone === "seccion"
    ? { label: "Encabezado", sub: "Etiqueta y título de la sección" }
    : { label: zone === NUEVO ? "Nueva reseña" : "Reseña", sub: "Aparece en el carrusel de la página de inicio" };
  const pos = draft?.id ? sec.items.findIndex(q => q.id === draft.id) : -1;
  const setD = patch => setDraft(p => ({ ...p, ...patch }));

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f0f4f8" }}>
      <CmsPanelRoot open={panelOpen} panelLeft={panelLeft} panelWidth={panelWidth} sx={{ display: "flex", flexDirection: "column" }}>
        {panelOpen && (
          <PanelShell meta={meta} onClose={cerrar} onSave={guardar} saving={saving}>
            {zone === "seccion" && <>
              <DarkField fullWidth size="small" label="Etiqueta superior" sx={{ mb: 1.5 }} value={heading.eyebrow}
                onChange={e => setHeading(h => ({ ...h, eyebrow: e.target.value }))} />
              <DarkField fullWidth size="small" label="Título" value={heading.titulo}
                onChange={e => setHeading(h => ({ ...h, titulo: e.target.value }))} />
            </>}

            {zone !== "seccion" && draft && <>
              <SectionTag>Tipo de testimonio</SectionTag>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", mb: 2, borderRadius: "8px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.15)" }}>
                {[["texto", "Descripción", FormatQuoteIcon], ["captura", "Captura", ChatIcon]].map(([k, label, Ico]) => (
                  <Box key={k} role="button" onClick={() => setD({ tipo: k })} sx={{
                    py: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 0.75, cursor: "pointer", fontSize: "0.78rem", fontWeight: 700,
                    bgcolor: draft.tipo === k ? "rgba(231,76,60,.18)" : "transparent", color: draft.tipo === k ? ACCENT : "#94a3b8",
                    "&:hover": { bgcolor: "rgba(255,255,255,.06)" },
                  }}><Ico sx={{ fontSize: 17 }} />{label}</Box>
                ))}
              </Box>
            </>}

            {zone !== "seccion" && draft && draft.tipo === "captura" && <>
              <SectionTag>Imagen de evidencia</SectionTag>
              <CapturaUpload src={shot ? preview.__shot : draft.captura}
                onSelect={(f) => { setShot(f); setPreview((p) => ({ ...p, __shot: URL.createObjectURL(f) })); }}
                onClear={() => { setShot(null); setD({ captura: "" }); }} />
              <Typography sx={{ color: "#64748b", fontSize: "0.68rem", my: 1.25, lineHeight: 1.5 }}>
                No es necesario completar nombre ni texto. La imagen se mostrará tal cual en la web.
              </Typography>
              <DarkField fullWidth size="small" label="Etiqueta opcional (alt)" sx={{ mb: 1.5 }} value={draft.nombre}
                onChange={e => setD({ nombre: e.target.value })} placeholder="Cliente satisfecho" />
              <DarkField fullWidth size="small" label="Enlace al hacer clic (opcional)" sx={{ mb: 0.5 }} value={draft.enlace}
                onChange={e => setD({ enlace: e.target.value })} placeholder="https://… (publicación, WhatsApp, reseña)" />
              <Typography sx={{ color: "#64748b", fontSize: "0.65rem", mb: 1.5, lineHeight: 1.45 }}>
                Si pones un enlace, al hacer clic en la imagen la web abre ese enlace en otra pestaña. Si lo dejas vacío, la imagen se amplía en pantalla.
              </Typography>
              <FormControlLabel sx={{ color: "#cbd5e1" }} label="Visible en la web"
                control={<Switch checked={draft.activo === "S"} onChange={e => setD({ activo: e.target.checked ? "S" : "N" })} />} />
              {draft.id && <>
                <Sep />
                <SectionTag>Orden en el carrusel</SectionTag>
                <Button size="small" disabled={pos <= 0} onClick={() => mover(-1)} sx={{ color: "#94a3b8", textTransform: "none" }}>← Antes</Button>
                <Button size="small" disabled={pos >= sec.items.length - 1} onClick={() => mover(1)} sx={{ color: "#94a3b8", textTransform: "none" }}>Después →</Button>
                <Box sx={{ mt: 1 }}>
                  <Button size="small" onClick={borrar} sx={{ color: "#e74c3c", textTransform: "none" }}>Eliminar reseña</Button>
                </Box>
              </>}
            </>}

            {zone !== "seccion" && draft && draft.tipo !== "captura" && <>
              <SectionTag>Foto del cliente</SectionTag>
              <ImgUpload src={file ? preview.__draft : draft.avatar}
                onSelect={f => { setFile(f); setPreview(p => ({ ...p, __draft: URL.createObjectURL(f) })); }} />
              <DarkField fullWidth size="small" label="Nombre" sx={{ mb: 1.5 }} value={draft.nombre} onChange={e => setD({ nombre: e.target.value })} />
              <DarkField fullWidth size="small" label="Ciudad o cargo" sx={{ mb: 1.5 }} value={draft.ciudad} onChange={e => setD({ ciudad: e.target.value })} />
              <DarkField fullWidth size="small" multiline rows={5} label="Opinión" sx={{ mb: 1.5 }} value={draft.texto} onChange={e => setD({ texto: e.target.value })} />
              <DarkField select fullWidth size="small" label="Estrellas" sx={{ mb: 1.5 }} value={draft.estrellas} onChange={e => setD({ estrellas: Number(e.target.value) })}>
                {[5, 4, 3, 2, 1].map(n => <MenuItem key={n} value={n}>{"★".repeat(n)} ({n})</MenuItem>)}
              </DarkField>
              <FormControlLabel sx={{ color: "#cbd5e1" }} label="Visible en la web"
                control={<Switch checked={draft.activo === "S"} onChange={e => setD({ activo: e.target.checked ? "S" : "N" })} />} />
              {draft.id && <>
                <Sep />
                <SectionTag>Orden en el carrusel</SectionTag>
                <Button size="small" disabled={pos <= 0} onClick={() => mover(-1)} sx={{ color: "#94a3b8", textTransform: "none" }}>← Antes</Button>
                <Button size="small" disabled={pos >= sec.items.length - 1} onClick={() => mover(1)} sx={{ color: "#94a3b8", textTransform: "none" }}>Después →</Button>
                <Box sx={{ mt: 1 }}>
                  <Button size="small" onClick={borrar} sx={{ color: "#e74c3c", textTransform: "none" }}>Eliminar reseña</Button>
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
            <Typography variant="h5" sx={{ fontWeight: 800, color: "#1e293b" }}>Testimonios de Rossety</Typography>
            <Typography sx={{ fontSize: "0.78rem", color: "#64748b" }}>
              Así se ven en el inicio. Haz clic en una reseña para editarla o agrega todas las que quieras.
            </Typography>
          </Box>
          <Button size="small" variant="contained" onClick={() => abrir(NUEVO)}
            sx={{ fontSize: "0.72rem", textTransform: "none", bgcolor: ACCENT, "&:hover": { bgcolor: "#a93226" } }}>
            + Agregar reseña
          </Button>
        </Box>
        <Box sx={{ overflowX: "auto", borderRadius: 2, border: "1px solid #e0e0e0", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
          <Box sx={{ minWidth: 900 }}>
            <Canvas sec={sec} active={zone} onEdit={abrir} preview={preview} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
