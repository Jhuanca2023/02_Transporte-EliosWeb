import React, { useEffect, useState } from "react";
import {
  Box, Typography, Switch, CircularProgress,
  Divider, IconButton, Tooltip, Button,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { obtenerWhatsappConfig, actualizarWhatsappConfig } from "../../../api/web_whatsapp_config.api";
import { handleErrorMessages, toastSuccess } from "../../../components/notify-messages";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";

const WA_GREEN = "#25d366";
const DARK_BG  = "#1a1a1a";
const INPUT_BG = "#2a2a2a";
const RED      = "#f0aabd";

/* ── DarkField ── */
const DarkField = ({ label, value, onChange, multiline, rows, placeholder, type = "text" }) => (
  <Box sx={{ mb: 2 }}>
    <Typography component="label" sx={{ display: "block", color: RED, fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", mb: 0.5 }}>
      {label}
    </Typography>
    <Box
      component={multiline ? "textarea" : "input"}
      type={!multiline ? type : undefined}
      rows={multiline ? (rows || 4) : undefined}
      value={value ?? ""}
      aria-label={label}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      sx={{
        width: "100%", background: INPUT_BG, border: "1px solid #3a3a3a",
        borderRadius: 1, color: "#e0e0e0", fontSize: "0.85rem",
        px: 1.5, py: 1, outline: "none", resize: multiline ? "vertical" : "none",
        fontFamily: "inherit", boxSizing: "border-box",
        "&:focus": { borderColor: WA_GREEN },
      }}
    />
  </Box>
);

/* ── EZ hover zone ── */
const EZ = ({ children, onEdit, sx = {} }) => {
  const [hover, setHover] = useState(false);
  return (
    <Box
      position="relative"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      sx={{ outline: hover ? `2px dashed ${WA_GREEN}` : "2px dashed transparent", borderRadius: 2, transition: "outline 0.15s", ...sx }}
    >
      {children}
      {(
        <Tooltip title="Editar esta sección" placement="top">
          <IconButton
            size="small"
            aria-label="Editar esta sección"
            onClick={onEdit}
            sx={{
              position: "absolute", top: -13, right: -13, zIndex: 10,
              bgcolor: WA_GREEN, color: "#fff", width: 28, height: 28,
              "&:hover": { bgcolor: "#1da851" },
            }}
          >
            <EditIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
};

/* ── Canvas bubble preview ── */
const BubblePreview = ({ config, onEditBubble, onEditButton }) => (
  <Box sx={{ position: "relative", minHeight: 290, background: "#301b1e", borderRadius: 3, p: { xs: 2, sm: 3 }, overflowWrap: "anywhere" }}>
    <Typography sx={{ color: "#fff", fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 32 }}>Detalles Rossety</Typography>
    <Typography sx={{ color: "#edc9d2", fontSize: 13, maxWidth: 330, mt: 1 }}>Ramos, peluches, cajas y accesorios hechos con amor para sorprender a quien más quieres.</Typography>
    <Box sx={{ mt: 4, mb: 2 }}>
      <EZ onEdit={onEditBubble} sx={{ maxWidth: 300 }}>
        <Box sx={{ bgcolor: "#fff", borderRadius: "18px", py: 1.75, px: 2.5, position: "relative", "&::after": { content: '""', position: "absolute", left: 24, bottom: -7, width: 16, height: 16, bgcolor: "#fff", transform: "rotate(45deg)" } }}>
          <Typography sx={{ fontWeight: 600, fontSize: 15, color: "#2b1a1d", lineHeight: 1.35 }}>{config.wa_burbuja_linea1}</Typography>
          <Typography sx={{ fontSize: 14, color: "#444", lineHeight: 1.4 }}>{config.wa_burbuja_linea2}</Typography>
        </Box>
      </EZ>
    </Box>
    <EZ onEdit={onEditButton} sx={{ width: 68 }}>
      <Box title={config.wa_label} sx={{ position: "relative", bgcolor: config.Activo === "S" ? WA_GREEN : "#777", width: 68, height: 68, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 28px rgba(0,0,0,.25)" }}>
        <WhatsAppIcon sx={{ color: "#fff", fontSize: 36 }} />
        {Number(config.wa_badge) > 0 && <Box sx={{ position: "absolute", top: -2, right: -2, bgcolor: "#c43f59", color: "#fff", borderRadius: 4, px: 0.7, fontSize: 12 }}>{config.wa_badge}</Box>}
      </Box>
    </EZ>
    {config.Activo !== "S" && <Typography sx={{ color: "#f7c1ce", mt: 2, fontSize: 12 }}>Botón oculto en la web</Typography>}
  </Box>
);

/* ── Panel content ── */
const PanelContacto = ({ config, onChange }) => (
  <Box>
    <DarkField label="Número WhatsApp" value={config.wa_numero} onChange={(v) => onChange("wa_numero", v)} placeholder="51989914154" />
    <Typography sx={{ color: "#bbb", fontSize: 12, mb: 2 }}>Incluye el código de país. Este número se usa en el botón flotante, las consultas de productos y los pedidos de Rossety.</Typography>
    <DarkField label="Mensaje predeterminado" value={config.wa_mensaje} onChange={(v) => onChange("wa_mensaje", v)} multiline rows={5} placeholder="¡Hola! Estoy interesado..." />
    <DarkField label="Mostrar la burbuja después de (segundos)" value={config.wa_delay_segundos} onChange={(v) => onChange("wa_delay_segundos", v)} type="number" />
    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1 }}>
      <Typography sx={{ color: "#aaa", fontSize: "0.8rem" }}>Botón activo</Typography>
      <Switch
        checked={config.Activo === "S"}
        onChange={(e) => onChange("Activo", e.target.checked ? "S" : "N")}
        sx={{ "& .MuiSwitch-thumb": { bgcolor: WA_GREEN }, "& .Mui-checked + .MuiSwitch-track": { bgcolor: WA_GREEN } }}
      />
    </Box>
  </Box>
);

const PanelBurbuja = ({ config, onChange }) => (
  <Box>
    <DarkField label="Línea 1 de la burbuja" value={config.wa_burbuja_linea1} onChange={(v) => onChange("wa_burbuja_linea1", v)} placeholder="¿Buscas un detalle especial?" />
    <DarkField label="Línea 2 de la burbuja" value={config.wa_burbuja_linea2} onChange={(v) => onChange("wa_burbuja_linea2", v)} placeholder="Escríbenos y te atendemos al instante." />
  </Box>
);

const PanelBoton = ({ config, onChange }) => (
  <Box>
    <DarkField label="Nombre accesible del botón" value={config.wa_label} onChange={(v) => onChange("wa_label", v)} placeholder="Escríbenos por WhatsApp" />
    <DarkField label="Número de badge (0 = ocultar)" value={config.wa_badge} onChange={(v) => onChange("wa_badge", v)} type="number" />
  </Box>
);

/* ── Main page ── */
const WhatsappConfigIndexPage = () => {
  const { panelLeft } = useCmsPanelLayout();
  const [loadError, setLoadError] = useState(false);
  const [config, setConfig]     = useState(null);
  const [draft, setDraft]       = useState(null);
  const [saving, setSaving]     = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelMode, setPanelMode] = useState("contacto");

  useCmsPanelPush(panelOpen);

  useEffect(() => {
    const subscription = obtenerWhatsappConfig().subscribe({
      next: (res) => {
        const d = res ?? {};
        setConfig(d);
        setDraft(d);
      },
      error: (err) => { setLoadError(true); handleErrorMessages("No se pudo cargar WhatsApp", err); },
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleChange = (key, val) => setDraft((p) => ({ ...p, [key]: val }));

  const openPanel = (mode) => { setPanelMode(mode); setPanelOpen(true); };

  const handleSave = () => {
    setSaving(true);
    actualizarWhatsappConfig(draft).subscribe({
      next: (saved) => { const d = saved ?? draft; toastSuccess("WhatsApp actualizado"); setConfig(d); setDraft(d); setSaving(false); setPanelOpen(false); },
      error: (err) => { handleErrorMessages("", err); setSaving(false); },
    });
  };

  if (loadError) return <Box sx={{ p: 3 }}><Typography>No se pudo cargar la configuración de WhatsApp.</Typography><Button onClick={() => window.location.reload()}>Reintentar</Button></Box>;

  if (!config) return (
    <Box sx={{ display: "flex", justifyContent: "center", pt: 8 }}>
      <CircularProgress sx={{ color: WA_GREEN }} />
    </Box>
  );

  const panelTitles = {
    contacto: "Configurar contacto WhatsApp",
    burbuja: "Editar burbuja de mensaje",
    boton: "Editar botón flotante",
  };

  return (
    <Box sx={{
      py: 3, px: 2,
      marginLeft: panelOpen ? `${panelLeft}px` : 0,
    }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
        <WhatsAppIcon sx={{ color: WA_GREEN, fontSize: 28 }} />
        <Box>
          <Typography sx={{ color: "#121a36", fontWeight: 700, fontSize: "1.1rem" }}>WhatsApp de Rossety</Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.78rem" }}>Configura el contacto, el mensaje y el botón flotante de Rossety</Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 3 }}>
        {[['contacto', 'Número y mensaje'], ['burbuja', 'Burbuja'], ['boton', 'Botón flotante']].map(([mode, label]) => <Button key={mode} variant="outlined" onClick={() => openPanel(mode)} sx={{ color: "#884158", borderColor: "#c997a7", textTransform: "none" }}>{label}</Button>)}
      </Box>
      <Box sx={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", maxWidth: 960, gap: 3, alignItems: "start" }}>
      <Box sx={{ minWidth: 0, background: DARK_BG, borderRadius: 3, p: { xs: 2, sm: 3 }, border: "1px solid #2a2a2a" }}>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Typography sx={{ color: "#bbb", fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>
            Botón flotante · Rossety
          </Typography>
          <Typography sx={{ color: "#aaa", fontSize: "0.65rem" }}>
            Pasa el cursor sobre los elementos para editarlos
          </Typography>
        </Box>

        <BubblePreview
          config={draft}
          onEditBubble={() => openPanel("burbuja")}
          onEditButton={() => openPanel("boton")}
        />

        <Divider sx={{ borderColor: "#2a2a2a", my: 2.5 }} />

        <EZ onEdit={() => openPanel("contacto")} sx={{ p: 1.5 }}>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
            <Box>
              <Typography sx={{ color: "#aaa", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Número</Typography>
              <Typography sx={{ color: "#ddd", fontSize: "0.85rem", fontWeight: 600 }}>+{draft.wa_numero}</Typography>
            </Box>
            <Box sx={{ flex: 1, minWidth: 120 }}>
              <Typography sx={{ color: "#aaa", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Mensaje</Typography>
              <Typography sx={{ color: "#aaa", fontSize: "0.78rem", lineHeight: 1.45 }} noWrap>
                {draft.wa_mensaje?.slice(0, 80)}{draft.wa_mensaje?.length > 80 ? "…" : ""}
              </Typography>
            </Box>
            <Box>
              <Typography sx={{ color: "#aaa", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Espera</Typography>
              <Typography sx={{ color: "#ddd", fontSize: "0.85rem" }}>{draft.wa_delay_segundos}s</Typography>
            </Box>
            <Box>
              <Typography sx={{ color: "#aaa", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Estado</Typography>
              <Typography sx={{ color: draft.Activo === "S" ? WA_GREEN : "#f44336", fontSize: "0.85rem", fontWeight: 700 }}>
                {draft.Activo === "S" ? "Activo" : "Inactivo"}
              </Typography>
            </Box>
          </Box>
        </EZ>
      </Box>

      </Box>

      <CmsPanelRoot open={panelOpen} panelLeft={panelLeft}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 2, py: 1.5, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "0.85rem" }}>
            {panelTitles[panelMode]}
          </Typography>
          <IconButton size="small" aria-label="Cerrar edición" onClick={() => { setDraft(config); setPanelOpen(false); }} sx={{ color: "#94a3b8" }}>
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>

        <Box sx={{ p: 2, flex: 1 }}>
          {panelMode === "contacto" && <PanelContacto config={draft} onChange={handleChange} />}
          {panelMode === "burbuja"  && <PanelBurbuja  config={draft} onChange={handleChange} />}
          {panelMode === "boton"    && <PanelBoton    config={draft} onChange={handleChange} />}
        </Box>

        <Box sx={{ p: 2, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <Button
            fullWidth
            variant="contained"
            onClick={handleSave}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
            sx={{ bgcolor: WA_GREEN, "&:hover": { bgcolor: "#1da851" }, fontWeight: 700, borderRadius: 2 }}
          >
            {saving ? "Guardando…" : "Guardar cambios"}
          </Button>
        </Box>
      </CmsPanelRoot>
    </Box>
  );
};

export default WhatsappConfigIndexPage;
