import { useEffect, useState } from "react";
import { useIntl, injectIntl } from "react-intl";
import {
  Box, Paper, Typography, Button, Chip, IconButton, Switch, FormControlLabel, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from "@mui/material";
import SaveIcon          from "@mui/icons-material/Save";
import AddIcon           from "@mui/icons-material/Add";
import CloseIcon         from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";

import { listar, crear, actualizar, eliminar, seccion, guardar_seccion } from "../../../api/web_cuenta_pago.api";
import { handleErrorMessages, toastSuccess } from "../../../components/notify-messages";
import { WithLoandingPanel } from "../../../utils/withLoandingPanel";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";
import { ACCENT, GOLD, GOLD_LT, NAVY, SANS, EZ, DarkField, SectionTag, Sep, useValentoFonts } from "../valento_cms/valentoCms";

// ─── Medidas y colores de la sección en la web (home.css) ───
const RED      = "#d62839";
const MUTED    = "#7b6a6d";
const LINE     = "#f0dcdf";
const INK      = "#2b1a1d";
const DISPLAY  = "'Cormorant Garamond', Georgia, serif";

const BANK = "Banco · N° de cuenta";
const WALLET = "Billetera · N° de celular";
export const MARCAS = [
  { id: "bcp",        label: "BCP",           color: "#002a8d", tipo: BANK,   banco: "BCP" },
  { id: "yape",       label: "Yape",          color: "#6b1fa8", tipo: WALLET, banco: "Yape" },
  { id: "plin",       label: "Plin",          color: "#00a8b5", tipo: WALLET, banco: "Plin" },
  { id: "interbank",  label: "Interbank",     color: "#00a651", tipo: BANK,   banco: "Interbank" },
  { id: "bbva",       label: "BBVA",          color: "#004481", tipo: BANK,   banco: "BBVA" },
  { id: "scotiabank", label: "Scotiabank",    color: "#ec111a", tipo: BANK,   banco: "Scotiabank" },
  { id: "bn",         label: "Banco de la Nación", color: "#c8102e", tipo: BANK, banco: "BN" },
  { id: "efectivo",   label: "Efectivo",      color: "#2e7d32", tipo: "Pago · Contra entrega", banco: "Efectivo" },
  { id: "otro",       label: "Otro",          color: "#6b7280", tipo: "Medio de pago · Referencia", banco: "" },
];
const marcaDe = (id) => MARCAS.find((m) => m.id === id) || MARCAS[MARCAS.length - 1];
const colorDe = (c) => (c.marca === "otro" && /^#[0-9a-f]{6}$/i.test(c.color || "") ? c.color : marcaDe(c.marca).color);
const TIPOS = [BANK, "Banco · CCI", WALLET, "Pago · Contra entrega", "Medio de pago · Referencia"];

let seq = 0;
const conUid = (r) => ({ ...r, uid: r.id ? `c-${r.id}` : `c-n${++seq}`, _dirty: false });

// ─── LIENZO (réplica de la sección «Métodos de pago» de la web) ───────────────
function Canvas({ cfg, cuentas, active, onEdit, onEliminar }) {
  return (
    <Box sx={{ fontFamily: SANS, userSelect: "none", bgcolor: "#fff", color: INK, py: "64px", px: "clamp(16px, 5.2%, 100px)", opacity: cfg.Activo === "N" ? 0.5 : 1 }}>
      <EZ id="cabecera" active={active} onEdit={onEdit} sx={{ maxWidth: 760, mx: "auto", mb: "34px" }}>
        <Box sx={{ textAlign: "center", p: "8px 12px" }}>
          <Box component="span" sx={{ display: "inline-flex", alignItems: "center", fontSize: 12, fontWeight: 500, letterSpacing: "3px", textTransform: "uppercase", color: RED, mb: "8px",
            "&::before, &::after": { content: '""', display: "inline-block", width: 28, height: "1.5px", mx: "12px", bgcolor: "currentColor", opacity: 0.55 } }}>
            {cfg.eyebrow}
          </Box>
          <Box component="h2" sx={{ m: 0, fontFamily: DISPLAY, fontWeight: 600, fontSize: "clamp(32px, 3.4vw, 46px)", lineHeight: 1.15 }}>{cfg.titulo}</Box>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1.5, my: 1.5, color: RED }}>
            <Box sx={{ width: 70, height: "1.5px", bgcolor: RED, opacity: 0.6 }} />♥<Box sx={{ width: 70, height: "1.5px", bgcolor: RED, opacity: 0.6 }} />
          </Box>
          <Box component="p" sx={{ m: 0, color: MUTED, fontSize: 16, lineHeight: 1.7 }}>{cfg.texto}</Box>
        </Box>
      </EZ>

      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "20px", maxWidth: 880, mx: "auto" }}>
        {cuentas.map((c) => (
          <EZ key={c.uid} id={`cuenta-${c.uid}`} active={active} onEdit={onEdit}
            sx={{ borderRadius: "20px", "&:hover .card-del": { opacity: 1, transform: "scale(1)" } }}>
            <Box sx={{ bgcolor: "#fff", borderRadius: "20px", p: "24px", boxShadow: "0 6px 24px rgba(163,19,31,.10)", display: "flex", gap: "18px", alignItems: "center", border: `1.5px solid ${LINE}`, opacity: c.Activo === "N" ? 0.45 : 1 }}>
              <Box sx={{ width: 76, height: 76, flex: "none", borderRadius: "18px", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff",
                fontWeight: 800, fontSize: 18, textAlign: "center", lineHeight: 1.1, p: "4px", bgcolor: colorDe(c), wordBreak: "break-word" }}>{c.banco}</Box>
              <Box sx={{ minWidth: 0 }}>
                <Box component="p" sx={{ m: 0, fontSize: 12, color: MUTED, textTransform: "uppercase", letterSpacing: "1px" }}>{c.tipo}</Box>
                <Box component="p" sx={{ m: 0, fontSize: 22, fontWeight: 700, wordBreak: "break-all" }}>{c.numero}</Box>
                <Box component="p" sx={{ m: 0, fontSize: 13, color: MUTED }}>A nombre de: {c.titular}</Box>
              </Box>
            </Box>
            <Box className="card-del" role="button" title="Eliminar medio de pago" aria-label="Eliminar medio de pago"
              onClick={(e) => { e.stopPropagation(); onEliminar(c); }}
              sx={{ position: "absolute", top: 8, right: 42, zIndex: 31, width: 26, height: 26, borderRadius: "50%", cursor: "pointer",
                bgcolor: "#ef4444", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
                opacity: active === `cuenta-${c.uid}` ? 1 : 0, transform: active === `cuenta-${c.uid}` ? "scale(1)" : "scale(0.75)",
                transition: "opacity 0.18s, transform 0.18s", boxShadow: "0 2px 8px rgba(0,0,0,0.35)", "&:hover": { bgcolor: "#dc2626" } }}>
              <DeleteOutlineIcon sx={{ fontSize: 15 }} />
            </Box>
          </EZ>
        ))}
        <Box onClick={() => onEdit("agregar")} sx={{
          minHeight: 124, border: "2px dashed #f0b6bc", borderRadius: "20px", display: "flex", alignItems: "center", justifyContent: "center", gap: 1,
          color: RED, cursor: "pointer", fontWeight: 600, fontSize: 14, "&:hover": { bgcolor: "#fff8f8" },
        }}>
          <AddIcon /> Agregar medio de pago
        </Box>
      </Box>
    </Box>
  );
}

