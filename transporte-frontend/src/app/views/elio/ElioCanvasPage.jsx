import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert, Badge, Box, Button, Chip, CircularProgress, Collapse, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, IconButton, Slide,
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
import LocalShippingIcon from "@mui/icons-material/LocalShippingOutlined";
import WebAssetOutlinedIcon from "@mui/icons-material/WebAssetOutlined";
import VerticalAlignBottomOutlinedIcon from "@mui/icons-material/VerticalAlignBottomOutlined";
import SaveIcon from "@mui/icons-material/SaveOutlined";
import CloseIcon from "@mui/icons-material/Close";

import {
  cmsDescartar, cmsGuardar, cmsPagina, cmsPublicar, cmsSeo,
} from "app/api/elio_cms.api";
import { confirmAction, handleErrorMessages, toastSuccess } from "app/components/notify-messages";
import { GroupEditor } from "./canvas/CmsFields";
import WhatsappConfig from "./canvas/WhatsappConfig";
import SeoPanel from "./canvas/SeoPanel";
import { ELIO } from "./canvas/elioTheme";

/* Bloques comunes con entrada propia en el menú lateral */
const BLOQUES = {
  encabezado: { nombre: "Encabezado", sec: "encabezado", sub: "Logo, menú de navegación y botón Cotizar. Se ve igual en todas las páginas." },
  pie: { nombre: "Pie de página", sec: "pie", sub: "Textos, enlaces, datos de contacto y redes. Se ve igual en todas las páginas." },
};

