import { useEffect, useState } from "react";
import { useIntl, injectIntl } from "react-intl";
import { Box, Paper, Typography, Button, Chip, Stack } from "@mui/material";
import SaveIcon                  from "@mui/icons-material/Save";
import WebIcon                   from "@mui/icons-material/Web";
import FavoriteIcon              from "@mui/icons-material/Favorite";
import KeyboardArrowDownIcon     from "@mui/icons-material/KeyboardArrowDown";
import PlaceOutlinedIcon         from "@mui/icons-material/PlaceOutlined";
import SearchIcon                from "@mui/icons-material/Search";
import PersonOutlineIcon         from "@mui/icons-material/PersonOutline";
import FavoriteBorderIcon        from "@mui/icons-material/FavoriteBorder";
import ShoppingBagOutlinedIcon   from "@mui/icons-material/ShoppingBagOutlined";
import MenuIcon                  from "@mui/icons-material/Menu";

import { obtener, actualizar } from "../../../api/web_header.api";
import { handleErrorMessages, toastSuccess } from "../../../components/notify-messages";
import { WithLoandingPanel } from "../../../utils/withLoandingPanel";
import HeaderCmsPanel from "./HeaderCmsPanel";
import { infoRed } from "../valento_cms/redesSociales";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";
import { GOLD, GOLD_LT, NAVY, SANS, DomainBackend, EZ, useValentoFonts } from "../valento_cms/valentoCms";

// ─── Colores y medidas del header de la web (rossety/assets/css/rossety/base.css + layout.css) ───
const RED       = "#d62839";
const RED_DARK  = "#a3131f";
const INK       = "#2b1a1d";
const MUTED     = "#7b6a6d";
const LINE      = "#f0dcdf";
const TOPBAR_BG = "#ffe1e4";
const PAD_X     = "clamp(16px, 5.2%, 100px)";

const DEF = {
  mensaje: "Detalles únicos para cada ocasión · Pide por WhatsApp",
  ciudad: "Lima, Perú",
  buscador: "¿Qué estás buscando?",
  promoTexto: "Temporada girasoles",
  promoUrl: "/tienda?cat=girasoles",
  nav: [
    { label: "Inicio", href: "/" }, { label: "Tienda", href: "/tienda" },
    { label: "Nosotros", href: "/nosotros" }, { label: "Contacto", href: "/contacto" },
  ],
};

const parse = (v, fallback) => {
  if (Array.isArray(v)) return v;
  if (typeof v === "string") { try { return JSON.parse(v) || fallback; } catch { return fallback; } }
  return fallback;
};

const txt = (v, def) => ((v ?? "").toString().trim() ? v : def);

