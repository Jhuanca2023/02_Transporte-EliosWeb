import { useEffect, useState } from "react";
import { Modal as AntModal, Input as AntInput, List as AntList, Radio as AntRadio, Tag as AntTag, Empty as AntEmpty, Spin as AntSpin } from "antd";
import { useIntl, injectIntl } from "react-intl";
import {
  Box, Paper, Typography, Button, Chip, IconButton, Stack, Switch, FormControlLabel, CircularProgress, InputAdornment,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from "@mui/material";
import SaveIcon          from "@mui/icons-material/Save";
import SeccionIcon          from "@mui/icons-material/Inventory2Outlined";
import AddIcon           from "@mui/icons-material/Add";
import CloseIcon         from "@mui/icons-material/Close";
import SearchIcon        from "@mui/icons-material/Search";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CardGiftcardIcon  from "@mui/icons-material/CardGiftcardOutlined";
import ChevronLeftIcon   from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon  from "@mui/icons-material/ChevronRight";

import {
  obtenerCajas, guardarCajas, buscarProductosCajas, cambiarProductoCajas, subirImagenProductoCajas, quitarImagenProductoCajas, reemplazarProductoCajas,
} from "../../../api/web_cajas.api";
import { handleErrorMessages, handleWarningMessages, toastSuccess } from "../../../components/notify-messages";
import { WithLoandingPanel } from "../../../utils/withLoandingPanel";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";
import {
  ACCENT, GOLD, GOLD_LT, NAVY, SANS, DomainBackend, EZ, DarkField, SectionTag, Sep, ImgUpload, useValentoFonts,
} from "../valento_cms/valentoCms";

// ─── Colores de la sección en la web (rossety/assets/css/rossety/home.css) ───
const RED      = "#d62839";
const RED_DARK = "#a3131f";
const INK      = "#2b1a1d";
const MUTED    = "#7b6a6d";
const PAD_X    = "clamp(16px, 5.2%, 100px)";
const DISPLAY  = "'Cormorant Garamond', Georgia, serif";
const BADGES   = { destacado: ["Más pedido", RED, "#fff"], nuevo: ["Nuevo", "#1d6e3b", "#fff"], temporada: ["Temporada", "#7a3db8", "#fff"], girasol: ["Girasol", "#f2c140", INK] };
const MAX      = 100;
const POR_PAG  = 4;
const PAGINAS  = MAX / POR_PAG;

const imgUrl = (u) => {
  const v = (u || "").trim();
  if (!v) return "";
  return /^https?:/i.test(v) ? v : DomainBackend + v.replace(/^\//, "");
};
const precio = (v) => (v == null || v === "" ? "" : `S/ ${Number(v).toFixed(2)}`);

function Foto({ src, sx }) {
  const [fallo, setFallo] = useState(false);
  useEffect(() => { setFallo(false); }, [src]);
  if (!src || fallo) {
    return (
      <Box sx={{ ...sx, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#fff1f3,#fddde2)", color: "#f3a5ae" }}>
        <CardGiftcardIcon sx={{ fontSize: 64 }} />
      </Box>
    );
  }
  return <Box component="img" src={src} alt="" onError={() => setFallo(true)} sx={{ ...sx, objectFit: "cover", display: "block" }} />;
}

// ─── Tarjeta de producto (réplica de .rs-card) ────────────────────────────────
function Tarjeta({ p, src }) {
  return (
    <Box sx={{ bgcolor: "#fff", borderRadius: "16px", boxShadow: "0 2px 16px rgba(43,26,29,.07)", overflow: "hidden", display: "flex", flexDirection: "column", height: "100%" }}>
      <Box sx={{ position: "relative", bgcolor: "#fff8f5", aspectRatio: "4 / 5", overflow: "hidden" }}>
        {BADGES[p.etiqueta_badge] && (
          <Box component="span" sx={{ position: "absolute", top: 12, left: 12, zIndex: 2, px: "12px", py: "4px", borderRadius: "999px", fontSize: 11, fontWeight: 700,
            letterSpacing: ".5px", textTransform: "uppercase", bgcolor: BADGES[p.etiqueta_badge][1], color: BADGES[p.etiqueta_badge][2] }}>{BADGES[p.etiqueta_badge][0]}</Box>
        )}
        <Foto src={src} sx={{ width: "100%", height: "100%" }} />
      </Box>
      <Box sx={{ p: "16px 16px 18px", display: "flex", flexDirection: "column", flex: 1, gap: "4px" }}>
        <Box component="span" sx={{ fontSize: 11, fontWeight: 600, letterSpacing: "1.4px", textTransform: "uppercase", color: RED }}>
          {p.categoria || "Producto"}{p.ubicacion ? ` · ${p.ubicacion}` : ""}
        </Box>
        <Box component="h3" sx={{ m: 0, fontFamily: DISPLAY, fontSize: 22, fontWeight: 600, lineHeight: 1.15 }}>{p.nombre}</Box>
        {p.codigo_producto_new && <Box component="p" sx={{ m: 0, fontSize: 12, color: MUTED }}>Modelo {p.codigo_producto_new}</Box>}
        <Box sx={{ mt: "auto", pt: "8px", fontSize: 19, fontWeight: 600, color: RED_DARK }}>{precio(p.precio)}</Box>
        <Box sx={{ mt: "12px", textAlign: "center", px: "16px", py: "12px", borderRadius: "999px", border: `1px solid ${RED}`, color: RED, fontSize: 15, fontWeight: 700, letterSpacing: ".3px" }}>
          Añadir al carrito
        </Box>
      </Box>
    </Box>
  );
}

// ─── LIENZO (réplica de la sección «Cajas y detalles» de la home) ──────────────────
function Canvas({ cfg, productos, active, onEdit, onEliminar, vivo }) {
  const [pagina, setPagina] = useState(0);
  // 12 espacios fijos; la web los muestra en un carrusel de 4 en 4
  const slots = Array.from({ length: MAX }, (_, i) => productos[i] || null);
  const visibles = slots.slice(pagina * POR_PAG, pagina * POR_PAG + POR_PAG);
  const ir = (d) => setPagina((pagina + d + PAGINAS) % PAGINAS);
  const flecha = { position: "absolute", top: "38%", zIndex: 40, width: 40, height: 40, borderRadius: "50%", bgcolor: RED, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 6px 18px rgba(214,40,57,.35)", "&:hover": { bgcolor: RED_DARK } };
  return (
    <Box sx={{ fontFamily: SANS, userSelect: "none", color: INK, bgcolor: "#fff8f5", py: "64px", px: PAD_X, opacity: cfg.Activo === "N" ? 0.5 : 1 }}>
      <EZ id="texto" active={active} onEdit={onEdit}>
        <Box sx={{ textAlign: "center", maxWidth: 640, mx: "auto", mb: "36px", p: "6px 8px" }}>
          <Box component="span" sx={{ display: "inline-flex", alignItems: "center", fontSize: 12, fontWeight: 500, letterSpacing: "3px", textTransform: "uppercase", color: RED, mb: "8px",
            "&::before, &::after": { content: '""', display: "inline-block", width: 28, height: "1.5px", mx: "12px", bgcolor: "currentColor", opacity: 0.55 } }}>
            {cfg.eyebrow}
          </Box>
          <Box component="h2" sx={{ m: 0, fontFamily: DISPLAY, fontWeight: 600, fontSize: "clamp(32px, 3.6vw, 46px)", lineHeight: 1.15 }}>{cfg.titulo}</Box>
          <Box sx={{ color: RED, fontSize: 16, lineHeight: "14px", mt: "14px", display: "flex", alignItems: "center", justifyContent: "center", gap: "12px",
            "&::before, &::after": { content: '""', width: 66, height: 2, background: "linear-gradient(90deg, transparent, #d62839)" }, "&::after": { transform: "scaleX(-1)" } }}>♥</Box>
          <Box component="p" sx={{ m: "10px 0 0", color: MUTED, fontSize: 15, lineHeight: 1.7 }}>{cfg.texto}</Box>
        </Box>
      </EZ>

      <EZ id="texto" active={active} onEdit={onEdit}>
        <Box component="table" aria-label="Precios de cajas" sx={{ width: "100%", maxWidth: 720, mx: "auto", mb: 4, borderCollapse: "collapse", bgcolor: "#fff", fontSize: 14, "& th, & td": { p: 1.75, textAlign: "left", borderBottom: "1px solid #f0dcdf" }, "& th": { bgcolor: RED, color: "#fff", fontWeight: 600 } }}>
          <thead><tr><th>Caja</th><th>Unidad</th><th>Por cantidad</th></tr></thead>
          <tbody>{(cfg.tabla_precios || []).map((fila, i) => <tr key={i}><td>{fila.nombre}</td><td style={{ color: RED_DARK, fontWeight: 700 }}>{fila.unidad}</td><td>{fila.cantidad}</td></tr>)}</tbody>
        </Box>
      </EZ>

      <Box sx={{ position: "relative", pb: "44px" }}>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" }, gap: "22px", alignItems: "stretch", px: "4px" }}>
          {visibles.map((p, i) => p ? (
            <EZ key={p.id_producto} id={`prod-${p.id_producto}`} active={active} onEdit={onEdit} sx={{ borderRadius: "16px", "&:hover .card-del": { opacity: 1, transform: "scale(1)" } }}>
              <Tarjeta p={p} src={vivo && vivo.id === p.id_producto && vivo.src !== null ? vivo.src : imgUrl(p.url_imagen)} />
              <Box className="card-del" role="button" title="Eliminar card" aria-label="Eliminar card"
                onClick={(e) => { e.stopPropagation(); onEliminar(p); }}
                sx={{ position: "absolute", top: 8, right: 42, zIndex: 31, width: 26, height: 26, borderRadius: "50%", cursor: "pointer",
                  bgcolor: "#ef4444", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
                  opacity: active === `prod-${p.id_producto}` ? 1 : 0, transform: active === `prod-${p.id_producto}` ? "scale(1)" : "scale(0.75)",
                  transition: "opacity 0.18s, transform 0.18s", boxShadow: "0 2px 8px rgba(0,0,0,0.35)", "&:hover": { bgcolor: "#dc2626" } }}>
                <DeleteOutlineIcon sx={{ fontSize: 15 }} />
              </Box>
            </EZ>
          ) : (
            <Box key={`v${pagina}-${i}`} onClick={() => onEdit("agregar")} sx={{
              minHeight: 420, border: "2px dashed rgba(214,40,57,.35)", borderRadius: "16px", display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", gap: 1, color: RED, cursor: "pointer", fontWeight: 600, fontSize: 14,
              bgcolor: "rgba(214,40,57,.04)", "&:hover": { bgcolor: "rgba(214,40,57,.1)" },
            }}>
              <AddIcon /> Agregar producto
            </Box>
          ))}
        </Box>
        <Box onClick={() => ir(-1)} sx={{ ...flecha, left: -8 }} title="Anterior"><ChevronLeftIcon /></Box>
        <Box onClick={() => ir(1)} sx={{ ...flecha, right: -8 }} title="Siguiente"><ChevronRightIcon /></Box>
        <Box sx={{ position: "absolute", bottom: 8, left: 0, right: 0, display: "flex", justifyContent: "center", gap: "8px" }}>
          {Array.from({ length: PAGINAS }, (_, i) => (
            <Box key={i} onClick={() => setPagina(i)} sx={{ width: 10, height: 10, borderRadius: "50%", cursor: "pointer", bgcolor: i === pagina ? RED : "rgba(0,0,0,.2)" }} />
          ))}
        </Box>
      </Box>

      {(cfg.cta_texto || "").trim() && (
        <EZ id="texto" active={active} onEdit={onEdit}>
          <Box sx={{ textAlign: "center", mt: "28px" }}>
            <Box sx={{ display: "inline-flex", px: "24px", py: "12px", borderRadius: "999px", bgcolor: "#fff", color: RED, border: `1.5px solid ${RED}`, fontWeight: 600, fontSize: 14 }}>
              {cfg.cta_texto}
            </Box>
          </Box>
        </EZ>
      )}
    </Box>
  );
}

// ─── MODAL PARA ELEGIR PRODUCTO (Ant Design) ───────────────────────────────────
function ModalProducto({ open, actual, onCancel, onGuardar, guardando }) {
  const [q, setQ] = useState("");
  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [elegido, setElegido] = useState(null);

  useEffect(() => { if (open) { setElegido(actual?.id_producto ?? null); setQ(""); } }, [open, actual]);

  useEffect(() => {
    if (!open) return undefined;
    let vivo = true;
    setCargando(true);
    const t = setTimeout(async () => {
      try { const r = await buscarProductosCajas(q); if (vivo) setLista(r || []); } catch { /* noop */ } finally { if (vivo) setCargando(false); }
    }, 250);
    return () => { vivo = false; clearTimeout(t); };
  }, [open, q]);

  const sinCambio = !elegido || elegido === actual?.id_producto;

  return (
    <AntModal
      open={open} title="Cambiar producto de la card" onCancel={onCancel} width={640} zIndex={2000} destroyOnClose
      okText="Guardar cambios" cancelText="Cancelar" confirmLoading={guardando}
      okButtonProps={{ disabled: sinCambio }} onOk={() => onGuardar(elegido)}
    >
      <p style={{ margin: "0 0 12px", color: "#64748b", fontSize: 13 }}>
        Elige el producto que se mostrará en esta posición de la web. Los que ya están en la sección aparecen bloqueados.
      </p>
      <AntInput.Search allowClear placeholder="Buscar en todo el catálogo por nombre o modelo" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: 12 }} />
      <AntSpin spinning={cargando}>
        <div style={{ maxHeight: 380, overflowY: "auto" }}>
          {lista.length === 0 && !cargando ? <AntEmpty description="Sin resultados" /> : (
            <AntRadio.Group value={elegido} onChange={(e) => setElegido(e.target.value)} style={{ width: "100%" }}>
              <AntList
                dataSource={lista}
                renderItem={(r) => {
                  const bloqueado = r.en_cajas === "S" && r.id_producto !== actual?.id_producto;
                  return (
                    <AntList.Item style={{ opacity: bloqueado ? 0.5 : 1, cursor: bloqueado ? "not-allowed" : "pointer" }}
                      onClick={() => { if (!bloqueado) setElegido(r.id_producto); }}>
                      <AntRadio value={r.id_producto} disabled={bloqueado} />
                      <img src={imgUrl(r.url_imagen) || undefined} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }}
                        style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 8, margin: "0 12px", background: "#fde6ea" }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600 }}>{r.nombre}</div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>{r.codigo_producto_new || "Sin modelo"} · {precio(r.precio)}</div>
                      </div>
                      {r.id_producto === actual?.id_producto && <AntTag color="gold">Actual</AntTag>}
                      {bloqueado && <AntTag>En la sección</AntTag>}
                    </AntList.Item>
                  );
                }}
              />
            </AntRadio.Group>
          )}
        </div>
      </AntSpin>
    </AntModal>
  );
}

