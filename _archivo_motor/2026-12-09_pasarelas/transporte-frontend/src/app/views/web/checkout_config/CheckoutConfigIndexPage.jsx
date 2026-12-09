import { useEffect, useState, useCallback } from "react";
import {
  Box, Paper, Typography, Button, Chip, Stack, Switch, FormControlLabel, TextField, MenuItem, Tabs, Tab, IconButton,
  CircularProgress, Collapse, Alert, Tooltip,
} from "@mui/material";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import SaveIcon from "@mui/icons-material/Save";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

import { obtenerCheckoutCfg, guardarCheckoutCfg, eliminarCheckoutCfg } from "../../../api/web_checkout_cfg.api";
import { handleErrorMessages, toastSuccess, confirmAction } from "../../../components/notify-messages";
import { NAVY, GOLD_LT } from "../valento_cms/valentoCms";

const RED = "#d62839";
const TOKENS = "{total} · {yape_numero} · {yape_titular} · {bcp_numero} · {bcp_titular}";
const MARCAS = "visa, maestro, mastercard, amex, diners, pagoefectivo, yape";

const field = { size: "small", fullWidth: true };
const sn = (v) => (v === "N" ? "N" : "S");

/** Tarjeta de edición: guarda solo lo suyo. */
function Card({ title, subtitle, chips, children, onSave, saving, onDelete, defaultOpen = false, off = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Paper elevation={0} sx={{ mb: 1.5, border: "1px solid #e3e8ef", borderRadius: "12px", overflow: "hidden", opacity: off ? 0.7 : 1 }}>
      <Box onClick={() => setOpen((o) => !o)} sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 2, py: 1.25, cursor: "pointer", "&:hover": { bgcolor: "#f8fafc" } }}>
        <Box flex={1} minWidth={0}>
          <Typography sx={{ fontWeight: 700, fontSize: "0.95rem" }} noWrap>{title}</Typography>
          {subtitle && <Typography sx={{ fontSize: "0.72rem", color: "#64748b" }} noWrap>{subtitle}</Typography>}
        </Box>
        <Stack direction="row" spacing={0.75} alignItems="center">{chips}</Stack>
        <ExpandMoreIcon sx={{ color: "#94a3b8", transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
      </Box>
      <Collapse in={open} unmountOnExit>
        <Box sx={{ px: 2, pb: 2, pt: 0.5, borderTop: "1px solid #eef2f7" }}>
          {children}
          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            <Button size="small" variant="contained" onClick={onSave} disabled={saving} startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
              sx={{ textTransform: "none", fontWeight: 700, bgcolor: RED, "&:hover": { bgcolor: "#a3131f" } }}>Guardar</Button>
            {onDelete && <Button size="small" color="error" onClick={onDelete} startIcon={<DeleteOutlineIcon />} sx={{ textTransform: "none" }}>Eliminar</Button>}
          </Stack>
        </Box>
      </Collapse>
    </Paper>
  );
}

const Activo = ({ value, onChange, label = "Activo" }) => (
  <FormControlLabel control={<Switch size="small" checked={value !== "N"} onChange={(e) => onChange(e.target.checked ? "S" : "N")} />} label={label} sx={{ "& .MuiTypography-root": { fontSize: "0.8rem" } }} />
);

