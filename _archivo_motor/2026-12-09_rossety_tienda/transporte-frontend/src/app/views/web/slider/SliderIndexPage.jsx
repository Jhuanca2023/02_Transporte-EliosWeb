import { useEffect, useState } from "react";
import { useIntl, injectIntl } from "react-intl";
import {
  Box, Paper, Typography, Button, Chip, IconButton, Stack, Switch, FormControlLabel,
  Dialog, DialogTitle, DialogActions, CircularProgress,
} from "@mui/material";
import SaveIcon              from "@mui/icons-material/Save";
import ViewCarouselIcon      from "@mui/icons-material/ViewCarousel";
import AddIcon               from "@mui/icons-material/Add";
import CloseIcon             from "@mui/icons-material/Close";
import DeleteOutlineIcon     from "@mui/icons-material/DeleteOutline";
import ArrowBackIosNewIcon   from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon   from "@mui/icons-material/ArrowForwardIos";
import ArrowUpwardIcon       from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon     from "@mui/icons-material/ArrowDownward";
import CardGiftcardIcon      from "@mui/icons-material/CardGiftcardOutlined";
import PetsIcon              from "@mui/icons-material/Pets";
import FilterVintageIcon     from "@mui/icons-material/FilterVintage";
import FavoriteBorderIcon    from "@mui/icons-material/FavoriteBorder";
import CelebrationIcon       from "@mui/icons-material/CelebrationOutlined";
import StarBorderIcon        from "@mui/icons-material/StarBorder";
import LocalShippingIcon     from "@mui/icons-material/LocalShippingOutlined";
import AutoAwesomeIcon       from "@mui/icons-material/AutoAwesomeOutlined";
import WorkspacePremiumIcon  from "@mui/icons-material/WorkspacePremiumOutlined";
import ShoppingBagIcon       from "@mui/icons-material/ShoppingBagOutlined";
import EmojiEventsIcon       from "@mui/icons-material/EmojiEventsOutlined";
import ChatBubbleIcon        from "@mui/icons-material/ChatBubbleOutline";
import WbSunnyIcon           from "@mui/icons-material/WbSunnyOutlined";
import CakeIcon              from "@mui/icons-material/CakeOutlined";

import { listarCinta, guardarCintaItem, eliminarCintaItem } from "../../../api/web_cinta_item.api";
import {
  listarSlides, listarCards, guardarSlideForm, guardarCardForm, eliminarSlide, eliminarCard,
} from "../../../api/web_hero_rossety.api";
import { handleErrorMessages, toastSuccess } from "../../../components/notify-messages";
import { WithLoandingPanel } from "../../../utils/withLoandingPanel";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";
import {
  ACCENT, GOLD, GOLD_LT, NAVY, SANS, DomainBackend, EZ, DarkField, SectionTag, Sep, ImgUpload, useValentoFonts,
} from "../valento_cms/valentoCms";

// ─── Colores y medidas del hero de la web (rossety/assets/css/rossety/home.css) ───
const RED     = "#d62839";
const MUTED   = "#7b6a6d";
const INK     = "#2b1a1d";
const PAD_X   = "clamp(16px, 5.2%, 100px)";
const BG_CARD = "linear-gradient(238deg, #faf8f1 0%, #f6f3ef 99.66%)";
const DISPLAY = "'Cormorant Garamond', Georgia, serif";

const NUEVO_SLIDE = { eyebrow: "", titulo: "Nuevo slide", descripcion: "", cta_texto: "Ver más", cta_url: "/tienda", url_imagen: "", Activo: "S" };
const NUEVA_CARD  = { badge: "Nuevo", titulo: "Nueva tarjeta", precio_texto: "", url: "/tienda", url_imagen: "", Activo: "S" };