// ─── PANEL ────────────────────────────────────────────────────────────────────
function Panel({ open, panelLeft, zone, cfg, onCfg, cuenta, onCuenta, onClose, onSaveCfg, onSaveCuenta, saving }) {
  const esCuenta = zone?.startsWith("cuenta-");
  const meta = zone === "cabecera" ? { tag: "Sección", title: "Textos de la sección", sub: "Etiqueta, título y descripción" }
    : { tag: "Medio de pago", title: cuenta?.id ? "Editar medio de pago" : "Nuevo medio de pago", sub: "Se muestra como tarjeta en la web" };
  const FC = (label, key, props = {}) => (
    <DarkField size="small" fullWidth label={label} value={cuenta?.[key] ?? ""} sx={{ mb: 1.5 }} onChange={(e) => onCuenta({ [key]: e.target.value })} {...props} />
  );
  const FS = (label, key, props = {}) => (
    <DarkField size="small" fullWidth label={label} value={cfg?.[key] ?? ""} sx={{ mb: 1.5 }} onChange={(e) => onCfg({ [key]: e.target.value })} {...props} />
  );
  const elegirMarca = (m) => {
    const prev = marcaDe(cuenta.marca);
    onCuenta({
      marca: m.id,
      banco: !cuenta.banco || cuenta.banco === prev.banco ? m.banco : cuenta.banco,
      tipo: !cuenta.tipo || cuenta.tipo === prev.tipo ? m.tipo : cuenta.tipo,
    });
  };

  return (
    <CmsPanelRoot open={open} panelLeft={panelLeft}>
      <Box sx={{ px: 2, py: 1.5, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1,
        borderBottom: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(0,0,0,0.25)", flexShrink: 0 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ color: ACCENT, fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>{meta.tag}</Typography>
          <Typography sx={{ fontWeight: 700, color: "#f1f5f9", lineHeight: 1.3, fontSize: "0.9rem" }}>{meta.title}</Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.60rem" }}>{meta.sub}</Typography>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: "#94a3b8", "&:hover": { color: ACCENT } }}><CloseIcon fontSize="small" /></IconButton>
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 1.5 }}>
        {zone === "cabecera" && cfg && <>
          {FS("Etiqueta superior", "eyebrow", { placeholder: "Métodos de pago" })}
          {FS("Título", "titulo", { multiline: true, minRows: 2 })}
          {FS("Descripción", "texto", { multiline: true, minRows: 3 })}
          <Sep />
          <FormControlLabel sx={{ color: "#cbd5e1", "& .MuiTypography-root": { fontSize: "0.78rem" } }}
            control={<Switch size="small" checked={cfg.Activo !== "N"} onChange={(e) => onCfg({ Activo: e.target.checked ? "S" : "N" })} />}
            label="Mostrar esta sección en la home" />
          <Button fullWidth variant="contained" onClick={onSaveCfg} disabled={saving} sx={{ mt: 2, bgcolor: GOLD, color: "#fff", fontWeight: 700, borderRadius: "9px", "&:hover": { bgcolor: "#6f5423" } }}
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}>
            {saving ? "Guardando..." : "Guardar textos"}
          </Button>
        </>}

        {esCuenta && cuenta && <>
          <SectionTag>Marca</SectionTag>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mb: 1.5 }}>
            {MARCAS.map((m) => (
              <Box key={m.id} onClick={() => elegirMarca(m)} title={m.label} sx={{
                px: 1.25, height: 34, borderRadius: "8px", cursor: "pointer", bgcolor: m.color, color: "#fff", fontSize: "0.68rem", fontWeight: 700,
                display: "flex", alignItems: "center", outline: cuenta.marca === m.id ? `2px solid ${GOLD}` : "1px solid rgba(255,255,255,0.15)",
                outlineOffset: cuenta.marca === m.id ? "2px" : 0,
              }}>{m.label}</Box>
            ))}
          </Box>
          {cuenta.marca === "otro" && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
              <input type="color" value={/^#[0-9a-f]{6}$/i.test(cuenta.color || "") ? cuenta.color : "#6b7280"} onChange={(e) => onCuenta({ color: e.target.value })}
                style={{ width: 40, height: 32, border: 0, background: "none", cursor: "pointer" }} />
              <Typography sx={{ fontSize: "0.65rem", color: "#94a3b8" }}>Color del recuadro del logo</Typography>
            </Box>
          )}
          <Sep />
          <SectionTag>Datos</SectionTag>
          {FC("Texto del logo", "banco", { placeholder: "BCP", inputProps: { maxLength: 40 }, helperText: "Aparece dentro del recuadro de color." })}
          {FC("Etiqueta", "tipo", { placeholder: BANK })}
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mb: 1.5, mt: -0.5 }}>
            {TIPOS.map((t) => (
              <Chip key={t} size="small" label={t} onClick={() => onCuenta({ tipo: t })}
                sx={{ fontSize: "0.6rem", bgcolor: cuenta.tipo === t ? GOLD_LT : "rgba(255,255,255,0.08)", color: cuenta.tipo === t ? NAVY : "#cbd5e1" }} />
            ))}
          </Box>
          {FC("Número (cuenta, CCI o celular)", "numero", { placeholder: "191-20693956084" })}
          {FC("A nombre de", "titular", { placeholder: "Patricia Hancco" })}
          <FormControlLabel sx={{ mb: 1, color: "#cbd5e1", "& .MuiTypography-root": { fontSize: "0.78rem" } }}
            control={<Switch size="small" checked={cuenta.Activo !== "N"} onChange={(e) => onCuenta({ Activo: e.target.checked ? "S" : "N" })} />}
            label="Visible en la web" />
          <Button fullWidth variant="contained" onClick={onSaveCuenta} disabled={saving} sx={{ bgcolor: GOLD, color: "#fff", fontWeight: 700, borderRadius: "9px", "&:hover": { bgcolor: "#6f5423" } }}
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}>
            {saving ? "Guardando..." : "Guardar cambios"}
          </Button>
          <Typography sx={{ fontSize: "0.58rem", color: "#64748b", mt: 0.75 }}>
            Para eliminarlo usa el botón rojo de la esquina de la tarjeta.
          </Typography>
        </>}
      </Box>
    </CmsPanelRoot>
  );
}

