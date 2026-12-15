import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Box, Button, CircularProgress, IconButton, InputAdornment, ListItemIcon, Menu, MenuItem, Switch, TextField, Tooltip, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/EditOutlined";
import MoreIcon from "@mui/icons-material/MoreVert";
import CopyIcon from "@mui/icons-material/ContentCopyOutlined";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import MailIcon from "@mui/icons-material/MailOutline";
import PhotoIcon from "@mui/icons-material/PhotoOutlined";
import CategoryIcon from "@mui/icons-material/CategoryOutlined";

import { categoriasListar, unidadCambiar, unidadDuplicar, unidadEliminar, unidadesListar } from "app/api/elio_unidades.api";
import { confirmAction, handleErrorMessages, toastSuccess } from "app/components/notify-messages";
import { ELIO } from "../canvas/elioTheme";
import { BolsaHeader, EmptyState, PageShell } from "../bolsa/bolsaUi";
import { ESTADOS, CONDICIONES, EstadoChip, Paginador, WEB, botonPrincipal, imgUrl, precioTxt } from "./unidadesUi";

const POR_PAGINA = 12;
const PESTANAS = [["", "Todas", "todas"], ["disponible", "Disponibles", "disponible"], ["reservada", "Reservadas", "reservada"], ["vendida", "Vendidas", "vendida"]];

