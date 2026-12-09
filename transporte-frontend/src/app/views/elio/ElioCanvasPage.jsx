import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert, Badge, Box, Button, Chip, CircularProgress, Collapse, Divider, IconButton, TextField,
  Tooltip, Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import VisibilityIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOffOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopyOutlined";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PublishIcon from "@mui/icons-material/RocketLaunchOutlined";
import UndoIcon from "@mui/icons-material/UndoOutlined";
import TouchIcon from "@mui/icons-material/TouchAppOutlined";
import WorkIcon from "@mui/icons-material/WorkOutline";
import WebAssetOutlinedIcon from "@mui/icons-material/WebAssetOutlined";
import VerticalAlignBottomOutlinedIcon from "@mui/icons-material/VerticalAlignBottomOutlined";

import {
  cmsDescartar, cmsGuardar, cmsPagina, cmsPublicar, cmsSeo,
} from "app/api/elio_cms.api";
import { confirmAction, handleErrorMessages, toastSuccess } from "app/components/notify-messages";
import { GroupEditor } from "./canvas/CmsFields";
import { ELIO } from "./canvas/elioTheme";

const PAGINAS = [
  { slug: "inicio", nombre: "Inicio" },
  { slug: "nosotros", nombre: "Nosotros" },
  { slug: "servicios", nombre: "Servicios" },
  { slug: "contacto", nombre: "Contacto" },
  { slug: "bolsa-trabajo", nombre: "Bolsa de trabajo" },
];
const clone = (o) => JSON.parse(JSON.stringify(o ?? {}));

/* ───────────────────────── piezas visuales ───────────────────────── */
const iconBtn = { width: 30, height: 30, borderRadius: "8px", color: ELIO.muted, "&:hover": { color: ELIO.blue, background: "rgba(0,98,160,.08)" } };