// Íconos de la cinta (clase Phosphor de la web → equivalente Material para el lienzo)
const ICONOS_CINTA = [
  { cls: "ph-gift", label: "Regalo", Icon: CardGiftcardIcon }, { cls: "ph-paw-print", label: "Peluche", Icon: PetsIcon },
  { cls: "ph-flower", label: "Flor", Icon: FilterVintageIcon }, { cls: "ph-heart", label: "Corazón", Icon: FavoriteBorderIcon },
  { cls: "ph-confetti", label: "Fiesta", Icon: CelebrationIcon }, { cls: "ph-star", label: "Estrella", Icon: StarBorderIcon },
  { cls: "ph-truck", label: "Envío", Icon: LocalShippingIcon }, { cls: "ph-sparkle", label: "Brillo", Icon: AutoAwesomeIcon },
  { cls: "ph-crown-simple", label: "Corona", Icon: WorkspacePremiumIcon }, { cls: "ph-shopping-bag", label: "Bolsa", Icon: ShoppingBagIcon },
  { cls: "ph-trophy", label: "Calidad", Icon: EmojiEventsIcon }, { cls: "ph-chat-circle-dots", label: "Chat", Icon: ChatBubbleIcon },
  { cls: "ph-sun", label: "Girasol", Icon: WbSunnyIcon }, { cls: "ph-cake", label: "Pastel", Icon: CakeIcon },
];
const iconoCinta = (cls) => (ICONOS_CINTA.find((i) => i.cls === cls) || ICONOS_CINTA[0]).Icon;
const NUEVO_CINTA = { icono: "ph-gift", texto: "Nuevo beneficio", Activo: "S" };

let tmpSeq = 0;
const conUid = (r, tipo) => ({ ...r, uid: r.id ? `${tipo}-${r.id}` : `${tipo}-n${++tmpSeq}`, _dirty: false });

