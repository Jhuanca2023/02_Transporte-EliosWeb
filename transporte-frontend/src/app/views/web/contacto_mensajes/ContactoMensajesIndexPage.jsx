import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Box, Typography, Paper, Chip, Avatar, IconButton, Skeleton, Tooltip, Divider, Button, Alert, TextField, InputAdornment, MenuItem,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import CategoryIcon from "@mui/icons-material/Category";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CloseIcon from "@mui/icons-material/Close";
import InboxIcon from "@mui/icons-material/Inbox";
import MessageIcon from "@mui/icons-material/Message";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import BusinessIcon from "@mui/icons-material/BusinessOutlined";
import BadgeIcon from "@mui/icons-material/BadgeOutlined";
import PlaceIcon from "@mui/icons-material/PlaceOutlined";
import LocalShippingIcon from "@mui/icons-material/LocalShippingOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";

import { listar, obtener, eliminar, cambiarEstado } from "../../../api/web_contacto_mensaje.api";
import { handleErrorMessages, toastSuccess } from "../../../components/notify-messages";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";
import { Paginador } from "app/views/elio/unidades/unidadesUi";

const POR_PAGINA = 15;
const COLS = "150px minmax(0,1.2fr) 150px minmax(0,1.3fr) 130px 88px";

/* Página del sitio desde la que llegó el mensaje */
const ORIGENES = {
  "web-contacto": { label: "Contacto", color: "#0062a0", bg: "rgba(0,98,160,0.08)" },
  "web-unidades": { label: "Venta de unidades", color: "#2f7a12", bg: "rgba(79,174,31,0.12)" },
};
const origenDe = (r) => (r.origen === "web-unidades" ? "web-unidades" : "web-contacto");

const ESTADOS = {
  nuevo: { label: "Nuevo", color: "#0062a0", bg: "rgba(0,98,160,0.1)" },
  atendido: { label: "Atendido", color: "#15803d", bg: "rgba(34,197,94,0.12)" },
  descartado: { label: "Descartado", color: "#64748b", bg: "rgba(100,116,139,0.12)" },
};

// ─── Estilos ──────────────────────────────────────────────────────────────────
const PageWrap = styled(Box)(() => ({ padding: "24px", minHeight: "100vh", background: "#f4f6fb" }));

const HeaderCard = styled(Box)(() => ({
  background: "linear-gradient(135deg, #0d2c47 0%, #0062a0 100%)",
  borderRadius: "16px", padding: "20px 28px", marginBottom: "20px",
  display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px",
  boxShadow: "0 6px 28px rgba(18,26,54,0.3)",
}));

const TableWrap = styled(Paper)(() => ({
  borderRadius: "16px", overflowX: "auto", border: "1px solid rgba(0,98,160,0.15)", boxShadow: "0 4px 24px rgba(18,26,54,0.08)",
}));

const THead = styled(Box)(() => ({
  display: "grid", gridTemplateColumns: COLS, minWidth: 860,
  background: "linear-gradient(135deg, #f8fafc, #eef1f7)", borderBottom: "2px solid rgba(0,98,160,0.16)", padding: "0 12px",
}));

const THeadCell = styled(Typography)(() => ({
  padding: "14px 12px", fontSize: "0.67rem", fontWeight: 800, color: "#0062a0", textTransform: "uppercase", letterSpacing: "0.8px",
}));

const TRow = styled(Box)(({ selected }) => ({
  display: "grid", gridTemplateColumns: COLS, minWidth: 860, padding: "0 12px",
  borderBottom: "1px solid rgba(0,98,160,0.08)", transition: "background-color 0.15s",
  backgroundColor: selected ? "rgba(0,98,160,0.06)" : "#fff", cursor: "pointer",
  "&:hover": { backgroundColor: "rgba(0,98,160,0.07)" },
  "&:last-child": { borderBottom: "none" },
}));

const TCell = styled(Box)(() => ({ padding: "13px 12px", display: "flex", alignItems: "center", minWidth: 0 }));

// ─── Utilidades ───────────────────────────────────────────────────────────────
const initials = (nombre, apellido) => {
  const partes = `${nombre ?? ""} ${apellido ?? ""}`.trim().split(/\s+/).filter(Boolean);
  return partes.slice(0, 2).map((p) => p.charAt(0)).join("").toUpperCase() || "?";
};

const avatarColor = (valor) => {
  const str = String(valor ?? "");
  const colors = ["#0062a0", "#0d2c47", "#3d8a1a", "#00507f", "#5d7183", "#1d4f75"];
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  return colors[Math.abs(h) % colors.length];
};