// ─── PÁGINA ───────────────────────────────────────────────────────────────────
const CuentasPagoIndexPage = ({ setLoading }) => {
  const intl = useIntl();
  const { panelLeft } = useCmsPanelLayout();
  const [cfg, setCfg]         = useState(null);
  const [cuentas, setCuentas] = useState([]);
  const [zone, setZone]       = useState(null);
  const [saving, setSaving]   = useState(false);
  const [confirmar, setConfirmar] = useState(null);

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

  const alerta = (err) => handleErrorMessages(intl.formatMessage({ id: "COMMON.ACTION.TITULO.ALERTA" }), err);

  const cargar = async () => {
    setLoading(true);
    try {
      const [s, c] = await Promise.all([seccion(), listar()]);
      setCfg(s || { eyebrow: "", titulo: "", texto: "", Activo: "S" });
      setCuentas((c || []).map(conUid));
    } catch (err) { alerta(err); } finally { setLoading(false); }
  };
  useEffect(() => { cargar(); }, []);

  const cuentaActiva = zone?.startsWith("cuenta-") ? cuentas.find((c) => `cuenta-${c.uid}` === zone) : null;
  const patchCuenta = (uid, patch) => setCuentas((l) => l.map((r) => (r.uid === uid ? { ...r, ...patch, _dirty: true } : r)));

  const handleEdit = (z) => {
    if (z === "agregar") {
      const m = MARCAS[0];
      const n = conUid({ marca: m.id, banco: m.banco, tipo: m.tipo, numero: "", titular: "", color: null, Activo: "S" });
      n._dirty = true;
      setCuentas((l) => [...l, n]);
      setZone(`cuenta-${n.uid}`);
      return;
    }
    setZone((p) => (p === z ? null : z));
  };

  const guardarCfg = async () => {
    setSaving(true);
    try {
      await guardar_seccion({ eyebrow: cfg.eyebrow || "", titulo: cfg.titulo || "", texto: cfg.texto || "", Activo: cfg.Activo || "S" });
      toastSuccess("Sección guardada"); setZone(null);
    } catch (err) { alerta(err); } finally { setSaving(false); }
  };

  const guardarCuenta = async () => {
    const c = cuentaActiva;
    if (!c) return;
    if (!String(c.banco || "").trim() || !String(c.numero || "").trim() || !String(c.titular || "").trim()) {
      alerta({ message: "Completa el texto del logo, el número y el titular." });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        banco: c.banco, marca: c.marca || "otro", color: c.marca === "otro" ? (c.color || "#6b7280") : null,
        tipo: c.tipo || "", numero: c.numero, titular: c.titular, Activo: c.Activo || "S",
      };
      if (c.id) await actualizar({ ...payload, id: c.id }); else await crear(payload);
      toastSuccess("Medio de pago guardado");
      setZone(null);
      await cargar();
    } catch (err) { alerta(err); } finally { setSaving(false); }
  };

  const borrar = async () => {
    const c = confirmar; setConfirmar(null);
    if (!c) return;
    try {
      if (c.id) await eliminar({ id: c.id });
      setCuentas((l) => l.filter((r) => r.uid !== c.uid));
      setZone(null);
      toastSuccess("Medio de pago eliminado");
    } catch (err) { alerta(err); }
  };

  return (
    <>
      <Panel
        open={panelOpen && (zone !== "cabecera" || Boolean(cfg)) && (!zone?.startsWith("cuenta-") || Boolean(cuentaActiva))}
        panelLeft={panelLeft} zone={zone} cfg={cfg} cuenta={cuentaActiva} saving={saving}
        onCfg={(p) => setCfg((c) => ({ ...c, ...p }))}
        onCuenta={(p) => cuentaActiva && patchCuenta(cuentaActiva.uid, p)}
        onClose={() => { if (cuentaActiva && !cuentaActiva.id) setCuentas((l) => l.filter((r) => r.uid !== cuentaActiva.uid)); setZone(null); }}
        onSaveCfg={guardarCfg} onSaveCuenta={guardarCuenta}
      />

      <Box sx={{ p: 2.5, minHeight: "100vh", bgcolor: "#f0f4f8" }}>
        <Paper elevation={0} sx={{
          display: "flex", alignItems: "center", gap: 1.5, mb: 2, flexWrap: "wrap",
          bgcolor: NAVY, borderTop: `3px solid ${GOLD_LT}`, borderRadius: "14px", px: 2.5, py: 1.4, boxShadow: "0 6px 25px rgba(18,26,54,0.35)",
        }}>
          <Box sx={{ width: 40, height: 40, borderRadius: "10px", border: `1px solid ${GOLD_LT}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <AccountBalanceIcon sx={{ color: GOLD_LT, fontSize: 21 }} />
          </Box>
          <Box flex={1} sx={{ minWidth: 180 }}>
            <Typography sx={{ fontWeight: 700, fontSize: "1rem", color: "#fff", lineHeight: 1.1 }}>Métodos de pago</Typography>
            <Typography sx={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.65)", mt: 0.2 }}>
              Así se ve en la home. Haz clic en el título o en un medio de pago para editarlo, o agrega uno nuevo.
            </Typography>
          </Box>
          <Chip size="small" label={`${cuentas.length} medios de pago`} sx={{ bgcolor: "rgba(255,255,255,.12)", color: "#fff", fontWeight: 700, fontSize: "11px" }} />
          <Button size="small" variant="outlined" startIcon={<AddIcon />} onClick={() => handleEdit("agregar")}
            sx={{ textTransform: "none", fontWeight: 700, color: GOLD_LT, borderColor: "rgba(231,182,105,.5)", borderRadius: "8px" }}>
            Agregar medio de pago
          </Button>
        </Paper>

        <Paper elevation={0} sx={{ borderRadius: "12px", overflowX: "auto", border: "1px solid #e0e0e0", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
          <Box sx={{ minWidth: 900 }}>
            {cfg
              ? <Canvas cfg={cfg} cuentas={cuentas} active={zone} onEdit={handleEdit} onEliminar={(c) => (c.id ? setConfirmar(c) : setCuentas((l) => l.filter((r) => r.uid !== c.uid)))} />
              : <Typography sx={{ p: 6, textAlign: "center", color: "#bbb" }}>Cargando…</Typography>}
          </Box>
        </Paper>
      </Box>

      <Dialog open={Boolean(confirmar)} onClose={() => setConfirmar(null)}>
        <DialogTitle>¿Eliminar este medio de pago?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 14 }}>«{confirmar?.banco} · {confirmar?.numero}» dejará de mostrarse en la web.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmar(null)}>Cancelar</Button>
          <Button color="error" onClick={borrar}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default injectIntl(WithLoandingPanel(CuentasPagoIndexPage));
