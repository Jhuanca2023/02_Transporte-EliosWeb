import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box, Button, CircularProgress, FormControlLabel, IconButton, InputAdornment, MenuItem, Switch, TextField, ToggleButton, ToggleButtonGroup, Tooltip, Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import UploadIcon from "@mui/icons-material/FileUploadOutlined";
import LeftIcon from "@mui/icons-material/ChevronLeft";
import RightIcon from "@mui/icons-material/ChevronRight";
import StarIcon from "@mui/icons-material/StarOutline";
import RefreshIcon from "@mui/icons-material/Refresh";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

import { categoriasListar, unidadGuardar, unidadObtener, unidadSubirImagen, unidadVistaPrevia } from "app/api/elio_unidades.api";
import { handleErrorMessages, toastSuccess } from "app/components/notify-messages";
import { ELIO } from "../canvas/elioTheme";
import { CONDICIONES, ESTADOS, botonPrincipal, imgUrl } from "./unidadesUi";

const VACIA = {
  id_unidad: null, id_categoria: "", codigo: "", titulo: "", marca: "", modelo: "", anio: "", kilometraje: "",
  condicion: "usado", estado: "disponible", precio: "", moneda: "USD", ubicacion: "", resumen: "", descripcion: "",
  caracteristicas: [], imagenes: [], destacado: "N", visible: "S",
};
const SUGERIDAS = ["Motor", "Potencia", "Transmisión", "Configuración", "Capacidad", "Combustible", "Color"];
const nuevaClave = () => (window.crypto?.randomUUID ? window.crypto.randomUUID()
  : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (Math.random() * 16) >> (c / 4)).toString(16)));

function Bloque({ titulo, children, sub }) {
  return (
    <Box component="section" sx={{ display: "grid", gap: 1.75, p: 2.25, borderRadius: "14px", background: "#fff", border: `1px solid ${ELIO.line}` }}>
      <Box>
        <Typography component="h2" sx={{ fontFamily: ELIO.display, fontWeight: 700, fontSize: 19, textTransform: "uppercase", color: ELIO.ink, lineHeight: 1 }}>{titulo}</Typography>
        {sub && <Typography sx={{ fontSize: 13, color: ELIO.muted, mt: 0.5 }}>{sub}</Typography>}
      </Box>
      {children}
    </Box>
  );
}

const dos = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 };

