import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Box, Typography, Paper, Chip, Avatar, IconButton,
  Skeleton, Tooltip, Divider, Button, Badge, Alert,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import VisibilityIcon      from "@mui/icons-material/Visibility";
import EmailIcon           from "@mui/icons-material/Email";
import PhoneIcon           from "@mui/icons-material/Phone";
import CategoryIcon        from "@mui/icons-material/Category";
import CalendarTodayIcon   from "@mui/icons-material/CalendarToday";
import CloseIcon           from "@mui/icons-material/Close";
import InboxIcon           from "@mui/icons-material/Inbox";
import MessageIcon         from "@mui/icons-material/Message";
import CheckCircleIcon     from "@mui/icons-material/CheckCircle";
import WhatsAppIcon        from "@mui/icons-material/WhatsApp";
import PersonIcon          from "@mui/icons-material/Person";
import DeleteOutlineIcon   from "@mui/icons-material/DeleteOutline";
import RefreshIcon         from "@mui/icons-material/Refresh";

import { listar, obtener, eliminar } from "../../../api/web_contacto_mensaje.api";
import { handleErrorMessages } from "../../../components/notify-messages";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";

// ─── Styled helpers ───────────────────────────────────────────────────────────
const PageWrap = styled(Box)(() => ({
  padding: "24px",
  minHeight: "100vh",
  background: "#f4f6fb",
}));

const HeaderCard = styled(Box)(() => ({
  background: "linear-gradient(135deg, #0d2c47 0%, #0062a0 100%)",
  borderRadius: "16px",
  padding: "20px 28px",
  marginBottom: "24px",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: "12px",
  boxShadow: "0 6px 28px rgba(18,26,54,0.3)",
}));

const TableWrap = styled(Paper)(() => ({
  borderRadius: "16px",
  overflow: "hidden",
  border: "1px solid rgba(0,98,160,0.15)",
  boxShadow: "0 4px 24px rgba(18,26,54,0.08)",
}));

const THead = styled(Box)(() => ({
  display: "grid",
  gridTemplateColumns: "160px 1fr 140px 1fr 120px 96px",
  background: "linear-gradient(135deg, #f8fafc, #eef1f7)",
  borderBottom: "2px solid rgba(0,98,160,0.16)",
  padding: "0 12px",
}));

const THeadCell = styled(Typography)(() => ({
  padding: "14px 12px",
  fontSize: "0.67rem",
  fontWeight: 800,
  color: "#0062a0",
  textTransform: "uppercase",
  letterSpacing: "0.8px",
}));

const TRow = styled(Box)(({ selected }) => ({
  display: "grid",
  gridTemplateColumns: "160px 1fr 140px 1fr 120px 96px",
  padding: "0 12px",
  borderBottom: "1px solid rgba(0,98,160,0.08)",
  transition: "background-color 0.15s",
  backgroundColor: selected ? "rgba(0,98,160,0.06)" : "#fff",
  cursor: "pointer",
  "&:hover": {
    backgroundColor: "rgba(0,98,160,0.07)",
  },
  "&:last-child": { borderBottom: "none" },
}));

const TCell = styled(Box)(() => ({
  padding: "14px 12px",
  display: "flex",
  alignItems: "center",
  minWidth: 0,
}));

// ─── Iniciales del avatar ─────────────────────────────────────────────────────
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