// ─── Métodos de pago ────────────────────────────────────────────────────────────
function MetodoCard({ m, pasarela, onSaved }) {
  const [d, setD] = useState(m);
  const [saving, setSaving] = useState(false);
  const set = (p) => setD((x) => ({ ...x, ...p }));
  const visible = d.Activo !== "N" && (d.codigo === "whatsapp" ? pasarela === "whatsapp" : (d.solo_pasarela !== "S" || pasarela === "izipay"));
  const save = async () => {
    setSaving(true);
    try {
      await guardarCheckoutCfg({ entidad: "metodo", id: d.id, nombre: d.nombre, descripcion: d.descripcion || "", instrucciones: d.instrucciones || "", marcas: d.marcas || "", Activo: sn(d.Activo), orden: Number(d.orden) || 0 });
      toastSuccess("Método guardado"); onSaved();
    } catch (e) { handleErrorMessages("No se pudo guardar", e); } finally { setSaving(false); }
  };
  return (
    <Card title={d.nombre} subtitle={d.codigo === "whatsapp" ? "Se muestra solo cuando la pasarela activa es WhatsApp" : d.solo_pasarela === "S" ? "Se paga en la ventana de la pasarela (Izipay) cuando está activa" : "Pago manual: se muestra siempre que esté activo"}
      saving={saving} onSave={save} off={d.Activo === "N"}
      chips={<>
        {d.solo_pasarela === "S" && <Chip size="small" label="Pasarela" sx={{ bgcolor: "#ede9fe", color: "#6d28d9", fontWeight: 700, fontSize: 11 }} />}
        <Chip size="small" label={visible ? "Visible en la web" : "Oculto ahora"} sx={{ bgcolor: visible ? "#dcfce7" : "#f1f5f9", color: visible ? "#166534" : "#64748b", fontWeight: 700, fontSize: 11 }} />
      </>}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 110px" }, gap: 1.5, mt: 1.5 }}>
        <TextField {...field} label="Nombre" value={d.nombre || ""} onChange={(e) => set({ nombre: e.target.value })} />
        <TextField {...field} label="Texto debajo del nombre (opcional)" value={d.descripcion || ""} onChange={(e) => set({ descripcion: e.target.value })} />
        <TextField {...field} label="Orden" type="number" value={d.orden ?? 0} onChange={(e) => set({ orden: e.target.value })} />
      </Box>
      <TextField {...field} sx={{ mt: 1.5 }} multiline minRows={3} label="Instrucciones al elegir este método" value={d.instrucciones || ""} onChange={(e) => set({ instrucciones: e.target.value })}
        helperText={`Puedes usar: ${TOKENS}`} />
      <TextField {...field} sx={{ mt: 1.5 }} label="Logos que se muestran (separados por coma)" value={d.marcas || ""} onChange={(e) => set({ marcas: e.target.value })} helperText={`Disponibles: ${MARCAS}`} />
      <Box sx={{ mt: 1 }}><Activo value={d.Activo} onChange={(v) => set({ Activo: v })} label="Método activo" /></Box>
    </Card>
  );
}

function TabMetodos({ data, reload }) {
  return (
    <>
      <Alert severity="info" sx={{ mb: 2, borderRadius: "10px" }}>
        Pasarela de pago activa ahora: <b>{data.pasarela}</b>. Con <b>WhatsApp</b> activo se muestra “Pedido por WhatsApp” y se ocultan las tarjetas y Pago Efectivo. Al activar <b>Izipay</b> en <b>Pasarelas de pago</b> ocurre lo contrario: desaparece WhatsApp y las tarjetas abren la ventana de pago de Izipay. Los datos de Yape y BCP se editan en <b>Cuentas BCP y Yape</b>
        {data.cuentas?.yape_numero ? <> (Yape: {data.cuentas.yape_numero})</> : null}.
      </Alert>
      {data.metodos.map((m) => <MetodoCard key={m.id + "-" + (m.updated_at || "")} m={m} pasarela={data.pasarela} onSaved={reload} />)}
    </>
  );
}

