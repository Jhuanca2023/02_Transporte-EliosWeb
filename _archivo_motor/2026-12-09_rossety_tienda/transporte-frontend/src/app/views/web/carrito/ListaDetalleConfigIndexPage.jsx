import React, { useEffect, useState } from "react";
import {
  Box, Grid, Card, Typography, TextField, Switch, Button,
  CircularProgress, Divider, InputAdornment, FormControlLabel,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import RefreshIcon from "@mui/icons-material/Refresh";
import { obtenerCarritoConfig, actualizarCarritoConfig } from "../../../api/web_carrito_config.api";
import { handleErrorMessages, toastSuccess } from "../../../components/notify-messages";

const ACCENT = "#c0392b";

/* ── Campo de texto reutilizable ── */
const Field = ({ label, value, onChange, multiline, rows, type = "text", adorn, helper, ...rest }) => (
  <TextField
    fullWidth size="small" label={label} value={value ?? ""}
    onChange={(e) => onChange(e.target.value)} multiline={multiline} rows={rows}
    type={type} helperText={helper}
    InputProps={adorn ? { startAdornment: <InputAdornment position="start">{adorn}</InputAdornment> } : undefined}
    sx={{ mb: 2, "& .MuiInputBase-root": { fontSize: "0.85rem" } }}
    {...rest}
  />
);

/* ── Encabezado de sección ── */
const SectionTitle = ({ children }) => (
  <Typography sx={{ fontWeight: 800, fontSize: "0.72rem", letterSpacing: "0.06em", textTransform: "uppercase", color: ACCENT, mb: 1.5, mt: 0.5 }}>
    {children}
  </Typography>
);

/* ── Vista previa del resumen ── */
const Preview = ({ c }) => {
  const total = 60;
  const factor = 1 + (parseFloat(c.igv_porcentaje) || 18) / 100;
  const subtotal = (total / factor).toFixed(2);
  const igv = (total - total / factor).toFixed(2);
  const umbral = parseFloat(c.umbral_envio_gratis) || 0;
  const falta = Math.max(0, umbral - total).toFixed(2);
  const faltaHtml = (c.envio_falta_texto || "").replace("{monto}", `S/ ${falta}`);

  return (
    <Card sx={{ p: 2.5, borderRadius: "14px", border: "1px solid #eee", position: "sticky", top: 16 }}>
      <Typography sx={{ fontSize: "0.65rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em", mb: 1.5 }}>
        Vista previa (total ejemplo S/ 60.00)
      </Typography>
      <Typography sx={{ textAlign: "center", fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", color: "#1e293b", mb: 1.5, fontSize: "0.95rem" }}>
        {c.resumen_titulo || "Resumen de su compra"}
      </Typography>
      <Row label={c.label_subtotal} value={`S/ ${subtotal}`} />
      <Row label={c.label_igv} value={`S/ ${igv}`} />
      <Box sx={{ fontSize: "0.72rem", color: "#888", py: 1 }}>
        {umbral > 0 && total >= umbral
          ? <span style={{ color: "#27ae60", fontWeight: 700 }}>🎁 {c.envio_gratis_texto}</span>
          : <span dangerouslySetInnerHTML={{ __html: faltaHtml }} />}
      </Box>
      <Divider sx={{ my: 1 }} />
      <Row label={c.label_total} value={`S/ ${total.toFixed(2)}`} bold />
      {c.nota_activa === "S" && (
        <Typography sx={{ fontSize: "0.7rem", color: "#7a5", mt: 1.5, lineHeight: 1.4 }}>
          <strong style={{ color: "#b45309" }}>{c.nota_titulo}</strong> {c.nota_texto}
        </Typography>
      )}
      <Button fullWidth variant="contained" disableElevation sx={{ mt: 1.5, bgcolor: ACCENT, borderRadius: "22px", fontWeight: 700, "&:hover": { bgcolor: "#a93226" } }}>
        {c.btn_continuar_texto || "Continuar"}
      </Button>
      {c.asesor_activo === "S" && (
        <Box sx={{ mt: 1.5, p: 1.5, borderRadius: "12px", background: "linear-gradient(135deg,#0f2027,#1a3a4a)", color: "#fff" }}>
          <Typography sx={{ fontSize: "0.6rem", color: "#25d366", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>{c.asesor_label}</Typography>
          <Typography sx={{ fontSize: "0.82rem", fontWeight: 700 }}>{c.asesor_titulo}</Typography>
          <Typography sx={{ fontSize: "0.68rem", color: "rgba(255,255,255,.6)" }}>{c.asesor_subtitulo}</Typography>
        </Box>
      )}
    </Card>
  );
};

const Row = ({ label, value, bold }) => (
  <Box sx={{ display: "flex", justifyContent: "space-between", py: 0.4, fontSize: bold ? "0.95rem" : "0.8rem", fontWeight: bold ? 800 : 500, color: bold ? "#1e293b" : "#555" }}>
    <span>{label}</span><span>{value}</span>
  </Box>
);

/* ── Página principal ── */
const ListaDetalleConfigIndexPage = () => {
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  const cargar = () => {
    obtenerCarritoConfig().subscribe({
      next: (res) => setDraft(res ?? {}),
      error: (err) => handleErrorMessages("", err),
    });
  };

  useEffect(cargar, []);

  const set = (k, v) => setDraft((p) => ({ ...p, [k]: v }));

  const handleSave = () => {
    setSaving(true);
    actualizarCarritoConfig(draft).subscribe({
      next: (saved) => { setDraft(saved ?? draft); toastSuccess("Configuración del carrito actualizada"); setSaving(false); },
      error: (err) => { handleErrorMessages("", err); setSaving(false); },
    });
  };

  if (!draft) return (
    <Box sx={{ display: "flex", justifyContent: "center", pt: 8 }}><CircularProgress sx={{ color: ACCENT }} /></Box>
  );

  return (
    <Box sx={{ maxWidth: 1200, mx: "auto", py: 3, px: 2 }}>
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3, flexWrap: "wrap", gap: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <ReceiptLongIcon sx={{ color: ACCENT, fontSize: 30 }} />
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: "1.15rem" }}>Lista Detalle — Carrito</Typography>
            <Typography sx={{ color: "#888", fontSize: "0.8rem" }}>Personaliza los textos, IGV, envío gratis y la tarjeta de asesor del carrito</Typography>
          </Box>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={cargar} sx={{ textTransform: "none", borderRadius: "8px", borderColor: "#cbd5e1", color: "#64748b" }}>
            Recargar
          </Button>
          <Button variant="contained" disableElevation onClick={handleSave} disabled={saving}
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
            sx={{ textTransform: "none", borderRadius: "8px", fontWeight: 700, bgcolor: ACCENT, "&:hover": { bgcolor: "#a93226" } }}>
            {saving ? "Guardando…" : "Guardar cambios"}
          </Button>
        </Box>
      </Box>

      <Grid container spacing={2.5}>
        {/* Formulario */}
        <Grid item xs={12} md={7}>
          <Card sx={{ p: 3, borderRadius: "14px", border: "1px solid #eee" }}>
            <SectionTitle>Resumen e impuestos</SectionTitle>
            <Field label="Título del resumen" value={draft.resumen_titulo} onChange={(v) => set("resumen_titulo", v)} />
            <Grid container spacing={2}>
              <Grid item xs={6}><Field label="Etiqueta Subtotal" value={draft.label_subtotal} onChange={(v) => set("label_subtotal", v)} /></Grid>
              <Grid item xs={6}><Field label="Etiqueta IGV" value={draft.label_igv} onChange={(v) => set("label_igv", v)} /></Grid>
              <Grid item xs={6}><Field label="% IGV" type="number" value={draft.igv_porcentaje} onChange={(v) => set("igv_porcentaje", v)} adorn="%" helper="Afecta el cálculo de subtotal/IGV" /></Grid>
              <Grid item xs={6}><Field label="Etiqueta Descuento" value={draft.label_descuento} onChange={(v) => set("label_descuento", v)} /></Grid>
              <Grid item xs={6}><Field label="Etiqueta Total" value={draft.label_total} onChange={(v) => set("label_total", v)} /></Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />
            <SectionTitle>Envío gratis</SectionTitle>
            <Grid container spacing={2}>
              <Grid item xs={6}><Field label="Umbral envío gratis" type="number" value={draft.umbral_envio_gratis} onChange={(v) => set("umbral_envio_gratis", v)} adorn="S/" helper="0 = desactivar barra" /></Grid>
              <Grid item xs={6}><Field label="Texto envío gratis" value={draft.envio_gratis_texto} onChange={(v) => set("envio_gratis_texto", v)} /></Grid>
            </Grid>
            <Field label="Texto faltante" value={draft.envio_falta_texto} onChange={(v) => set("envio_falta_texto", v)} helper="Usa {monto} donde debe ir el importe faltante" />

            <Divider sx={{ my: 2 }} />
            <SectionTitle>Nota importante</SectionTitle>
            <FormControlLabel
              control={<Switch checked={draft.nota_activa === "S"} onChange={(e) => set("nota_activa", e.target.checked ? "S" : "N")} sx={{ "& .Mui-checked": { color: ACCENT }, "& .Mui-checked + .MuiSwitch-track": { bgcolor: ACCENT } }} />}
              label={<Typography sx={{ fontSize: "0.82rem" }}>Mostrar nota</Typography>} sx={{ mb: 1 }}
            />
            <Grid container spacing={2}>
              <Grid item xs={4}><Field label="Título" value={draft.nota_titulo} onChange={(v) => set("nota_titulo", v)} /></Grid>
              <Grid item xs={8}><Field label="Texto de la nota" value={draft.nota_texto} onChange={(v) => set("nota_texto", v)} multiline rows={2} /></Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />
            <SectionTitle>Botones</SectionTitle>
            <Grid container spacing={2}>
              <Grid item xs={6}><Field label="Botón continuar" value={draft.btn_continuar_texto} onChange={(v) => set("btn_continuar_texto", v)} /></Grid>
              <Grid item xs={6}><Field label="Botón seguir comprando" value={draft.btn_seguir_texto} onChange={(v) => set("btn_seguir_texto", v)} /></Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />
            <SectionTitle>Tarjeta de asesor (WhatsApp)</SectionTitle>
            <FormControlLabel
              control={<Switch checked={draft.asesor_activo === "S"} onChange={(e) => set("asesor_activo", e.target.checked ? "S" : "N")} sx={{ "& .Mui-checked": { color: ACCENT }, "& .Mui-checked + .MuiSwitch-track": { bgcolor: ACCENT } }} />}
              label={<Typography sx={{ fontSize: "0.82rem" }}>Mostrar tarjeta de asesor</Typography>} sx={{ mb: 1 }}
            />
            <Grid container spacing={2}>
              <Grid item xs={6}><Field label="Etiqueta (arriba)" value={draft.asesor_label} onChange={(v) => set("asesor_label", v)} /></Grid>
              <Grid item xs={6}><Field label="Título" value={draft.asesor_titulo} onChange={(v) => set("asesor_titulo", v)} /></Grid>
            </Grid>
            <Field label="Subtítulo" value={draft.asesor_subtitulo} onChange={(v) => set("asesor_subtitulo", v)} />
            <Field label="Mensaje prellenado de WhatsApp" value={draft.asesor_mensaje} onChange={(v) => set("asesor_mensaje", v)} multiline rows={2} helper="El número sale de la configuración de WhatsApp" />
          </Card>
        </Grid>

        {/* Vista previa */}
        <Grid item xs={12} md={5}>
          <Preview c={draft} />
        </Grid>
      </Grid>
    </Box>
  );
};

export default ListaDetalleConfigIndexPage;
