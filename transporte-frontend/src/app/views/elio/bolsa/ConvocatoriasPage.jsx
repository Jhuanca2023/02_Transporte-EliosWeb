import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box, Button, Chip, CircularProgress, Drawer, FormControlLabel, IconButton, InputAdornment, MenuItem,
  Switch, TextField, Tooltip, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import CloseIcon from "@mui/icons-material/Close";
import PeopleIcon from "@mui/icons-material/PeopleOutline";
import PlaceIcon from "@mui/icons-material/PlaceOutlined";
import EventIcon from "@mui/icons-material/EventOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import KeyboardReturnIcon from "@mui/icons-material/KeyboardReturn";

import { bolsaConvocatorias, bolsaEliminarConvocatoria, bolsaGuardarConvocatoria } from "app/api/elio_cms.api";
import { confirmAction, handleErrorMessages, toastSuccess } from "app/components/notify-messages";
import { ELIO } from "../canvas/elioTheme";
import { authJWTConfig } from "app/authJWTConfig";

const WEB = (authJWTConfig.domain || "").replace(/\/$/, "");
import { BolsaHeader, EmptyState, PageShell } from "./bolsaUi";

const VACIA = {
  id_convocatoria: null, titulo: "", area: "", ciudad: "", modalidad: "Tiempo completo",
  publicado: new Date().toISOString().slice(0, 10), cierre: "", resumen: "", requisitos: [],
  es_ejemplo: "N", visible: "S", orden: 0,
};
const AREAS = ["Operaciones", "Mantenimiento", "HSEC", "Administración", "Comercial", "Logística"];
const MODALIDADES = ["Tiempo completo", "Medio tiempo", "Por proyecto", "Prácticas"];

const ESTADO = {
  publicada: { label: "Publicada", color: ELIO.green, bg: "rgba(79,174,31,.12)" },
  cerrada: { label: "Cerrada", color: ELIO.muted, bg: ELIO.soft2 },
  oculta: { label: "Oculta", color: ELIO.red, bg: "rgba(201,41,42,.1)" },
};