// ─── Envío y entrega ────────────────────────────────────────────────────────────
function FranjaRow({ f, onSaved }) {
  const [d, setD] = useState(f);
  const [busy, setBusy] = useState(false);
  const save = async (patch) => {
    const n = { ...d, ...patch }; setD(n); setBusy(true);
    try { await guardarCheckoutCfg({ entidad: "franja", id: n.id, id_opcion: n.id_opcion, etiqueta: n.etiqueta, Activo: sn(n.Activo), orden: Number(n.orden) || 0 }); if (patch.Activo) onSaved(); }
    catch (e) { handleErrorMessages("No se pudo guardar", e); } finally { setBusy(false); }
  };
  const del = async () => {
    const r = await confirmAction("¿Eliminar este horario?", "Sí, eliminar", "Cancelar");
    if (!r?.isConfirmed) return;
    try { await eliminarCheckoutCfg("franja", d.id); toastSuccess("Horario eliminado"); onSaved(); } catch (e) { handleErrorMessages("No se pudo eliminar", e); }
  };
  return (
    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
      <TextField size="small" value={d.etiqueta} onChange={(e) => setD({ ...d, etiqueta: e.target.value })} onBlur={() => save({})} disabled={busy} sx={{ flex: 1 }} />
      <Switch size="small" checked={d.Activo !== "N"} onChange={(e) => save({ Activo: e.target.checked ? "S" : "N" })} />
      <Tooltip title="Eliminar horario"><IconButton size="small" onClick={del}><DeleteOutlineIcon fontSize="small" /></IconButton></Tooltip>
    </Stack>
  );
}

function OpcionCard({ o, onSaved, defaultOpen }) {
  const [d, setD] = useState(o);
  const [saving, setSaving] = useState(false);
  const [nueva, setNueva] = useState("");
  const set = (p) => setD((x) => ({ ...x, ...p }));
  const save = async () => {
    setSaving(true);
    try {
      const r = await guardarCheckoutCfg({ entidad: "opcion", id: d.id || 0, nombre: d.nombre, descripcion: d.descripcion || "", tipo: d.tipo, zona: d.zona, costo: Number(d.costo) || 0, gratis_desde: d.gratis_desde === "" || d.gratis_desde == null ? null : Number(d.gratis_desde), nota_costo: d.nota_costo || "", Activo: sn(d.Activo), orden: Number(d.orden) || 0 });
      toastSuccess("Opción guardada"); onSaved(r?.id);
    } catch (e) { handleErrorMessages("No se pudo guardar", e); } finally { setSaving(false); }
  };
  const del = async () => {
    const r = await confirmAction("¿Eliminar esta opción y sus horarios?", "Sí, eliminar", "Cancelar");
    if (!r?.isConfirmed) return;
    try { await eliminarCheckoutCfg("opcion", d.id); toastSuccess("Opción eliminada"); onSaved(); } catch (e) { handleErrorMessages("No se pudo eliminar", e); }
  };
  const addFranja = async () => {
    if (!nueva.trim() || !d.id) return;
    try { await guardarCheckoutCfg({ entidad: "franja", id_opcion: d.id, etiqueta: nueva.trim() }); setNueva(""); onSaved(); } catch (e) { handleErrorMessages("No se pudo agregar", e); }
  };
  const costoTxt = Number(d.costo) > 0 ? `S/ ${Number(d.costo).toFixed(2)}` : (d.nota_costo || "Gratis");
  return (
    <Card title={d.nombre || "Nueva opción"} subtitle={d.tipo === 'recojo' ? 'Recojo en Rossety · sin dirección de envío' : d.tipo === 'agencia' ? 'Envío por agencia · destino por coordinar' : 'Domicilio · cobertura y costo por coordinar'}
      defaultOpen={defaultOpen} saving={saving} onSave={save} onDelete={d.id ? del : undefined} off={d.Activo === "N"}
      chips={<><Chip size="small" label={costoTxt} sx={{ bgcolor: "#fff1f3", color: RED, fontWeight: 700, fontSize: 11 }} />{d.Activo === "N" && <Chip size="small" label="Oculta" sx={{ fontSize: 11 }} />}</>}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 1.5, mt: 1.5 }}>
        <TextField {...field} label="Nombre" value={d.nombre || ""} onChange={(e) => set({ nombre: e.target.value })} />
        <TextField {...field} label="Descripción" value={d.descripcion || ""} onChange={(e) => set({ descripcion: e.target.value })} />
        <TextField {...field} select label="Modalidad" value={d.tipo} onChange={(e) => set({ tipo: e.target.value })}>
          <MenuItem value="domicilio">Envío a domicilio</MenuItem><MenuItem value="recojo">Recojo en Rossety</MenuItem><MenuItem value="agencia">Envío por agencia</MenuItem>
        </TextField>
        <TextField {...field} label="Costo (S/)" type="number" value={d.costo ?? 0} onChange={(e) => set({ costo: e.target.value })} inputProps={{ min: 0, step: "0.5" }} />
        <TextField {...field} label="Gratis desde (S/) — opcional" type="number" value={d.gratis_desde ?? ""} onChange={(e) => set({ gratis_desde: e.target.value })} inputProps={{ min: 0 }} />
        <TextField {...field} label="Texto si el costo no se cobra aquí" value={d.nota_costo || ""} onChange={(e) => set({ nota_costo: e.target.value })} placeholder="Flete a cargo del cliente" />
        <TextField {...field} label="Orden" type="number" value={d.orden ?? 0} onChange={(e) => set({ orden: e.target.value })} />
      </Box>
      <Box sx={{ mt: 1 }}><Activo value={d.Activo} onChange={(v) => set({ Activo: v })} label="Opción activa" /></Box>

      {d.id ? (
        <Box sx={{ mt: 2, p: 1.5, borderRadius: "10px", bgcolor: "#f8fafc", border: "1px dashed #cbd5e1" }}>
          <Typography sx={{ fontWeight: 700, fontSize: "0.8rem", mb: 1 }}>{d.tipo === 'recojo' ? 'Horarios de recojo' : d.tipo === 'agencia' ? 'Horarios de despacho' : 'Horarios de entrega'}</Typography>
          {(d.franjas || []).map((f) => <FranjaRow key={f.id} f={f} onSaved={onSaved} />)}
          <Stack direction="row" spacing={1}>
            <TextField size="small" placeholder="Ej. 09:00 a. m. – 12:00 p. m." value={nueva} onChange={(e) => setNueva(e.target.value)} sx={{ flex: 1 }} />
            <Button size="small" variant="outlined" startIcon={<AddIcon />} onClick={addFranja} sx={{ textTransform: "none" }}>Agregar horario</Button>
          </Stack>
        </Box>
      ) : <Typography sx={{ mt: 1.5, fontSize: "0.75rem", color: "#64748b" }}>Guarda la opción para poder agregarle horarios.</Typography>}
    </Card>
  );
}

