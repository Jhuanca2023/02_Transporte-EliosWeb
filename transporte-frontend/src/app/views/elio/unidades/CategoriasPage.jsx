import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Button, CircularProgress, Drawer, FormControlLabel, IconButton, Switch, TextField, Tooltip, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import CloseIcon from "@mui/icons-material/Close";
import UpIcon from "@mui/icons-material/ArrowUpward";
import DownIcon from "@mui/icons-material/ArrowDownward";
import UploadIcon from "@mui/icons-material/FileUploadOutlined";
import PhotoIcon from "@mui/icons-material/PhotoOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

import { categoriaEliminar, categoriaGuardar, categoriasListar, categoriasOrdenar, unidadSubirImagen } from "app/api/elio_unidades.api";
import { confirmAction, handleErrorMessages, toastSuccess } from "app/components/notify-messages";
import { ELIO } from "../canvas/elioTheme";
import { BolsaHeader, EmptyState, PageShell } from "../bolsa/bolsaUi";
import { WEB, botonPrincipal, imgUrl } from "./unidadesUi";

const VACIA = { id_categoria: null, nombre: "", descripcion: "", imagen: "", visible: "S" };

export default function CategoriasPage() {
  const navigate = useNavigate();
  const [lista, setLista] = useState(null);
  const [form, setForm] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const archivo = useRef(null);

  const cargar = () => categoriasListar().then(setLista).catch((e) => { setLista([]); handleErrorMessages("No se pudo cargar", e); });
  useEffect(() => { cargar(); }, []);

  const guardar = async (datos = form) => {
    setGuardando(true);
    try {
      const r = await categoriaGuardar(datos);
      toastSuccess(r.message || "Categoría guardada");
      setForm(null);
      cargar();
    } catch (e) {
      handleErrorMessages("No se pudo guardar", e);
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (c) => {
    const r = await confirmAction(`¿Eliminar la categoría “${c.nombre}”?`, "Sí, eliminar", "Cancelar");
    if (!r?.isConfirmed) return;
    try {
      await categoriaEliminar(c.id_categoria);
      toastSuccess("Categoría eliminada");
      cargar();
    } catch (e) {
      handleErrorMessages("No se pudo eliminar", e);
    }
  };

  const mover = async (i, d) => {
    const l = [...lista];
    [l[i], l[i + d]] = [l[i + d], l[i]];
    setLista(l);
    try {
      await categoriasOrdenar(l.map((c) => c.id_categoria));
    } catch (e) {
      handleErrorMessages("No se pudo ordenar", e);
      cargar();
    }
  };

  const subir = async (f) => {
    if (!f) return;
    setSubiendo(true);
    try {
      const r = await unidadSubirImagen(f);
      setForm((x) => ({ ...x, imagen: r.src }));
    } catch (e) {
      handleErrorMessages("No se pudo subir la imagen", e);
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <PageShell>
      <BolsaHeader
        eyebrow="Venta de unidades"
        title="Categorías"
        sub="Agrupan las unidades y se muestran con su foto al inicio de la página Venta de unidades. El orden de esta lista es el de la web."
        actions={(
          <>
            <Button variant="text" startIcon={<OpenInNewIcon />} href={`${WEB}/venta-de-unidades#categorias`} target="_blank" rel="noopener" sx={{ textTransform: "none", fontWeight: 600, color: ELIO.text }}>Ver en la web</Button>
            <Button variant="contained" disableElevation startIcon={<AddIcon />} onClick={() => setForm({ ...VACIA })} sx={botonPrincipal}>Nueva categoría</Button>
          </>
        )}
      />

      {!lista ? (
        <Box sx={{ py: 8, textAlign: "center" }}><CircularProgress size={26} /></Box>
      ) : !lista.length ? (
        <EmptyState title="Aún no hay categorías" text="Cree una para empezar a cargar unidades." action={<Button startIcon={<AddIcon />} onClick={() => setForm({ ...VACIA })}>Nueva categoría</Button>} />
      ) : (
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)", lg: "repeat(4, 1fr)" } }}>
          {lista.map((c, i) => (
            <Box key={c.id_categoria} sx={{ borderRadius: "16px", overflow: "hidden", background: "#fff", border: `1px solid ${ELIO.line}`, opacity: c.visible === "S" ? 1 : 0.65 }}>
              <Box onClick={() => setForm({ ...VACIA, ...c, descripcion: c.descripcion || "", imagen: c.imagen || "" })}
                sx={{ position: "relative", aspectRatio: "4 / 5", maxHeight: 260, width: "100%", cursor: "pointer", background: ELIO.blue600, color: "#fff", display: "grid", alignItems: "end", isolation: "isolate", overflow: "hidden" }}>
                {c.imagen ? <Box component="img" src={imgUrl(c.imagen)} alt="" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: -2 }} />
                  : <PhotoIcon sx={{ position: "absolute", inset: 0, m: "auto", fontSize: 48, opacity: 0.4 }} />}
                <Box sx={{ position: "absolute", inset: 0, zIndex: -1, background: "linear-gradient(0deg, rgba(0,52,88,.9) 0%, rgba(0,62,104,0) 65%)" }} />
                <Box sx={{ p: 2 }}>
                  <Typography sx={{ fontFamily: ELIO.display, fontWeight: 700, fontSize: 26, lineHeight: 1 }}>{c.nombre}</Typography>
                  <Typography sx={{ fontSize: 13, opacity: 0.88, mt: 0.5 }}>{c.unidades} {c.unidades === 1 ? "unidad" : "unidades"}{c.visible !== "S" ? " · oculta" : ""}</Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", px: 1, py: 0.5 }}>
                <Tooltip title="Subir"><span><IconButton size="small" disabled={i === 0} onClick={() => mover(i, -1)} aria-label="Subir"><UpIcon fontSize="small" /></IconButton></span></Tooltip>
                <Tooltip title="Bajar"><span><IconButton size="small" disabled={i === lista.length - 1} onClick={() => mover(i, 1)} aria-label="Bajar"><DownIcon fontSize="small" /></IconButton></span></Tooltip>
                <Box sx={{ flex: 1 }} />
                <Button size="small" onClick={() => navigate(`/unidades/lista?categoria=${c.id_categoria}`)} sx={{ textTransform: "none", fontWeight: 600, color: ELIO.text }}>Ver unidades</Button>
                <Tooltip title="Editar"><IconButton size="small" onClick={() => setForm({ ...VACIA, ...c, descripcion: c.descripcion || "", imagen: c.imagen || "" })} sx={{ color: ELIO.blue }}><EditIcon fontSize="small" /></IconButton></Tooltip>
                <Tooltip title={c.unidades ? "Tiene unidades: cámbielas de categoría primero" : "Eliminar"}>
                  <span><IconButton size="small" disabled={c.unidades > 0} onClick={() => eliminar(c)} sx={{ color: ELIO.muted, "&:hover": { color: ELIO.red } }}><DeleteIcon fontSize="small" /></IconButton></span>
                </Tooltip>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      <Drawer anchor="right" open={!!form} onClose={() => !guardando && setForm(null)} PaperProps={{ sx: { width: { xs: "100%", sm: 440 } } }}>
        {form && (
          <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <Box sx={{ display: "flex", alignItems: "center", px: 3, py: 2, borderBottom: `1px solid ${ELIO.line}` }}>
              <Typography sx={{ flex: 1, fontFamily: ELIO.display, fontWeight: 700, fontSize: 24, textTransform: "uppercase", color: ELIO.ink }}>
                {form.id_categoria ? "Editar categoría" : "Nueva categoría"}
              </Typography>
              <IconButton aria-label="Cerrar" onClick={() => setForm(null)}><CloseIcon /></IconButton>
            </Box>
            <Box sx={{ flex: 1, overflowY: "auto", px: 3, py: 2.5, display: "grid", gap: 2, alignContent: "start" }}>
              <Box component="button" type="button" onClick={() => archivo.current?.click()}
                sx={{ position: "relative", aspectRatio: "16 / 10", borderRadius: "14px", overflow: "hidden", border: form.imagen ? 0 : `1.5px dashed ${ELIO.blue400}`, background: form.imagen ? "#000" : "rgba(0,98,160,.04)",
                  color: ELIO.blue, cursor: "pointer", display: "grid", placeContent: "center", justifyItems: "center", gap: 0.5, font: "inherit", fontWeight: 600, p: 0 }}>
                {form.imagen && <Box component="img" src={imgUrl(form.imagen)} alt="" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }} />}
                <Box sx={{ position: "relative", display: "grid", justifyItems: "center", gap: 0.5, color: form.imagen ? "#fff" : ELIO.blue, textShadow: form.imagen ? "0 1px 4px rgba(0,0,0,.6)" : "none" }}>
                  {subiendo ? <CircularProgress size={22} sx={{ color: "inherit" }} /> : <UploadIcon />}
                  {form.imagen ? "Cambiar foto" : "Subir foto de la categoría"}
                </Box>
              </Box>
              <input ref={archivo} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { subir(e.target.files?.[0]); e.target.value = ""; }} />
              <Typography sx={{ fontSize: 12.5, color: ELIO.muted, mt: -1 }}>Use una foto horizontal o vertical con la unidad al centro: se recorta en formato vertical.</Typography>
              <TextField label="Nombre" required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} inputProps={{ maxLength: 80 }} placeholder="Cisternas" />
              <TextField label="Descripción (opcional)" multiline minRows={2} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} inputProps={{ maxLength: 200 }}
                helperText={`${form.descripcion.length}/200`} />
              <FormControlLabel control={<Switch checked={form.visible === "S"} onChange={(e) => setForm({ ...form, visible: e.target.checked ? "S" : "N" })} />} label="Visible en la web" />
            </Box>
            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", px: 3, py: 2, borderTop: `1px solid ${ELIO.line}` }}>
              <Button onClick={() => setForm(null)} disabled={guardando} sx={{ textTransform: "none", fontWeight: 600, color: ELIO.muted }}>Cancelar</Button>
              <Button variant="contained" disableElevation onClick={() => guardar()} disabled={guardando || subiendo || form.nombre.trim().length < 2} sx={botonPrincipal}>
                {guardando ? "Guardando…" : "Guardar"}
              </Button>
            </Box>
          </Box>
        )}
      </Drawer>
    </PageShell>
  );
}