const fecha = (d) => (d ? new Date(`${String(d).slice(0, 10)}T00:00:00`).toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" }) : "—");

export default function ConvocatoriasPage() {
  const navigate = useNavigate();
  const [lista, setLista] = useState(null);
  const [form, setForm] = useState(null);
  const [req, setReq] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = () => bolsaConvocatorias().then(setLista).catch((e) => { setLista([]); handleErrorMessages("No se pudo cargar", e); });
  useEffect(() => { cargar(); }, []);

  const editar = (c) => {
    setReq("");
    setForm(c ? {
      ...VACIA, ...c,
      publicado: c.publicado ? String(c.publicado).slice(0, 10) : "",
      cierre: c.cierre ? String(c.cierre).slice(0, 10) : "",
      requisitos: c.requisitos || [],
    } : { ...VACIA });
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const agregarReq = () => {
    const v = req.trim();
    if (!v) return;
    setForm({ ...form, requisitos: [...form.requisitos, v].slice(0, 20) });
    setReq("");
  };

  const guardar = async () => {
    setGuardando(true);
    try {
      const data = { ...form, cierre: form.cierre || null, publicado: form.publicado || null };
      if (req.trim()) data.requisitos = [...data.requisitos, req.trim()];
      const r = await bolsaGuardarConvocatoria(data);
      toastSuccess(r.message || "Convocatoria guardada");
      setForm(null);
      cargar();
    } catch (e) {
      handleErrorMessages("No se pudo guardar", e);
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (c) => {
    const r = await confirmAction(`¿Eliminar “${c.titulo}”? Deja de verse en la web.`, "Sí, eliminar", "Cancelar");
    if (!r?.isConfirmed) return;
    try {
      await bolsaEliminarConvocatoria(c.id_convocatoria);
      toastSuccess("Convocatoria eliminada");
      cargar();
    } catch (e) {
      handleErrorMessages("No se pudo eliminar", e);
    }
  };

  const alternarVisible = async (c) => {
    try {
      await bolsaGuardarConvocatoria({ ...c, requisitos: c.requisitos || [], visible: c.visible === "S" ? "N" : "S", publicado: c.publicado ? String(c.publicado).slice(0, 10) : null, cierre: c.cierre ? String(c.cierre).slice(0, 10) : null });
      cargar();
    } catch (e) {
      handleErrorMessages("No se pudo actualizar", e);
    }
  };

  const ejemplos = (lista || []).filter((c) => c.es_ejemplo === "S").length;

  return (
    <PageShell>
      <BolsaHeader
        eyebrow="Bolsa de trabajo"
        title="Convocatorias"
        sub="Los puestos publicados aparecen en la página Bolsa de trabajo. Tras la fecha de cierre se ocultan solos."
        actions={(
          <>
            <Button variant="text" startIcon={<OpenInNewIcon />} href={`${WEB}/bolsa-trabajo#convocatorias`} target="_blank" rel="noopener"
              sx={{ textTransform: "none", fontWeight: 600, color: ELIO.text }}>Ver en la web</Button>
            <Button variant="contained" disableElevation startIcon={<AddIcon />} onClick={() => editar(null)}
              sx={{ borderRadius: "999px", textTransform: "none", fontWeight: 600, px: 2.5, background: ELIO.blue, "&:hover": { background: ELIO.blue600 }, "&:active": { transform: "scale(0.97)" } }}>
              Nueva convocatoria
            </Button>
          </>
        )}
      />

      {ejemplos > 0 && (
        <Box sx={{ mb: 2, p: 1.5, borderRadius: "12px", background: "rgba(242,183,5,.12)", border: "1px solid rgba(242,183,5,.4)", color: "#6b5200", fontSize: 13.5 }}>
          Hay {ejemplos} {ejemplos === 1 ? "convocatoria de ejemplo" : "convocatorias de ejemplo"} (vienen de la plantilla). Edítelas con puestos reales o elimínelas antes de publicar el sitio.
        </Box>
      )}

      {!lista ? (
        <Box sx={{ py: 8, textAlign: "center" }}><CircularProgress size={26} /></Box>
      ) : !lista.length ? (
        <EmptyState title="Aún no hay convocatorias" text="Cree la primera para que aparezca en la Bolsa de trabajo." action={<Button onClick={() => editar(null)} startIcon={<AddIcon />}>Nueva convocatoria</Button>} />
      ) : (
        <Box sx={{ display: "grid", gap: 1.25 }}>
          {lista.map((c) => {
            const est = ESTADO[c.estado_web] || ESTADO.publicada;
            return (
              <Box key={c.id_convocatoria} sx={{
                display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(0,1fr) auto" }, gap: 2, alignItems: "center",
                p: 2, borderRadius: "16px", background: "#fff", border: `1px solid ${ELIO.line}`,
                boxShadow: "0 1px 2px rgba(13,44,71,.06), 0 4px 12px -4px rgba(13,44,71,.08)",
              }}>
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 0.5 }}>
                    <Chip size="small" label={est.label} sx={{ height: 22, fontWeight: 600, fontSize: 11.5, color: est.color, background: est.bg }} />
                    {c.es_ejemplo === "S" && <Chip size="small" label="Ejemplo" sx={{ height: 22, fontSize: 11.5, background: "rgba(242,183,5,.18)", color: "#6b5200" }} />}
                    {c.area && <Typography sx={{ fontSize: 12, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: ELIO.blue }}>{c.area}</Typography>}
                  </Box>
                  <Typography sx={{ fontFamily: ELIO.display, fontWeight: 700, fontSize: 22, color: ELIO.ink, lineHeight: 1.1 }}>{c.titulo}</Typography>
                  <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mt: 0.75, color: ELIO.muted, fontSize: 13 }}>
                    {c.ciudad && <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}><PlaceIcon sx={{ fontSize: 16 }} />{c.ciudad}{c.modalidad ? ` · ${c.modalidad}` : ""}</Box>}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}><EventIcon sx={{ fontSize: 16 }} />Publicada {fecha(c.publicado)}{c.cierre ? ` · cierra ${fecha(c.cierre)}` : " · sin fecha de cierre"}</Box>
                  </Box>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, justifySelf: { md: "end" } }}>
                  <Button size="small" startIcon={<PeopleIcon />} onClick={() => navigate(`/bolsa/postulaciones?convocatoria=${c.id_convocatoria}`)}
                    sx={{ textTransform: "none", fontWeight: 600, color: ELIO.text, borderRadius: "999px", background: ELIO.soft, px: 1.5 }}>
                    {c.postulaciones} {c.postulaciones === 1 ? "postulante" : "postulantes"}
                  </Button>
                  <Tooltip title={c.visible === "S" ? "Visible en la web" : "Oculta en la web"}>
                    <Switch size="small" checked={c.visible === "S"} onChange={() => alternarVisible(c)} />
                  </Tooltip>
                  <Tooltip title="Editar"><IconButton onClick={() => editar(c)} sx={{ color: ELIO.blue }}><EditIcon fontSize="small" /></IconButton></Tooltip>
                  <Tooltip title="Eliminar"><IconButton onClick={() => eliminar(c)} sx={{ color: ELIO.muted, "&:hover": { color: ELIO.red } }}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      <Drawer anchor="right" open={!!form} onClose={() => !guardando && setForm(null)} PaperProps={{ sx: { width: { xs: "100%", sm: 480 } } }}>
        {form && (
          <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <Box sx={{ display: "flex", alignItems: "center", px: 3, py: 2, borderBottom: `1px solid ${ELIO.line}` }}>
              <Typography sx={{ flex: 1, fontFamily: ELIO.display, fontWeight: 700, fontSize: 24, textTransform: "uppercase", color: ELIO.ink }}>
                {form.id_convocatoria ? "Editar convocatoria" : "Nueva convocatoria"}
              </Typography>
              <IconButton onClick={() => setForm(null)}><CloseIcon /></IconButton>
            </Box>
            <Box sx={{ flex: 1, overflowY: "auto", px: 3, py: 2.5, display: "grid", gap: 2, alignContent: "start" }}>
              <TextField label="Puesto" required value={form.titulo} onChange={set("titulo")} inputProps={{ maxLength: 150 }} placeholder="Conductor de cisterna de combustible" />
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                <TextField select label="Área" value={AREAS.includes(form.area) || !form.area ? form.area : "__otra"} onChange={(e) => setForm({ ...form, area: e.target.value === "__otra" ? "" : e.target.value })}>
                  {AREAS.map((a) => <MenuItem key={a} value={a}>{a}</MenuItem>)}
                  {form.area && !AREAS.includes(form.area) && <MenuItem value="__otra">{form.area}</MenuItem>}
                </TextField>
                <TextField label="Ciudad" value={form.ciudad} onChange={set("ciudad")} inputProps={{ maxLength: 80 }} placeholder="Arequipa" />
              </Box>
              <TextField select label="Modalidad" value={form.modalidad || ""} onChange={set("modalidad")}>
                {MODALIDADES.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
              </TextField>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                <TextField type="date" label="Publicación" InputLabelProps={{ shrink: true }} value={form.publicado || ""} onChange={set("publicado")} />
                <TextField type="date" label="Cierre (opcional)" InputLabelProps={{ shrink: true }} value={form.cierre || ""} onChange={set("cierre")} helperText="Después se oculta sola" />
              </Box>
              <TextField label="Resumen" multiline minRows={3} value={form.resumen || ""} onChange={set("resumen")} inputProps={{ maxLength: 400 }}
                helperText={`${(form.resumen || "").length}/400 · Una o dos frases sobre el puesto`} />

              <Box>
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: ELIO.text, mb: 1 }}>Requisitos</Typography>
                <Box sx={{ display: "grid", gap: 0.75, mb: 1 }}>
                  {form.requisitos.map((r, i) => (
                    <Box key={`${r}-${i}`} sx={{ display: "flex", alignItems: "center", gap: 1, px: 1.25, py: 0.75, borderRadius: "10px", background: ELIO.soft, fontSize: 14, color: ELIO.text }}>
                      <Box sx={{ width: 6, height: 6, borderRadius: "50%", background: ELIO.green, flexShrink: 0 }} />
                      <Box sx={{ flex: 1 }}>{r}</Box>
                      <IconButton size="small" onClick={() => setForm({ ...form, requisitos: form.requisitos.filter((_, j) => j !== i) })}><CloseIcon sx={{ fontSize: 16 }} /></IconButton>
                    </Box>
                  ))}
                </Box>
                <TextField fullWidth size="small" placeholder="Escriba un requisito y presione Enter" value={req}
                  onChange={(e) => setReq(e.target.value)} inputProps={{ maxLength: 200 }}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); agregarReq(); } }}
                  InputProps={{ endAdornment: <InputAdornment position="end"><IconButton size="small" onClick={agregarReq}><KeyboardReturnIcon fontSize="small" /></IconButton></InputAdornment> }} />
              </Box>

              <Box sx={{ display: "grid", gap: 0.5, p: 1.5, borderRadius: "12px", border: `1px solid ${ELIO.line}` }}>
                <FormControlLabel control={<Switch checked={form.visible === "S"} onChange={(e) => setForm({ ...form, visible: e.target.checked ? "S" : "N" })} />} label="Visible en la web" />
                <FormControlLabel control={<Switch checked={form.es_ejemplo === "S"} onChange={(e) => setForm({ ...form, es_ejemplo: e.target.checked ? "S" : "N" })} />} label="Es un ejemplo (se muestra con la etiqueta “Ejemplo”)" />
              </Box>
            </Box>
            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", px: 3, py: 2, borderTop: `1px solid ${ELIO.line}` }}>
              <Button onClick={() => setForm(null)} disabled={guardando} sx={{ textTransform: "none", fontWeight: 600, color: ELIO.muted }}>Cancelar</Button>
              <Button variant="contained" disableElevation onClick={guardar} disabled={guardando || form.titulo.trim().length < 3}
                sx={{ borderRadius: "999px", px: 3, textTransform: "none", fontWeight: 600, background: ELIO.blue, "&:hover": { background: ELIO.blue600 } }}>
                {guardando ? "Guardando…" : "Guardar"}
              </Button>
            </Box>
          </Box>
        )}
      </Drawer>
    </PageShell>
  );
}