function TabEnvio({ data, reload }) {
  const [nuevas, setNuevas] = useState([]);
  return (
    <>
      <Alert severity="info" sx={{ mb: 2, borderRadius: "10px" }}>
        <b>Recojo en Rossety:</b> muestra la sede en Relave. <b>Domicilio:</b> captura una dirección sin prometer cobertura. <b>Agencia:</b> captura el destino y permite indicar la empresa y agencia. Los envíos, fechas y costos se confirman por WhatsApp. Para dejar el costo pendiente, usa costo 0 y una nota como “Costo por confirmar por WhatsApp”.
      </Alert>
      {data.sede && <Typography variant="body2" color="text.secondary" mb={2}>Sede de recojo: {data.sede.direccion} · {data.sede.horario}. La dirección y el horario de la tienda se editan en Inicio &amp; Header → Envío.</Typography>}
      {data.opciones.map((o) => <OpcionCard key={o.id + "-" + (o.updated_at || "") + (o.franjas || []).length} o={o} onSaved={reload} />)}
      {nuevas.map((k) => <OpcionCard key={k} defaultOpen o={{ id: 0, nombre: "", descripcion: "", tipo: "domicilio", zona: "local", costo: 0, gratis_desde: "", nota_costo: "Costo por confirmar por WhatsApp", Activo: "S", orden: 0, franjas: [] }}
        onSaved={() => { setNuevas((n) => n.filter((x) => x !== k)); reload(); }} />)}
      <Button startIcon={<AddIcon />} onClick={() => setNuevas((n) => [...n, Date.now()])} sx={{ textTransform: "none", fontWeight: 700 }}>Agregar opción de entrega</Button>
    </>
  );
}

