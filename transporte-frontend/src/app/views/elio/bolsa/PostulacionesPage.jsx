import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Box, Button, Chip, CircularProgress, Drawer, IconButton, MenuItem, TextField, Tooltip, Typography,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/FileDownloadOutlined";
import CloseIcon from "@mui/icons-material/Close";
import MailIcon from "@mui/icons-material/MailOutline";
import PhoneIcon from "@mui/icons-material/PhoneOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";

import { bolsaConvocatorias, bolsaDescargarCv, bolsaEstadoPostulacion, bolsaPostulaciones } from "app/api/elio_cms.api";
import { handleErrorMessages, toastSuccess } from "app/components/notify-messages";
import { ELIO } from "../canvas/elioTheme";
import { BolsaHeader, EmptyState, PageShell } from "./bolsaUi";

export const ESTADOS = {
  nuevo: { label: "Nuevo", color: ELIO.blue, bg: "rgba(0,98,160,.1)" },
  revisado: { label: "Revisado", color: ELIO.text, bg: ELIO.soft2 },
  entrevista: { label: "Entrevista", color: "#7a5c00", bg: "rgba(242,183,5,.18)" },
  contratado: { label: "Contratado", color: "#2e8a12", bg: "rgba(79,174,31,.14)" },
  descartado: { label: "Descartado", color: ELIO.red, bg: "rgba(201,41,42,.1)" },
};

