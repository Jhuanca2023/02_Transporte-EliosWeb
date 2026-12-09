import React, { useState, useEffect, useRef } from "react";
import {
  Box, Typography, Button, IconButton, TextField,
  Stack, Divider, Select, MenuItem,
  FormControl, CircularProgress, Paper,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import AddIcon           from "@mui/icons-material/Add";
import EditIcon          from "@mui/icons-material/Edit";
import SaveIcon          from "@mui/icons-material/Save";
import CloseIcon         from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PhotoCameraIcon   from "@mui/icons-material/PhotoCamera";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import SettingsIcon from "@mui/icons-material/Settings";
import { injectIntl } from "react-intl";

import {
  listar, crear, actualizar, eliminar,
  crearItem, actualizarItem, eliminarItem, vincularProductos,
} from "../../../api/web_promo_bloque.api";
import { listar as listarMultiplicadores } from "../../../api/web_promo_multiplicador.api";
import { handleErrorMessages, toastSuccess } from "../../../components/notify-messages";
import { WithLoandingPanel } from "../../../utils/withLoandingPanel";
import { authJWTConfig } from "app/authJWTConfig";
import CmsPanelRoot      from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";
import PromoProductosVinculadosField from "./PromoProductosVinculadosField";
import MultiplicadoresAdminDialog from "./MultiplicadoresAdminDialog";

const DomainBackend = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;
const ACCENT = "#df2039";

const imgUrl = (path, preview) => {
  if (preview) return preview;
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("blob")) return path;
  return DomainBackend + path;
};

// ─── Styled ───────────────────────────────────────────────────────────────────
const DarkField = styled(TextField)(() => ({
  "& .MuiInputBase-root": { backgroundColor: "rgba(255,255,255,0.07)", color: "#f1f5f9", borderRadius: 6 },
  "& .MuiInputBase-input": { color: "#f1f5f9" },
  "& .MuiInputLabel-root": { color: "#94a3b8" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(223,32,57,0.6)" },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT },
  "& .MuiInputLabel-root.Mui-focused": { color: ACCENT },
}));

const DarkSelect = styled(Select)(() => ({
  color: "#f1f5f9",
  backgroundColor: "rgba(255,255,255,0.07)",
  borderRadius: 6,
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(223,32,57,0.6)" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT },
  "& .MuiSelect-icon": { color: "#94a3b8" },
}));

const SectionTag = styled(Typography)(() => ({
  fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.10em",
  textTransform: "uppercase", color: ACCENT, marginBottom: 5, marginTop: 2,
}));

const Sep = () => <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 1.5 }} />;

/** Dropdowns dentro del panel CMS (z-index 1600): el menú debe quedar por encima. */
const CMS_SELECT_MENU_PROPS = {
  sx: { zIndex: 1700 },
  PaperProps: {
    sx: {
      bgcolor: "#1e293b",
      border: "1px solid rgba(255,255,255,0.12)",
      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      maxHeight: 280,
      "& .MuiMenuItem-root": { color: "#f1f5f9", fontSize: "0.85rem" },
      "& .MuiMenuItem-root:hover": { bgcolor: "rgba(223,32,57,0.22)" },
      "& .MuiMenuItem-root.Mui-selected": { bgcolor: "rgba(223,32,57,0.35)" },
    },
  },
};

// ─── Imagen upload mini ────────────────────────────────────────────────────────
function ImgUpload({ label, src, onChange, height = 110, readOnly = false, hint = null }) {
  const ref = useRef();
  return (
    <Box>
      <SectionTag>{label}</SectionTag>
      <Box
        onClick={() => { if (!readOnly) ref.current?.click(); }}
        sx={{
          width: "100%", height, borderRadius: 1, cursor: readOnly ? "default" : "pointer", overflow: "hidden",
          border: "2px dashed rgba(255,255,255,0.2)", display: "flex",
          alignItems: "center", justifyContent: "center",
          bgcolor: "rgba(255,255,255,0.05)",
          backgroundImage: src ? `url(${src})` : "none",
          backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center",
          "&:hover": readOnly ? {} : { borderColor: ACCENT },
        }}
      >
        {!src && <PhotoCameraIcon sx={{ color: "#475569", fontSize: 28 }} />}
      </Box>
      {!readOnly && (
        <input ref={ref} type="file" accept="image/*" hidden onChange={e => onChange(e.target.files[0])} />
      )}
      {hint && (
        <Typography sx={{ fontSize: "0.62rem", color: "#94a3b8", mt: 0.6, lineHeight: 1.4 }}>
          {hint}
        </Typography>
      )}
    </Box>
  );
}