const imgSrc = (r) => {
  if (r._preview) return r._preview;
  const u = (r.url_imagen || "").trim();
  if (!u) return "";
  return /^https?:/i.test(u) ? u : DomainBackend + u.replace(/^\//, "");
};

const Br = ({ text }) => (
  <>{String(text || "").split("\n").map((l, i, a) => <span key={i}>{l}{i < a.length - 1 && <br />}</span>)}</>
);

function Foto({ src, sx }) {
  const [fallo, setFallo] = useState(false);
  useEffect(() => { setFallo(false); }, [src]);
  if (!src || fallo) {
    return (
      <Box sx={{ ...sx, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(135deg,#fff1f3,#fddde2)", color: "#f3a5ae" }}>
        <CardGiftcardIcon sx={{ fontSize: 64 }} />
        <Typography sx={{ fontFamily: SANS, fontSize: 12, mt: 0.5 }}>Sin imagen · haz clic para subir</Typography>
      </Box>
    );
  }
  return <Box component="img" src={src} alt="" onError={() => setFallo(true)} sx={{ ...sx, objectFit: "cover", display: "block" }} />;
}

// ─── LIENZO (réplica del hero de la home de Detalles Rossety) ─────────────────
function CanvasHero({ slides, cards, idx, setIdx, active, onEdit, onAddCard }) {
  const s = slides[idx];
  const visibles = slides.length;
  return (
    <Box sx={{ fontFamily: SANS, userSelect: "none", bgcolor: "#fff", color: INK, px: PAD_X, py: "30px" }}>
      <Box sx={{ display: "grid", gridTemplateColumns: "3fr 1fr", gap: "30px", alignItems: "stretch" }}>

        {/* SLIDER PRINCIPAL */}
        <Box sx={{ position: "relative", minWidth: 0, borderRadius: "16px", background: BG_CARD, overflow: "hidden", height: 600 }}>
          {s ? (
            <>
              <EZ id="slide-text" active={active} onEdit={onEdit}
                sx={{ position: "absolute", top: 0, bottom: 0, left: 0, width: "50%", zIndex: 2, display: "flex", alignItems: "center" }}>
                <Box sx={{ pl: "60px", pr: 2, opacity: s.Activo === "N" ? 0.45 : 1 }}>
                  <Box sx={{ color: RED, fontSize: 14, minHeight: 21 }}>{s.eyebrow}</Box>
                  <Box component="h2" sx={{ m: 0, mt: "12px", fontFamily: DISPLAY, fontWeight: 600, fontSize: 52, lineHeight: 1.12, textTransform: "capitalize" }}>
                    <Br text={s.titulo} />
                  </Box>
                  <Box component="p" sx={{ m: 0, mt: "16px", fontSize: 18, lineHeight: 1.6 }}><Br text={s.descripcion} /></Box>
                  {(s.cta_texto || "").trim() && (
                    <Box sx={{ display: "inline-block", mt: "32px", px: "40px", py: "16px", borderRadius: "12px", bgcolor: "#1c2433", color: "#fff",
                      fontSize: 14, fontWeight: 600, textTransform: "uppercase" }}>{s.cta_texto}</Box>
                  )}
                </Box>
              </EZ>
              <EZ id="slide-img" active={active} onEdit={onEdit}
                sx={{ position: "absolute", top: 0, bottom: 0, right: 0, width: "52%" }}>
                <Foto src={imgSrc(s)} sx={{ width: "100%", height: 600, borderRadius: "0 16px 16px 0" }} />
              </EZ>
              {s.Activo === "N" && (
                <Chip size="small" label="Oculto en la web" sx={{ position: "absolute", top: 12, left: 12, zIndex: 5, bgcolor: "#1c2433", color: "#fff", fontWeight: 700 }} />
              )}
              {visibles > 1 && <>
                <IconButton onClick={() => setIdx((idx - 1 + visibles) % visibles)} size="small"
                  sx={{ position: "absolute", left: 10, top: "50%", zIndex: 6, bgcolor: "#fff", boxShadow: 2, "&:hover": { bgcolor: "#fff" } }}>
                  <ArrowBackIosNewIcon sx={{ fontSize: 14 }} />
                </IconButton>
                <IconButton onClick={() => setIdx((idx + 1) % visibles)} size="small"
                  sx={{ position: "absolute", right: 10, top: "50%", zIndex: 6, bgcolor: "#fff", boxShadow: 2, "&:hover": { bgcolor: "#fff" } }}>
                  <ArrowForwardIosIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </>}
              <Box sx={{ position: "absolute", bottom: 14, left: 0, right: 0, zIndex: 6, display: "flex", justifyContent: "center", gap: "8px" }}>
                {slides.map((x, i) => (
                  <Box key={x.uid} onClick={() => setIdx(i)}
                    sx={{ width: i === idx ? 22 : 8, height: 8, borderRadius: 4, cursor: "pointer", transition: "width .2s",
                      bgcolor: i === idx ? RED : "rgba(43,26,29,.25)" }} />
                ))}
              </Box>
            </>
          ) : (
            <Typography sx={{ p: 6, textAlign: "center", color: "#bbb" }}>No hay slides. Usa «Nuevo slide» para crear el primero.</Typography>
          )}
        </Box>

        {/* TARJETAS LATERALES */}
        <Box sx={{ display: "grid", gridTemplateRows: `repeat(${Math.max(cards.length, 1)}, 1fr)`, gap: "40px", minWidth: 0 }}>
          {cards.map((c) => (
            <EZ key={c.uid} id={`card-${c.uid}`} active={active} onEdit={onEdit} sx={{ borderRadius: "16px", overflow: "hidden" }}>
              <Box sx={{ position: "relative", minHeight: 280, height: "100%", background: BG_CARD, borderRadius: "16px", overflow: "hidden", opacity: c.Activo === "N" ? 0.45 : 1 }}>
                <Box sx={{ position: "relative", zIndex: 2, p: "48px 0 48px 32px", maxWidth: "58%" }}>
                  {(c.badge || "").trim() && (
                    <Box component="span" sx={{ display: "inline-block", px: "8px", py: "2px", borderRadius: "3px", bgcolor: RED, color: "#fff", fontSize: 14 }}>{c.badge}</Box>
                  )}
                  <Box component="h3" sx={{ m: 0, mt: "10px", fontFamily: DISPLAY, fontWeight: 600, fontSize: 26, lineHeight: 1.2 }}><Br text={c.titulo} /></Box>
                  {(c.precio_texto || "").trim() && (
                    <Box component="p" sx={{ m: 0, mt: "12px", color: MUTED }}>Desde <Box component="span" sx={{ color: RED }}>{c.precio_texto}</Box></Box>
                  )}
                </Box>
                <Foto src={imgSrc(c)} sx={{ position: "absolute", top: 0, right: 0, height: "100%", width: "46%" }} />
              </Box>
            </EZ>
          ))}
          {cards.length < 2 && (
            <Box onClick={onAddCard} sx={{ minHeight: 140, border: "2px dashed #f0dcdf", borderRadius: "16px", display: "flex", alignItems: "center",
              justifyContent: "center", color: RED, cursor: "pointer", fontSize: 14, fontWeight: 600, "&:hover": { bgcolor: "#fff8f8" } }}>
              <AddIcon sx={{ mr: 0.5 }} /> Agregar tarjeta
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

// ─── CINTA DE BENEFICIOS (bajo el hero) ────────────────────────────────────────
function CanvasCinta({ items, active, onEdit, onAdd }) {
  return (
    <Box sx={{ fontFamily: SANS, userSelect: "none", bgcolor: "#fff8f5", borderTop: "1px solid #f0dcdf", borderBottom: "1px solid #f0dcdf", color: INK }}>
      <Box sx={{ px: PAD_X, py: "18px", display: "grid", gridTemplateColumns: `repeat(${Math.max(items.length, 1)}, 1fr)`, gap: "12px", alignItems: "center" }}>
        {items.map((it) => {
          const Icon = iconoCinta(it.icono);
          return (
            <EZ key={it.uid} id={`cinta-${it.uid}`} active={active} onEdit={onEdit}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", fontSize: 13.5, fontWeight: 600, py: "6px", opacity: it.Activo === "N" ? 0.4 : 1 }}>
                <Icon sx={{ fontSize: 30, color: RED }} />{it.texto}
              </Box>
            </EZ>
          );
        })}
        {items.length === 0 && <Typography sx={{ textAlign: "center", color: "#bbb" }}>Sin ítems: la web muestra los beneficios por defecto.</Typography>}
      </Box>
      <Box sx={{ textAlign: "center", pb: 1 }}>
        <Button size="small" startIcon={<AddIcon />} onClick={onAdd} sx={{ textTransform: "none", color: RED, fontWeight: 600 }}>Agregar beneficio</Button>
      </Box>
    </Box>
  );
}

// ─── PANEL DE EDICIÓN ─────────────────────────────────────────────────────────
const addBtnSx = { color: ACCENT, textTransform: "none", fontSize: "0.72rem" };

function PanelHero({ open, panelLeft, zone, slide, card, cinta, onChangeCinta, total, onChangeSlide, onChangeCard, onClose, onSave, onDelete, onMove, saving }) {
  const esSlide = zone === "slide-text" || zone === "slide-img";
  const esCinta = Boolean(zone?.startsWith("cinta-"));
  const item = esSlide ? slide : esCinta ? cinta : card;
  const change = esSlide ? onChangeSlide : esCinta ? onChangeCinta : onChangeCard;
  const F = (label, key, props = {}) => (
    <DarkField size="small" fullWidth label={label} value={item?.[key] ?? ""} sx={{ mb: 1.5 }}
      onChange={(e) => change({ [key]: e.target.value })} {...props} />
  );
  const meta = zone === "slide-text" ? { tag: "Slider principal", title: "Texto y botón", sub: "Etiqueta, título, descripción y botón del slide" }
    : zone === "slide-img" ? { tag: "Slider principal", title: "Imagen del slide", sub: "Se muestra a la derecha del texto" }
    : esCinta ? { tag: "Cinta de beneficios", title: "Beneficio", sub: "Ícono y texto de la cinta bajo el slider" }
    : { tag: "Tarjeta lateral", title: "Tarjeta", sub: "Etiqueta, título, precio, enlace e imagen" };

  return (
    <CmsPanelRoot open={open} panelLeft={panelLeft}>
      <Box sx={{ px: 2, py: 1.5, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1,
        borderBottom: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(0,0,0,0.25)", flexShrink: 0 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ color: ACCENT, fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>{meta.tag}</Typography>
          <Typography sx={{ fontWeight: 700, color: "#f1f5f9", lineHeight: 1.3, fontSize: "0.9rem" }}>{meta.title}</Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.60rem", display: "block" }}>{meta.sub}</Typography>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: "#94a3b8", flexShrink: 0, "&:hover": { color: ACCENT } }}><CloseIcon fontSize="small" /></IconButton>
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 1.5 }}>
        {item && zone === "slide-text" && <>
          <SectionTag>Texto</SectionTag>
          {F("Etiqueta superior", "eyebrow", { placeholder: "Catálogo 2026" })}
          {F("Título", "titulo", { multiline: true, minRows: 2, helperText: "Cada salto de línea baja una línea en la web." })}
          {F("Descripción", "descripcion", { multiline: true, minRows: 2 })}
          <Sep />
          <SectionTag>Botón</SectionTag>
          {F("Texto del botón", "cta_texto", { placeholder: "Ver ramos" })}
          {F("Enlace", "cta_url", { placeholder: "/tienda?cat=ramos" })}
          <Sep />
          <SectionTag>Posición y visibilidad</SectionTag>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <FormControlLabel sx={{ color: "#cbd5e1", "& .MuiTypography-root": { fontSize: "0.78rem" } }}
              control={<Switch size="small" checked={item.Activo !== "N"} onChange={(e) => change({ Activo: e.target.checked ? "S" : "N" })} />}
              label="Visible en la web" />
            <Box>
              <IconButton size="small" onClick={() => onMove(-1)} sx={{ color: "#94a3b8" }}><ArrowUpwardIcon sx={{ fontSize: 15 }} /></IconButton>
              <IconButton size="small" onClick={() => onMove(1)} sx={{ color: "#94a3b8" }}><ArrowDownwardIcon sx={{ fontSize: 15 }} /></IconButton>
            </Box>
          </Stack>
        </>}

        {item && zone === "slide-img" && <>
          <SectionTag>Imagen</SectionTag>
          <ImgUpload src={imgSrc(item)} height={190} label="Clic para subir imagen"
            onSelect={(file, url) => change({ _file: file, _preview: url })} />
          <Typography sx={{ fontSize: "0.60rem", color: "#64748b", lineHeight: 1.6, mt: 1 }}>
            Se recorta para cubrir la mitad derecha del slide (formato vertical/cuadrado, mínimo 900 px de alto).
          </Typography>
        </>}

        {item && esCinta && <>
          <SectionTag>Texto</SectionTag>
          {F("Texto", "texto", { placeholder: "Detalles únicos" })}
          <SectionTag>Ícono</SectionTag>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.7, mb: 1.5 }}>
            {ICONOS_CINTA.map(({ cls, label, Icon }) => (
              <Box key={cls} title={label} onClick={() => change({ icono: cls })} sx={{
                width: 44, height: 40, borderRadius: "8px", cursor: "pointer", bgcolor: "#fff8f5", color: RED,
                display: "flex", alignItems: "center", justifyContent: "center",
                outline: item.icono === cls ? `2px solid ${GOLD}` : "1px solid rgba(255,255,255,0.15)", outlineOffset: item.icono === cls ? "2px" : 0,
              }}><Icon /></Box>
            ))}
          </Box>
          <FormControlLabel sx={{ color: "#cbd5e1", "& .MuiTypography-root": { fontSize: "0.78rem" } }}
            control={<Switch size="small" checked={item.Activo !== "N"} onChange={(e) => change({ Activo: e.target.checked ? "S" : "N" })} />}
            label="Visible en la web" />
        </>}

        {item && !esSlide && !esCinta && <>
          <SectionTag>Contenido</SectionTag>
          {F("Etiqueta", "badge", { placeholder: "Más pedido" })}
          {F("Título", "titulo", { multiline: true, minRows: 2 })}
          {F("Precio", "precio_texto", { placeholder: "S/ 220.00", helperText: "Se muestra como «Desde S/ …»." })}
          {F("Enlace", "url", { placeholder: "/tienda?tag=destacado" })}
          <Sep />
          <SectionTag>Imagen</SectionTag>
          <ImgUpload src={imgSrc(item)} height={150} label="Clic para subir imagen"
            onSelect={(file, url) => change({ _file: file, _preview: url })} />
          <FormControlLabel sx={{ mt: 1, color: "#cbd5e1", "& .MuiTypography-root": { fontSize: "0.78rem" } }}
            control={<Switch size="small" checked={item.Activo !== "N"} onChange={(e) => change({ Activo: e.target.checked ? "S" : "N" })} />}
            label="Visible en la web" />
        </>}

        <Box sx={{ mt: 2 }}>
          <Button size="small" startIcon={<DeleteOutlineIcon />} onClick={onDelete} sx={{ ...addBtnSx, color: "#ef4444" }}>
            {esSlide ? "Eliminar este slide" : esCinta ? "Eliminar este beneficio" : "Eliminar esta tarjeta"}
          </Button>
          {esSlide && total <= 1 && (
            <Typography sx={{ fontSize: "0.58rem", color: "#64748b" }}>Es el único slide: sin slides la web usa su contenido de respaldo.</Typography>
          )}
        </Box>
      </Box>

      <Box sx={{ px: 2, py: 1.5, borderTop: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(0,0,0,0.25)", flexShrink: 0 }}>
        <Stack direction="row" spacing={1}>
          <Button fullWidth variant="contained" onClick={onSave} disabled={saving}
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
            sx={{ bgcolor: GOLD, color: "#fff", fontWeight: 700, borderRadius: "9px", "&:hover": { bgcolor: "#6f5423" } }}>
            {saving ? "Guardando..." : "Guardar cambios"}
          </Button>
          <Button variant="outlined" onClick={onClose} sx={{ borderColor: "rgba(255,255,255,0.20)", color: "#94a3b8", minWidth: 44 }}>
            <CloseIcon fontSize="small" />
          </Button>
        </Stack>
      </Box>
    </CmsPanelRoot>
  );
}

// ─── PÁGINA ───────────────────────────────────────────────────────────────────
const SliderIndexPage = ({ setLoading }) => {
  const intl = useIntl();
  const { panelLeft } = useCmsPanelLayout();
  const [slides, setSlides] = useState([]);
  const [cards,  setCards]  = useState([]);
  const [cinta,  setCinta]  = useState([]);
  const [cargado, setCargado] = useState(false);
  const [idx, setIdx]       = useState(0);
  const [zone, setZone]     = useState(null);
  const [saving, setSaving] = useState(false);
  const [borrar, setBorrar] = useState(null);

  const panelOpen = Boolean(zone);
  useCmsPanelPush(panelOpen);
  useValentoFonts();
  useEffect(() => {
    if (document.getElementById("rossety-cormorant-font")) return;
    const l = document.createElement("link");
    l.id = "rossety-cormorant-font"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&display=swap";
    document.head.appendChild(l);
  }, []);

  const cargar = async (mantener = 0) => {
    setLoading(true);
    try {
      const [s, c, ci] = await Promise.all([listarSlides(), listarCards(), listarCinta()]);
      setCinta((ci || []).map((r) => conUid(r, "cinta")));
      setSlides((s || []).map((r) => conUid(r, "slide")));
      setCards((c || []).map((r) => conUid(r, "card")));
      setIdx(mantener);
      setCargado(true);
    } catch (err) {
      handleErrorMessages(intl.formatMessage({ id: "COMMON.ACTION.TITULO.ALERTA" }), err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { cargar(); }, []);

  const slide = slides[idx] || null;
  const cardActiva = zone?.startsWith("card-") ? cards.find((c) => `card-${c.uid}` === zone) : null;

  const patchSlide = (uid, patch) => setSlides((l) => l.map((r) => (r.uid === uid ? { ...r, ...patch, _dirty: true } : r)));
  const patchCinta = (uid, patch) => setCinta((l) => l.map((r) => (r.uid === uid ? { ...r, ...patch, _dirty: true } : r)));
  const patchCard  = (uid, patch) => setCards((l) => l.map((r) => (r.uid === uid ? { ...r, ...patch, _dirty: true } : r)));

  const cintaActiva = zone?.startsWith("cinta-") ? cinta.find((c) => `cinta-${c.uid}` === zone) : null;
  const nuevoCinta = () => {
    const n = conUid({ ...NUEVO_CINTA }, "cinta"); n._dirty = true;
    setCinta((l) => [...l, n]); setZone(`cinta-${n.uid}`);
  };

  const handleEdit = (z) => setZone((p) => (p === z ? null : z));

  const nuevoSlide = () => {
    const n = conUid({ ...NUEVO_SLIDE }, "slide"); n._dirty = true;
    setSlides((l) => [...l, n]); setIdx(slides.length); setZone("slide-text");
  };
  const nuevaCard = () => {
    const n = conUid({ ...NUEVA_CARD }, "card"); n._dirty = true;
    setCards((l) => [...l, n]); setZone(`card-${n.uid}`);
  };

  const moverSlide = (d) => {
    const j = idx + d;
    if (j < 0 || j >= slides.length) return;
    setSlides((l) => { const a = [...l]; [a[idx], a[j]] = [a[j], a[idx]]; return a.map((r) => ({ ...r, _dirty: true })); });
    setIdx(j);
  };

  const guardarItems = async () => {
    setSaving(true);
    try {
      for (let i = 0; i < slides.length; i++) {
        const r = slides[i];
        if (!r._dirty) continue;
        await guardarSlideForm({
          id: r.id, orden: i + 1, eyebrow: r.eyebrow || "", titulo: r.titulo || "", descripcion: r.descripcion || "",
          cta_texto: r.cta_texto || "", cta_url: r.cta_url || "", url_imagen: r.url_imagen || "", Activo: r.Activo || "S", image: r._file,
        });
      }
      for (let i = 0; i < cards.length; i++) {
        const r = cards[i];
        if (!r._dirty) continue;
        await guardarCardForm({
          id: r.id, orden: i + 1, badge: r.badge || "", titulo: r.titulo || "", precio_texto: r.precio_texto || "",
          url: r.url || "", url_imagen: r.url_imagen || "", Activo: r.Activo || "S", image: r._file,
        });
      }
      for (let i = 0; i < cinta.length; i++) {
        const r = cinta[i];
        if (!r._dirty) continue;
        await guardarCintaItem({ id: r.id, orden: i + 1, icono: r.icono || "ph-gift", texto: r.texto || "", Activo: r.Activo || "S" });
      }
      toastSuccess("Hero guardado");
      setZone(null);
      await cargar(Math.min(idx, Math.max(slides.length - 1, 0)));
    } catch (err) {
      handleErrorMessages(intl.formatMessage({ id: "COMMON.ACTION.TITULO.ALERTA" }), err);
    } finally {
      setSaving(false);
    }
  };

  const confirmarBorrado = async () => {
    const t = borrar; setBorrar(null);
    if (!t) return;
    try {
      if (t.tipo === "slide") {
        if (t.item.id) await eliminarSlide({ id: t.item.id });
        setSlides((l) => l.filter((r) => r.uid !== t.item.uid)); setIdx(0);
      } else if (t.tipo === "cinta") {
        if (t.item.id) await eliminarCintaItem({ id: t.item.id });
        setCinta((l) => l.filter((r) => r.uid !== t.item.uid));
      } else {
        if (t.item.id) await eliminarCard({ id: t.item.id });
        setCards((l) => l.filter((r) => r.uid !== t.item.uid));
      }
      setZone(null);
      toastSuccess("Eliminado");
    } catch (err) {
      handleErrorMessages(intl.formatMessage({ id: "COMMON.ACTION.TITULO.ALERTA" }), err);
    }
  };

  const cambios = slides.filter((r) => r._dirty).length + cards.filter((r) => r._dirty).length + cinta.filter((r) => r._dirty).length;
  const esSlideZone = zone === "slide-text" || zone === "slide-img";

  return (
    <>
      <PanelHero
        open={panelOpen && (esSlideZone ? Boolean(slide) : zone?.startsWith("cinta-") ? Boolean(cintaActiva) : Boolean(cardActiva))}
        panelLeft={panelLeft} zone={zone} slide={slide} card={cardActiva} cinta={cintaActiva} total={slides.length}
        onChangeCinta={(p) => cintaActiva && patchCinta(cintaActiva.uid, p)}
        onChangeSlide={(p) => slide && patchSlide(slide.uid, p)}
        onChangeCard={(p) => cardActiva && patchCard(cardActiva.uid, p)}
        onClose={() => setZone(null)} onSave={guardarItems} saving={saving}
        onMove={moverSlide}
        onDelete={() => setBorrar(esSlideZone ? { tipo: "slide", item: slide } : cintaActiva ? { tipo: "cinta", item: cintaActiva } : { tipo: "card", item: cardActiva })}
      />

      <Box sx={{ p: 2.5, minHeight: "100vh", bgcolor: "#f0f4f8" }}>
        <Paper elevation={0} sx={{
          display: "flex", alignItems: "center", gap: 1.5, mb: 2, flexWrap: "wrap",
          bgcolor: NAVY, borderTop: `3px solid ${GOLD_LT}`, borderRadius: "14px", px: 2.5, py: 1.4,
          boxShadow: "0 6px 25px rgba(18,26,54,0.35)",
        }}>
          <Box sx={{ width: 40, height: 40, borderRadius: "10px", border: `1px solid ${GOLD_LT}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <ViewCarouselIcon sx={{ color: GOLD_LT, fontSize: 21 }} />
          </Box>
          <Box flex={1} sx={{ minWidth: 180 }}>
            <Typography sx={{ fontWeight: 700, fontSize: "1rem", color: "#fff", lineHeight: 1.1 }}>Slider home</Typography>
            <Typography sx={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.65)", mt: 0.2 }}>
              Así se ve en la web. Haz clic en el texto, la imagen o una tarjeta para editarla.
            </Typography>
          </Box>
          {cambios > 0 && (
            <Chip size="small" label={`${cambios} cambio(s) sin guardar`} sx={{ bgcolor: "rgba(231,182,105,0.18)", color: GOLD_LT, fontWeight: 700, fontSize: "11px" }} />
          )}
          <Button size="small" variant="outlined" startIcon={<AddIcon />} onClick={nuevoSlide}
            sx={{ textTransform: "none", fontWeight: 700, color: GOLD_LT, borderColor: "rgba(231,182,105,.5)", borderRadius: "8px" }}>
            Nuevo slide
          </Button>
          <Button size="small" variant="outlined" startIcon={<AddIcon />} onClick={nuevaCard}
            sx={{ textTransform: "none", fontWeight: 700, color: GOLD_LT, borderColor: "rgba(231,182,105,.5)", borderRadius: "8px" }}>
            Nueva tarjeta
          </Button>
          <Button size="small" variant="contained" onClick={guardarItems} disabled={saving || cambios === 0}
            startIcon={<SaveIcon sx={{ fontSize: 14 }} />}
            sx={{ textTransform: "none", fontSize: "0.78rem", fontWeight: 700, bgcolor: GOLD, borderRadius: "8px", py: 0.6, "&:hover": { bgcolor: "#6f5423" } }}>
            Guardar todo
          </Button>
        </Paper>

        <Paper elevation={0} sx={{ borderRadius: "12px", overflowX: "auto", border: "1px solid #e0e0e0", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
          <Box sx={{ minWidth: 1100 }}>
            {cargado
              ? <>
                  <CanvasHero slides={slides} cards={cards} idx={idx} setIdx={setIdx} active={zone} onEdit={handleEdit} onAddCard={nuevaCard} />
                  <CanvasCinta items={cinta} active={zone} onEdit={handleEdit} onAdd={nuevoCinta} />
                </>
              : <Typography sx={{ p: 6, textAlign: "center", color: "#bbb" }}>Cargando slider…</Typography>}
          </Box>
        </Paper>
      </Box>

      <Dialog open={Boolean(borrar)} onClose={() => setBorrar(null)}>
        <DialogTitle>{borrar?.tipo === "slide" ? "¿Eliminar este slide?" : borrar?.tipo === "cinta" ? "¿Eliminar este beneficio?" : "¿Eliminar esta tarjeta?"}</DialogTitle>
        <DialogActions>
          <Button onClick={() => setBorrar(null)}>Cancelar</Button>
          <Button color="error" onClick={confirmarBorrado}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default injectIntl(WithLoandingPanel(SliderIndexPage));