const fechaHora = (d) => (d ? new Date(String(d).replace(" ", "T")).toLocaleString("es-PE", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—");

function EstadoChip({ estado }) {
  const e = ESTADOS[estado] || ESTADOS.nuevo;
  return <Chip size="small" label={e.label} sx={{ height: 22, fontWeight: 600, fontSize: 11.5, color: e.color, background: e.bg }} />;
}

export default function PostulacionesPage() {
  const [params, setParams] = useSearchParams();
  const [lista, setLista] = useState(null);
  const [convs, setConvs] = useState([]);
  const [sel, setSel] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const filtroConv = params.get("convocatoria") || "";
  const filtroEstado = params.get("estado") || "";

  const cargar = () => {
    setLista(null);
    bolsaPostulaciones({ id_convocatoria: filtroConv || undefined, estado: filtroEstado || undefined })
      .then(setLista)
      .catch((e) => { setLista([]); handleErrorMessages("No se pudo cargar", e); });
  };
  useEffect(() => { bolsaConvocatorias().then(setConvs).catch(() => {}); }, []);
  useEffect(cargar, [filtroConv, filtroEstado]); // eslint-disable-line react-hooks/exhaustive-deps

  const setFiltro = (k, v) => {
    const p = new URLSearchParams(params);
    if (v) p.set(k, v); else p.delete(k);
    setParams(p, { replace: true });
  };

  const conteo = useMemo(() => {
    const c = {};
    (lista || []).forEach((p) => { c[p.estado] = (c[p.estado] || 0) + 1; });
    return c;
  }, [lista]);

  const descargar = async (p) => {
    try {
      const r = await bolsaDescargarCv(p.id_postulacion);
      const url = URL.createObjectURL(r.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = p.cv_nombre_original || `cv-${p.id_postulacion}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) {
      handleErrorMessages("No se pudo descargar el CV", e);
    }
  };

  const guardar = async () => {
    setGuardando(true);
    try {
      await bolsaEstadoPostulacion({ id_postulacion: sel.id_postulacion, estado: sel.estado, nota_interna: sel.nota_interna || "" });
      toastSuccess("Postulación actualizada");
      setLista((l) => l.map((x) => (x.id_postulacion === sel.id_postulacion ? { ...x, ...sel } : x)));
      setSel(null);
    } catch (e) {
      handleErrorMessages("No se pudo guardar", e);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <PageShell>
      <BolsaHeader
        eyebrow="Bolsa de trabajo"
        title="Postulaciones"
        sub="CV recibidos desde el formulario de la web. Los archivos solo se descargan desde este panel."
        actions={<Button startIcon={<RefreshIcon />} onClick={cargar} sx={{ textTransform: "none", fontWeight: 600, color: ELIO.text }}>Actualizar</Button>}
      />

      <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 2 }}>
        <TextField select size="small" label="Puesto" value={filtroConv} onChange={(e) => setFiltro("convocatoria", e.target.value)} sx={{ minWidth: 280, background: "#fff" }}>
          <MenuItem value="">Todos los puestos</MenuItem>
          <MenuItem value="espontanea">Postulación espontánea</MenuItem>
          {convs.map((c) => <MenuItem key={c.id_convocatoria} value={String(c.id_convocatoria)}>{c.titulo}</MenuItem>)}
        </TextField>
        <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap", alignItems: "center" }}>
          {[["", "Todos"], ...Object.entries(ESTADOS).map(([k, v]) => [k, v.label])].map(([k, l]) => {
            const activo = filtroEstado === k;
            return (
              <Button key={k || "todos"} size="small" onClick={() => setFiltro("estado", k)}
                sx={{ borderRadius: "999px", textTransform: "none", fontWeight: 600, px: 1.5, color: activo ? "#fff" : ELIO.text, background: activo ? ELIO.blue : "#fff", border: `1px solid ${activo ? ELIO.blue : ELIO.line}`, "&:hover": { background: activo ? ELIO.blue600 : ELIO.soft } }}>
                {l}{k && !filtroEstado && conteo[k] ? ` · ${conteo[k]}` : ""}
              </Button>
            );
          })}
        </Box>
      </Box>

      {!lista ? (
        <Box sx={{ py: 8, textAlign: "center" }}><CircularProgress size={26} /></Box>
      ) : !lista.length ? (
        <EmptyState title="No hay postulaciones" text={filtroConv || filtroEstado ? "Pruebe con otros filtros." : "Cuando alguien envíe su CV desde la web, aparecerá aquí."} />
      ) : (
        <Box sx={{ borderRadius: "16px", background: "#fff", border: `1px solid ${ELIO.line}`, overflow: "hidden" }}>
          <Box sx={{ display: { xs: "none", md: "grid" }, gridTemplateColumns: "1.4fr 1.3fr 1fr 0.8fr 120px 90px", gap: 2, px: 2.5, py: 1.25, background: ELIO.soft, fontSize: 11.5, fontWeight: 600, letterSpacing: ".1em", textTransform: "uppercase", color: ELIO.muted }}>
            <span>Postulante</span><span>Puesto</span><span>Contacto</span><span>Recibido</span><span>Estado</span><span>CV</span>
          </Box>
          {lista.map((p) => (
            <Box key={p.id_postulacion} onClick={() => setSel({ ...p })}
              sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.4fr 1.3fr 1fr 0.8fr 120px 90px" }, gap: { xs: 0.5, md: 2 }, alignItems: "center", px: 2.5, py: 1.5, borderTop: `1px solid ${ELIO.line}`, cursor: "pointer", "&:hover": { background: "rgba(0,98,160,.03)" } }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600, color: ELIO.ink, fontSize: 14.5 }}>{p.nombre}</Typography>
                <Typography sx={{ color: ELIO.muted, fontSize: 12.5 }}>{p.ciudad}{p.experiencia ? ` · ${p.experiencia}` : ""}</Typography>
              </Box>
              <Typography sx={{ color: ELIO.text, fontSize: 13.5 }}>{p.convocatoria || p.puesto}</Typography>
              <Box sx={{ fontSize: 13, color: ELIO.text, minWidth: 0 }}>
                <Box sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.correo}</Box>
                <Box sx={{ color: ELIO.muted }}>{p.telefono}</Box>
              </Box>
              <Typography sx={{ color: ELIO.muted, fontSize: 13 }}>{fechaHora(p.created_at)}</Typography>
              <Box><EstadoChip estado={p.estado} /></Box>
              <Box onClick={(e) => e.stopPropagation()}>
                <Tooltip title={p.cv_nombre_original || "Descargar CV"}>
                  <IconButton onClick={() => descargar(p)} sx={{ color: ELIO.blue }}><DownloadIcon /></IconButton>
                </Tooltip>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      <Drawer anchor="right" open={!!sel} onClose={() => !guardando && setSel(null)} PaperProps={{ sx: { width: { xs: "100%", sm: 460 } } }}>
        {sel && (
          <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <Box sx={{ display: "flex", alignItems: "flex-start", px: 3, py: 2, borderBottom: `1px solid ${ELIO.line}` }}>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontSize: 12, fontWeight: 600, letterSpacing: ".1em", textTransform: "uppercase", color: ELIO.blue }}>{sel.convocatoria || sel.puesto}</Typography>
                <Typography sx={{ fontFamily: ELIO.display, fontWeight: 700, fontSize: 26, textTransform: "uppercase", color: ELIO.ink, lineHeight: 1.05 }}>{sel.nombre}</Typography>
              </Box>
              <IconButton onClick={() => setSel(null)}><CloseIcon /></IconButton>
            </Box>
            <Box sx={{ flex: 1, overflowY: "auto", px: 3, py: 2.5, display: "grid", gap: 2, alignContent: "start" }}>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <Button size="small" startIcon={<MailIcon />} href={`mailto:${sel.correo}`} sx={{ textTransform: "none", fontWeight: 600, borderRadius: "999px", background: ELIO.soft, color: ELIO.text, px: 1.5 }}>{sel.correo}</Button>
                {sel.telefono && <Button size="small" startIcon={<PhoneIcon />} href={`tel:${sel.telefono}`} sx={{ textTransform: "none", fontWeight: 600, borderRadius: "999px", background: ELIO.soft, color: ELIO.text, px: 1.5 }}>{sel.telefono}</Button>}
              </Box>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5, p: 2, borderRadius: "12px", background: ELIO.soft }}>
                {[["Documento", sel.dni], ["Ciudad", sel.ciudad], ["Experiencia", sel.experiencia], ["Licencia", sel.licencia || "—"], ["Recibido", fechaHora(sel.created_at)]].map(([k, v]) => (
                  <Box key={k}>
                    <Typography sx={{ fontSize: 11, fontWeight: 600, letterSpacing: ".1em", textTransform: "uppercase", color: ELIO.muted }}>{k}</Typography>
                    <Typography sx={{ fontSize: 14, color: ELIO.ink, fontWeight: 500 }}>{v || "—"}</Typography>
                  </Box>
                ))}
              </Box>
              {sel.mensaje && (
                <Box>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: ELIO.text, mb: 0.5 }}>Mensaje</Typography>
                  <Typography sx={{ fontSize: 14, color: ELIO.text, whiteSpace: "pre-wrap" }}>{sel.mensaje}</Typography>
                </Box>
              )}
              <Button variant="outlined" startIcon={<DownloadIcon />} onClick={() => descargar(sel)} sx={{ justifySelf: "start", textTransform: "none", fontWeight: 600, borderRadius: "999px" }}>
                Descargar CV {sel.cv_tamano ? `(${(sel.cv_tamano / 1024 / 1024).toFixed(1)} MB)` : ""}
              </Button>
              <TextField select label="Estado" value={sel.estado} onChange={(e) => setSel({ ...sel, estado: e.target.value })}>
                {Object.entries(ESTADOS).map(([k, v]) => <MenuItem key={k} value={k}>{v.label}</MenuItem>)}
              </TextField>
              <TextField label="Nota interna" multiline minRows={3} value={sel.nota_interna || ""} onChange={(e) => setSel({ ...sel, nota_interna: e.target.value })}
                inputProps={{ maxLength: 2000 }} helperText="Solo la ve el equipo en este panel" />
            </Box>
            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", px: 3, py: 2, borderTop: `1px solid ${ELIO.line}` }}>
              <Button onClick={() => setSel(null)} disabled={guardando} sx={{ textTransform: "none", fontWeight: 600, color: ELIO.muted }}>Cerrar</Button>
              <Button variant="contained" disableElevation onClick={guardar} disabled={guardando}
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