function SectionRow({ s, index, total, onOpen, onToggle, onMove, movable }) {
  return (
    <Box
      onClick={onOpen}
      sx={{
        display: "flex", alignItems: "center", gap: 1, px: 1.25, py: 1, borderRadius: "10px", cursor: "pointer",
        border: `1px solid transparent`, opacity: s.hidden ? 0.55 : 1,
        "&:hover": { background: ELIO.soft, borderColor: ELIO.line },
      }}
    >
      <Box sx={{ width: 24, fontFamily: "IBM Plex Mono, monospace", fontSize: 11, color: ELIO.muted }}>{String(index + 1).padStart(2, "0")}</Box>
      <Typography sx={{ flex: 1, fontSize: 14, fontWeight: 600, color: ELIO.ink, lineHeight: 1.25 }}>
        {s.label}
        {s.hidden && <Box component="span" sx={{ ml: 1, fontSize: 11, color: ELIO.red, fontWeight: 600 }}>Oculta</Box>}
      </Typography>
      {movable && (
        <>
          <Tooltip title="Subir"><span><IconButton size="small" sx={iconBtn} disabled={index === 0} onClick={(e) => { e.stopPropagation(); onMove(-1); }}><ArrowUpwardIcon sx={{ fontSize: 17 }} /></IconButton></span></Tooltip>
          <Tooltip title="Bajar"><span><IconButton size="small" sx={iconBtn} disabled={index === total - 1} onClick={(e) => { e.stopPropagation(); onMove(1); }}><ArrowDownwardIcon sx={{ fontSize: 17 }} /></IconButton></span></Tooltip>
        </>
      )}
      {onToggle && (
        <Tooltip title={s.hidden ? "Mostrar en la web" : "Ocultar en la web"}>
          <IconButton size="small" sx={iconBtn} onClick={(e) => { e.stopPropagation(); onToggle(); }}>
            {s.hidden ? <VisibilityOffIcon sx={{ fontSize: 18 }} /> : <VisibilityIcon sx={{ fontSize: 18 }} />}
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
}

function PanelTitle({ children, sub }) {
  return (
    <Box sx={{ mb: 1.5 }}>
      <Typography sx={{ fontFamily: ELIO.display, fontWeight: 700, fontSize: 22, textTransform: "uppercase", color: ELIO.ink, lineHeight: 1.05 }}>{children}</Typography>
      {sub && <Typography sx={{ fontSize: 13, color: ELIO.muted, mt: 0.5 }}>{sub}</Typography>}
    </Box>
  );
}

function Eyebrow({ children }) {
  return <Typography sx={{ fontSize: 11, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase", color: ELIO.muted, mt: 2.5, mb: 1 }}>{children}</Typography>;
}

/* ───────────────────────── página ───────────────────────── */
export default function ElioCanvasPage() {
  const { slug = "inicio" } = useParams();
  const navigate = useNavigate();
  const pagina = PAGINAS.find((p) => p.slug === slug) || PAGINAS[0];

  const [info, setInfo] = useState(null);          // respuesta de /pagina
  const [docs, setDocs] = useState({ pagina: {}, comun: {} });
  const [sections, setSections] = useState([]);   // desde el iframe (cms:ready)
  const [section, setSection] = useState(null);   // sección abierta en el panel
  const [focus, setFocus] = useState(null);
  const [openItem, setOpenItem] = useState(null); // "lista:i"
  const [frameKey, setFrameKey] = useState(0);
  const [estado, setEstado] = useState("listo");  // listo | guardando | guardado | error
  const [pendientes, setPendientes] = useState(0);
  const [publicando, setPublicando] = useState(false);
  const [seo, setSeo] = useState({ titulo_seo: "", descripcion_seo: "", og_imagen: "" });
  const [stage, setStage] = useState({ w: 1000, h: 700 });

  const frameRef = useRef(null);
  const stageRef = useRef(null);
  const docsRef = useRef(docs);
  const saveTimer = useRef(null);
  const scrollY = useRef(0);
  const pendingFocus = useRef(null);
  const focusRef = useRef(null);
  docsRef.current = docs;

  const origin = useMemo(() => { try { return new URL(info?.preview_url).origin; } catch { return "*"; } }, [info]);
  const send = useCallback((msg) => frameRef.current?.contentWindow?.postMessage({ __elioCms: true, ...msg }, origin), [origin]);

  /* ---------- carga ---------- */
  const cargar = useCallback(async () => {
    setInfo(null); setSection(null); setSections([]); setFocus(null);
    try {
      const r = await cmsPagina(slug);
      const norm = (o) => (Array.isArray(o) ? {} : o || {});
      setDocs({ pagina: norm(r.contenido), comun: norm(r.comun) });
      setPendientes(r.pendientes || 0);
      setInfo(r);
      setSeo({ titulo_seo: r.titulo_seo || "", descripcion_seo: r.descripcion_seo || "", og_imagen: r.og_imagen || "" });
      scrollY.current = 0;
      setFrameKey((k) => k + 1);
    } catch (e) {
      handleErrorMessages("No se pudo abrir la página", e);
    }
  }, [slug]);

  useEffect(() => { cargar(); }, [cargar]);

  /* ---------- guardado (borrador) ---------- */
  const guardarAhora = useCallback(async () => {
    clearTimeout(saveTimer.current);
    saveTimer.current = null;
    setEstado("guardando");
    try {
      const etiquetas = {};
      sections.forEach((s) => { etiquetas[s.sec] = s.label; });
      const r = await cmsGuardar(slug, { contenido: docsRef.current.pagina, comun: docsRef.current.comun, etiquetas });
      setPendientes(r.result?.pendientes ?? 0);
      setEstado("guardado");
    } catch (e) {
      setEstado("error");
      handleErrorMessages("No se pudo guardar el borrador", e);
      throw e;
    }
  }, [slug, sections]);

  const programarGuardado = useCallback(() => {
    setEstado("guardando");
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { guardarAhora().catch(() => {}); }, 900);
  }, [guardarAhora]);

  useEffect(() => () => clearTimeout(saveTimer.current), []);

  const recargarVista = useCallback(async () => {
    await guardarAhora();
    setFrameKey((k) => k + 1);
  }, [guardarAhora]);

  /* ---------- mensajes del lienzo ---------- */
  useEffect(() => {
    const onMsg = (e) => {
      if (!frameRef.current || e.source !== frameRef.current.contentWindow) return;
      const m = e.data;
      if (!m || !m.__elioCms) return;
      if (m.type === "cms:ready") {
        setSections(m.sections || []);
        if (scrollY.current) send({ type: "cms:scrollTo", y: scrollY.current });
        if (pendingFocus.current) {
          send({ type: "cms:get", ...pendingFocus.current });
          pendingFocus.current = null;
        }
      } else if (m.type === "cms:section") {
        setSection(m.section);
        setFocus(m.focus || null);
        if (m.focus?.list != null) setOpenItem(`${m.focus.list}:${m.focus.item}`);
      } else if (m.type === "cms:scroll") {
        scrollY.current = m.y || 0;
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [send]);

  useEffect(() => {
    if (focusRef.current) focusRef.current.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [focus, section?.sec]);

  /* ---------- tamaño del lienzo ---------- */
  useEffect(() => {
    if (!stageRef.current) return undefined;
    const ro = new ResizeObserver(([e]) => setStage({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, []);
  // La vista del CMS conserva siempre el ancho de escritorio. El zoom solo
  // ajusta su representación al espacio disponible; no cambia el viewport web.
  const devW = 1440;
  const scale = Math.min(1, Math.max(0.25, (stage.w - 48) / devW));
  const frameH = Math.max(400, (stage.h - 32) / scale);

  /* ---------- documento ---------- */
  const docKey = (scope) => (scope === "comun" ? "comun" : "pagina");

  const mutarDoc = (scope, sec, fn) => {
    setDocs((prev) => {
      const next = clone(prev);
      const k = docKey(scope);
      next[k][sec] = next[k][sec] || {};
      fn(next[k][sec]);
      docsRef.current = next;
      return next;
    });
  };

  const asegurarLista = (secDoc, list) => {
    secDoc.lists = secDoc.lists || {};
    if (!secDoc.lists[list]) {
      const l = section?.lists?.find((x) => x.list === list);
      secDoc.lists[list] = (l?.items || []).map((it) => ({ tpl: it.tpl, visible: !it.hidden, fields: {} }));
    }
    return secDoc.lists[list];
  };

  /** Cambio de un campo: vista en vivo + documento + guardado diferido */
  const cambiarCampo = (ctx, role, key, value, previewUrl) => {
    const { scope, sec } = section;
    send({ type: "cms:apply", scope, sec, list: ctx.list ?? null, item: ctx.item ?? null, role, key, value });
    mutarDoc(scope, sec, (d) => {
      if (ctx.list != null) {
        const items = asegurarLista(d, ctx.list);
        const it = items[ctx.item];
        if (!it) return;
        it.fields = { ...(it.fields || {}), [key]: value };
      } else {
        d.fields = { ...(d.fields || {}), [key]: value };
      }
    });
    // Reflejar el valor en el panel
    setSection((s) => {
      const n = clone(s);
      const grupos = ctx.list != null ? n.lists.find((l) => l.list === ctx.list)?.items.find((i) => i.i === ctx.item)?.groups : n.groups;
      (grupos || []).forEach((g) => {
        const r = g.roles[role];
        if (r && r.key === key && g.gid === ctx.gid) {
          r.value = value;
          if (previewUrl) r.preview = previewUrl;
        }
      });
      return n;
    });
    programarGuardado();
  };

  /* ---------- operaciones de estructura (guardan y recargan la vista) ---------- */
  const reabrir = (focusInfo = null) => {
    if (section) pendingFocus.current = { scope: section.scope, sec: section.sec, focus: focusInfo };
  };

  const alternarSeccion = async (s) => {
    mutarDoc(s.scope, s.sec, (d) => { d.visible = !!s.hidden; });
    if (section && section.sec === s.sec && section.scope === s.scope) reabrir();
    await recargarVista();
  };

  const moverSeccion = async (idx, dir) => {
    const pag = sections.filter((s) => s.scope === "pagina");
    const j = idx + dir;
    if (j < 0 || j >= pag.length) return;
    const orden = pag.map((s) => s.sec);
    [orden[idx], orden[j]] = [orden[j], orden[idx]];
    setDocs((prev) => {
      const next = clone(prev);
      orden.forEach((sec, i) => { next.pagina[sec] = { ...(next.pagina[sec] || {}), orden: i }; });
      docsRef.current = next;
      return next;
    });
    if (section) reabrir();
    await recargarVista();
  };

  const opItem = async (list, i, op) => {
    if (op === "borrar") {
      const r = await confirmAction("¿Eliminar este elemento?", "Sí, eliminar", "Cancelar");
      if (!r?.isConfirmed) return;
    }
    const { scope, sec } = section;
    let nuevoFoco = i;
    mutarDoc(scope, sec, (d) => {
      const items = asegurarLista(d, list);
      if (op === "duplicar") { items.splice(i + 1, 0, clone(items[i])); nuevoFoco = i + 1; }
      if (op === "borrar") { items.splice(i, 1); nuevoFoco = null; }
      if (op === "ocultar") items[i].visible = items[i].visible === false;
      if (op === "subir" && i > 0) { [items[i - 1], items[i]] = [items[i], items[i - 1]]; nuevoFoco = i - 1; }
      if (op === "bajar" && i < items.length - 1) { [items[i + 1], items[i]] = [items[i], items[i + 1]]; nuevoFoco = i + 1; }
    });
    setOpenItem(nuevoFoco != null ? `${list}:${nuevoFoco}` : null);
    reabrir(nuevoFoco != null ? { list, item: nuevoFoco } : null);
    await recargarVista();
  };

  /* ---------- publicar / descartar / SEO ---------- */
  const publicar = async () => {
    setPublicando(true);
    try {
      if (saveTimer.current) await guardarAhora();
      const r = await cmsPublicar();
      setPendientes(0);
      toastSuccess(r.message || "Cambios publicados");
    } catch (e) {
      handleErrorMessages("No se pudo publicar", e);
    } finally {
      setPublicando(false);
    }
  };

  const descartar = async () => {
    const r = await confirmAction("¿Descartar los cambios sin publicar de esta página y de los bloques comunes?", "Sí, descartar", "Cancelar");
    if (!r?.isConfirmed) return;
    clearTimeout(saveTimer.current);
    try {
      await cmsDescartar(slug);
      toastSuccess("Se restauró lo que está publicado");
      cargar();
    } catch (e) {
      handleErrorMessages("No se pudo descartar", e);
    }
  };

  const guardarSeo = async () => {
    try {
      await cmsSeo(slug, seo);
      toastSuccess("Datos para buscadores guardados");
    } catch (e) {
      handleErrorMessages("No se pudo guardar", e);
    }
  };

  const abrirSeccion = (s) => {
    send({ type: "cms:goto", scope: s.scope, sec: s.sec });
    send({ type: "cms:get", scope: s.scope, sec: s.sec });
  };

  /* ───────────────────────── render del panel ───────────────────────── */
  const pagSecs = sections.filter((s) => s.scope === "pagina");
  const comSecs = sections.filter((s) => s.scope === "comun");
  const headerSec = comSecs.find((s) => s.sec === "encabezado");
  const footerSec = comSecs.find((s) => s.sec === "pie");

  const panelEstructura = (
    <Box>
      <PanelTitle sub="Haga clic en cualquier texto, foto o botón de la vista para editarlo.">{pagina.nombre}</PanelTitle>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1, p: 1.25, borderRadius: "10px", background: "rgba(0,98,160,.06)", color: ELIO.blue700, fontSize: 13 }}>
        <TouchIcon sx={{ fontSize: 18 }} />
        <span>Los cambios se guardan solos como borrador. Se ven en la web al pulsar <b>Publicar</b>.</span>
      </Box>

      <Eyebrow>Elementos del sitio</Eyebrow>
      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
        <Button fullWidth variant="outlined" startIcon={<WebAssetOutlinedIcon />} disabled={!headerSec}
          onClick={() => headerSec && abrirSeccion(headerSec)}
          sx={{ justifyContent: "flex-start", textTransform: "none", borderColor: ELIO.line, color: ELIO.ink }}>
          Header y navegación
        </Button>
        <Button fullWidth variant="outlined" startIcon={<VerticalAlignBottomOutlinedIcon />} disabled={!footerSec}
          onClick={() => footerSec && abrirSeccion(footerSec)}
          sx={{ justifyContent: "flex-start", textTransform: "none", borderColor: ELIO.line, color: ELIO.ink }}>
          Footer
        </Button>
      </Box>

      <Eyebrow>Secciones de la página</Eyebrow>
      {!sections.length && <Box sx={{ py: 3, textAlign: "center" }}><CircularProgress size={22} /></Box>}
      {pagSecs.map((s, i) => (
        <SectionRow key={s.sec} s={s} index={i} total={pagSecs.length} movable
          onOpen={() => abrirSeccion(s)} onToggle={() => alternarSeccion(s)} onMove={(d) => moverSeccion(i, d)} />
      ))}

      <Eyebrow>Otros elementos comunes</Eyebrow>
      {comSecs.filter((s) => !["encabezado", "pie"].includes(s.sec)).map((s, i) => (
        <SectionRow key={s.sec} s={s} index={i} total={comSecs.length}
          onOpen={() => abrirSeccion(s)} onToggle={s.sec === "whatsapp" ? () => alternarSeccion(s) : null} />
      ))}

      <Eyebrow>Buscadores (Google)</Eyebrow>
      <Box sx={{ display: "grid", gap: 1.25 }}>
        <TextField size="small" label="Título de la pestaña" value={seo.titulo_seo} inputProps={{ maxLength: 70 }}
          helperText={`${seo.titulo_seo.length}/70`} onChange={(e) => setSeo({ ...seo, titulo_seo: e.target.value })} />
        <TextField size="small" multiline minRows={2} label="Descripción" value={seo.descripcion_seo} inputProps={{ maxLength: 170 }}
          helperText={`${seo.descripcion_seo.length}/170`} onChange={(e) => setSeo({ ...seo, descripcion_seo: e.target.value })} />
        <TextField size="small" label="Imagen al compartir (Open Graph)" value={seo.og_imagen} inputProps={{ maxLength: 500 }}
          helperText="Ruta pública o URL HTTPS de la imagen" onChange={(e) => setSeo({ ...seo, og_imagen: e.target.value })} />
        <Button variant="outlined" size="small" onClick={guardarSeo} sx={{ justifySelf: "start", textTransform: "none", fontWeight: 600 }}>Guardar datos de buscadores</Button>
      </Box>
    </Box>
  );

  const renderGroups = (groups, ctxBase) => (
    <Box sx={{ display: "grid", gap: 1.25 }}>
      {groups.map((g) => {
        const isFocus = focus?.gid === g.gid;
        return (
          <GroupEditor key={g.gid} group={g} focused={isFocus} innerRef={isFocus ? focusRef : undefined}
            onRole={(role, key, value, url) => cambiarCampo({ ...ctxBase, gid: g.gid }, role, key, value, url)} />
        );
      })}
    </Box>
  );

  const secIndex = section ? pagSecs.findIndex((s) => s.sec === section.sec) : -1;
  const panelSeccion = section && (
    <Box>
      <Button size="small" startIcon={<ArrowBackIcon />} onClick={() => { setSection(null); setFocus(null); send({ type: "cms:deselect" }); }}
        sx={{ textTransform: "none", color: ELIO.muted, fontWeight: 600, mb: 1, ml: -1 }}>
        Todas las secciones
      </Button>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
        <Box sx={{ flex: 1 }}>
          <PanelTitle sub={section.scope === "comun" ? "Se muestra en todas las páginas" : undefined}>{section.label}</PanelTitle>
        </Box>
        {section.scope === "pagina" && (
          <>
            <Tooltip title="Subir sección"><span><IconButton sx={iconBtn} disabled={secIndex <= 0} onClick={() => moverSeccion(secIndex, -1)}><ArrowUpwardIcon sx={{ fontSize: 18 }} /></IconButton></span></Tooltip>
            <Tooltip title="Bajar sección"><span><IconButton sx={iconBtn} disabled={secIndex >= pagSecs.length - 1} onClick={() => moverSeccion(secIndex, 1)}><ArrowDownwardIcon sx={{ fontSize: 18 }} /></IconButton></span></Tooltip>
          </>
        )}
        {(section.scope === "pagina" || section.sec === "whatsapp") && (
          <Tooltip title={section.hidden ? "Mostrar en la web" : "Ocultar en la web"}>
            <IconButton sx={iconBtn} onClick={() => alternarSeccion(section)}>
              {section.hidden ? <VisibilityOffIcon sx={{ fontSize: 19 }} /> : <VisibilityIcon sx={{ fontSize: 19 }} />}
            </IconButton>
          </Tooltip>
        )}
      </Box>
      {section.hidden && <Alert severity="warning" sx={{ mb: 1.5, borderRadius: "10px" }}>Esta sección está oculta: no se muestra en la web.</Alert>}

      {slug === "bolsa-trabajo" && section.sec === "jobs" && (
        <Alert severity="info" icon={<WorkIcon />} sx={{ mb: 1.5, borderRadius: "10px" }}
          action={<Button size="small" onClick={() => navigate("/bolsa/convocatorias")}>Abrir</Button>}>
          Los puestos se publican desde <b>Bolsa de trabajo → Convocatorias</b>.
        </Alert>
      )}

      {section.groups.length > 0 && (
        <>
          <Eyebrow>Textos e imágenes</Eyebrow>
          {renderGroups(section.groups, {})}
        </>
      )}

      {section.lists.map((l, li) => (
        <Box key={l.list}>
          <Eyebrow>{section.lists.length > 1 ? `Elementos · grupo ${li + 1}` : "Elementos"} ({l.items.length})</Eyebrow>
          <Box sx={{ display: "grid", gap: 0.75 }}>
            {l.items.map((it, idx) => {
              const id = `${l.list}:${it.i}`;
              const abierto = openItem === id;
              return (
                <Box key={id} sx={{ border: `1px solid ${abierto ? ELIO.blue : ELIO.line}`, borderRadius: "12px", overflow: "hidden", background: "#fff", opacity: it.hidden ? 0.6 : 1 }}
                  onMouseEnter={() => send({ type: "cms:hover", scope: section.scope, sec: section.sec, list: l.list, item: it.i })}
                  onMouseLeave={() => send({ type: "cms:hover", scope: section.scope, sec: section.sec, list: null })}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, p: 1, cursor: "pointer" }}
                    onClick={() => { setOpenItem(abierto ? null : id); if (!abierto) send({ type: "cms:hover", scope: section.scope, sec: section.sec, list: l.list, item: it.i, reveal: true }); }}>
                    {it.thumb ? (
                      <Box component="img" src={it.thumb} alt="" sx={{ width: 40, height: 40, borderRadius: "8px", objectFit: "cover", background: ELIO.soft, flexShrink: 0 }} />
                    ) : (
                      <Box sx={{ width: 40, height: 40, borderRadius: "8px", background: ELIO.soft, display: "grid", placeItems: "center", fontFamily: "IBM Plex Mono, monospace", fontSize: 12, color: ELIO.muted, flexShrink: 0 }}>{String(idx + 1).padStart(2, "0")}</Box>
                    )}
                    <Typography sx={{ flex: 1, minWidth: 0, fontSize: 13.5, fontWeight: 600, color: ELIO.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {it.title || `Elemento ${idx + 1}`}
                    </Typography>
                    {it.hidden && <Chip size="small" label="Oculto" sx={{ height: 20, fontSize: 11 }} />}
                    <ExpandMoreIcon sx={{ color: ELIO.muted, transform: abierto ? "rotate(180deg)" : "none", transition: "transform 200ms ease" }} />
                  </Box>
                  <Collapse in={abierto} unmountOnExit>
                    <Divider />
                    <Box sx={{ display: "flex", gap: 0.25, px: 1, py: 0.5, background: ELIO.soft }}>
                      <Tooltip title="Subir"><span><IconButton size="small" sx={iconBtn} disabled={idx === 0} onClick={() => opItem(l.list, it.i, "subir")}><ArrowUpwardIcon sx={{ fontSize: 17 }} /></IconButton></span></Tooltip>
                      <Tooltip title="Bajar"><span><IconButton size="small" sx={iconBtn} disabled={idx === l.items.length - 1} onClick={() => opItem(l.list, it.i, "bajar")}><ArrowDownwardIcon sx={{ fontSize: 17 }} /></IconButton></span></Tooltip>
                      <Tooltip title={it.hidden ? "Mostrar" : "Ocultar"}><IconButton size="small" sx={iconBtn} onClick={() => opItem(l.list, it.i, "ocultar")}>{it.hidden ? <VisibilityOffIcon sx={{ fontSize: 17 }} /> : <VisibilityIcon sx={{ fontSize: 17 }} />}</IconButton></Tooltip>
                      <Tooltip title="Duplicar"><IconButton size="small" sx={iconBtn} onClick={() => opItem(l.list, it.i, "duplicar")}><ContentCopyIcon sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                      <Box sx={{ flex: 1 }} />
                      <Tooltip title="Eliminar"><span><IconButton size="small" sx={{ ...iconBtn, "&:hover": { color: ELIO.red, background: "rgba(201,41,42,.08)" } }} disabled={l.items.length <= 1} onClick={() => opItem(l.list, it.i, "borrar")}><DeleteIcon sx={{ fontSize: 17 }} /></IconButton></span></Tooltip>
                    </Box>
                    <Box sx={{ p: 1.25 }}>
                      {it.groups.length ? renderGroups(it.groups, { list: l.list, item: it.i })
                        : <Typography fontSize={13} color={ELIO.muted}>Este elemento no tiene textos editables.</Typography>}
                    </Box>
                  </Collapse>
                </Box>
              );
            })}
          </Box>
        </Box>
      ))}
    </Box>
  );

  const textoEstado = { listo: "", guardando: "Guardando…", guardado: "Borrador guardado", error: "Error al guardar" }[estado];

  /* ───────────────────────── layout ───────────────────────── */
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: { xs: "auto", md: "calc(100vh - 112px)" }, minHeight: 560, background: ELIO.soft, fontFamily: "Barlow, system-ui, sans-serif" }}>
      {/* Barra superior */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, px: 2, py: 1.25, background: "#fff", borderBottom: `1px solid ${ELIO.line}`, flexWrap: "wrap" }}>
        <Box sx={{ flex: 1 }} />

        <Typography sx={{ fontSize: 12.5, color: estado === "error" ? ELIO.red : ELIO.muted, minWidth: 110, textAlign: "right" }}>{textoEstado}</Typography>

        <Tooltip title="Abrir la página publicada">
          <span><Button size="small" variant="text" startIcon={<OpenInNewIcon />} disabled={!info} href={info?.web_url} target="_blank" rel="noopener"
            sx={{ textTransform: "none", fontWeight: 600, color: ELIO.text }}>Ver web</Button></span>
        </Tooltip>
        <Button size="small" startIcon={<UndoIcon />} onClick={descartar} disabled={!pendientes}
          sx={{ textTransform: "none", fontWeight: 600, color: ELIO.muted }}>Descartar</Button>
        <Badge color="success" badgeContent={pendientes || 0} invisible={!pendientes} max={99}>
          <Button variant="contained" disableElevation onClick={publicar} disabled={publicando || (!pendientes && estado !== "guardando")}
            startIcon={publicando ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : <PublishIcon />}
            sx={{
              borderRadius: "999px", px: 2.5, textTransform: "none", fontWeight: 600, background: ELIO.blue,
              boxShadow: "0 12px 28px -14px rgba(0,98,160,.7)", "&:hover": { background: ELIO.blue600 },
              "&:active": { transform: "scale(0.97)" }, transition: `transform 140ms ${ELIO.ease}, background-color 200ms ease`,
            }}>
            Publicar
          </Button>
        </Badge>
      </Box>

      <Box sx={{ display: "flex", flexDirection: { xs: "column-reverse", md: "row" }, flex: 1, minHeight: 0 }}>
        {/* Panel lateral */}
        <Box sx={{ width: { xs: "100%", md: 360 }, flexShrink: 0, background: "#fff", borderRight: { md: `1px solid ${ELIO.line}` }, overflowY: "auto", p: 2.25 }}>
          {!info ? <Box sx={{ py: 6, textAlign: "center" }}><CircularProgress size={24} /></Box> : (section ? panelSeccion : panelEstructura)}
        </Box>

        {/* Lienzo */}
        <Box ref={stageRef} sx={{ flex: 1, minWidth: 0, minHeight: { xs: 520, md: 0 }, position: "relative", overflow: "hidden", background: `radial-gradient(circle at 1px 1px, rgba(13,44,71,.08) 1px, transparent 0) 0 0/22px 22px, ${ELIO.soft2}` }}>
          {info && (
            <Box sx={{
              position: "absolute", top: 16, left: "50%", width: devW, height: frameH,
              transform: `translateX(-50%) scale(${scale})`, transformOrigin: "top center",
              borderRadius: "14px", overflow: "hidden", background: "#fff",
              boxShadow: "0 34px 80px -30px rgba(13,44,71,.38)", border: `1px solid ${ELIO.line}`,
              transition: `width 320ms ${ELIO.ease}`,
            }}>
              <iframe key={frameKey} ref={frameRef} title={`Vista de ${pagina.nombre}`} src={info.preview_url}
                style={{ width: "100%", height: "100%", border: 0, display: "block" }} />
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