// ─── PANEL BLOQUE ──────────────────────────────────────────────────────────────
function BloquePanel({ bloque, onClose, onSaved }) {
  const isNew = !bloque?.id_promo_bloque;
  const [form, setForm] = useState({ subtitulo_seccion: bloque?.subtitulo_seccion || "", Activo: bloque?.Activo || "S" });
  const [saving, setSaving] = useState(false);
  const onSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => fd.append(key, value));
      if (!isNew) fd.append("id_promo_bloque", bloque.id_promo_bloque);
      fd.append("titulo_seccion", bloque?.titulo_seccion || "Promociones Rossety");
      const result = isNew ? await crear(fd) : await actualizar(fd);
      toastSuccess(isNew ? "Grupo creado" : "Grupo actualizado"); onSaved(result);
    } catch (e) { handleErrorMessages("Error al guardar", e); }
    finally { setSaving(false); }
  };
  return <>
    <Box sx={{ px: 2.5, py: 2, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
      <Typography sx={{ fontWeight: 700, color: "#fff" }}>{isNew ? "Nuevo grupo de promociones" : "Editar grupo de promociones"}</Typography>
      <Typography sx={{ color: "#94a3b8", fontSize: "0.75rem", mt: 1 }}>Organiza tus promociones. Cada una define su oferta y dónde aparecen sus productos.</Typography>
    </Box>
    <Box sx={{ flex: 1, overflowY: "auto", px: 2.5, py: 2 }}>
      <SectionTag>Nombre del grupo</SectionTag>
      <DarkField fullWidth size="small" value={form.subtitulo_seccion} onChange={e => setForm(f => ({ ...f, subtitulo_seccion: e.target.value }))} placeholder="Ej: Regalos para sorprender" />
      <Sep /><SectionTag>Estado</SectionTag>
      <FormControl fullWidth size="small"><DarkSelect value={form.Activo} onChange={e => setForm(f => ({ ...f, Activo: e.target.value }))} MenuProps={CMS_SELECT_MENU_PROPS}><MenuItem value="S">Activo</MenuItem><MenuItem value="N">Inactivo</MenuItem></DarkSelect></FormControl>
      <Typography sx={{ color: "#94a3b8", fontSize: "0.75rem", mt: 2 }}>Al desactivar el grupo se desactivan sus ofertas y sus asignaciones al inicio.</Typography>
    </Box>
    <Box sx={{ px: 2.5, py: 2 }}><Stack direction="row" spacing={1}>
      <Button fullWidth variant="contained" startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />} disabled={saving || !form.subtitulo_seccion.trim()} onClick={onSave} sx={{ bgcolor: ACCENT, textTransform: "none" }}>Guardar grupo</Button>
      <IconButton onClick={onClose} aria-label="Cerrar" sx={{ color: "#94a3b8" }}><CloseIcon /></IconButton>
    </Stack></Box>
  </>;
}