const fmtFecha = (str) => {
  if (!str) return "—";
  const d = new Date(str);
  return d.toLocaleString("es-PE", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

// ─── Skeleton rows ────────────────────────────────────────────────────────────
const SkeletonRows = () =>
  Array.from({ length: 5 }).map((_, i) => (
    <Box key={i} sx={{ display: "grid", gridTemplateColumns: "160px 1fr 140px 1fr 120px 96px",
      px: 1.5, py: 1.2, borderBottom: "1px solid rgba(0,98,160,0.08)" }}>
      {[120, 160, 100, 140, 80, 56].map((w, j) => (
        <Box key={j} sx={{ px: 1, display: "flex", alignItems: "center" }}>
          <Skeleton variant="rounded" width={w} height={j === 1 ? 32 : 20} sx={{ borderRadius: "6px" }} />
        </Box>
      ))}
    </Box>
  ));

// ─── Panel de detalle ─────────────────────────────────────────────────────────
function DetailPanel({ open, panelLeft, detail, onClose }) {
  if (!detail) return (
    <CmsPanelRoot open={open} panelLeft={panelLeft}>
      <Box sx={{ p: 3, color: "#94a3b8", textAlign: "center", mt: 4 }}>
        <InboxIcon sx={{ fontSize: 40, opacity: 0.3 }} />
        <Typography sx={{ mt: 1, fontSize: "0.82rem" }}>Sin mensaje seleccionado</Typography>
      </Box>
    </CmsPanelRoot>
  );

  const bg = avatarColor(detail.nombre);
  const celular = String(detail.telefono || "").replace(/\D/g, "");
  const numeroWhatsApp = /^9\d{8}$/.test(celular) ? `51${celular}` : (/^519\d{8}$/.test(celular) ? celular : null);
  const waLink = numeroWhatsApp
    ? `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(`Hola ${detail.nombre}, somos Transportes Elio. Le escribimos sobre tu consulta: ${detail.producto_interes || detail.asunto || "tu mensaje"}.`)}`
    : null;

  return (
    <CmsPanelRoot open={open} panelLeft={panelLeft}>
      {/* Header */}
      <Box sx={{
        px: 2.5, py: 2,
        background: "linear-gradient(135deg,rgba(18,26,54,0.95),rgba(31,42,82,0.95))",
        display: "flex", alignItems: "flex-start", gap: 1.5,
        position: "sticky", top: 0, zIndex: 10,
        borderBottom: "1px solid rgba(0,98,160,0.16)",
      }}>
        <Avatar sx={{ bgcolor: bg, width: 42, height: 42, fontSize: "0.95rem", fontWeight: 700, flexShrink: 0 }}>
          {initials(detail.nombre, detail.apellido)}
        </Avatar>
        <Box flex={1} minWidth={0}>
          <Typography sx={{ fontWeight: 800, fontSize: "0.9rem", color: "#f8fafc", lineHeight: 1.2 }}>
            {detail.nombre} {detail.apellido}
          </Typography>
          <Typography sx={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.5)", mt: 0.2 }}>
            Mensaje recibido
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: "#94a3b8", "&:hover": { color: "#0062a0" } }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Body */}
      <Box sx={{ px: 2.5, py: 2, flex: 1, overflowY: "auto" }}>

        {/* Info cards */}
        {[
          { icon: <EmailIcon sx={{ fontSize: 14 }} />, label: "Email", value: detail.email, color: "#0062a0" },
          { icon: <PhoneIcon sx={{ fontSize: 14 }} />, label: "Teléfono", value: detail.telefono, color: "#0062a0" },
          { icon: <CategoryIcon sx={{ fontSize: 14 }} />, label: "Asunto", value: detail.asunto || detail.producto_interes, color: "#00507f" },
          { icon: <CalendarTodayIcon sx={{ fontSize: 14 }} />, label: "Mensaje recibido", value: fmtFecha(detail.created_at), color: "#0062a0" },
          { icon: <CalendarTodayIcon sx={{ fontSize: 14 }} />, label: "Fecha de entrega solicitada", value: detail.fecha_mensaje ? new Date(`${detail.fecha_mensaje.slice(0, 10)}T12:00:00`).toLocaleDateString("es-PE") : null, color: "#0062a0" },
        ].map((item, i) => (
          item.value ? (
            <Box key={i} sx={{
              display: "flex", alignItems: "flex-start", gap: 1.2, mb: 1.8,
              p: 1.5, borderRadius: "10px",
              bgcolor: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.07)",
            }}>
              <Box sx={{
                width: 28, height: 28, borderRadius: "8px", flexShrink: 0,
                bgcolor: `${item.color}22`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: item.color,
              }}>
                {item.icon}
              </Box>
              <Box minWidth={0}>
                <Typography sx={{ fontSize: "0.58rem", color: "rgba(255,255,255,0.4)", fontWeight: 700,
                  textTransform: "uppercase", letterSpacing: 0.6, lineHeight: 1 }}>
                  {item.label}
                </Typography>
                <Typography sx={{ fontSize: "0.8rem", color: "#f1f5f9", mt: 0.3,
                  wordBreak: "break-word", lineHeight: 1.4 }}>
                  {item.value}
                </Typography>
              </Box>
            </Box>
          ) : null
        ))}

        {/* Mensaje */}
        {detail.mensaje && (
          <>
            <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 2 }} />
            <Typography sx={{ fontSize: "0.6rem", fontWeight: 800, color: "#0062a0",
              textTransform: "uppercase", letterSpacing: 1, mb: 1 }}>
              Mensaje
            </Typography>
            <Box sx={{
              bgcolor: "rgba(255,255,255,0.04)", borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.07)",
              p: 2,
            }}>
              <Typography sx={{ fontSize: "0.82rem", color: "#e2e8f0",
                whiteSpace: "pre-wrap", lineHeight: 1.75 }}>
                {detail.mensaje}
              </Typography>
            </Box>
          </>
        )}

        {/* Email enviado */}
        {detail.email_enviado === "S" && (
          <Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 1 }}>
            <CheckCircleIcon sx={{ fontSize: 14, color: "#22c55e" }} />
            <Typography sx={{ fontSize: "0.72rem", color: "#22c55e" }}>
              Notificación por correo enviada
            </Typography>
          </Box>
        )}

        {/* Acciones */}
        {waLink && (
          <>
            <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 2 }} />
            <Button
              fullWidth variant="contained" startIcon={<WhatsAppIcon />}
              href={waLink} target="_blank" rel="noopener"
              sx={{
                background: "linear-gradient(135deg,#22c55e,#16a34a)",
                textTransform: "none", fontWeight: 700, borderRadius: "10px",
                py: 1, boxShadow: "0 4px 14px rgba(34,197,94,0.35)",
                "&:hover": { background: "linear-gradient(135deg,#16a34a,#15803d)" },
              }}>
              Responder por WhatsApp
            </Button>
          </>
        )}
      </Box>
    </CmsPanelRoot>
  );
}