export default function UnidadEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(id ? null : { ...VACIA });
  const [categorias, setCategorias] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState(0);
  const [subiendoPrincipal, setSubiendoPrincipal] = useState(false);
  const archivoPrincipal = useRef(null);
  const [errores, setErrores] = useState({});
  const [cambios, setCambios] = useState(false);
  const [vista, setVista] = useState({ url: "", cargando: true, error: false });
  const clave = useMemo(nuevaClave, []);
  const archivo = useRef(null);
  const pedido = useRef(0);

  useEffect(() => {
    categoriasListar().then((c) => {
      setCategorias(c);
      if (!id && c.length) setForm((f) => (f.id_categoria ? f : { ...f, id_categoria: c[0].id_categoria }));
    }).catch(() => {});
  }, [id]);

  useEffect(() => {
    if (!id) return;
    unidadObtener(id).then((u) => setForm({
      ...VACIA, ...u,
      anio: u.anio ?? "", kilometraje: u.kilometraje ?? "", precio: u.precio ? String(Number(u.precio)) : "",
      marca: u.marca || "", modelo: u.modelo || "", ubicacion: u.ubicacion || "", resumen: u.resumen || "", descripcion: u.descripcion || "",
    })).catch((e) => { handleErrorMessages("No se pudo abrir la unidad", e); navigate("/unidades/lista"); });
  }, [id, navigate]);

  /* Vista previa: la ficha real con los datos sin guardar (se actualiza al dejar de escribir) */
  useEffect(() => {
    if (!form) return undefined;
    const n = ++pedido.current;
    setVista((v) => ({ ...v, cargando: true }));
    const t = setTimeout(() => {
      unidadVistaPrevia({ ...datos(form), clave })
        // La URL está firmada: no se le agrega nada (cambiaría la firma → 403). La recarga la fuerza la key del iframe.
        .then((r) => n === pedido.current && setVista({ url: r.url, n, cargando: false, error: false }))
        .catch(() => n === pedido.current && setVista((v) => ({ ...v, cargando: false, error: true })));
    }, 700);
    return () => clearTimeout(t);
  }, [form, clave]);

  useEffect(() => {
    if (!cambios) return undefined;
    const aviso = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", aviso);
    return () => window.removeEventListener("beforeunload", aviso);
  }, [cambios]);

  if (!form) return <Box sx={{ py: 10, textAlign: "center" }}><CircularProgress size={26} /></Box>;

  const poner = (cambio) => { setForm((f) => ({ ...f, ...cambio })); setCambios(true); setErrores((e) => { const c = { ...e }; Object.keys(cambio).forEach((k) => delete c[k]); return c; }); };
  const set = (k) => (e) => poner({ [k]: e.target.value });
  const err = (k) => (errores[k] ? { error: true, helperText: errores[k] } : {});

  /* imagenes[0] es la foto principal (portada); el resto, las adicionales del carrusel */
  const principal = form.imagenes[0] || null;
  const adicionales = form.imagenes.slice(1);

  const subir = async (files) => {
    const lista = Array.from(files || []).slice(0, 15 - form.imagenes.length);
    if (!lista.length) return;
    setSubiendo((s) => s + lista.length);
    for (const f of lista) {
      try {
        const r = await unidadSubirImagen(f);
        setForm((x) => ({ ...x, imagenes: [...x.imagenes, { src: r.src, alt: "" }].slice(0, 15) }));
        setCambios(true);
      } catch (e) {
        handleErrorMessages(`No se pudo subir ${f.name}`, e);
      } finally {
        setSubiendo((s) => s - 1);
      }
    }
  };
  const subirPrincipal = async (f) => {
    if (!f) return;
    setSubiendoPrincipal(true);
    try {
      const r = await unidadSubirImagen(f);
      setForm((x) => ({ ...x, imagenes: [{ src: r.src, alt: "" }, ...x.imagenes.slice(1)] }));
      setCambios(true);
    } catch (e) {
      handleErrorMessages(`No se pudo subir ${f.name}`, e);
    } finally {
      setSubiendoPrincipal(false);
    }
  };
  /* i: índice dentro de form.imagenes (las adicionales empiezan en 1) */
  const moverFoto = (i, d) => {
    const im = [...form.imagenes];
    [im[i], im[i + d]] = [im[i + d], im[i]];
    poner({ imagenes: im });
  };
  const hacerPrincipal = (i) => {
    const im = [...form.imagenes];
    [im[0], im[i]] = [im[i], im[0]];
    poner({ imagenes: im });
  };
  // Al quitar la principal, la primera adicional pasa a ser la principal
  const quitarFoto = (i) => poner({ imagenes: form.imagenes.filter((_, j) => j !== i) });
  const setCar = (i, k, v) => poner({ caracteristicas: form.caracteristicas.map((c, j) => (j === i ? { ...c, [k]: v } : c)) });

  const guardar = async () => {
    setGuardando(true);
    try {
      const r = await unidadGuardar(datos(form));
      toastSuccess(r.message || "Unidad guardada");
      setCambios(false);
      setErrores({});
      if (!form.id_unidad) navigate(`/unidades/editar/${r.result.id_unidad}`, { replace: true });
      else setForm((f) => ({ ...f, codigo: r.result.codigo, es_ejemplo: "N", web_url: r.result.web_url }));
    } catch (e) {
      const ev = e?.response?.data?.errors;
      if (ev) setErrores(Object.fromEntries(Object.entries(ev).map(([k, v]) => [k.split(".")[0], v[0]])));
      handleErrorMessages("No se pudo guardar", e);
    } finally {
      setGuardando(false);
    }
  };

  const salir = () => {
    if (cambios && !window.confirm("Hay cambios sin guardar. ¿Salir de todos modos?")) return;
    navigate("/unidades/lista");
  };

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(420px, 480px) 1fr" }, height: { lg: "calc(100vh - 64px)" }, background: ELIO.soft, fontFamily: "Barlow, system-ui, sans-serif" }}>
      {/* ───────── Formulario ───────── */}
      <Box sx={{ display: "flex", flexDirection: "column", minHeight: 0, borderRight: { lg: `1px solid ${ELIO.line}` } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 2, py: 1.5, background: "#fff", borderBottom: `1px solid ${ELIO.line}` }}>
          <IconButton aria-label="Volver al listado" onClick={salir}><ArrowBackIcon /></IconButton>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: 12, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase", color: ELIO.blue }}>
              {form.id_unidad ? `Editar unidad · ${form.codigo}` : "Nueva unidad"}
            </Typography>
            <Typography noWrap sx={{ fontFamily: ELIO.display, fontWeight: 700, fontSize: 22, color: ELIO.ink, lineHeight: 1.1 }}>{form.titulo || "Sin nombre"}</Typography>
          </Box>
          <Button variant="contained" disableElevation onClick={guardar} disabled={guardando || subiendo > 0} sx={botonPrincipal}>
            {guardando ? "Guardando…" : cambios || !form.id_unidad ? "Guardar" : "Guardado"}
          </Button>
        </Box>

        <Box sx={{ flex: 1, overflowY: "auto", p: 2, display: "grid", gap: 2, alignContent: "start" }}>
          {form.es_ejemplo === "S" && (
            <Box sx={{ p: 1.5, borderRadius: "12px", background: "rgba(242,183,5,.12)", border: "1px solid rgba(242,183,5,.4)", color: "#6b5200", fontSize: 13.5 }}>
              Es una unidad de ejemplo. Al guardar con sus datos reales deja de mostrar la etiqueta “Ejemplo”.
            </Box>
          )}

          <Bloque titulo="Datos principales">
            <TextField label="Nombre de la unidad" required value={form.titulo} onChange={set("titulo")} inputProps={{ maxLength: 150 }} placeholder="Tractocamión Volvo FH 460" {...err("titulo")} />
            <Box sx={dos}>
              <TextField select label="Categoría" required value={form.id_categoria} onChange={set("id_categoria")} {...err("id_categoria")}>
                {categorias.map((c) => <MenuItem key={c.id_categoria} value={c.id_categoria}>{c.nombre}</MenuItem>)}
              </TextField>
              <TextField label="Código" value={form.codigo} onChange={(e) => poner({ codigo: e.target.value.toUpperCase() })} inputProps={{ maxLength: 40 }} helperText={form.id_unidad ? " " : "Vacío: se asigna solo"} />
            </Box>
            <Box sx={dos}>
              <TextField label="Marca" value={form.marca} onChange={set("marca")} inputProps={{ maxLength: 60 }} placeholder="Volvo" />
              <TextField label="Modelo" value={form.modelo} onChange={set("modelo")} inputProps={{ maxLength: 80 }} placeholder="FH 460" />
            </Box>
            <Box sx={dos}>
              <TextField label="Año" type="number" value={form.anio} onChange={set("anio")} inputProps={{ min: 1950, max: new Date().getFullYear() + 2 }} {...err("anio")} />
              <TextField label="Kilometraje" type="number" value={form.kilometraje} onChange={set("kilometraje")} inputProps={{ min: 0 }} InputProps={{ endAdornment: <InputAdornment position="end">km</InputAdornment> }} {...err("kilometraje")} />
            </Box>
            <Box sx={dos}>
              <TextField select label="Condición" value={form.condicion} onChange={set("condicion")}>
                {Object.entries(CONDICIONES).map(([k, v]) => <MenuItem key={k} value={k}>{v}</MenuItem>)}
              </TextField>
              <TextField label="Ubicación" value={form.ubicacion} onChange={set("ubicacion")} inputProps={{ maxLength: 100 }} placeholder="Arequipa" />
            </Box>
          </Bloque>

          <Bloque titulo="Precio y estado" sub="Sin precio, la web muestra “Precio a consultar”. Una unidad vendida sigue visible, pero no recibe solicitudes.">
            <Box sx={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: 1.5 }}>
              <TextField select label="Moneda" value={form.moneda} onChange={set("moneda")}>
                <MenuItem value="USD">US$</MenuItem>
                <MenuItem value="PEN">S/</MenuItem>
              </TextField>
              <TextField label="Precio (opcional)" type="number" value={form.precio} onChange={set("precio")} inputProps={{ min: 0 }} {...err("precio")} />
            </Box>
            <ToggleButtonGroup exclusive fullWidth value={form.estado} onChange={(_, v) => v && poner({ estado: v })} size="small">
              {Object.entries(ESTADOS).map(([k, e]) => (
                <ToggleButton key={k} value={k} sx={{ textTransform: "none", fontWeight: 600, gap: 0.75, "&.Mui-selected": { color: e.color, background: e.bg } }}>
                  <Box component="span" sx={{ width: 8, height: 8, borderRadius: "50%", background: e.dot }} />{e.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Bloque>

          <Bloque titulo="Foto principal" sub="Es la portada: aparece en la tarjeta del catálogo y primero en el carrusel de la ficha. JPG, PNG o WebP; se optimiza al subir.">
            <Box onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); subirPrincipal(e.dataTransfer.files?.[0]); }}
              sx={{ position: "relative", aspectRatio: "16 / 10", borderRadius: "12px", overflow: "hidden", background: principal ? "#000" : "rgba(0,98,160,.04)",
                border: principal ? 0 : `1.5px dashed ${ELIO.blue400}` }}>
              {principal && <Box component="img" src={imgUrl(principal.src)} alt="Foto principal" sx={{ width: "100%", height: "100%", objectFit: "cover" }} />}
              {subiendoPrincipal && <Box sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "rgba(255,255,255,.6)" }}><CircularProgress size={26} /></Box>}
              {principal ? (
                <Box sx={{ position: "absolute", inset: "auto 0 0 0", display: "flex", gap: 1, justifyContent: "flex-end", p: 1, background: "linear-gradient(0deg, rgba(13,44,71,.8), transparent)" }}>
                  <Button size="small" startIcon={<UploadIcon />} onClick={() => archivoPrincipal.current?.click()} disabled={subiendoPrincipal}
                    sx={{ textTransform: "none", fontWeight: 600, color: "#fff", background: "rgba(255,255,255,.16)", borderRadius: "999px", px: 1.5, "&:hover": { background: "rgba(255,255,255,.28)" } }}>Cambiar</Button>
                  <Button size="small" startIcon={<CloseIcon />} onClick={() => quitarFoto(0)}
                    sx={{ textTransform: "none", fontWeight: 600, color: "#fff", background: "rgba(255,255,255,.16)", borderRadius: "999px", px: 1.5, "&:hover": { background: "rgba(201,41,42,.85)" } }}>Quitar</Button>
                </Box>
              ) : (
                <Box component="button" type="button" onClick={() => archivoPrincipal.current?.click()} disabled={subiendoPrincipal}
                  sx={{ position: "absolute", inset: 0, border: 0, background: "transparent", color: ELIO.blue, cursor: "pointer", font: "inherit", fontWeight: 600,
                    display: "grid", placeContent: "center", justifyItems: "center", gap: 0.5, "&:hover": { background: "rgba(0,98,160,.06)" } }}>
                  <UploadIcon sx={{ fontSize: 30 }} />Subir foto principal
                  <Box component="span" sx={{ fontSize: 12.5, fontWeight: 400, color: ELIO.muted }}>o arrástrela aquí</Box>
                </Box>
              )}
            </Box>
            <input ref={archivoPrincipal} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { subirPrincipal(e.target.files?.[0]); e.target.value = ""; }} />
          </Bloque>

          <Bloque titulo={`Fotos adicionales (${adicionales.length}/14)`} sub="Completan el carrusel de la ficha, en este orden. Puede subir varias a la vez.">
            {!principal && <Typography sx={{ fontSize: 13, color: ELIO.muted }}>Primero suba la foto principal.</Typography>}
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1 }}>
              {adicionales.map((im, k) => {
                const i = k + 1;
                return (
                  <Box key={`${im.src}-${i}`} sx={{ position: "relative", aspectRatio: "4 / 3", borderRadius: "10px", overflow: "hidden", background: ELIO.soft2,
                    "&:hover .acciones, &:focus-within .acciones": { opacity: 1 } }}>
                    <Box component="img" src={imgUrl(im.src)} alt={im.alt || `Foto adicional ${k + 1}`} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <Box sx={{ position: "absolute", left: 6, top: 6, minWidth: 20, px: 0.5, borderRadius: "6px", fontSize: 11, fontWeight: 600, textAlign: "center", background: "rgba(13,44,71,.78)", color: "#fff" }}>{k + 1}</Box>
                    <Tooltip title="Usar como foto principal">
                      <IconButton className="acciones" size="small" aria-label="Usar como foto principal" onClick={() => hacerPrincipal(i)}
                        sx={{ position: "absolute", right: 4, top: 4, color: "#fff", background: "rgba(13,44,71,.6)", opacity: 0, transition: "opacity .15s", "&:hover": { background: ELIO.blue } }}>
                        <StarIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Box className="acciones" sx={{ position: "absolute", inset: "auto 0 0 0", display: "flex", justifyContent: "space-between", p: 0.5, background: "linear-gradient(0deg, rgba(13,44,71,.75), transparent)", opacity: 0, transition: "opacity .15s" }}>
                      <Box>
                        <IconButton size="small" aria-label="Mover antes" disabled={i === 1} onClick={() => moverFoto(i, -1)} sx={{ color: "#fff" }}><LeftIcon fontSize="small" /></IconButton>
                        <IconButton size="small" aria-label="Mover después" disabled={i === form.imagenes.length - 1} onClick={() => moverFoto(i, 1)} sx={{ color: "#fff" }}><RightIcon fontSize="small" /></IconButton>
                      </Box>
                      <IconButton size="small" aria-label="Quitar foto" onClick={() => quitarFoto(i)} sx={{ color: "#fff" }}><CloseIcon fontSize="small" /></IconButton>
                    </Box>
                  </Box>
                );
              })}
              {Array.from({ length: subiendo }).map((_, i) => (
                <Box key={`s${i}`} sx={{ aspectRatio: "4 / 3", borderRadius: "10px", background: ELIO.soft2, display: "grid", placeItems: "center" }}><CircularProgress size={20} /></Box>
              ))}
              {principal && form.imagenes.length + subiendo < 15 && (
                <Box component="button" type="button" onClick={() => archivo.current?.click()}
                  onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); subir(e.dataTransfer.files); }}
                  sx={{ aspectRatio: "4 / 3", borderRadius: "10px", border: `1.5px dashed ${ELIO.blue400}`, background: "rgba(0,98,160,.04)", color: ELIO.blue, cursor: "pointer",
                    display: "grid", placeContent: "center", justifyItems: "center", gap: 0.25, font: "inherit", fontSize: 12.5, fontWeight: 600, "&:hover": { background: "rgba(0,98,160,.09)" } }}>
                  <AddIcon />Agregar fotos
                </Box>
              )}
            </Box>
            <input ref={archivo} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { subir(e.target.files); e.target.value = ""; }} />
          </Bloque>

          <Bloque titulo="Características" sub="Datos técnicos de la ficha. Deje el nombre vacío para mostrarlo como equipamiento (✓).">
            {form.caracteristicas.map((c, i) => (
              <Box key={i} sx={{ display: "grid", gridTemplateColumns: "1fr 1.3fr auto", gap: 1, alignItems: "center" }}>
                <TextField size="small" placeholder="Nombre" value={c.nombre} onChange={(e) => setCar(i, "nombre", e.target.value)} inputProps={{ maxLength: 60, "aria-label": `Nombre de la característica ${i + 1}` }} />
                <TextField size="small" placeholder="Valor" value={c.valor} onChange={(e) => setCar(i, "valor", e.target.value)} inputProps={{ maxLength: 120, "aria-label": `Valor de la característica ${i + 1}` }} />
                <IconButton size="small" aria-label="Quitar característica" onClick={() => poner({ caracteristicas: form.caracteristicas.filter((_, j) => j !== i) })}><CloseIcon fontSize="small" /></IconButton>
              </Box>
            ))}
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
              <Button size="small" startIcon={<AddIcon />} onClick={() => poner({ caracteristicas: [...form.caracteristicas, { nombre: "", valor: "" }] })} disabled={form.caracteristicas.length >= 40}
                sx={{ textTransform: "none", fontWeight: 600, borderRadius: "999px" }}>Agregar</Button>
              {SUGERIDAS.filter((s) => !form.caracteristicas.some((c) => c.nombre === s)).slice(0, 5).map((s) => (
                <Button key={s} size="small" onClick={() => poner({ caracteristicas: [...form.caracteristicas, { nombre: s, valor: "" }] })}
                  sx={{ textTransform: "none", borderRadius: "999px", color: ELIO.text, background: ELIO.soft2, px: 1.25 }}>+ {s}</Button>
              ))}
            </Box>
          </Bloque>

          <Bloque titulo="Textos">
            <TextField label="Resumen" multiline minRows={2} value={form.resumen} onChange={set("resumen")} inputProps={{ maxLength: 300 }} helperText={`${form.resumen.length}/300 · Aparece bajo el nombre en la ficha`} />
            <TextField label="Descripción" multiline minRows={4} value={form.descripcion} onChange={set("descripcion")} inputProps={{ maxLength: 5000 }} helperText="Historial, mantenimiento, documentos al día…" />
          </Bloque>

          <Bloque titulo="Publicación">
            <FormControlLabel control={<Switch checked={form.visible === "S"} onChange={(e) => poner({ visible: e.target.checked ? "S" : "N" })} />} label="Visible en la web" />
            <FormControlLabel control={<Switch checked={form.destacado === "S"} onChange={(e) => poner({ destacado: e.target.checked ? "S" : "N" })} />} label="Destacada (aparece primero en el catálogo)" />
          </Bloque>
        </Box>
      </Box>

      {/* ───────── Vista previa (la ficha real) ───────── */}
      <Box sx={{ display: { xs: "none", lg: "flex" }, flexDirection: "column", minHeight: 0 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 2, py: 1.25, borderBottom: `1px solid ${ELIO.line}`, background: "#fff" }}>
          <Typography sx={{ fontWeight: 600, color: ELIO.ink, fontSize: 14 }}>Vista previa</Typography>
          <Typography sx={{ fontSize: 12.5, color: ELIO.muted, flex: 1 }}>{vista.error ? "Complete el nombre y la categoría para verla." : vista.cargando ? "Actualizando…" : "Así se verá la ficha en la web"}</Typography>
          <Tooltip title="Recargar"><IconButton onClick={() => setForm((f) => ({ ...f }))}><RefreshIcon fontSize="small" /></IconButton></Tooltip>
          {form.web_url && form.id_unidad && form.visible === "S" && !cambios && (
            <Tooltip title="Abrir la ficha publicada"><IconButton href={form.web_url} target="_blank" rel="noopener"><OpenInNewIcon fontSize="small" /></IconButton></Tooltip>
          )}
        </Box>
        <Box sx={{ flex: 1, minHeight: 0, p: 2, display: "flex", justifyContent: "center", background: "#e8ebef" }}>
          {vista.url ? (
            <Box component="iframe" key={vista.n} title="Vista previa de la ficha" src={vista.url}
              sx={{ width: "100%", height: "100%", border: 0, borderRadius: "12px", background: "#fff", boxShadow: "0 10px 30px -12px rgba(13,44,71,.35)" }} />
          ) : <Box sx={{ alignSelf: "center" }}><CircularProgress size={26} /></Box>}
        </Box>
      </Box>
    </Box>
  );
}

/** Lo que se envía al backend: números vacíos como null */
function datos(f) {
  const num = (v) => (v === "" || v == null ? null : Number(v));
  return {
    id_unidad: f.id_unidad || null, id_categoria: f.id_categoria || null, codigo: f.codigo || null, titulo: f.titulo,
    marca: f.marca, modelo: f.modelo, anio: num(f.anio), kilometraje: num(f.kilometraje), condicion: f.condicion, estado: f.estado,
    precio: num(f.precio), moneda: f.moneda, ubicacion: f.ubicacion, resumen: f.resumen, descripcion: f.descripcion,
    // Con nombre y sin valor se publica como equipamiento (✓ Nombre)
    caracteristicas: f.caracteristicas.filter((c) => (c.valor || "").trim() || (c.nombre || "").trim())
      .map((c) => ((c.valor || "").trim() ? { nombre: (c.nombre || "").trim(), valor: c.valor.trim() } : { nombre: "", valor: c.nombre.trim() })),
    imagenes: f.imagenes.map((i) => ({ src: i.src, alt: i.alt || "" })), destacado: f.destacado, visible: f.visible,
  };
}