// ─── PANEL TÍTULO DE SECCIÓN ───────────────────────────────────────────────────
function SeccionPanel({ bloque, onClose, onSaved }) {
  const [form, setForm] = useState({
    titulo_seccion: bloque?.titulo_seccion ?? "OFERTAS DESTACADAS",
    subtitulo_seccion: bloque?.subtitulo_seccion ?? "OFERTAS & PROMOCIONES",
  });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    setForm({
      titulo_seccion: bloque?.titulo_seccion ?? "OFERTAS DESTACADAS",
      subtitulo_seccion: bloque?.subtitulo_seccion ?? "OFERTAS & PROMOCIONES",
    });
  }, [bloque?.id_promo_bloque, bloque?.titulo_seccion, bloque?.subtitulo_seccion]);

  const onSave = async () => {
    if (!bloque?.id_promo_bloque) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("id_promo_bloque", bloque.id_promo_bloque);
      fd.append("titulo_seccion", form.titulo_seccion ?? "");
      fd.append("subtitulo_seccion", form.subtitulo_seccion ?? "");
      // Conservar campos existentes del bloque al actualizar solo la cabecera
      fd.append("hero_etiqueta", bloque.hero_etiqueta ?? "");
      fd.append("hero_titulo", bloque.hero_titulo ?? "");
      fd.append("hero_subtitulo", bloque.hero_subtitulo ?? "");
      fd.append("Activo", bloque.Activo ?? "S");
      const result = await actualizar(fd);
      toastSuccess("Título de sección actualizado");
      onSaved(result);
    } catch (e) {
      handleErrorMessages("Error al guardar", e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <Typography sx={{ fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#ff8f9c" }}>
          Editar sección
        </Typography>
        <Typography sx={{ fontSize: "1.05rem", fontWeight: 700, color: "#f1f5f9", lineHeight: 1.2, mt: 0.3 }}>
          Título de la sección
        </Typography>
        <Typography sx={{ fontSize: "0.72rem", color: "#94a3b8", mt: 0.3 }}>
          Textos superiores del bloque (cabecera)
        </Typography>
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", px: 2.5, py: 2 }}>
        <SectionTag>Título de sección (pequeño)</SectionTag>
        <DarkField
          fullWidth size="small"
          value={form.titulo_seccion}
          onChange={e => set("titulo_seccion", e.target.value)}
          placeholder="Ej: OFERTAS DESTACADAS"
        />
        <Box mt={1.5} />
        <SectionTag>Subtítulo de sección (grande)</SectionTag>
        <DarkField
          fullWidth size="small"
          value={form.subtitulo_seccion}
          onChange={e => set("subtitulo_seccion", e.target.value)}
          placeholder="Ej: OFERTAS & PROMOCIONES"
        />
        <Typography sx={{ fontSize: "0.60rem", color: "#64748b", mt: 1, lineHeight: 1.4 }}>
          Usa «&» para colorear la primera parte en rojo (ej: OFERTAS & PROMOCIONES).
        </Typography>
      </Box>

      <Box sx={{ px: 2.5, py: 2, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <Stack direction="row" spacing={1}>
          <Button
            fullWidth variant="contained"
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
            onClick={onSave} disabled={saving}
            sx={{ background: "linear-gradient(135deg,#172144,#121a36)", color: "#fff", fontWeight: 700, borderRadius: 1.5, textTransform: "none" }}
          >
            Guardar cambios
          </Button>
          <IconButton onClick={onClose} sx={{ border: "1px solid rgba(255,255,255,0.15)", color: "#94a3b8", borderRadius: 1.5, px: 1.5 }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Box>
    </>
  );
}

// ─── PANEL ITEM ────────────────────────────────────────────────────────────────
function ItemPanel({
  item, idBloqueDefault, bloqueData, onClose, onSaved, onDeleted,
  onPreviewChange, onProductosUpdated,
}) {
  const idBloque = item?.id_promo_bloque ?? idBloqueDefault;
  const isNew = !item?.id_promo_item;
  const itemFromBloque = (bloqueData?.items || []).find(
    (it) => it.id_promo_item === item?.id_promo_item
  );
  const initialIds = itemFromBloque?.productos_ids
    ?? item?.productos_ids
    ?? [];
  const initialVinculados = itemFromBloque?.productos_vinculados
    ?? item?.productos_vinculados
    ?? [];
  const [productosIds, setProductosIds] = useState(initialIds);
  const [productosVinculados, setProductosVinculados] = useState(initialVinculados);
  const [vinculando, setVinculando] = useState(false);
  const [form, setForm] = useState({
    home_section:    item?.home_section ?? "tienda",
    categoria:       item?.categoria       ?? "Detalles y regalos",
    nombre:          item?.nombre          ?? "",
    tipo_oferta:     item?.tipo_oferta     ?? "porcentaje",
    multiplicador:   item?.multiplicador   ?? "HASTA",
    precio:          item?.precio          ?? "",
    descuento_porcentaje: item?.descuento_porcentaje ?? "",
    mostrar_precio_portada: item?.mostrar_precio_portada ?? "N",
    id_producto_portada: item?.id_producto_portada ?? "",
    descripcion:     item?.descripcion     ?? "",
    Activo:          item?.Activo          ?? "S",
  });
  const [imgFile, setImgFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [multiplicadores, setMultiplicadores] = useState([
    { etiqueta: "HASTA" }, { etiqueta: "2X" }, { etiqueta: "3X" }, { etiqueta: "DESDE" },
  ]);
  const [adminMultOpen, setAdminMultOpen] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const loadMultiplicadores = async () => {
    try {
      const data = await listarMultiplicadores({ solo_activos: 1 });
      const list = Array.isArray(data) ? data.filter((m) => m?.etiqueta) : [];
      if (list.length) setMultiplicadores(list);
    } catch (_) {
      /* mantiene defaults locales */
    }
  };

  useEffect(() => {
    loadMultiplicadores();
  }, []);

  useEffect(() => {
    const fromItem = (bloqueData?.items || []).find(
      (it) => it.id_promo_item === item?.id_promo_item
    );
    setProductosIds(fromItem?.productos_ids ?? item?.productos_ids ?? []);
    setProductosVinculados(fromItem?.productos_vinculados ?? item?.productos_vinculados ?? []);
  }, [
    item?.id_promo_item,
    item?.productos_ids,
    item?.productos_vinculados,
    bloqueData?.id_promo_bloque,
    bloqueData?.items,
  ]);

  useEffect(() => {
    setForm({
      home_section:    item?.home_section ?? "tienda",
    categoria:       item?.categoria       ?? "Detalles y regalos",
      nombre:          item?.nombre          ?? "",
      tipo_oferta:     item?.tipo_oferta     ?? "porcentaje",
      multiplicador:   item?.multiplicador   ?? "HASTA",
      precio:          item?.precio          ?? "",
      descuento_porcentaje: item?.descuento_porcentaje ?? "",
      mostrar_precio_portada: item?.mostrar_precio_portada ?? "N",
      id_producto_portada: item?.id_producto_portada ?? "",
      descripcion:     item?.descripcion     ?? "",
      Activo:          item?.Activo          ?? "S",
    });
    setImgFile(null);
    setPreview(null);
  }, [item]);

  // Si el valor actual no está en la lista (legacy), incluirlo para no perderlo
  const opcionesMultiplicador = (() => {
    const labels = multiplicadores.map((m) => m.etiqueta);
    if (form.multiplicador && !labels.includes(form.multiplicador)) {
      return [...multiplicadores, { etiqueta: form.multiplicador }];
    }
    return multiplicadores;
  })();

  const handleVincularProductos = async (ids, products, portadaId) => {
    if (!idBloque) return;
    if (isNew || !item?.id_promo_item) {
      handleErrorMessages("Guarda el ítem primero para vincular productos al submódulo.");
      return;
    }
    setVinculando(true);
    try {
      const payload = {
        id_promo_bloque: idBloque,
        id_promo_item: item.id_promo_item,
        productos_ids: ids,
        mostrar_precio_portada: form.mostrar_precio_portada || "N",
        id_producto_portada: portadaId || "",
      };
      const saved = await vincularProductos(payload);
      const savedItem = (saved?.items || []).find((it) => it.id_promo_item === item.id_promo_item);
      setProductosIds(savedItem?.productos_ids ?? ids);
      setProductosVinculados(savedItem?.productos_vinculados ?? products);
      setForm((f) => ({
        ...f,
        id_producto_portada: savedItem?.id_producto_portada ?? portadaId ?? "",
        // Si marcan Portada en la tabla, no forzamos "con precio"; solo la imagen.
        // Si desmarcan Portada, limpiamos el id para volver a la imagen por defecto.
        mostrar_precio_portada: savedItem?.mostrar_precio_portada ?? f.mostrar_precio_portada,
      }));
      // Actualizar preview del canvas al instante
      const pid = Number(savedItem?.id_producto_portada ?? portadaId) || null;
      const prod = (savedItem?.productos_vinculados ?? products).find((p) => Number(p.id_producto) === pid);
      if (item?.id_promo_item) {
        if (pid && prod?.url_imagen) {
          onPreviewChange?.(item.id_promo_item, imgUrl(prod.url_imagen));
        } else {
          onPreviewChange?.(item.id_promo_item, preview || null);
        }
      }
      onProductosUpdated?.(saved);
      toastSuccess(`${ids.length} producto(s) vinculados al submódulo`);
    } catch (e) {
      handleErrorMessages("Error al vincular productos", e);
    } finally {
      setVinculando(false);
    }
  };

  const handleImg = (file) => {
    setImgFile(file);
    const blobUrl = URL.createObjectURL(file);
    setPreview(blobUrl);
    if (item?.id_promo_item) onPreviewChange?.(item.id_promo_item, blobUrl);
  };

  const onSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      const payload = { ...form };
      if ((payload.tipo_oferta || "pack") === "porcentaje") {
        payload.precio = ""; // no precio en oferta %
        payload.multiplicador = payload.multiplicador || "%";
      }
      Object.entries(payload).forEach(([k, v]) => fd.append(k, v ?? ""));
      fd.append("id_producto", "");
      fd.append("id_promo_bloque", item?.id_promo_bloque ?? idBloqueDefault);
      if (item?.id_promo_item) fd.append("id_promo_item", item.id_promo_item);
      if (imgFile) fd.append("imagen", imgFile);
      const result = isNew ? await crearItem(fd) : await actualizarItem(fd);
      toastSuccess(isNew ? "Ítem creado" : "Ítem actualizado");
      onSaved(result);
    } catch (e) {
      handleErrorMessages("Error al guardar", e);
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!item?.id_promo_item) return;
    setDeleting(true);
    try {
      await eliminarItem({ id_promo_item: item.id_promo_item });
      toastSuccess("Ítem eliminado");
      onDeleted(item.id_promo_item);
    } catch (e) {
      handleErrorMessages("Error al eliminar", e);
    } finally {
      setDeleting(false);
    }
  };

  const conPrecio = form.mostrar_precio_portada === "S";
  const portadaId = Number(form.id_producto_portada) || null;
  const tienePortadaProducto = Boolean(portadaId);
  const portadaProd = productosVinculados.find((p) => Number(p.id_producto) === portadaId);
  const portadaProdImg = portadaProd?.url_imagen ? imgUrl(portadaProd.url_imagen) : null;
  const imgSrcManual = preview || imgUrl(item?.imagen);
  // Si hay producto Portada → su imagen; si no → portada por defecto (subir)
  const imgSrc = tienePortadaProducto && portadaProdImg ? portadaProdImg : imgSrcManual;

  // Reflejar en el canvas: producto Portada gana; sin Portada vuelve la imagen subida
  useEffect(() => {
    if (!item?.id_promo_item) return;
    if (tienePortadaProducto && portadaProdImg) {
      onPreviewChange?.(item.id_promo_item, portadaProdImg);
    } else {
      onPreviewChange?.(item.id_promo_item, preview || null);
    }
  }, [tienePortadaProducto, portadaProdImg, preview, item?.id_promo_item]);

  return (
    <>
      <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <Typography sx={{ fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#ff8f9c" }}>
          {isNew ? "Nuevo Ítem" : "Editar Ítem"}
        </Typography>
        <Typography sx={{ fontSize: "1.05rem", fontWeight: 700, color: "#f1f5f9", lineHeight: 1.2, mt: 0.3 }}>
          Promoción Rossety
        </Typography>
        <Typography sx={{ fontSize: "0.72rem", color: "#94a3b8", mt: 0.3 }}>
          Vincula productos, configura su oferta y el destino en la web.
        </Typography>
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", px: 2.5, py: 2 }}>
        <PromoProductosVinculadosField
          idBloque={idBloque}
          productosIds={productosIds}
          productosVinculados={productosVinculados}
          onSave={handleVincularProductos}
          saving={vinculando}
          disabled={isNew}
          portadaProductId={form.id_producto_portada}
          requirePortada={false}
        />
        <Sep />
        <SectionTag>{form.home_section === "propia" ? "Título del carrusel" : "Nombre de la promoción"}</SectionTag>
        <DarkField fullWidth size="small" multiline rows={2} value={form.nombre}
          onChange={e => set("nombre", e.target.value)}
          placeholder="Ej: Sorpresas con peluche" />
        <Sep />
        <SectionTag>Sección de inicio</SectionTag>
        <FormControl fullWidth size="small" sx={{ mb: 2 }}><DarkSelect value={form.home_section || "tienda"} onChange={e => set("home_section", e.target.value)} MenuProps={CMS_SELECT_MENU_PROPS}>
          {(bloqueData?.home_sections || [{ id: "tienda", label: "Solo tienda", active: true }]).map(section => (
            <MenuItem key={section.id} value={section.id}>{section.label}{section.active ? "" : " (oculta en inicio)"}</MenuItem>
          ))}
        </DarkSelect></FormControl>
        <Typography sx={{ color: "#94a3b8", fontSize: "0.7rem", mb: 2 }}>Elige un carrusel existente o uno propio. El propio usa el nombre y la descripción de esta promoción y aparece cuando tiene productos activos. Solo tienda aplica la oferta en el catálogo.</Typography>
        <SectionTag>Tipo de oferta</SectionTag>
        <FormControl fullWidth size="small">
          <DarkSelect value={form.tipo_oferta || "pack"} onChange={e => set("tipo_oferta", e.target.value)} MenuProps={CMS_SELECT_MENU_PROPS}>
            <MenuItem value="pack">Pack (2X, 3X…)</MenuItem>
            <MenuItem value="porcentaje">Descuento por porcentaje (%)</MenuItem>
          </DarkSelect>
        </FormControl>
        <Box mt={1.5} />
        {(form.tipo_oferta || "pack") === "porcentaje" ? (
          <>
            <SectionTag>Porcentaje de descuento (%)</SectionTag>
            <DarkField
              fullWidth
              size="small"
              type="number"
              value={form.descuento_porcentaje}
              onChange={e => set("descuento_porcentaje", e.target.value)}
              placeholder="Ej: 18"
              inputProps={{ min: 0, max: 100, step: "0.01" }}
            />
          </>
        ) : (
          <>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
              <SectionTag sx={{ mb: 0 }}>Multiplicador / Etiqueta precio</SectionTag>
              <Button
                size="small"
                startIcon={<SettingsIcon sx={{ fontSize: 14 }} />}
                onClick={() => setAdminMultOpen(true)}
                sx={{
                  textTransform: "none",
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  color: "#ff8f9c",
                  minWidth: 0,
                  px: 0.75,
                  "&:hover": { bgcolor: "rgba(231,182,105,0.1)" },
                }}
              >
                Administrar
              </Button>
            </Box>
            <FormControl fullWidth size="small">
              <DarkSelect value={form.multiplicador} onChange={e => set("multiplicador", e.target.value)} MenuProps={CMS_SELECT_MENU_PROPS}>
                {opcionesMultiplicador.map((m) => (
                  <MenuItem key={m.etiqueta} value={m.etiqueta}>{m.etiqueta}</MenuItem>
                ))}
              </DarkSelect>
            </FormControl>
            <MultiplicadoresAdminDialog
              open={adminMultOpen}
              onClose={() => setAdminMultOpen(false)}
              onChanged={loadMultiplicadores}
            />
            <Box mt={1.5} />
            <SectionTag>Precio pack (S/.)</SectionTag>
            <DarkField fullWidth size="small" type="number" value={form.precio} onChange={e => set("precio", e.target.value)} placeholder="45.00" />
          </>
        )}
        <Box mt={1.5} />
        {form.home_section === "propia" && <>
          <SectionTag>Descripción del carrusel</SectionTag>
          <DarkField fullWidth size="small" multiline rows={2} value={form.descripcion} onChange={e => set("descripcion", e.target.value)} placeholder="Ej: Detalles para acompañar tu regalo" />
        </>}
        <Sep />
        <SectionTag>Estado</SectionTag>
        <FormControl fullWidth size="small">
          <DarkSelect value={form.Activo} onChange={e => set("Activo", e.target.value)} MenuProps={CMS_SELECT_MENU_PROPS}>
            <MenuItem value="S">Activo</MenuItem>
            <MenuItem value="N">Inactivo</MenuItem>
          </DarkSelect>
        </FormControl>
      </Box>

      <Box sx={{ px: 2.5, py: 2, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <Stack spacing={1}>
          <Stack direction="row" spacing={1}>
            <Button
              fullWidth variant="contained" startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
              onClick={onSave} disabled={saving}
              sx={{ background: "linear-gradient(135deg,#172144,#121a36)", color: "#fff", fontWeight: 700, borderRadius: 1.5, textTransform: "none" }}
            >
              {isNew ? "Crear ítem" : "Guardar cambios"}
            </Button>
            <IconButton onClick={onClose} sx={{ border: "1px solid rgba(255,255,255,0.15)", color: "#94a3b8", borderRadius: 1.5, px: 1.5 }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>
          {!isNew && (
            <Button
              fullWidth variant="outlined" startIcon={deleting ? <CircularProgress size={14} /> : <DeleteOutlineIcon />}
              onClick={onDelete} disabled={deleting}
              sx={{ borderColor: "#e74c3c", color: "#e74c3c", borderRadius: 1.5, textTransform: "none", "&:hover": { bgcolor: "rgba(231,76,60,0.08)" } }}
            >
              Eliminar ítem
            </Button>
          )}
        </Stack>
      </Box>
    </>
  );
}

// Each card describes a real promotion, not an inherited storefront advertisement.
function OfertaCard({ item, sections, onEditItem, blockActive }) {
  const products = item.productos_vinculados || [];
  const count = item.productos_count ?? item.productos_ids?.length ?? products.length;
  const own = item.home_section === "propia";
  const destination = own ? "Inicio · " + item.nombre : (sections.find(section => section.id === item.home_section)?.label || "Solo tienda");
  const active = blockActive && item.Activo === "S";
  const offer = item.oferta_label || "Sin descuento configurado";
  return <Paper component="article" elevation={0} sx={{ border: "1px solid #f0d9dc", borderRadius: 3, overflow: "hidden", minWidth: 0, display: "flex", flexDirection: "column" }}>
    <Box sx={{ p: 2.5, bgcolor: "#fff8f7" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
        <Typography component="h3" sx={{ fontFamily: "Georgia, serif", color: "#311e22", fontSize: "1.3rem", fontWeight: 600, overflowWrap: "anywhere" }}>{item.nombre || "Promoción sin nombre"}</Typography>
        <IconButton onClick={onEditItem} aria-label={"Editar " + (item.nombre || "promoción")} sx={{ color: ACCENT, bgcolor: "#fff", border: "1px solid #f0d9dc", flexShrink: 0 }}><EditIcon fontSize="small" /></IconButton>
      </Box>
      <Typography sx={{ color: "#665358", fontSize: "0.8rem", mt: 1 }}>Destino: {destination}</Typography>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1.5 }}>
        <Box sx={{ px: 1.2, py: 0.5, borderRadius: 1, bgcolor: active ? "#fce7e9" : "#ececec", color: active ? "#a8152b" : "#555", fontSize: "0.75rem", fontWeight: 600 }}>{active ? "Activa" : "Inactiva"}</Box>
        <Typography sx={{ color: "#665358", fontSize: "0.8rem", alignSelf: "center" }}>{count} {count === 1 ? "producto vinculado" : "productos vinculados"}</Typography>
      </Box>
    </Box>
    <Box sx={{ p: 2.5, flex: 1 }}>
      <Typography sx={{ color: item.oferta_configurada ? ACCENT : "#665358", fontWeight: 700, fontSize: "0.9rem", mb: 1.5 }}>{offer}</Typography>
      {products.length ? <Stack spacing={1}>{products.slice(0, 3).map(product => <Box key={product.id_producto} sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
        {product.url_imagen ? <Box component="img" alt="" src={imgUrl(product.url_imagen)} sx={{ width: 48, height: 48, objectFit: "cover", borderRadius: 1, bgcolor: "#fff8f7" }} /> : <ImageOutlinedIcon sx={{ width: 48, color: "#997c83" }} />}
        <Box sx={{ minWidth: 0 }}><Typography sx={{ color: "#311e22", fontSize: "0.85rem", overflowWrap: "anywhere" }}>{product.nombre}</Typography>
        {product.precio != null && <Typography sx={{ color: "#665358", fontSize: "0.75rem" }}>Precio base: S/ {Number(product.precio).toFixed(2)}</Typography>}</Box>
      </Box>)}{products.length > 3 && <Typography sx={{ color: "#665358", fontSize: "0.75rem" }}>Y {products.length - 3} productos más</Typography>}</Stack> : <Typography sx={{ color: "#665358", fontSize: "0.85rem", lineHeight: 1.6 }}>Agrega productos para usar esta promoción.{item.home_section !== "tienda" ? " El carrusel se mostrará cuando tenga productos activos." : ""}</Typography>}
      {item.descripcion && <Typography sx={{ color: "#665358", fontSize: "0.8rem", mt: 2, overflowWrap: "anywhere" }}>{item.descripcion}</Typography>}
      {count > 0 && !active && <Typography sx={{ color: "#665358", fontSize: "0.75rem", mt: 1.5 }}>Activa la promoción y su grupo para publicarla.</Typography>}
    </Box>
    <Box sx={{ p: 2, pt: 0 }}><Button fullWidth variant="outlined" onClick={onEditItem} sx={{ borderColor: "#f0bfc6", color: ACCENT, borderRadius: 2, textTransform: "none" }}>Editar oferta y productos</Button></Box>
  </Paper>;
}

export function PromoBloque({ bloque, onEditBloque, onEditItem, onAddItem, onDeleteBloque }) {
  const items = bloque.items || [];
  return <Box sx={{ mb: 4 }}>
    <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 2, mb: 2 }}>
      <Box><Typography component="h2" sx={{ fontSize: "1.3rem", fontWeight: 700, color: "#311e22" }}>{bloque.subtitulo_seccion || "Promociones Rossety"}</Typography>
        <Typography sx={{ color: "#665358", fontSize: "0.8rem", mt: 0.5 }}>{items.length} promociones · Grupo {bloque.Activo === "S" ? "activo" : "inactivo"}</Typography></Box>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Button startIcon={<EditIcon />} onClick={onEditBloque} sx={{ color: ACCENT, textTransform: "none" }}>Editar grupo</Button>
        <Button startIcon={<DeleteOutlineIcon />} onClick={onDeleteBloque} sx={{ color: "#a8152b", textTransform: "none" }}>Eliminar grupo</Button>
      </Stack>
    </Box>
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2,minmax(0,1fr))", xl: "repeat(3,minmax(0,1fr))" }, gap: 2 }}>
      {items.map(item => <OfertaCard key={item.id_promo_item} item={item} sections={bloque.home_sections || []} blockActive={bloque.Activo === "S"} onEditItem={() => onEditItem(item)} />)}
      <Button startIcon={<AddIcon />} onClick={() => onAddItem(bloque.id_promo_bloque)} sx={{ minHeight: 110, border: "1px dashed #dca5ad", borderRadius: 3, color: ACCENT, bgcolor: "#fff", textTransform: "none", fontWeight: 600 }}>Agregar promoción</Button>
    </Box>
  </Box>;
}

// ─── PÁGINA PRINCIPAL ─────────────────────────────────────────────────────────
function PromoBloqueIndexPage(props) {
  const { setLoading } = props;
  const [bloques, setBloques] = useState([]);

  // Panel mode: null=closed | { type: 'bloque', data } | { type: 'item', data, idBloque }
  const [panel, setPanel] = useState(null);
  const panelOpen = !!panel;

  // Previews locales (blob) para reflejar imágenes recién elegidas en el canvas
  const [heroPreviews, setHeroPreviews] = useState({});
  const [itemPreviews, setItemPreviews] = useState({});
  const setHeroPreview = (idBloque, url) => setHeroPreviews(prev => ({ ...prev, [idBloque]: url }));
  const setItemPreview = (idItem, url) => setItemPreviews(prev => ({ ...prev, [idItem]: url }));

  const { panelLeft, panelWidth } = useCmsPanelLayout();
  useCmsPanelPush(panelOpen);

  const cargar = async () => {
    try {
      const data = await listar();
      setBloques(Array.isArray(data) ? data : []);
    } catch (e) {
      handleErrorMessages("Error al cargar", e);
    }
  };

  useEffect(() => {
    setLoading(true);
    cargar().finally(() => setLoading(false));
  }, [setLoading]);

  const closePanel = () => {
    setPanel(null);
    // Descartar previews: si se guardó, el estado ya tiene la ruta nueva del servidor
    setHeroPreviews({});
    setItemPreviews({});
  };

  // ── Actualizar bloque en estado local ──
  const onBloqueGuardado = (saved) => {
    setBloques(prev => {
      const idx = prev.findIndex(b => b.id_promo_bloque === saved.id_promo_bloque);
      if (idx >= 0) {
        const next = [...prev]; next[idx] = saved; return next;
      }
      return [...prev, saved];
    });
    closePanel();
  };

  // ── Actualizar item en estado local ──
  const onItemGuardado = (saved) => {
    setBloques(prev => prev.map(b => {
      if (b.id_promo_bloque !== saved.id_promo_bloque) return b;
      const items = b.items || [];
      const idx = items.findIndex(it => it.id_promo_item === saved.id_promo_item);
      const prevItem = idx >= 0 ? items[idx] : null;
      const merged = {
        ...(prevItem || {}),
        ...saved,
        productos_ids: saved.productos_ids ?? prevItem?.productos_ids ?? [],
        productos_count: saved.productos_count ?? prevItem?.productos_count ?? 0,
        productos_vinculados: saved.productos_vinculados ?? prevItem?.productos_vinculados ?? [],
      };
      const nextItems = idx >= 0
        ? items.map((it, i) => (i === idx ? merged : it))
        : [...items, merged];
      return { ...b, items: nextItems };
    }));
    closePanel();
  };

  const onItemEliminado = (idItem) => {
    setBloques(prev => prev.map(b => ({ ...b, items: (b.items || []).filter(it => it.id_promo_item !== idItem) })));
    closePanel();
  };

  const onDeleteBloque = async (idBloque) => {
    try {
      await eliminar({ id_promo_bloque: idBloque });
      toastSuccess("Bloque eliminado");
      setBloques(prev => prev.filter(b => b.id_promo_bloque !== idBloque));
    } catch (e) {
      handleErrorMessages("Error al eliminar", e);
    }
  };

  const onBloqueProductosUpdated = (saved) => {
    if (!saved?.id_promo_bloque) return;
    // Reemplazar bloque completo: incluye items[].productos_count / productos_ids
    setBloques(prev => prev.map(b => (
      b.id_promo_bloque === saved.id_promo_bloque ? { ...b, ...saved } : b
    )));
  };

  const bloqueDelPanel = panel?.type === "item"
    ? bloques.find(b => b.id_promo_bloque === (panel.data?.id_promo_bloque ?? panel.idBloque))
    : panel?.data;

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#fff8f7" }}>
      {/* Panel CMS */}
      <CmsPanelRoot open={panelOpen} panelLeft={panelLeft} panelWidth={panelWidth}
        sx={{ display: "flex", flexDirection: "column" }}>
        {panel?.type === "bloque" && (
          <BloquePanel
            bloque={panel.data}
            onClose={closePanel}
            onSaved={onBloqueGuardado}
            onPreviewChange={setHeroPreview}
          />
        )}
        {panel?.type === "seccion" && (
          <SeccionPanel
            bloque={panel.data}
            onClose={closePanel}
            onSaved={onBloqueGuardado}
          />
        )}
        {panel?.type === "item" && (
          <ItemPanel
            item={panel.data}
            idBloqueDefault={panel.idBloque}
            bloqueData={bloqueDelPanel}
            onClose={closePanel}
            onSaved={onItemGuardado}
            onDeleted={onItemEliminado}
            onPreviewChange={setItemPreview}
            onProductosUpdated={onBloqueProductosUpdated}
          />
        )}
      </CmsPanelRoot>

      {/* Contenido */}
      <Box sx={{ p: 3 }}>
        {/* Cabecera admin */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
          <Box>
            <Typography sx={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: ACCENT }}>
              Administrador CMS
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, color: "#1e293b" }}>
              Ofertas & Promociones
            </Typography>
            <Typography sx={{ fontSize: "0.78rem", color: "#64748b" }}>
              Configura ofertas y su ubicación: un carrusel existente, uno propio o solo la tienda.
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setPanel({ type: "bloque", data: null })}
            sx={{ background: "linear-gradient(135deg,#172144,#121a36)", color: "#fff", fontWeight: 700, borderRadius: 2, textTransform: "none", px: 3, py: 1.2 }}
          >
            Nuevo grupo
          </Button>
        </Box>

        {/* Lista de bloques */}
        {bloques.length === 0 ? (
          <Paper elevation={0} sx={{ p: 6, textAlign: "center", borderRadius: 2, border: "2px dashed #e2e8f0" }}>
            <Typography sx={{ fontSize: "1.1rem", fontWeight: 700, color: "#94a3b8", mb: 1 }}>Sin grupos de promociones</Typography>
            <Typography sx={{ fontSize: "0.80rem", color: "#cbd5e1", mb: 2 }}>
              Crea un grupo y agrega las promociones de tus detalles y regalos.
            </Typography>
            <Button
              variant="contained" startIcon={<AddIcon />}
              onClick={() => setPanel({ type: "bloque", data: null })}
              sx={{ background: "linear-gradient(135deg,#172144,#121a36)", color: "#fff", fontWeight: 700, borderRadius: 2, textTransform: "none" }}
            >
              Crear primer grupo
            </Button>
          </Paper>
        ) : (
          bloques.map(b => (
            <PromoBloque
              key={b.id_promo_bloque}
              bloque={b}
              heroPreview={heroPreviews[b.id_promo_bloque]}
              itemPreviews={itemPreviews}
              onEditBloque={() => setPanel({ type: "bloque", data: b })}
              onEditSeccion={() => setPanel({ type: "seccion", data: b })}
              onEditItem={(item) => setPanel({ type: "item", data: item, idBloque: item.id_promo_bloque })}
              onAddItem={(idBloque) => setPanel({ type: "item", data: { id_promo_bloque: idBloque }, idBloque })}
              onDeleteBloque={() => onDeleteBloque(b.id_promo_bloque)}
            />
          ))
        )}
      </Box>
    </Box>
  );
}

export default injectIntl(WithLoandingPanel(PromoBloqueIndexPage));