export default function UnidadesPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const estado = params.get("estado") || "";
  const idCategoria = params.get("categoria") || "";
  const q = params.get("q") || "";

  const [texto, setTexto] = useState(q);
  const [data, setData] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [categorias, setCategorias] = useState([]);
  const [menu, setMenu] = useState(null);
  const pedido = useRef(0);

  const cambiar = useCallback((cambios) => {
    const p = new URLSearchParams(params);
    Object.entries(cambios).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    if (!("page" in cambios)) p.delete("page");
    setParams(p, { replace: true });
  }, [params, setParams]);

  const cargar = useCallback(() => {
    const n = ++pedido.current;
    setCargando(true);
    unidadesListar({ page, per_page: POR_PAGINA, q: q || undefined, estado: estado || undefined, id_categoria: idCategoria || undefined })
      .then((r) => {
        if (n !== pedido.current) return;
        if (r.page > r.last_page && r.last_page >= 1) { cambiar({ page: String(r.last_page) }); return; }
        setData(r);
      })
      .catch((e) => n === pedido.current && handleErrorMessages("No se pudo cargar", e))
      .finally(() => n === pedido.current && setCargando(false));
  }, [page, q, estado, idCategoria, cambiar]);

  useEffect(() => { cargar(); }, [cargar]);
  useEffect(() => { categoriasListar().then(setCategorias).catch(() => {}); }, []);
  useEffect(() => {
    if (texto === q) return undefined;
    const t = setTimeout(() => cambiar({ q: texto.trim() }), 350);
    return () => clearTimeout(t);
  }, [texto]); // eslint-disable-line react-hooks/exhaustive-deps

  const accion = async (fn, ok) => {
    try {
      const r = await fn();
      toastSuccess(r?.message || ok);
      cargar();
    } catch (e) {
      handleErrorMessages("No se pudo completar", e);
    }
  };

  const eliminar = async (u) => {
    const r = await confirmAction(`¿Eliminar “${u.titulo}”? Deja de verse en la web.`, "Sí, eliminar", "Cancelar");
    if (r?.isConfirmed) accion(() => unidadEliminar(u.id_unidad), "Unidad eliminada");
  };
  const duplicar = async (u) => {
    try {
      const r = await unidadDuplicar(u.id_unidad);
      toastSuccess(r.message);
      navigate(`/unidades/editar/${r.result.id_unidad}`);
    } catch (e) {
      handleErrorMessages("No se pudo duplicar", e);
    }
  };

  const items = data?.items || [];
  const ejemplos = items.filter((u) => u.es_ejemplo === "S").length;
  const filtrando = q || estado || idCategoria;

  return (
    <PageShell>
      <BolsaHeader
        eyebrow="Venta de unidades"
        title="Unidades en venta"
        sub="Cada unidad visible aparece en la página Venta de unidades con su ficha, fotos y el botón Solicitar información."
        actions={(
          <>
            <Button variant="text" startIcon={<CategoryIcon />} onClick={() => navigate("/unidades/categorias")} sx={{ textTransform: "none", fontWeight: 600, color: ELIO.text }}>Categorías</Button>
            <Button variant="text" startIcon={<OpenInNewIcon />} href={`${WEB}/venta-de-unidades`} target="_blank" rel="noopener" sx={{ textTransform: "none", fontWeight: 600, color: ELIO.text }}>Ver en la web</Button>
            <Button variant="contained" disableElevation startIcon={<AddIcon />} onClick={() => navigate("/unidades/nueva")} sx={botonPrincipal}>Nueva unidad</Button>
          </>
        )}
      />

      {/* Pestañas por estado con su conteo */}
      <Box role="tablist" sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mb: 2 }}>
        {PESTANAS.map(([valor, label, clave]) => {
          const activa = estado === valor;
          return (
            <Button key={clave} role="tab" aria-selected={activa} onClick={() => cambiar({ estado: valor })}
              sx={{ borderRadius: "999px", textTransform: "none", fontWeight: 600, px: 2, color: activa ? "#fff" : ELIO.text, background: activa ? ELIO.ink : "#fff",
                border: `1px solid ${activa ? ELIO.ink : ELIO.line}`, "&:hover": { background: activa ? ELIO.ink : ELIO.soft } }}>
              {label}
              <Box component="span" sx={{ ml: 1, fontVariantNumeric: "tabular-nums", opacity: 0.7 }}>{data?.conteo?.[clave] ?? "–"}</Box>
            </Button>
          );
        })}
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 240px" }, gap: 1.5, mb: 2.5 }}>
        <TextField size="small" placeholder="Buscar por nombre, marca, modelo o código" value={texto} onChange={(e) => setTexto(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }} sx={{ background: "#fff" }} />
        <TextField size="small" select value={idCategoria} onChange={(e) => cambiar({ categoria: e.target.value })} sx={{ background: "#fff" }}
          SelectProps={{ displayEmpty: true }}>
          <MenuItem value="">Todas las categorías</MenuItem>
          {categorias.map((c) => <MenuItem key={c.id_categoria} value={String(c.id_categoria)}>{c.nombre}</MenuItem>)}
        </TextField>
      </Box>

      {ejemplos > 0 && (
        <Box sx={{ mb: 2, p: 1.5, borderRadius: "12px", background: "rgba(242,183,5,.12)", border: "1px solid rgba(242,183,5,.4)", color: "#6b5200", fontSize: 13.5 }}>
          En esta página hay {ejemplos} {ejemplos === 1 ? "unidad de ejemplo" : "unidades de ejemplo"}. Edítelas con datos reales o elimínelas: se muestran con la etiqueta “Ejemplo”.
        </Box>
      )}

      {!data ? (
        <Box sx={{ py: 8, textAlign: "center" }}><CircularProgress size={26} /></Box>
      ) : !items.length ? (
        filtrando
          ? <EmptyState title="Ninguna unidad coincide" text="Pruebe con otra búsqueda o quite los filtros." action={<Button onClick={() => { setTexto(""); setParams({}, { replace: true }); }}>Quitar filtros</Button>} />
          : <EmptyState title="Aún no hay unidades" text="Cree la primera para que aparezca en Venta de unidades." action={<Button startIcon={<AddIcon />} onClick={() => navigate("/unidades/nueva")}>Nueva unidad</Button>} />
      ) : (
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, opacity: cargando ? 0.55 : 1, transition: "opacity .2s" }}>
          {items.map((u) => {
            const foto = u.imagenes?.[0]?.src;
            return (
              <Box key={u.id_unidad} sx={{ display: "flex", flexDirection: "column", borderRadius: "16px", overflow: "hidden", background: "#fff", border: `1px solid ${ELIO.line}`,
                boxShadow: "0 1px 2px rgba(13,44,71,.06), 0 4px 12px -4px rgba(13,44,71,.08)", opacity: u.visible === "S" ? 1 : 0.72 }}>
                <Box onClick={() => navigate(`/unidades/editar/${u.id_unidad}`)} sx={{ position: "relative", aspectRatio: "16 / 10", background: ELIO.soft2, cursor: "pointer", display: "grid", placeItems: "center" }}>
                  {foto ? <Box component="img" src={imgUrl(foto)} alt="" loading="lazy" sx={{ width: "100%", height: "100%", objectFit: "cover", filter: u.estado === "vendida" ? "grayscale(.8)" : "none" }} />
                    : <PhotoIcon sx={{ fontSize: 40, color: ELIO.muted, opacity: 0.5 }} />}
                  <EstadoChip estado={u.estado} sx={{ position: "absolute", left: 12, top: 12, background: "#fff" }} />
                  <Box sx={{ position: "absolute", right: 12, top: 12, display: "flex", gap: 0.5 }}>
                    {u.es_ejemplo === "S" && <Box sx={{ px: 1, py: 0.25, borderRadius: "999px", fontSize: 11.5, fontWeight: 600, background: "rgba(13,44,71,.78)", color: "#fff" }}>Ejemplo</Box>}
                    {u.visible !== "S" && <Box sx={{ px: 1, py: 0.25, borderRadius: "999px", fontSize: 11.5, fontWeight: 600, background: ELIO.red, color: "#fff" }}>Oculta</Box>}
                  </Box>
                  {u.imagenes?.length > 1 && <Box sx={{ position: "absolute", right: 12, bottom: 12, px: 1, py: 0.25, borderRadius: "999px", fontSize: 11.5, background: "rgba(13,44,71,.78)", color: "#fff" }}>{u.imagenes.length} fotos</Box>}
                </Box>
                <Box sx={{ p: 2, display: "grid", gap: 0.5, flex: 1, alignContent: "start" }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, fontSize: 12.5, color: ELIO.muted }}>
                    <span>{u.categoria || "Sin categoría"}</span>
                    <Box component="span" sx={{ fontFamily: "'IBM Plex Mono', monospace", color: ELIO.blue }}>{u.codigo}</Box>
                  </Box>
                  <Typography sx={{ fontFamily: ELIO.display, fontWeight: 700, fontSize: 21, lineHeight: 1.1, color: ELIO.ink, overflowWrap: "anywhere" }}>{u.titulo}</Typography>
                  <Typography sx={{ fontSize: 13, color: ELIO.muted }}>
                    {[u.anio, u.kilometraje != null ? `${Number(u.kilometraje).toLocaleString("es-PE")} km` : null, CONDICIONES[u.condicion]].filter(Boolean).join(" · ")}
                  </Typography>
                  <Typography sx={{ fontWeight: 700, color: u.precio > 0 ? ELIO.blue : ELIO.muted, fontSize: u.precio > 0 ? 17 : 14, mt: 0.5 }}>{precioTxt(u)}</Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, px: 1.5, py: 1, borderTop: `1px solid ${ELIO.line}` }}>
                  <Tooltip title="Solicitudes recibidas por esta unidad">
                    <Button size="small" startIcon={<MailIcon sx={{ fontSize: "16px !important" }} />} onClick={() => navigate(`/unidades/solicitudes?q=${encodeURIComponent(u.codigo)}`)}
                      sx={{ textTransform: "none", fontWeight: 600, color: u.solicitudes ? ELIO.blue : ELIO.muted, borderRadius: "999px", minWidth: 0 }}>
                      {u.solicitudes}
                    </Button>
                  </Tooltip>
                  <Box sx={{ flex: 1 }} />
                  <Tooltip title={u.visible === "S" ? "Visible en la web" : "Oculta en la web"}>
                    <Switch size="small" checked={u.visible === "S"} onChange={() => accion(() => unidadCambiar({ id_unidad: u.id_unidad, visible: u.visible === "S" ? "N" : "S" }), "Unidad actualizada")} />
                  </Tooltip>
                  <Tooltip title="Editar"><IconButton onClick={() => navigate(`/unidades/editar/${u.id_unidad}`)} sx={{ color: ELIO.blue }}><EditIcon fontSize="small" /></IconButton></Tooltip>
                  <IconButton aria-label="Más acciones" onClick={(e) => setMenu({ el: e.currentTarget, u })}><MoreIcon fontSize="small" /></IconButton>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      {data && <Paginador page={data.page} lastPage={data.last_page} total={data.total} perPage={data.per_page} onChange={(p) => cambiar({ page: String(p) })} unidad={["unidad", "unidades"]} />}

      <Menu anchorEl={menu?.el} open={!!menu} onClose={() => setMenu(null)} onClick={() => setMenu(null)}>
        {menu && Object.entries(ESTADOS).filter(([k]) => k !== menu.u.estado).map(([k, e]) => (
          <MenuItem key={k} onClick={() => accion(() => unidadCambiar({ id_unidad: menu.u.id_unidad, estado: k }), "Unidad actualizada")}>
            <ListItemIcon><Box sx={{ width: 9, height: 9, borderRadius: "50%", background: e.dot, ml: 0.5 }} /></ListItemIcon>Marcar como {e.label.toLowerCase()}
          </MenuItem>
        ))}
        {menu && <MenuItem component="a" href={menu.u.web_url} target="_blank" rel="noopener" disabled={menu.u.visible !== "S"}><ListItemIcon><OpenInNewIcon fontSize="small" /></ListItemIcon>Ver ficha en la web</MenuItem>}
        {menu && <MenuItem onClick={() => duplicar(menu.u)}><ListItemIcon><CopyIcon fontSize="small" /></ListItemIcon>Duplicar</MenuItem>}
        {menu && <MenuItem onClick={() => eliminar(menu.u)} sx={{ color: ELIO.red }}><ListItemIcon><DeleteIcon fontSize="small" sx={{ color: ELIO.red }} /></ListItemIcon>Eliminar</MenuItem>}
      </Menu>
    </PageShell>
  );
}