// ─── Dedicatorias ───────────────────────────────────────────────────────────────
function SugerenciaRow({ s, onSaved }) {
  const [d, setD] = useState(s);
  const [busy, setBusy] = useState(false);
  const save = async (patch) => {
    const n = { ...d, ...patch }; setD(n); setBusy(true);
    try { await guardarCheckoutCfg({ entidad: "sugerencia", id: n.id, id_ocasion: n.id_ocasion, texto: n.texto, Activo: sn(n.Activo), orden: Number(n.orden) || 0 }); if (patch.Activo) onSaved(); }
    catch (e) { handleErrorMessages("No se pudo guardar", e); } finally { setBusy(false); }
  };
  const del = async () => {
    const r = await confirmAction("¿Eliminar esta sugerencia?", "Sí, eliminar", "Cancelar");
    if (!r?.isConfirmed) return;
    try { await eliminarCheckoutCfg("sugerencia", d.id); toastSuccess("Sugerencia eliminada"); onSaved(); } catch (e) { handleErrorMessages("No se pudo eliminar", e); }
  };
  return (
    <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ mb: 1 }}>
      <TextField size="small" multiline fullWidth value={d.texto} onChange={(e) => setD({ ...d, texto: e.target.value.slice(0, 240) })} onBlur={() => save({})} disabled={busy} helperText={`${240 - (d.texto || "").length} caracteres`} />
      <Switch size="small" checked={d.Activo !== "N"} onChange={(e) => save({ Activo: e.target.checked ? "S" : "N" })} />
      <Tooltip title="Eliminar"><IconButton size="small" onClick={del}><DeleteOutlineIcon fontSize="small" /></IconButton></Tooltip>
    </Stack>
  );
}

function OcasionCard({ o, onSaved, defaultOpen }) {
  const [d, setD] = useState(o);
  const [saving, setSaving] = useState(false);
  const [nueva, setNueva] = useState("");
  const save = async () => {
    setSaving(true);
    try { const r = await guardarCheckoutCfg({ entidad: "ocasion", id: d.id || 0, nombre: d.nombre, Activo: sn(d.Activo), orden: Number(d.orden) || 0 }); toastSuccess("Ocasión guardada"); onSaved(r?.id); }
    catch (e) { handleErrorMessages("No se pudo guardar", e); } finally { setSaving(false); }
  };
  const del = async () => {
    const r = await confirmAction("¿Eliminar la ocasión y todas sus sugerencias?", "Sí, eliminar", "Cancelar");
    if (!r?.isConfirmed) return;
    try { await eliminarCheckoutCfg("ocasion", d.id); toastSuccess("Ocasión eliminada"); onSaved(); } catch (e) { handleErrorMessages("No se pudo eliminar", e); }
  };
  const add = async () => {
    if (!nueva.trim() || !d.id) return;
    try { await guardarCheckoutCfg({ entidad: "sugerencia", id_ocasion: d.id, texto: nueva.trim() }); setNueva(""); onSaved(); } catch (e) { handleErrorMessages("No se pudo agregar", e); }
  };
  return (
    <Card title={d.nombre || "Nueva ocasión"} subtitle={`${(d.sugerencias || []).length} sugerencias`} defaultOpen={defaultOpen} saving={saving} onSave={save} onDelete={d.id ? del : undefined} off={d.Activo === "N"}
      chips={d.Activo === "N" ? <Chip size="small" label="Oculta" sx={{ fontSize: 11 }} /> : null}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 110px" }, gap: 1.5, mt: 1.5 }}>
        <TextField {...field} label="Nombre de la ocasión" value={d.nombre || ""} onChange={(e) => setD({ ...d, nombre: e.target.value })} />
        <TextField {...field} label="Orden" type="number" value={d.orden ?? 0} onChange={(e) => setD({ ...d, orden: e.target.value })} />
      </Box>
      <Box sx={{ mt: 1 }}><Activo value={d.Activo} onChange={(v) => setD({ ...d, Activo: v })} label="Ocasión activa" /></Box>
      {d.id ? (
        <Box sx={{ mt: 2, p: 1.5, borderRadius: "10px", bgcolor: "#f8fafc", border: "1px dashed #cbd5e1" }}>
          <Typography sx={{ fontWeight: 700, fontSize: "0.8rem", mb: 1 }}>Sugerencias de mensaje (el cliente las toca para usarlas)</Typography>
          {(d.sugerencias || []).map((s) => <SugerenciaRow key={s.id} s={s} onSaved={onSaved} />)}
          <Stack direction="row" spacing={1} alignItems="flex-start">
            <TextField size="small" fullWidth multiline placeholder="Escribe una sugerencia nueva…" value={nueva} onChange={(e) => setNueva(e.target.value.slice(0, 240))} />
            <Button size="small" variant="outlined" startIcon={<AddIcon />} onClick={add} sx={{ textTransform: "none", whiteSpace: "nowrap" }}>Agregar</Button>
          </Stack>
        </Box>
      ) : <Typography sx={{ mt: 1.5, fontSize: "0.75rem", color: "#64748b" }}>Guarda la ocasión para poder agregarle sugerencias.</Typography>}
    </Card>
  );
}