// Registro de BD → datos del editor (mismos respaldos que la web)
const normalize = (d) => {
  if (!d) return {};
  const nav = parse(d.nav_items, []).filter(it => (it?.label || "").trim())
    .map(it => ({ label: it.label, href: it.href ?? it.url ?? "/" }));
  // El backend puede devolver el logo con otro host (127.0.0.1 vs localhost): usar el mismo dominio del admin
  let logo = d.url_logo_resolved || "";
  try { if (logo) logo = DomainBackend + new URL(logo).pathname.replace(/^\//, ""); } catch { /* ruta relativa */ }
  return {
    ...d,
    url_logo_resolved: logo,
    telefono_numero: d.telefono_numero || "",
    top_ubicacion: txt(d.top_ubicacion, DEF.ciudad),
    topbar_mensaje_centro: txt(d.topbar_mensaje_centro, DEF.mensaje),
    sede_direccion: d.sede_direccion || "",
    sede_horario: d.sede_horario || "",
    envio_nacional_texto: d.envio_nacional_texto || "",
    delivery_distritos_txt: parse(d.delivery_distritos, []).join("\n"),
    buscador_placeholder: txt(d.buscador_placeholder, DEF.buscador),
    nav_promo_texto: txt(d.nav_promo_texto, DEF.promoTexto),
    nav_promo_url: txt(d.nav_promo_url, DEF.promoUrl),
    nav_items: nav.length ? nav : DEF.nav,
    footer_redes: parse(d.footer_redes, []),
    categorias: Array.isArray(d.categorias) ? d.categorias : [],
  };
};

const Pill = ({ children, sx }) => (
  <Box sx={{ fontFamily: SANS, ...sx }}>{children}</Box>
);

// ─── LIENZO (réplica del header de Detalles Rossety) ──────────────────────────
function CanvasPreview({ d, active, onEdit }) {
  const logo = d._logoPreview || d.url_logo_resolved;
  const redes = [...(d.footer_redes || [])]
    .filter(r => (r.url || "").trim())
    .sort((a, b) => (a.orden || 0) - (b.orden || 0));
  const nav = d.nav_items || [];

  return (
    <Box sx={{ fontFamily: SANS, userSelect: "none", overflow: "hidden", bgcolor: "#fff", color: INK, fontSize: 15, lineHeight: 1.7 }}>

      {/* BARRA SUPERIOR */}
      <EZ id="topbar" active={active} onEdit={onEdit}>
        <Box sx={{ bgcolor: TOPBAR_BG, color: RED_DARK, fontSize: 13, px: PAD_X, minHeight: 44,
          display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: "16px" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: "18px" }}>
            {redes.map((r, i) => {
              const { Icon } = infoRed(r.tipo);
              return <Icon key={i} titleAccess={r.url} sx={{ fontSize: 18, color: RED_DARK }} />;
            })}
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", textAlign: "center",
            letterSpacing: "1.4px", textTransform: "uppercase", fontWeight: 400, fontSize: 13 }}>
            <FavoriteIcon sx={{ fontSize: 14, color: RED }} />
            <span>{d.topbar_mensaje_centro}</span>
            <Box component="strong" sx={{ color: RED, fontWeight: 600 }}>{d.telefono_numero || "964 381 275"}</Box>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "14px", fontWeight: 500 }}>
            <Box sx={{ display: "flex", alignItems: "center" }}>PEN <KeyboardArrowDownIcon sx={{ fontSize: 15, ml: "2px" }} /></Box>
            <Box sx={{ width: "1px", height: 16, bgcolor: RED_DARK, opacity: 0.35 }} />
            <Box sx={{ display: "flex", alignItems: "center" }}>ES <KeyboardArrowDownIcon sx={{ fontSize: 15, ml: "2px" }} /></Box>
          </Box>
        </Box>
      </EZ>

      {/* HEADER */}
      <Box sx={{ borderBottom: `1px solid ${LINE}`, bgcolor: "#fff" }}>
        <Box sx={{ px: PAD_X, py: "8px", display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: "24px" }}>

          <EZ id="location" active={active} onEdit={onEdit} sx={{ justifySelf: "start" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: "10px", p: "2px 6px" }}>
              <PlaceOutlinedIcon sx={{ fontSize: 26 }} />
              <Box sx={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
                <Box component="span" sx={{ fontSize: "12.5px", color: MUTED }}>Enviar a</Box>
                <Box component="strong" sx={{ fontSize: 15, fontWeight: 500 }}>{d.top_ubicacion}</Box>
              </Box>
              <Pill sx={{ ml: "4px", px: "14px", py: "3px", border: `1.5px solid ${RED}`, borderRadius: "999px", color: RED, fontSize: 13, fontWeight: 500 }}>
                Cambiar
              </Pill>
            </Box>
          </EZ>

          <EZ id="logo" active={active} onEdit={onEdit}>
            {logo
              ? <Box component="img" src={logo} alt="Detalles Rossety" sx={{ height: 58, width: "auto", display: "block", maxWidth: 420 }} />
              : <Typography sx={{ fontFamily: SANS, color: RED, fontWeight: 600 }}>Subir logo</Typography>}
          </EZ>

          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "16px" }}>
            <EZ id="search" active={active} onEdit={onEdit}>
              <Box sx={{ position: "relative", width: 280, height: 44, borderRadius: "999px", border: "1.5px solid #ffc8c8",
                bgcolor: "#fff8f8", display: "flex", alignItems: "center", pl: "20px", pr: "52px", fontSize: 14, color: "#8a7c7e" }}>
                <Box component="span" sx={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.buscador_placeholder}</Box>
                <Box sx={{ position: "absolute", right: 5, top: 5, width: 34, height: 34, borderRadius: "50%", bgcolor: RED, color: "#fff",
                  display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <SearchIcon sx={{ fontSize: 20 }} />
                </Box>
              </Box>
            </EZ>
            <Box sx={{ display: "flex", alignItems: "center", gap: "6px" }}>
              {[[PersonOutlineIcon, null], [FavoriteBorderIcon, 0], [ShoppingBagOutlinedIcon, 0]].map(([Icon, n], i) => (
                <Box key={i} sx={{ position: "relative", width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon sx={{ fontSize: 28 }} />
                  {n !== null && (
                    <Box sx={{ position: "absolute", top: 0, right: -2, minWidth: 18, height: 18, px: "4px", borderRadius: "999px",
                      bgcolor: INK, color: "#fff", fontSize: 11, fontWeight: 600, lineHeight: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</Box>
                  )}
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        {/* MENÚ: Categorías a la izquierda, enlaces centrados, botón a la derecha */}
        <Box sx={{ borderTop: `1px solid ${LINE}`, bgcolor: "#fff", px: PAD_X, height: 48, display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center" }}>
          <Box sx={{ height: "100%", display: "flex", alignItems: "center", gap: "10px", pl: "4px", pr: "22px", justifySelf: "start",
            fontSize: 16, fontWeight: 400 }}>
            <MenuIcon sx={{ fontSize: 22 }} />Categorías<KeyboardArrowDownIcon sx={{ fontSize: 16 }} />
          </Box>
          <EZ id="nav" active={active} onEdit={onEdit} sx={{ height: "100%" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: "4px", height: "100%" }}>
              {nav.map((it, i) => (
                <Box key={i} sx={{ display: "flex", alignItems: "center", height: "100%", px: "14px", fontSize: 15, fontWeight: 400,
                  color: i === 0 ? RED : INK }}>{it.label}</Box>
              ))}
            </Box>
          </EZ>
          <EZ id="promo" active={active} onEdit={onEdit} sx={{ justifySelf: "end" }}>
            <Box sx={{ px: "22px", py: "6px", border: `1px solid ${INK}`, borderRadius: "999px", fontSize: 16, fontWeight: 400, lineHeight: 1.7 }}>
              {d.nav_promo_texto}
            </Box>
          </EZ>
        </Box>
      </Box>
    </Box>
  );
}

const ZONAS = [
  { id: "topbar", label: "Barra superior" }, { id: "location", label: "Envío" }, { id: "logo", label: "Logo" },
  { id: "search", label: "Buscador" }, { id: "nav", label: "Menú" }, { id: "promo", label: "Botón" },
];

// ─── PÁGINA PRINCIPAL ─────────────────────────────────────────────────────────
const HeaderIndexPage = ({ setLoading }) => {
  const intl = useIntl();
  const { panelLeft } = useCmsPanelLayout();

  const [datos,      setDatos]      = useState(null);
  const [draft,      setDraft]      = useState({});
  const [activeZone, setActiveZone] = useState(null);
  const [saving,     setSaving]     = useState(false);

  const panelOpen = Boolean(activeZone);
  useCmsPanelPush(panelOpen);
  useValentoFonts();

  const merged = { ...normalize(datos), ...draft };

  const cargar = async () => {
    setLoading(true);
    try {
      setDatos((await obtener()) || {});
    } catch (err) {
      handleErrorMessages(intl.formatMessage({ id: "COMMON.ACTION.TITULO.ALERTA" }), err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const handleChange = (field, value) => setDraft(p => ({ ...p, [field]: value }));
  const handleEdit = zone => setActiveZone(prev => (prev === zone ? null : zone));

  const handleSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      if (merged._logoFile) fd.append("image", merged._logoFile);

      const nav = (merged.nav_items || []).filter(it => (it.label || "").trim())
        .map(it => ({ label: it.label, href: it.href || "/", url: it.href || "/" }));
      fd.append("nav_items",             JSON.stringify(nav));
      fd.append("telefono_numero",       merged.telefono_numero || "");
      fd.append("top_ubicacion",         merged.top_ubicacion || "");
      fd.append("topbar_mensaje_centro", merged.topbar_mensaje_centro || "");
      fd.append("sede_direccion",        merged.sede_direccion || "");
      fd.append("sede_horario",          merged.sede_horario || "");
      fd.append("envio_nacional_texto",  merged.envio_nacional_texto || "");
      fd.append("delivery_distritos",    merged.delivery_distritos_txt || "");
      fd.append("buscador_placeholder",  merged.buscador_placeholder || "");
      fd.append("nav_promo_texto",       merged.nav_promo_texto || "");
      fd.append("nav_promo_url",         merged.nav_promo_url || "");
      fd.append("footer_redes",          JSON.stringify(merged.footer_redes || []));

      await actualizar(fd);
      toastSuccess("Header guardado");
      setDraft({});
      await cargar();
    } catch (err) {
      handleErrorMessages(intl.formatMessage({ id: "COMMON.ACTION.TITULO.ALERTA" }), err);
    } finally {
      setSaving(false);
    }
  };

  const cambios = Object.keys(draft).filter(k => k !== "_logoPreview").length;

  return (
    <>
      <HeaderCmsPanel
        open={panelOpen} panelLeft={panelLeft} zone={activeZone} datos={merged}
        onChange={handleChange} onClose={() => setActiveZone(null)}
        onSave={handleSave} saving={saving}
      />

      <Box sx={{ p: 2.5, minHeight: "100vh", bgcolor: "#f0f4f8" }}>
        <Paper elevation={0} sx={{
          display: "flex", alignItems: "center", gap: 1.5, mb: 2, flexWrap: "wrap",
          bgcolor: NAVY, borderTop: `3px solid ${GOLD_LT}`, borderRadius: "14px", px: 2.5, py: 1.4,
          boxShadow: "0 6px 25px rgba(18,26,54,0.35)",
        }}>
          <Box sx={{ width: 40, height: 40, borderRadius: "10px", border: `1px solid ${GOLD_LT}`,
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <WebIcon sx={{ color: GOLD_LT, fontSize: 21 }} />
          </Box>
          <Box flex={1} sx={{ minWidth: 180 }}>
            <Typography sx={{ fontWeight: 700, fontSize: "1rem", color: "#fff", lineHeight: 1.1 }}>Header</Typography>
            <Typography sx={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.65)", mt: 0.2 }}>
              Así se ve en la web. Haz clic en una zona para editarla.
            </Typography>
          </Box>
          {cambios > 0 && (
            <Chip size="small" label={`${cambios} cambio(s) sin guardar`}
              sx={{ bgcolor: "rgba(231,182,105,0.18)", color: GOLD_LT, fontWeight: 700, fontSize: "11px" }} />
          )}
          <Stack direction="row" spacing={0.6} sx={{ flexWrap: "wrap" }}>
            {ZONAS.map(z => (
              <Chip key={z.id} label={z.label} size="small" onClick={() => handleEdit(z.id)}
                sx={{
                  fontSize: "11px", fontWeight: 600, cursor: "pointer",
                  bgcolor: activeZone === z.id ? GOLD_LT : "transparent",
                  color: activeZone === z.id ? NAVY : "rgba(255,255,255,0.8)",
                  border: `1px solid ${activeZone === z.id ? GOLD_LT : "rgba(255,255,255,0.25)"}`,
                  "&:hover": { borderColor: GOLD_LT },
                }} />
            ))}
          </Stack>
          <Button size="small" variant="contained" onClick={handleSave} disabled={saving}
            startIcon={<SaveIcon sx={{ fontSize: 14 }} />}
            sx={{ textTransform: "none", fontSize: "0.78rem", fontWeight: 700, bgcolor: GOLD,
              borderRadius: "8px", py: 0.6, "&:hover": { bgcolor: "#6f5423" } }}>
            Guardar todo
          </Button>
        </Paper>

        <Paper elevation={0} sx={{ borderRadius: "12px", overflowX: "auto", border: "1px solid #e0e0e0",
          boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
          <Box sx={{ minWidth: 1100 }}>
            {datos !== null
              ? <CanvasPreview d={merged} active={activeZone} onEdit={handleEdit} />
              : <Typography sx={{ p: 6, textAlign: "center", color: "#bbb" }}>Cargando header…</Typography>}
          </Box>
        </Paper>
      </Box>
    </>
  );
};

export default injectIntl(WithLoandingPanel(HeaderIndexPage));