// ─── PÁGINA PRINCIPAL ─────────────────────────────────────────────────────────
export default function ContactoMensajesIndexPage() {
  const { panelLeft }              = useCmsPanelLayout();
  const [panelOpen, setPanelOpen]  = useState(false);
  useCmsPanelPush(panelOpen);

  const [rows,    setRows]    = useState([]);
  const [detail,  setDetail]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [selId,   setSelId]   = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const inFlight = useRef(false);

  const refreshMessages = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setRefreshing(true);
    try {
      setRows((await listar()) ?? []);
      setLoadError(false);
    } catch {
      setLoadError(true);
    } finally {
      inFlight.current = false;
      setRefreshing(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMessages();
    const refreshVisible = () => {
      if (document.visibilityState === "visible") refreshMessages();
    };
    window.addEventListener("focus", refreshVisible);
    document.addEventListener("visibilitychange", refreshVisible);
    const timer = window.setInterval(refreshVisible, 20000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshVisible);
      document.removeEventListener("visibilitychange", refreshVisible);
    };
  }, [refreshMessages]);

  const openDetail = async (row) => {
    try {
      setSelId(row.id);
      setDetail(await obtener({ id: row.id }));
      setPanelOpen(true);
    } catch (e) { handleErrorMessages(e); }
  };

  const closePanel = () => {
    setPanelOpen(false);
    setSelId(null);
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm("¿Estás seguro de que deseas eliminar este mensaje?")) {
      try {
        setLoading(true);
        await eliminar({ id });
        setRows((prev) => prev.filter((row) => row.id !== id));
        if (selId === id) {
          closePanel();
        }
      } catch (err) {
        handleErrorMessages(err);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <>
      <DetailPanel
        open={panelOpen}
        panelLeft={panelLeft}
        detail={detail}
        onClose={closePanel}
      />

      <PageWrap>

        {/* ══ HEADER ══ */}
        <HeaderCard>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{
              width: 46, height: 46, borderRadius: "12px",
              background: "linear-gradient(135deg,#4fae1f,#0062a0)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 14px rgba(0,98,160,0.4)",
            }}>
              <MessageIcon sx={{ color: "#fff", fontSize: 22 }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: "1rem", color: "#f8fafc", lineHeight: 1.1 }}>
                Mensajes Recibidos
              </Typography>
              <Typography sx={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.45)", mt: 0.3 }}>
                Formulario de contacto del sitio web
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Button onClick={refreshMessages} disabled={refreshing} startIcon={<RefreshIcon />}
              sx={{ color: "#f8fafc", textTransform: "none", "&.Mui-disabled": { color: "#94a3b8" } }}>
              {refreshing ? "Actualizando…" : "Actualizar"}
            </Button>
            <Chip
              label={`${rows.length} mensaje${rows.length !== 1 ? "s" : ""}`}
              size="small"
              sx={{ bgcolor: "rgba(0,98,160,0.25)", color: "#ffffff",
                fontWeight: 700, fontSize: "0.72rem", border: "1px solid rgba(0,98,160,0.35)" }}
            />
          </Box>
        </HeaderCard>

        {loadError && <Alert severity="error" sx={{ mb: 2 }}>
          No se pudo actualizar la bandeja. Pulsa Actualizar para volver a intentarlo.
        </Alert>}

        {/* ══ TABLA ══ */}
        <TableWrap elevation={0}>

          {/* Cabecera columnas */}
          <THead>
            <THeadCell>📅 Fecha</THeadCell>
            <THeadCell>👤 Cliente</THeadCell>
            <THeadCell>📱 Teléfono</THeadCell>
            <THeadCell>👕 Producto / Asunto</THeadCell>
            <THeadCell>✉️ Email</THeadCell>
            <THeadCell>{/* acciones */}</THeadCell>
          </THead>

          {/* Filas */}
          {loading ? (
            <SkeletonRows />
          ) : loadError && rows.length === 0 ? (
            <Box sx={{ py: 6, textAlign: "center" }}>
              <Typography>No se pudieron cargar los mensajes.</Typography>
            </Box>
          ) : rows.length === 0 ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <InboxIcon sx={{ fontSize: 52, color: "#e2e6ef", mb: 1.5 }} />
              <Typography sx={{ color: "#959bb2", fontWeight: 600, fontSize: "0.9rem" }}>
                Todavía no hay mensajes
              </Typography>
              <Typography sx={{ color: "#959bb2", fontSize: "0.78rem", mt: 0.5 }}>
                Los mensajes del formulario de contacto aparecerán aquí
              </Typography>
            </Box>
          ) : (
            rows.map((r) => {
              const bg = avatarColor(r.nombre);
              const isSelected = selId === r.id;
              return (
                <TRow
                  key={r.id}
                  selected={isSelected ? 1 : 0}
                  onClick={() => openDetail(r)}
                >
                  {/* Fecha */}
                  <TCell>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.2 }}>
                      <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: "#0d2c47", lineHeight: 1.2 }}>
                        {r.created_at ? new Date(r.created_at).toLocaleDateString("es-PE", { day: "2-digit", month: "short" }) : "—"}
                      </Typography>
                      <Typography sx={{ fontSize: "0.66rem", color: "#94a3b8" }}>
                        {r.created_at ? new Date(r.created_at).toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }) : ""}
                      </Typography>
                    </Box>
                  </TCell>

                  {/* Cliente */}
                  <TCell sx={{ gap: 1.2 }}>
                    <Avatar sx={{ bgcolor: bg, width: 34, height: 34, fontSize: "0.72rem",
                      fontWeight: 700, flexShrink: 0, boxShadow: `0 2px 8px ${bg}55` }}>
                      {initials(r.nombre, r.apellido)}
                    </Avatar>
                    <Box minWidth={0}>
                      <Typography sx={{ fontSize: "0.82rem", fontWeight: 700, color: "#0d2c47",
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {r.nombre} {r.apellido}
                      </Typography>
                      {r.email && (
                        <Typography sx={{ fontSize: "0.66rem", color: "#94a3b8",
                          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {r.email}
                        </Typography>
                      )}
                    </Box>
                  </TCell>

                  {/* Teléfono */}
                  <TCell>
                    {r.telefono ? (
                      <Chip
                        icon={<PhoneIcon sx={{ fontSize: "13px !important" }} />}
                        label={r.telefono}
                        size="small"
                        sx={{
                          bgcolor: "rgba(34,197,94,0.1)", color: "#15803d",
                          border: "1px solid rgba(34,197,94,0.25)",
                          fontWeight: 600, fontSize: "0.72rem",
                          "& .MuiChip-icon": { color: "#16a34a" },
                        }}
                      />
                    ) : (
                      <Typography sx={{ fontSize: "0.72rem", color: "#959bb2" }}>—</Typography>
                    )}
                  </TCell>

                  {/* Producto / asunto */}
                  <TCell>
                    {(r.producto_interes || r.asunto) ? (
                      <Chip
                        icon={<CategoryIcon sx={{ fontSize: "13px !important" }} />}
                        label={r.producto_interes || r.asunto}
                        size="small"
                        sx={{
                          maxWidth: 200,
                          bgcolor: "rgba(0,98,160,0.08)", color: "#00507f",
                          border: "1px solid rgba(0,98,160,0.25)",
                          fontWeight: 600, fontSize: "0.7rem",
                          "& .MuiChip-icon": { color: "#0062a0" },
                          "& .MuiChip-label": { overflow: "hidden", textOverflow: "ellipsis" },
                        }}
                      />
                    ) : (
                      <Typography sx={{ fontSize: "0.72rem", color: "#959bb2" }}>—</Typography>
                    )}
                  </TCell>

                  {/* Email enviado */}
                  <TCell>
                    {r.email_enviado === "S" ? (
                      <Chip
                        icon={<CheckCircleIcon sx={{ fontSize: "13px !important" }} />}
                        label="Enviado"
                        size="small"
                        sx={{
                          bgcolor: "rgba(34,197,94,0.1)", color: "#15803d",
                          border: "1px solid rgba(34,197,94,0.25)",
                          fontWeight: 600, fontSize: "0.7rem",
                          "& .MuiChip-icon": { color: "#16a34a" },
                        }}
                      />
                    ) : (
                      <Chip label="Pendiente" size="small"
                        sx={{ bgcolor: "rgba(251,191,36,0.1)", color: "#92400e",
                          border: "1px solid rgba(251,191,36,0.25)", fontWeight: 600, fontSize: "0.7rem" }} />
                    )}
                  </TCell>

                  {/* Acción */}
                  <TCell sx={{ justifyContent: "center", gap: 1 }}>
                    <Tooltip title="Ver detalle" placement="left">
                      <IconButton
                        size="small"
                        onClick={(e) => { e.stopPropagation(); openDetail(r); }}
                        sx={{
                          width: 32, height: 32,
                          bgcolor: isSelected ? "rgba(0,98,160,0.15)" : "rgba(0,98,160,0.08)",
                          border: "1px solid rgba(0,98,160,0.16)",
                          color: "#0062a0",
                          "&:hover": { bgcolor: "rgba(0,98,160,0.16)", borderColor: "#0062a0" },
                        }}
                      >
                        <VisibilityIcon sx={{ fontSize: 15 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar" placement="left">
                      <IconButton
                        size="small"
                        onClick={(e) => handleDelete(e, r.id)}
                        sx={{
                          width: 32, height: 32,
                          bgcolor: "rgba(239, 68, 68, 0.08)",
                          border: "1px solid rgba(239, 68, 68, 0.2)",
                          color: "#ef4444",
                          "&:hover": { bgcolor: "rgba(239, 68, 68, 0.2)", borderColor: "#ef4444" },
                        }}
                      >
                        <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                      </IconButton>
                    </Tooltip>
                  </TCell>
                </TRow>
              );
            })
          )}
        </TableWrap>

        {/* Footer count */}
        {!loading && rows.length > 0 && (
          <Typography sx={{ mt: 1.5, fontSize: "0.68rem", color: "#959bb2", textAlign: "right" }}>
            Mostrando {rows.length} mensaje{rows.length !== 1 ? "s" : ""}
          </Typography>
        )}
      </PageWrap>
    </>
  );
}