function TabDedicatorias({ data, reload }) {
  const [nuevas, setNuevas] = useState([]);
  return (
    <>
      {data.ocasiones.map((o) => <OcasionCard key={o.id + "-" + (o.updated_at || "") + (o.sugerencias || []).length} o={o} onSaved={reload} />)}
      {nuevas.map((k) => <OcasionCard key={k} defaultOpen o={{ id: 0, nombre: "", Activo: "S", orden: 0, sugerencias: [] }} onSaved={() => { setNuevas((n) => n.filter((x) => x !== k)); reload(); }} />)}
      <Button startIcon={<AddIcon />} onClick={() => setNuevas((n) => [...n, Date.now()])} sx={{ textTransform: "none", fontWeight: 700 }}>Agregar ocasión</Button>
    </>
  );
}

// ─── Ajustes ────────────────────────────────────────────────────────────────────
function TabAjustes({ data, reload }) {
  const [d, setD] = useState(data.config);
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    try {
      await guardarCheckoutCfg({ entidad: "config", dias_minimos: Number(d.dias_minimos), dias_visibles: Number(d.dias_visibles), entrega_domingos: sn(d.entrega_domingos), dedicatoria_max: Number(d.dedicatoria_max), dedicatoria_activa: sn(d.dedicatoria_activa) });
      toastSuccess("Ajustes guardados"); reload();
    } catch (e) { handleErrorMessages("No se pudo guardar", e); } finally { setSaving(false); }
  };
  return (
    <Paper elevation={0} sx={{ p: 2.5, border: "1px solid #e3e8ef", borderRadius: "12px", maxWidth: 760 }}>
      <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Fechas de entrega</Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 1.5 }}>
        <TextField {...field} type="number" label="Anticipación mínima (días)" value={d.dias_minimos} onChange={(e) => setD({ ...d, dias_minimos: e.target.value })} helperText="0 = se puede entregar hoy; 1 = desde mañana." inputProps={{ min: 0, max: 60 }} />
        <TextField {...field} type="number" label="Cuántos días puede elegir el cliente" value={d.dias_visibles} onChange={(e) => setD({ ...d, dias_visibles: e.target.value })} inputProps={{ min: 1, max: 90 }} />
      </Box>
      <Box sx={{ mt: 1 }}><Activo value={d.entrega_domingos} onChange={(v) => setD({ ...d, entrega_domingos: v })} label="Hacemos entregas los domingos" /></Box>
      <Typography sx={{ fontWeight: 700, mt: 2.5, mb: 1.5 }}>Dedicatoria</Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 1.5 }}>
        <TextField {...field} type="number" label="Máximo de caracteres" value={d.dedicatoria_max} onChange={(e) => setD({ ...d, dedicatoria_max: e.target.value })} inputProps={{ min: 20, max: 1000 }} />
      </Box>
      <Box sx={{ mt: 1 }}><Activo value={d.dedicatoria_activa} onChange={(v) => setD({ ...d, dedicatoria_activa: v })} label="Ofrecer dedicatoria en la compra" /></Box>
      <Button variant="contained" onClick={save} disabled={saving} startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
        sx={{ mt: 2.5, textTransform: "none", fontWeight: 700, bgcolor: RED, "&:hover": { bgcolor: "#a3131f" } }}>Guardar ajustes</Button>
    </Paper>
  );
}