const fmtFecha = (str) => (str ? new Date(str).toLocaleString("es-PE", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");

const Pill = ({ def, children }) => (
  <Box component="span" sx={{ display: "inline-flex", alignItems: "center", px: 1.1, py: 0.35, borderRadius: "999px", fontSize: "0.7rem", fontWeight: 700,
    color: def.color, background: def.bg, whiteSpace: "nowrap", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis" }}>
    {children ?? def.label}
  </Box>
);

const SkeletonRows = () =>
  Array.from({ length: 6 }).map((_, i) => (
    <Box key={i} sx={{ display: "grid", gridTemplateColumns: COLS, minWidth: 860, px: 1.5, py: 1.2, borderBottom: "1px solid rgba(0,98,160,0.08)" }}>
      {[110, 160, 110, 170, 80, 56].map((w, j) => (
        <Box key={j} sx={{ px: 1, display: "flex", alignItems: "center" }}>
          <Skeleton variant="rounded" width={w} height={j === 1 ? 32 : 20} sx={{ borderRadius: "6px" }} />
        </Box>
      ))}
    </Box>
  ));

// ─── Panel de detalle ─────────────────────────────────────────────────────────
function DetailPanel({ open, panelLeft, detail, onClose, onEstado }) {
  if (!detail) {
    return (
      <CmsPanelRoot open={open} panelLeft={panelLeft}>
        <Box sx={{ p: 3, color: "#94a3b8", textAlign: "center", mt: 4 }}>
          <InboxIcon sx={{ fontSize: 40, opacity: 0.3 }} />
          <Typography sx={{ mt: 1, fontSize: "0.82rem" }}>Sin mensaje seleccionado</Typography>
        </Box>
      </CmsPanelRoot>
    );
  }

  const celular = String(detail.telefono || "").replace(/\D/g, "");
  const numeroWhatsApp = /^9\d{8}$/.test(celular) ? `51${celular}` : (/^519\d{8}$/.test(celular) ? celular : null);
  const tema = detail.unidad_titulo ? `la unidad ${detail.unidad_codigo || ""} ${detail.unidad_titulo}`.replace(/\s+/g, " ") : (detail.producto_interes || detail.asunto || "su mensaje");
  const waLink = numeroWhatsApp ? `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(`Hola ${detail.nombre}, somos Transportes Elio. Le escribimos sobre su consulta: ${tema}.`)}` : null;
  const origen = ORIGENES[origenDe(detail)];

  const filas = [
    { icon: <EmailIcon sx={{ fontSize: 14 }} />, label: "Email", value: detail.email },
    { icon: <PhoneIcon sx={{ fontSize: 14 }} />, label: "Teléfono", value: detail.telefono },
    { icon: <BusinessIcon sx={{ fontSize: 14 }} />, label: "Empresa", value: detail.empresa },
    { icon: <BadgeIcon sx={{ fontSize: 14 }} />, label: "RUC / DNI", value: detail.ruc },
    { icon: <PlaceIcon sx={{ fontSize: 14 }} />, label: "Departamento", value: detail.departamento },
    { icon: <CategoryIcon sx={{ fontSize: 14 }} />, label: "Asunto", value: detail.asunto || detail.producto_interes },
    { icon: <CalendarTodayIcon sx={{ fontSize: 14 }} />, label: "Mensaje recibido", value: fmtFecha(detail.created_at) },
    { icon: <CalendarTodayIcon sx={{ fontSize: 14 }} />, label: "Fecha de entrega solicitada", value: detail.fecha_mensaje ? new Date(`${detail.fecha_mensaje.slice(0, 10)}T12:00:00`).toLocaleDateString("es-PE") : null },
  ];

  return (
    <CmsPanelRoot open={open} panelLeft={panelLeft}>
      <Box sx={{ px: 2.5, py: 2, background: "linear-gradient(135deg,rgba(18,26,54,0.95),rgba(31,42,82,0.95))", display: "flex", alignItems: "flex-start", gap: 1.5,
        position: "sticky", top: 0, zIndex: 10, borderBottom: "1px solid rgba(0,98,160,0.16)" }}>
        <Avatar sx={{ bgcolor: avatarColor(detail.nombre), width: 42, height: 42, fontSize: "0.95rem", fontWeight: 700, flexShrink: 0 }}>{initials(detail.nombre, detail.apellido)}</Avatar>
        <Box flex={1} minWidth={0}>
          <Typography sx={{ fontWeight: 800, fontSize: "0.9rem", color: "#f8fafc", lineHeight: 1.2 }}>{detail.nombre} {detail.apellido}</Typography>
          <Typography sx={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.55)", mt: 0.3 }}>Desde la página {origen.label}</Typography>
        </Box>
        <IconButton size="small" aria-label="Cerrar" onClick={onClose} sx={{ color: "#94a3b8", "&:hover": { color: "#fff" } }}><CloseIcon fontSize="small" /></IconButton>
      </Box>

      <Box sx={{ px: 2.5, py: 2, flex: 1, overflowY: "auto" }}>
        {/* Estado de atención */}
        <Box sx={{ display: "flex", gap: 0.75, mb: 2 }}>
          {Object.entries(ESTADOS).map(([k, e]) => {
            const activo = (detail.estado || "nuevo") === k;
            return (
              <Button key={k} size="small" onClick={() => !activo && onEstado(detail, k)}
                sx={{ flex: 1, textTransform: "none", fontWeight: 700, fontSize: "0.72rem", borderRadius: "999px",
                  color: activo ? "#0f172a" : "#cbd5e1", background: activo ? "#f1f5f9" : "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                  "&:hover": { background: activo ? "#f1f5f9" : "rgba(255,255,255,0.12)" } }}>
                {e.label}
              </Button>
            );
          })}
        </Box>

        {/* Unidad consultada */}
        {detail.unidad_titulo && (
          <Box sx={{ mb: 2, p: 1.75, borderRadius: "12px", background: "rgba(79,174,31,0.12)", border: "1px solid rgba(79,174,31,0.35)" }}>
            <Typography sx={{ fontSize: "0.58rem", color: "#86efac", fontWeight: 800, textTransform: "uppercase", letterSpacing: 0.8, display: "flex", alignItems: "center", gap: 0.75 }}>
              <LocalShippingIcon sx={{ fontSize: 15 }} /> Unidad consultada
            </Typography>
            <Typography sx={{ fontSize: "0.95rem", color: "#f8fafc", fontWeight: 700, mt: 0.5, lineHeight: 1.3 }}>{detail.unidad_titulo}</Typography>
            {detail.unidad_codigo && <Typography sx={{ fontSize: "0.72rem", color: "#cbd5e1", fontFamily: "'IBM Plex Mono', monospace", mt: 0.25 }}>{detail.unidad_codigo}</Typography>}
            {detail.unidad_url && (
              <Button size="small" endIcon={<OpenInNewIcon sx={{ fontSize: "14px !important" }} />} href={detail.unidad_url} target="_blank" rel="noopener"
                sx={{ mt: 1, textTransform: "none", fontWeight: 700, color: "#86efac", px: 0 }}>Ver la unidad en la web</Button>
            )}
          </Box>
        )}

        {filas.map((item) => (item.value ? (
          <Box key={item.label} sx={{ display: "flex", alignItems: "flex-start", gap: 1.2, mb: 1.2, p: 1.3, borderRadius: "10px", bgcolor: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <Box sx={{ width: 28, height: 28, borderRadius: "8px", flexShrink: 0, bgcolor: "rgba(0,98,160,0.22)", display: "flex", alignItems: "center", justifyContent: "center", color: "#7cc0ee" }}>{item.icon}</Box>
            <Box minWidth={0}>
              <Typography sx={{ fontSize: "0.58rem", color: "rgba(255,255,255,0.45)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6, lineHeight: 1 }}>{item.label}</Typography>
              <Typography sx={{ fontSize: "0.8rem", color: "#f1f5f9", mt: 0.3, wordBreak: "break-word", lineHeight: 1.4 }}>{item.value}</Typography>
            </Box>
          </Box>
        ) : null))}

        {detail.mensaje && (
          <>
            <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 2 }} />
            <Typography sx={{ fontSize: "0.6rem", fontWeight: 800, color: "#7cc0ee", textTransform: "uppercase", letterSpacing: 1, mb: 1 }}>Mensaje</Typography>
            <Box sx={{ bgcolor: "rgba(255,255,255,0.04)", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.07)", p: 2 }}>
              <Typography sx={{ fontSize: "0.82rem", color: "#e2e8f0", whiteSpace: "pre-wrap", lineHeight: 1.75 }}>{detail.mensaje}</Typography>
            </Box>
          </>
        )}

        {detail.email_enviado === "S" && (
          <Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 1 }}>
            <CheckCircleIcon sx={{ fontSize: 14, color: "#22c55e" }} />
            <Typography sx={{ fontSize: "0.72rem", color: "#22c55e" }}>Notificación por correo enviada</Typography>
          </Box>
        )}

        <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 2 }} />
        <Box sx={{ display: "grid", gap: 1 }}>
          {waLink && (
            <Button fullWidth variant="contained" startIcon={<WhatsAppIcon />} href={waLink} target="_blank" rel="noopener"
              sx={{ background: "linear-gradient(135deg,#22c55e,#16a34a)", textTransform: "none", fontWeight: 700, borderRadius: "10px", py: 1, "&:hover": { background: "linear-gradient(135deg,#16a34a,#15803d)" } }}>
              Responder por WhatsApp
            </Button>
          )}
          {detail.email && (
            <Button fullWidth variant="outlined" startIcon={<EmailIcon />} href={`mailto:${detail.email}?subject=${encodeURIComponent(`Re: ${detail.asunto || "Su consulta a Transportes Elio"}`)}`}
              sx={{ textTransform: "none", fontWeight: 700, borderRadius: "10px", py: 1, color: "#e2e8f0", borderColor: "rgba(255,255,255,0.25)" }}>
              Responder por correo
            </Button>
          )}
        </Box>
      </Box>
    </CmsPanelRoot>
  );
}

// ─── PÁGINA PRINCIPAL ─────────────────────────────────────────────────────────
/**
 * Bandeja de mensajes del sitio. Con `origenFijo` muestra solo los de una página
 * (p. ej. "web-unidades" para las solicitudes de Venta de unidades).
 */
export default function ContactoMensajesIndexPage({ origenFijo = "", titulo = "Mensajes recibidos", subtitulo = "Formularios del sitio web: Contacto y Venta de unidades" }) {
  const { panelLeft } = useCmsPanelLayout();
  const [panelOpen, setPanelOpen] = useState(false);
  useCmsPanelPush(panelOpen);

  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const origen = origenFijo || params.get("origen") || "";
  const estado = params.get("estado") || "";
  const q = params.get("q") || "";
  const [texto, setTexto] = useState(q);

  const [data, setData] = useState(null);
  const [detail, setDetail] = useState(null);
  const [selId, setSelId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const pedido = useRef(0);

  const cambiar = useCallback((cambios) => {
    const p = new URLSearchParams(params);
    Object.entries(cambios).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    if (!("page" in cambios)) p.delete("page");
    setParams(p, { replace: true });
  }, [params, setParams]);

  const refreshMessages = useCallback(async () => {
    const n = ++pedido.current;
    setRefreshing(true);
    try {
      const r = await listar({ page, per_page: POR_PAGINA, q: q || undefined, origen: origen || undefined, estado: estado || undefined });
      if (n !== pedido.current) return;
      if (r.page > r.last_page && r.last_page >= 1) { cambiar({ page: String(r.last_page) }); return; }
      setData(r);
      setLoadError(false);
    } catch {
      if (n === pedido.current) setLoadError(true);
    } finally {
      if (n === pedido.current) setRefreshing(false);
    }
  }, [page, q, origen, estado, cambiar]);

  useEffect(() => {
    refreshMessages();
    const refreshVisible = () => { if (document.visibilityState === "visible") refreshMessages(); };
    window.addEventListener("focus", refreshVisible);
    document.addEventListener("visibilitychange", refreshVisible);
    const timer = window.setInterval(refreshVisible, 30000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshVisible);
      document.removeEventListener("visibilitychange", refreshVisible);
    };
  }, [refreshMessages]);

  useEffect(() => {
    if (texto === q) return undefined;
    const t = setTimeout(() => cambiar({ q: texto.trim() }), 350);
    return () => clearTimeout(t);
  }, [texto]); // eslint-disable-line react-hooks/exhaustive-deps

  const openDetail = async (row) => {
    try {
      setSelId(row.id);
      setDetail(await obtener({ id: row.id }));
      setPanelOpen(true);
      // Abrir un mensaje nuevo lo marca como atendido
      if ((row.estado || "nuevo") === "nuevo") onEstado(row, "atendido", true);
    } catch (e) { handleErrorMessages("No se pudo abrir el mensaje", e); }
  };

  const closePanel = () => { setPanelOpen(false); setSelId(null); };

  const onEstado = async (row, nuevo, silencioso = false) => {
    try {
      await cambiarEstado({ id: row.id, estado: nuevo });
      setDetail((d) => (d && d.id === row.id ? { ...d, estado: nuevo } : d));
      setData((d) => d && { ...d, items: d.items.map((r) => (r.id === row.id ? { ...r, estado: nuevo } : r)), nuevos: Math.max(0, d.nuevos + (nuevo === "nuevo" ? 1 : (row.estado || "nuevo") === "nuevo" ? -1 : 0)) });
      if (!silencioso) toastSuccess(`Marcado como ${ESTADOS[nuevo].label.toLowerCase()}`);
    } catch (e) {
      if (!silencioso) handleErrorMessages("No se pudo actualizar", e);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("¿Eliminar este mensaje? No se puede deshacer.")) return;
    try {
      await eliminar({ id });
      if (selId === id) closePanel();
      refreshMessages();
    } catch (err) {
      handleErrorMessages("No se pudo eliminar", err);
    }
  };

  const rows = data?.items || [];
  const filtrando = q || estado || (!origenFijo && origen);

  return (
    <>
      <DetailPanel open={panelOpen} panelLeft={panelLeft} detail={detail} onClose={closePanel} onEstado={onEstado} />

      <PageWrap>
        <HeaderCard>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{ width: 46, height: 46, borderRadius: "12px", background: "linear-gradient(135deg,#4fae1f,#0062a0)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {origenFijo === "web-unidades" ? <LocalShippingIcon sx={{ color: "#fff", fontSize: 22 }} /> : <MessageIcon sx={{ color: "#fff", fontSize: 22 }} />}
            </Box>
            <Box>
              <Typography component="h1" sx={{ fontWeight: 800, fontSize: "1rem", color: "#f8fafc", lineHeight: 1.1 }}>{titulo}</Typography>
              <Typography sx={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.6)", mt: 0.3 }}>{subtitulo}</Typography>
            </Box>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Button onClick={refreshMessages} disabled={refreshing} startIcon={<RefreshIcon />} sx={{ color: "#f8fafc", textTransform: "none", "&.Mui-disabled": { color: "#94a3b8" } }}>
              {refreshing ? "Actualizando…" : "Actualizar"}
            </Button>
            {data && (
              <Chip label={data.nuevos ? `${data.nuevos} sin leer` : "Todo leído"} size="small"
                sx={{ bgcolor: data.nuevos ? "#4fae1f" : "rgba(255,255,255,0.15)", color: "#fff", fontWeight: 700, fontSize: "0.72rem" }} />
            )}
          </Box>
        </HeaderCard>

        {/* Filtros */}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: origenFijo ? "1fr 200px" : "1fr 220px 200px" }, gap: 1.5, mb: 2 }}>
          <TextField size="small" placeholder={origenFijo === "web-unidades" ? "Buscar por cliente, RUC o código de unidad" : "Buscar por nombre, correo, teléfono, RUC o asunto"}
            value={texto} onChange={(e) => setTexto(e.target.value)} sx={{ background: "#fff" }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }} />
          {!origenFijo && (
            <TextField size="small" select value={origen} onChange={(e) => cambiar({ origen: e.target.value })} sx={{ background: "#fff" }} SelectProps={{ displayEmpty: true }}>
              <MenuItem value="">Todas las páginas</MenuItem>
              {Object.entries(ORIGENES).map(([k, o]) => <MenuItem key={k} value={k}>{o.label}</MenuItem>)}
            </TextField>
          )}
          <TextField size="small" select value={estado} onChange={(e) => cambiar({ estado: e.target.value })} sx={{ background: "#fff" }} SelectProps={{ displayEmpty: true }}>
            <MenuItem value="">Todos los estados</MenuItem>
            {Object.entries(ESTADOS).map(([k, e]) => <MenuItem key={k} value={k}>{e.label}</MenuItem>)}
          </TextField>
        </Box>

        {loadError && <Alert severity="error" sx={{ mb: 2 }}>No se pudo actualizar la bandeja. Pulse Actualizar para volver a intentarlo.</Alert>}

        <TableWrap elevation={0}>
          <THead>
            <THeadCell>Fecha</THeadCell>
            <THeadCell>Cliente</THeadCell>
            <THeadCell>Página</THeadCell>
            <THeadCell>{origenFijo === "web-unidades" ? "Unidad" : "Asunto / unidad"}</THeadCell>
            <THeadCell>Estado</THeadCell>
            <THeadCell />
          </THead>

          {!data ? (
            loadError ? <Box sx={{ py: 6, textAlign: "center" }}><Typography>No se pudieron cargar los mensajes.</Typography></Box> : <SkeletonRows />
          ) : rows.length === 0 ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <InboxIcon sx={{ fontSize: 52, color: "#e2e6ef", mb: 1.5 }} />
              <Typography sx={{ color: "#5d7183", fontWeight: 600, fontSize: "0.9rem" }}>{filtrando ? "Ningún mensaje coincide con los filtros" : "Todavía no hay mensajes"}</Typography>
              {filtrando
                ? <Button sx={{ mt: 1, textTransform: "none" }} onClick={() => { setTexto(""); setParams({}, { replace: true }); }}>Quitar filtros</Button>
                : <Typography sx={{ color: "#5d7183", fontSize: "0.78rem", mt: 0.5 }}>Los mensajes de los formularios del sitio aparecerán aquí</Typography>}
            </Box>
          ) : (
            <Box sx={{ opacity: refreshing ? 0.7 : 1, transition: "opacity .2s" }}>
              {rows.map((r) => {
                const bg = avatarColor(r.nombre);
                const nuevo = (r.estado || "nuevo") === "nuevo";
                const o = ORIGENES[origenDe(r)];
                return (
                  <TRow key={r.id} selected={selId === r.id ? 1 : 0} onClick={() => openDetail(r)}>
                    <TCell>
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.2 }}>
                        <Typography sx={{ fontSize: "0.78rem", fontWeight: nuevo ? 800 : 600, color: "#0d2c47", lineHeight: 1.2 }}>
                          {r.created_at ? new Date(r.created_at).toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                        </Typography>
                        <Typography sx={{ fontSize: "0.66rem", color: "#64748b" }}>{r.created_at ? new Date(r.created_at).toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }) : ""}</Typography>
                      </Box>
                    </TCell>
                    <TCell sx={{ gap: 1.2 }}>
                      <Box sx={{ position: "relative", flexShrink: 0 }}>
                        <Avatar sx={{ bgcolor: bg, width: 34, height: 34, fontSize: "0.72rem", fontWeight: 700 }}>{initials(r.nombre, r.apellido)}</Avatar>
                        {nuevo && <Box sx={{ position: "absolute", right: -1, top: -1, width: 10, height: 10, borderRadius: "50%", background: "#4fae1f", border: "2px solid #fff" }} />}
                      </Box>
                      <Box minWidth={0}>
                        <Typography sx={{ fontSize: "0.82rem", fontWeight: nuevo ? 800 : 600, color: "#0d2c47", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.nombre} {r.apellido}</Typography>
                        <Typography sx={{ fontSize: "0.68rem", color: "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {[r.telefono, r.ruc ? `RUC/DNI ${r.ruc}` : r.email].filter(Boolean).join(" · ")}
                        </Typography>
                      </Box>
                    </TCell>
                    <TCell><Pill def={o} /></TCell>
                    <TCell>
                      <Box minWidth={0}>
                        <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: "#0d2c47", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {r.unidad_titulo || r.producto_interes || r.asunto || "—"}
                        </Typography>
                        {r.unidad_codigo && <Typography sx={{ fontSize: "0.68rem", color: "#0062a0", fontFamily: "'IBM Plex Mono', monospace" }}>{r.unidad_codigo}</Typography>}
                      </Box>
                    </TCell>
                    <TCell><Pill def={ESTADOS[r.estado] || ESTADOS.nuevo} /></TCell>
                    <TCell sx={{ justifyContent: "center", gap: 0.75 }}>
                      <Tooltip title="Ver detalle" placement="left">
                        <IconButton size="small" aria-label="Ver detalle" onClick={(e) => { e.stopPropagation(); openDetail(r); }}
                          sx={{ width: 32, height: 32, bgcolor: "rgba(0,98,160,0.08)", border: "1px solid rgba(0,98,160,0.16)", color: "#0062a0", "&:hover": { bgcolor: "rgba(0,98,160,0.16)" } }}>
                          <VisibilityIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Eliminar" placement="left">
                        <IconButton size="small" aria-label="Eliminar" onClick={(e) => handleDelete(e, r.id)}
                          sx={{ width: 32, height: 32, bgcolor: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#ef4444", "&:hover": { bgcolor: "rgba(239,68,68,0.2)" } }}>
                          <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                    </TCell>
                  </TRow>
                );
              })}
            </Box>
          )}
        </TableWrap>

        {data && <Paginador page={data.page} lastPage={data.last_page} total={data.total} perPage={data.per_page} onChange={(p) => cambiar({ page: String(p) })} unidad={["mensaje", "mensajes"]} />}
      </PageWrap>
    </>
  );
}