// ─── PANEL ────────────────────────────────────────────────────────────────────
function Panel({ open, panelLeft, zone, cfg, onCfg, producto, enLista, onClose, onSaveCfg, onQuitar, onImagenElegida, onImagenQuitar, imgPrev, imgEliminada, sinCambios, onSaveProd, onAgregar, onCambiar, vivo, saving, lleno }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState([]);
  const [buscando, setBuscando] = useState(false);

  useEffect(() => {
    if (zone !== "agregar") return undefined;
    let vivo = true;
    setBuscando(true);
    const t = setTimeout(async () => {
      try { const r = await buscarProductosCajas(q); if (vivo) setRes(r || []); } catch { /* noop */ } finally { if (vivo) setBuscando(false); }
    }, 250);
    return () => { vivo = false; clearTimeout(t); };
  }, [zone, q, enLista]);

  const meta = zone === "texto" ? { tag: "Sección Cajas y detalles", title: "Textos y botón", sub: "Etiqueta, título, descripción y botón" }
    : zone === "agregar" ? { tag: "Sección Cajas y detalles", title: "Agregar producto", sub: `Máximo ${MAX} productos fijos (no rotan)` }
    : { tag: "Sección Cajas y detalles", title: "Producto", sub: "Posición dentro de la sección" };

  const F = (label, key, props = {}) => (
    <DarkField size="small" fullWidth label={label} value={cfg?.[key] ?? ""} sx={{ mb: 1.5 }} onChange={(e) => onCfg({ [key]: e.target.value })} {...props} />
  );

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
        {zone === "texto" && cfg && <>
          {F("Etiqueta superior", "eyebrow", { placeholder: "Pasión en cada detalle" })}
          {F("Título", "titulo", { multiline: true, minRows: 2 })}
          {F("Descripción", "texto", { multiline: true, minRows: 3 })}
          <Typography sx={{ color: "#fff", fontWeight: 700, mt: 2, mb: 1 }}>Tabla de precios de cajas</Typography>
          <Typography sx={{ color: '#cbd5e1', fontSize: 12, mb: 2 }}>Para que el carrito aplique estos precios, configura también “Precio por cantidad” en cada producto.</Typography>
          {(cfg.tabla_precios || []).map((fila, index) => <Box key={index} sx={{ mb: 2, pb: 2, borderBottom: "1px solid #334155" }}>
            {[['nombre', 'Nombre de la caja'], ['unidad', 'Precio por unidad'], ['cantidad', 'Precio por cantidad']].map(([key, label]) => <DarkField key={key} label={label} fullWidth size="small" value={fila[key]} onChange={e => onCfg({ tabla_precios: cfg.tabla_precios.map((item, i) => i === index ? { ...item, [key]: e.target.value } : item) })} sx={{ mb: 1.5 }} />)}
            <Button size="small" color="error" onClick={() => onCfg({ tabla_precios: cfg.tabla_precios.filter((_, i) => i !== index) })}>Quitar fila</Button>
          </Box>)}
          <Button variant="outlined" size="small" startIcon={<AddIcon />} disabled={(cfg.tabla_precios || []).length >= 100} onClick={() => onCfg({ tabla_precios: [...(cfg.tabla_precios || []), { nombre: '', unidad: '', cantidad: '' }] })} sx={{ mb: 2, color: GOLD_LT, borderColor: GOLD_LT }}>Agregar fila</Button>
          <Sep />
          <SectionTag>Botón</SectionTag>
          {F("Texto del botón", "cta_texto", { placeholder: "Ver todas las cajas" })}
          {F("Enlace", "cta_url", { placeholder: "/tienda?cat=cajas" })}
          <Sep />
          <FormControlLabel sx={{ color: "#cbd5e1", "& .MuiTypography-root": { fontSize: "0.78rem" } }}
            control={<Switch size="small" checked={cfg.Activo !== "N"} onChange={(e) => onCfg({ Activo: e.target.checked ? "S" : "N" })} />}
            label="Mostrar esta sección en la home" />
        </>}

        {zone === "agregar" && <>
          {lleno && (
            <Box sx={{ mb: 1.5, p: 1.25, borderRadius: "8px", bgcolor: "rgba(239,68,68,.12)", border: "1px solid rgba(239,68,68,.4)", color: "#fca5a5", fontSize: "0.7rem" }}>
              La sección ya tiene {MAX} productos. Quita uno para poder agregar otro.
            </Box>
          )}
          <DarkField size="small" fullWidth placeholder="Buscar en todo el catálogo por nombre o modelo" value={q} onChange={(e) => setQ(e.target.value)} sx={{ mb: 1.5 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18, color: "#94a3b8" }} /></InputAdornment> }} />
          {buscando && <Typography sx={{ color: "#64748b", fontSize: "0.65rem" }}>Buscando…</Typography>}
          {res.map((r) => (
            <Box key={r.id_producto} sx={{ display: "flex", alignItems: "center", gap: 1, p: 0.75, mb: 0.75, borderRadius: "8px", border: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(255,255,255,0.04)" }}>
              <Foto src={imgUrl(r.url_imagen)} sx={{ width: 44, height: 44, borderRadius: "6px", flexShrink: 0 }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography noWrap sx={{ color: "#f1f5f9", fontSize: "0.75rem", fontWeight: 600 }}>{r.nombre}</Typography>
                <Typography noWrap sx={{ color: "#64748b", fontSize: "0.6rem" }}>{r.codigo_producto_new || "Sin modelo"} · {precio(r.precio)}</Typography>
              </Box>
              {r.en_cajas === "S"
                ? <Chip size="small" label="En la sección" sx={{ bgcolor: "rgba(231,182,105,.2)", color: GOLD_LT, fontSize: "0.6rem" }} />
                : <Button size="small" onClick={() => onAgregar(r)} sx={{ color: ACCENT, textTransform: "none", fontSize: "0.7rem" }}>Agregar</Button>}
            </Box>
          ))}
          {!buscando && res.length === 0 && <Typography sx={{ color: "#64748b", fontSize: "0.65rem" }}>Sin resultados.</Typography>}
        </>}

        {zone?.startsWith("prod-") && producto && <>
          <Box sx={{ display: "flex", gap: 1.25, mb: 1.5 }}>
            <Foto src={vivo && vivo.id === producto.id_producto && vivo.src !== null ? vivo.src : imgUrl(producto.url_imagen)} sx={{ width: 72, height: 90, borderRadius: "8px", flexShrink: 0 }} />
            <Box>
              <Typography sx={{ color: "#f1f5f9", fontWeight: 700, fontSize: "0.85rem" }}>{producto.nombre}</Typography>
              <Typography sx={{ color: "#94a3b8", fontSize: "0.65rem" }}>{producto.codigo_producto_new || "Sin modelo"} · {precio(producto.precio)}</Typography>
            </Box>
          </Box>
          <Button fullWidth variant="outlined" onClick={onCambiar}
            sx={{ mb: 1.5, color: ACCENT, borderColor: "rgba(231,182,105,.55)", textTransform: "none", fontWeight: 700 }}>
            Cambiar producto de esta card
          </Button>
          <SectionTag>Imagen del producto</SectionTag>
          <ImgUpload src={imgEliminada ? "" : (imgPrev || imgUrl(producto.url_imagen))} height={220} label="Clic para subir imagen"
            onSelect={(file, url) => onImagenElegida(file, url)} />
          {(imgPrev || imgUrl(producto.url_imagen)) && !imgEliminada && (
            <Button size="small" startIcon={<DeleteOutlineIcon />} onClick={onImagenQuitar}
              sx={{ mt: 0.75, color: "#f59e0b", textTransform: "none", fontSize: "0.72rem" }}>
              Eliminar imagen
            </Button>
          )}
          {imgEliminada && <Typography sx={{ fontSize: "0.65rem", color: "#f59e0b", mt: 0.75 }}>La imagen se eliminará al guardar.</Typography>}
          <Box sx={{ mt: 1.25, mb: 1.25, p: 1.25, borderRadius: "8px", bgcolor: "rgba(245,158,11,.12)", border: "1px solid rgba(245,158,11,.45)", color: "#fcd34d", fontSize: "0.68rem", lineHeight: 1.55 }}>
            <strong>Aviso:</strong> esta es la imagen principal del producto. Si la cambias o la eliminas, también se refleja en la galería de productos (tienda y ficha del producto), no solo en esta sección.
          </Box>
          <Typography sx={{ fontSize: "0.6rem", color: "#64748b", mb: 1 }}>
            Nombre, precio y modelo se editan en Productos.
          </Typography>
          <Sep />
          <Button fullWidth variant="contained" onClick={onSaveProd} disabled={saving}
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
            sx={{ bgcolor: GOLD, color: "#fff", fontWeight: 700, borderRadius: "9px", "&:hover": { bgcolor: "#6f5423" } }}>
            {saving ? "Guardando..." : "Guardar cambios"}
          </Button>
          <Typography sx={{ fontSize: "0.58rem", color: "#64748b", mt: 0.75 }}>
            Para eliminar la card usa el botón rojo de la esquina de la tarjeta.
          </Typography>
        </>}
      </Box>

      {zone === "texto" && (
        <Box sx={{ px: 2, py: 1.5, borderTop: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(0,0,0,0.25)", flexShrink: 0 }}>
          <Stack direction="row" spacing={1}>
            <Button fullWidth variant="contained" onClick={onSaveCfg} disabled={saving}
              startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
              sx={{ bgcolor: GOLD, color: "#fff", fontWeight: 700, borderRadius: "9px", "&:hover": { bgcolor: "#6f5423" }, "&.Mui-disabled": { bgcolor: "rgba(140,107,46,.35)", color: "rgba(255,255,255,.5)" } }}>
              {saving ? "Guardando..." : "Guardar cambios"}
            </Button>
            <Button variant="outlined" onClick={onClose} sx={{ borderColor: "rgba(255,255,255,0.20)", color: "#94a3b8", minWidth: 44 }}>
              <CloseIcon fontSize="small" />
            </Button>
          </Stack>
        </Box>
      )}
    </CmsPanelRoot>
  );
}

// ─── PÁGINA ───────────────────────────────────────────────────────────────────
const CajasIndexPage = ({ setLoading }) => {
  const intl = useIntl();
  const { panelLeft } = useCmsPanelLayout();
  const [cfg, setCfg]           = useState(null);
  const [productos, setProductos] = useState([]);
  const [zone, setZone]         = useState(null);
  const [saving, setSaving]     = useState(false);
  const [sucio, setSucio]       = useState(false);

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
      const d = await obtenerCajas();
      setCfg(d.config || {}); setProductos(d.productos || []); setSucio(false);
    } catch (err) { alerta(err); } finally { setLoading(false); }
  };
  useEffect(() => { cargar(); }, []);

  const lleno = productos.length >= MAX;
  const handleEdit = (z) => {
    if (z === "agregar" && lleno) {
      handleWarningMessages("Sección llena", `La sección «Cajas y detalles» solo admite ${MAX} productos. Quita uno para agregar otro.`);
      return;
    }
    setZone((p) => (p === z ? null : z));
  };
  const prodActivo = zone?.startsWith("prod-") ? productos.find((p) => `prod-${p.id_producto}` === zone) : null;

  const guardarCfg = async () => {
    setSaving(true);
    try {
      await guardarCajas({
        eyebrow: cfg.eyebrow || "", titulo: cfg.titulo || "", texto: cfg.texto || "",
        cta_texto: cfg.cta_texto || "", cta_url: cfg.cta_url || "", Activo: cfg.Activo || "S",
        tabla_precios: cfg.tabla_precios || [],
      });
      toastSuccess("Sección guardada"); setSucio(false); setZone(null);
    } catch (err) { alerta(err); } finally { setSaving(false); }
  };

  const agregar = async (r) => {
    if (lleno) {
      handleWarningMessages("Sección llena", `La sección «Cajas y detalles» solo admite ${MAX} productos. Quita uno para agregar otro.`);
      return;
    }
    try {
      setProductos(await cambiarProductoCajas({ id_producto: r.id_producto, en_cajas: "S" }));
      toastSuccess("Producto agregado");
      if (productos.length + 1 >= MAX) setZone(null);
    } catch (err) {
      const msg = err?.response?.data?.message;
      if (msg) handleWarningMessages("Sección llena", msg); else alerta(err);
    }
  };

  const [imgFile, setImgFile]         = useState(null);
  const [imgPrev, setImgPrev]         = useState("");
  const [imgEliminada, setImgEliminada] = useState(false);
  useEffect(() => { setImgFile(null); setImgPrev(""); setImgEliminada(false); }, [zone]);

  const [confirmar, setConfirmar] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [reemplazando, setReemplazando] = useState(false);

  const quitar = async (idForzado) => {
    const id = typeof idForzado === "number" ? idForzado : prodActivo?.id_producto;
    if (!id) return;
    try {
      const lista = await cambiarProductoCajas({ id_producto: id, en_cajas: "N" });
      setProductos(Array.isArray(lista) ? lista : productos.filter((p) => p.id_producto !== id));
      setZone(null); setConfirmar(null);
      toastSuccess("Card eliminada de la sección");
    } catch (err) {
      console.error("Quitar de la sección:", err);
      alerta(err);
    }
  };

  const reemplazar = async (idNuevo) => {
    if (!prodActivo || !idNuevo) return;
    setReemplazando(true);
    try {
      const lista = await reemplazarProductoCajas(prodActivo.id_producto, idNuevo);
      if (Array.isArray(lista)) setProductos(lista);
      setModalOpen(false);
      setZone(`prod-${idNuevo}`);
      toastSuccess("Producto actualizado: ya se muestra en la web");
    } catch (err) {
      const msg = err?.response?.data?.message;
      if (msg) handleWarningMessages("No se pudo cambiar", msg); else alerta(err);
    } finally {
      setReemplazando(false);
    }
  };

  // Vista previa inmediata en el canvas: imagen recién elegida ("" = eliminada, null = sin cambios)
  const vivo = prodActivo ? { id: prodActivo.id_producto, src: imgEliminada ? "" : (imgPrev || null) } : null;

  const guardarProducto = async () => {
    if (!prodActivo) return;
    setSaving(true);
    try {
      let lista = null;
      if (imgFile) lista = await subirImagenProductoCajas(prodActivo.id_producto, imgFile);
      else if (imgEliminada) lista = await quitarImagenProductoCajas(prodActivo.id_producto);
      if (Array.isArray(lista)) setProductos(lista);
      toastSuccess("Cambios guardados");
      setImgFile(null); setImgPrev(""); setImgEliminada(false);
    } catch (err) {
      console.error("Guardar producto:", err);
      alerta(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Panel
        open={panelOpen && (zone !== "texto" || Boolean(cfg)) && (!zone?.startsWith("prod-") || Boolean(prodActivo))}
        panelLeft={panelLeft} zone={zone} cfg={cfg} producto={prodActivo} enLista={productos.length} lleno={lleno} saving={saving}
        onCfg={(p) => { setCfg((c) => ({ ...c, ...p })); setSucio(true); }}
        onClose={() => setZone(null)} onSaveCfg={guardarCfg} onQuitar={quitar} onAgregar={agregar} onCambiar={() => setModalOpen(true)} vivo={vivo}
        onImagenElegida={(file, url) => { setImgFile(file); setImgPrev(url); setImgEliminada(false); }}
        onImagenQuitar={() => { setImgFile(null); setImgPrev(""); setImgEliminada(true); }}
        imgPrev={imgPrev} imgEliminada={imgEliminada} sinCambios={!imgFile && !imgEliminada} onSaveProd={guardarProducto}
      />

      <Box sx={{ p: 2.5, minHeight: "100vh", bgcolor: "#f0f4f8" }}>
        <Paper elevation={0} sx={{
          display: "flex", alignItems: "center", gap: 1.5, mb: 2, flexWrap: "wrap",
          bgcolor: NAVY, borderTop: `3px solid ${GOLD_LT}`, borderRadius: "14px", px: 2.5, py: 1.4, boxShadow: "0 6px 25px rgba(18,26,54,0.35)",
        }}>
          <Box sx={{ width: 40, height: 40, borderRadius: "10px", border: `1px solid ${GOLD_LT}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <SeccionIcon sx={{ color: GOLD_LT, fontSize: 23 }} />
          </Box>
          <Box flex={1} sx={{ minWidth: 180 }}>
            <Typography sx={{ fontWeight: 700, fontSize: "1rem", color: "#fff", lineHeight: 1.1 }}>Sección · Cajas y detalles</Typography>
            <Typography sx={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.65)", mt: 0.2 }}>
              Elige productos de cualquier categoría con “Agregar producto”. Quita o reemplaza los que no quieras mostrar. Cambiar el título no cambia la selección.
            </Typography>
          </Box>
          {sucio && <Chip size="small" label="Textos sin guardar" sx={{ bgcolor: "rgba(231,182,105,0.18)", color: GOLD_LT, fontWeight: 700, fontSize: "11px" }} />}
          <Chip size="small" label={`${productos.length} / ${MAX} productos`}
            sx={{ bgcolor: lleno ? "rgba(239,68,68,.2)" : "rgba(255,255,255,.12)", color: lleno ? "#fca5a5" : "#fff", fontWeight: 700, fontSize: "11px" }} />
          <Button size="small" variant="outlined" startIcon={<AddIcon />} onClick={() => handleEdit("agregar")}
            sx={{ textTransform: "none", fontWeight: 700, color: GOLD_LT, borderColor: "rgba(231,182,105,.5)", borderRadius: "8px" }}>
            Agregar producto
          </Button>
          <Button size="small" variant="outlined" onClick={() => handleEdit("texto")} sx={{ color: GOLD_LT, borderColor: GOLD_LT, textTransform: "none" }}>Editar tabla de precios</Button>
        </Paper>

        <Paper elevation={0} sx={{ borderRadius: "12px", overflowX: "auto", border: "1px solid #e0e0e0", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
          <Box sx={{ minWidth: 1200 }}>
            {cfg
              ? <Canvas cfg={cfg} productos={productos} active={zone} onEdit={handleEdit} onEliminar={(p) => setConfirmar(p)} vivo={vivo} />
              : <Typography sx={{ p: 6, textAlign: "center", color: "#bbb" }}>Cargando sección…</Typography>}
          </Box>
        </Paper>
      </Box>
      <ModalProducto open={modalOpen} actual={prodActivo} guardando={reemplazando} onCancel={() => setModalOpen(false)} onGuardar={reemplazar} />

      <Dialog open={Boolean(confirmar)} onClose={() => setConfirmar(null)}>
        <DialogTitle>¿Eliminar esta card?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 14 }}>
            «{confirmar?.nombre}» dejará de mostrarse en «Cajas y detalles». El producto no se borra de la tienda.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmar(null)}>Cancelar</Button>
          <Button color="error" onClick={() => quitar(confirmar.id_producto)}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default injectIntl(WithLoandingPanel(CajasIndexPage));