// ─── Página ─────────────────────────────────────────────────────────────────────
export default function CheckoutConfigIndexPage() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState(0);
  const [version, setVersion] = useState(0);

  const cargar = useCallback(async () => {
    try { setData(await obtenerCheckoutCfg()); setVersion((v) => v + 1); } catch (e) { handleErrorMessages("No se pudo cargar", e); }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  return (
    <Box sx={{ p: 2.5, minHeight: "100vh", bgcolor: "#f0f4f8" }}>
      <Paper elevation={0} sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2, flexWrap: "wrap", bgcolor: NAVY, borderTop: `3px solid ${GOLD_LT}`, borderRadius: "14px", px: 2.5, py: 1.4, boxShadow: "0 6px 25px rgba(18,26,54,0.35)" }}>
        <Box sx={{ width: 40, height: 40, borderRadius: "10px", border: `1px solid ${GOLD_LT}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ShoppingCartCheckoutIcon sx={{ color: GOLD_LT, fontSize: 22 }} />
        </Box>
        <Box flex={1} sx={{ minWidth: 220 }}>
          <Typography sx={{ fontWeight: 700, fontSize: "1rem", color: "#fff", lineHeight: 1.1 }}>Checkout · Proceso de compra</Typography>
          <Typography sx={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.65)", mt: 0.2 }}>Perfil ▸ Entrega ▸ Pago. Métodos de pago, opciones y horarios de entrega, y dedicatorias de la tienda.</Typography>
        </Box>
        {data && <Chip size="small" label={`Pasarela activa: ${data.pasarela}`} sx={{ bgcolor: "rgba(255,255,255,.12)", color: "#fff", fontWeight: 700, fontSize: "11px" }} />}
      </Paper>

      {!data ? <Box sx={{ p: 6, textAlign: "center" }}><CircularProgress /></Box> : (
        <>
          <Paper elevation={0} sx={{ mb: 2, borderRadius: "12px", border: "1px solid #e3e8ef" }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto" TabIndicatorProps={{ sx: { bgcolor: RED } }}
              sx={{ "& .MuiTab-root": { textTransform: "none", fontWeight: 700 }, "& .Mui-selected": { color: RED } }}>
              <Tab label="Métodos de pago" /><Tab label="Envío y entrega" /><Tab label="Dedicatorias" /><Tab label="Ajustes" />
            </Tabs>
          </Paper>
          <Box key={version}>
            {tab === 0 && <TabMetodos data={data} reload={cargar} />}
            {tab === 1 && <TabEnvio data={data} reload={cargar} />}
            {tab === 2 && <TabDedicatorias data={data} reload={cargar} />}
            {tab === 3 && <TabAjustes data={data} reload={cargar} />}
          </Box>
        </>
      )}
    </Box>
  );
}