const PAGINAS = [
  { slug: "inicio", nombre: "Inicio" },
  { slug: "nosotros", nombre: "Nosotros" },
  { slug: "servicios", nombre: "Servicios" },
  { slug: "servicio-combustibles", nombre: "Servicio: Combustibles líquidos" },
  { slug: "servicio-carga", nombre: "Servicio: Carga en general" },
  { slug: "servicio-escolta", nombre: "Servicio: Camioneta de escolta" },
  { slug: "contacto", nombre: "Contacto" },
  { slug: "bolsa-trabajo", nombre: "Bolsa de trabajo" },
  { slug: "venta-unidades", nombre: "Venta de unidades" },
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
  const { slug: ruta = "inicio" } = useParams();
  const navigate = useNavigate();
  // /sitio-web/encabezado y /sitio-web/pie: bloques comunes; se editan sobre la página Inicio
  const bloque = BLOQUES[ruta] || null;
  const slug = bloque ? "inicio" : ruta;
  const pagina = bloque ? { slug: ruta, nombre: bloque.nombre } : PAGINAS.find((p) => p.slug === slug) || PAGINAS[0];

  const [info, setInfo] = useState(null);          // respuesta de /pagina
  const [docs, setDocs] = useState({ pagina: {}, comun: {} });
  const [sections, setSections] = useState([]);   // desde el iframe (cms:ready)
  const [section, setSection] = useState(null);   // sección abierta en el panel
  const [partes, setPartes] = useState([]);       // partes del encabezado / pie (modo bloque)
  const [guardandoParte, setGuardandoParte] = useState(false);
  const [focus, setFocus] = useState(null);
  const [openItem, setOpenItem] = useState(null); // "lista:i"
  const [nuevoItem, setNuevoItem] = useState(null); // modal "+ Agregar": { desc, list, groups }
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
  const bloqueRef = useRef(bloque);    // encabezado / pie: el lienzo muestra solo ese bloque
  bloqueRef.current = bloque;
  docsRef.current = docs;

  const origin = useMemo(() => { try { return new URL(info?.preview_url).origin; } catch { return "*"; } }, [info]);
  const send = useCallback((msg) => frameRef.current?.contentWindow?.postMessage({ __elioCms: true, ...msg }, origin), [origin]);

  /* ---------- carga ---------- */
  const cargar = useCallback(async () => {
    setInfo(null); setSection(null); setSections([]); setFocus(null);
    setPartes([]);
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

  // ruta: Inicio, Encabezado y Pie usan la misma página; recargar el lienzo al cambiar entre ellos
  useEffect(() => { cargar(); }, [cargar, ruta]);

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
        // Entrada desde el menú "Encabezado" / "Pie de página": solo ese bloque, con lápices
        if (bloqueRef.current) send({ type: "cms:solo", scope: "comun", sec: bloqueRef.current.sec });
        else if (scrollY.current) send({ type: "cms:scrollTo", y: scrollY.current });
        if (pendingFocus.current) {
          send({ type: "cms:get", ...pendingFocus.current });
          pendingFocus.current = null;
        }
      } else if (m.type === "cms:section") {
        setSection(m.section);
        setFocus(m.focus || null);
        if (m.focus?.list != null) setOpenItem(`${m.focus.list}:${m.focus.item}`);
      } else if (m.type === "cms:partes") {
        setPartes(m.partes || []);
      } else if (m.type === "cms:scroll") {
        scrollY.current = m.y || 0;
      } else if (m.type === "cms:add" && m.section && m.list) {
        agregarRef.current?.(m.section, m.list);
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

  /** Tarjeta "+ Agregar" de la vista previa: abre un modal con los mismos campos que un elemento existente, vacíos */
  const agregarItem = (desc, list) => {
    const l = desc.lists?.find((x) => x.list === list);
    const ultimo = l?.items?.[l.items.length - 1];
    if (!ultimo) return;
    const groups = clone(ultimo.groups).map((g) => {
      Object.values(g.roles).forEach((r) => { r.value = r.value && typeof r.value === "object" ? { src: "", alt: "" } : ""; delete r.preview; });
      return g;
    });
    setNuevoItem({ desc, list, groups });
  };
  const agregarRef = useRef(agregarItem);
  agregarRef.current = agregarItem;

  const cambiarNuevo = (gid, role, key, value) => {
    setNuevoItem((n) => {
      const next = clone(n);
      next.groups.forEach((g) => { const r = g.roles[role]; if (g.gid === gid && r && r.key === key) r.value = value; });
      return next;
    });
  };

  const nuevoCompleto = !!nuevoItem && nuevoItem.groups.every((g) =>
    Object.entries(g.roles).every(([role, r]) => (role === "t" || role === "href" ? String(r.value || "").trim() !== "" : true)));

  const confirmarNuevo = async () => {
    if (!nuevoItem || !nuevoCompleto) return;
    const { desc, list, groups } = nuevoItem;
    const l = desc.lists.find((x) => x.list === list);
    const { scope, sec } = desc;
    const valores = {};
    groups.forEach((g) => Object.values(g.roles).forEach((r) => { valores[r.key] = typeof r.value === "string" ? r.value.trim() : r.value; }));
    // Se calcula el documento nuevo de inmediato (no en un updater de React, que corre después
    // del guardado) para que recargarVista() guarde ya la lista con el elemento agregado.
    const next = clone(docsRef.current);
    const k = docKey(scope);
    next[k][sec] = next[k][sec] || {};
    const d = next[k][sec];
    d.lists = d.lists || {};
    if (!d.lists[list]) d.lists[list] = l.items.map((it) => ({ tpl: it.tpl, visible: !it.hidden, fields: {} }));
    const items = d.lists[list];
    const base = clone(items[items.length - 1]);
    items.push({ ...base, visible: true, fields: { ...(base.fields || {}), ...valores } });
    const nuevo = items.length - 1;
    docsRef.current = next;
    setDocs(next);
    setSection(desc);
    setNuevoItem(null);
    setOpenItem(`${list}:${nuevo}`);
    pendingFocus.current = { scope, sec, focus: { list, item: nuevo } };
    await recargarVista();
    toastSuccess("Elemento agregado");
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
    const r = await confirmAction(bloque
      ? "¿Descartar los cambios sin publicar del encabezado, el pie y la página Inicio?"
      : "¿Descartar los cambios sin publicar de esta página y de los bloques comunes?", "Sí, descartar", "Cancelar");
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

  const abrirParte = (id) => send({ type: "cms:parte", id });
  const cerrarParte = () => { setSection(null); setFocus(null); send({ type: "cms:deselect" }); };
  const guardarParte = async () => {
    setGuardandoParte(true);
    try {
      await guardarAhora();
      toastSuccess("Cambios guardados. Pulse Publicar para verlos en la web.");
      cerrarParte();
    } catch { /* el error ya se mostró */ } finally {
      setGuardandoParte(false);
    }
  };
  const parteActiva = section?.part?.id || null;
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
      <SeoPanel seo={seo} setSeo={setSeo} info={info} onSave={guardarSeo} />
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
      {!section.part && (<>
      <Button size="small" startIcon={<ArrowBackIcon />} onClick={() => { setSection(null); setFocus(null); send({ type: "cms:deselect" }); }}
        sx={{ textTransform: "none", color: ELIO.muted, fontWeight: 600, mb: 1, ml: -1 }}>
        {section.part ? "Todas las partes" : "Todas las secciones"}
      </Button>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
        <Box sx={{ flex: 1 }}>
          <PanelTitle sub={section.part ? `${section.part.bloque} · se muestra en todas las páginas` : section.scope === "comun" ? "Se muestra en todas las páginas" : undefined}>{section.label}</PanelTitle>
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
      </>)}
      {section.hidden && <Alert severity="warning" sx={{ mb: 1.5, borderRadius: "10px" }}>Esta sección está oculta: no se muestra en la web.</Alert>}

      {slug === "bolsa-trabajo" && section.sec === "jobs" && (
        <Alert severity="info" icon={<WorkIcon />} sx={{ mb: 1.5, borderRadius: "10px" }}
          action={<Button size="small" onClick={() => navigate("/bolsa/convocatorias")}>Abrir</Button>}>
          Los puestos se publican desde <b>Bolsa de trabajo → Convocatorias</b>.
        </Alert>
      )}

      {slug === "venta-unidades" && section.scope === "pagina" && (
        <Alert severity="info" icon={<LocalShippingIcon />} sx={{ mb: 1.5, borderRadius: "10px" }}
          action={<Button size="small" onClick={() => navigate("/unidades/lista")}>Abrir</Button>}>
          Aquí se editan los textos y fotos de la página. Las unidades, sus fotos y las categorías se cargan en <b>Venta de unidades</b>.
        </Alert>
      )}

      {section.sec === "whatsapp" && (
        <>
          <Eyebrow>Número y mensaje</Eyebrow>
          <WhatsappConfig />
        </>
      )}

      {section.groups.length > 0 && (
        <>
          <Eyebrow>{section.sec === "whatsapp" ? "Burbuja de bienvenida" : "Textos e imágenes"}</Eyebrow>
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
        {/* Panel lateral (en Encabezado / Pie se edita en el cajón que tapa el menú) */}
        {!bloque && (
        <Box sx={{ width: { xs: "100%", md: 360 }, flexShrink: 0, background: "#fff", borderRight: { md: `1px solid ${ELIO.line}` }, overflowY: "auto", p: 2.25 }}>
          {!info ? <Box sx={{ py: 6, textAlign: "center" }}><CircularProgress size={24} /></Box> : (section ? panelSeccion : panelEstructura)}
        </Box>
        )}

        {/* Lienzo */}
        <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        {bloque && (
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2, flexWrap: "wrap", px: 3, pt: 2.25, pb: 1.75, background: "#fff", borderBottom: `1px solid ${ELIO.line}` }}>
            <Box sx={{ minWidth: 240, flex: "1 1 260px" }}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: ELIO.red }}>Administrador CMS</Typography>
              <Typography sx={{ fontFamily: ELIO.display, fontWeight: 700, fontSize: 28, lineHeight: 1.1, color: ELIO.ink }}>{bloque.nombre} de Transportes Elio</Typography>
              <Typography sx={{ fontSize: 13, color: ELIO.muted, mt: 0.25 }}>Haga clic en una parte o en su lápiz. Los cambios se muestran aquí antes de publicarlos.</Typography>
            </Box>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, flex: "1 1 360px", justifyContent: "flex-end" }}>
              {partes.map((p) => {
                const activa = parteActiva === p.id;
                return (
                  <Button key={p.id} size="small" onClick={() => abrirParte(p.id)}
                    sx={{ textTransform: "none", fontWeight: 600, fontSize: 12.5, borderRadius: "8px", px: 1.5, py: 0.5,
                      border: `1px solid ${activa ? ELIO.blue : "rgba(201,41,42,.55)"}`,
                      color: activa ? "#fff" : ELIO.red, background: activa ? ELIO.blue : "#fff",
                      "&:hover": { background: activa ? ELIO.blue600 : "rgba(201,41,42,.06)" } }}>
                    {p.label}
                  </Button>
                );
              })}
            </Box>
          </Box>
        )}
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

      {/* Cajón de edición (Encabezado / Pie): se abre sobre el menú lateral, como en un CMS clásico */}
      {bloque && (
        <Slide direction="right" in={!!section} mountOnEnter unmountOnExit>
          <Box role="dialog" aria-label={`Editar ${section?.label || ""}`} sx={{
            position: "fixed", top: 0, left: 0, bottom: 0, width: { xs: "100%", sm: 360 }, zIndex: 1250,
            display: "flex", flexDirection: "column", background: "#fff",
            boxShadow: "24px 0 60px -30px rgba(13,44,71,.6)",
          }}>
            <Box sx={{ px: 2.5, pt: 2.5, pb: 2, color: "#fff", background: "linear-gradient(180deg, #0062a0 0%, #005489 100%)" }}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "#ffd24d" }}>Editar parte</Typography>
              <Typography sx={{ fontFamily: ELIO.display, fontWeight: 700, fontSize: 24, lineHeight: 1.1, textTransform: "uppercase" }}>{section?.label}</Typography>
              <Typography sx={{ fontSize: 12.5, opacity: 0.8, mt: 0.25 }}>{bloque.nombre} · se ve en todas las páginas</Typography>
            </Box>
            <Box sx={{ flex: 1, overflowY: "auto", px: 2.25, pb: 2.25, pt: 0.5 }}>{panelSeccion}</Box>
            <Box sx={{ display: "flex", gap: 1, p: 2, borderTop: `1px solid ${ELIO.line}` }}>
              <Button fullWidth variant="contained" disableElevation onClick={guardarParte} disabled={guardandoParte}
                startIcon={guardandoParte ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : <SaveIcon />}
                sx={{ textTransform: "none", fontWeight: 600, borderRadius: "10px", py: 1.1, background: ELIO.blue, "&:hover": { background: ELIO.blue600 } }}>
                Guardar cambios
              </Button>
              <Tooltip title="Cerrar">
                <IconButton onClick={cerrarParte} aria-label="Cerrar" sx={{ width: 46, borderRadius: "10px", border: `1px solid ${ELIO.line}`, color: ELIO.muted }}>
                  <CloseIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </Slide>
      )}

      {/* Modal "+ Agregar": mismos campos que un elemento existente */}
      <Dialog open={!!nuevoItem} onClose={() => setNuevoItem(null)} fullWidth maxWidth="xs"
        PaperProps={{ sx: { borderRadius: "18px", overflow: "hidden", boxShadow: "0 30px 70px -20px rgba(13,44,71,.45)" } }}>
        <Box sx={{ height: 4, background: `linear-gradient(90deg, ${ELIO.blue}, ${ELIO.blue400})` }} />
        <DialogTitle sx={{ fontFamily: ELIO.display, fontWeight: 700, fontSize: 24, letterSpacing: ".01em", color: ELIO.ink, pt: 2.5, pb: 0.5 }}>
          Agregar elemento
          <Typography component="span" sx={{ display: "block", fontSize: 13, color: ELIO.muted, fontFamily: "Barlow, system-ui, sans-serif", mt: 0.25 }}>
            Complete los campos y suba el PDF.
          </Typography>
        </DialogTitle>
        <DialogContent sx={{
          display: "grid", gap: 1.25, pt: "12px !important",
          "& .MuiOutlinedInput-root": { borderRadius: "10px", background: "#fff" },
          "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ELIO.blue },
          "& .MuiButton-outlined": { borderRadius: "10px" },
        }}>
          {nuevoItem?.groups.map((g) => (
            <GroupEditor key={g.gid} group={g} soloSubir
              onRole={(role, key, value) => cambiarNuevo(g.gid, role, key, value)} />
          ))}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, pt: 1, gap: 1 }}>
          <Button onClick={() => setNuevoItem(null)}
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: "10px", px: 2, color: ELIO.muted }}>
            Cancelar
          </Button>
          <Button variant="contained" disableElevation disabled={!nuevoCompleto} onClick={confirmarNuevo}
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: "10px", px: 2.5, background: ELIO.blue, "&:hover": { background: ELIO.blue600 } }}>
            Agregar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
