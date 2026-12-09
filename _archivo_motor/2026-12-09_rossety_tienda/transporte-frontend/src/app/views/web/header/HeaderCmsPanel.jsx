import { useRef } from "react";
import {
  Box, Typography, IconButton, Stack, Button, CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import CmsPanelRoot from "app/components/cms/CmsPanelRoot";
import { ACCENT, GOLD, DarkField, SectionTag, Sep } from "../valento_cms/valentoCms";
import { TIPOS_RED, infoRed } from "../valento_cms/redesSociales";

const ZONE_META = {
  topbar:   { tag: "Barra superior", title: "Mensaje y redes",  sub: "Redes sociales, mensaje central y teléfono / WhatsApp" },
  location: { tag: "Header",         title: "Envío y ubicaciones", sub: "Sede, delivery local, recojo y envíos a otras ciudades" },
  logo:     { tag: "Header",         title: "Logo",             sub: "Imagen del logo (header y menú móvil)" },
  search:   { tag: "Header",         title: "Buscador",         sub: "Texto de ayuda del buscador" },
  nav:      { tag: "Menú",           title: "Enlaces del menú", sub: "Nombres y enlaces junto a «Categorías»" },
  promo:    { tag: "Menú",           title: "Botón destacado",  sub: "Botón con borde a la derecha del menú" },
};

const cardSx = {
  mb: 1.25, p: 1.25, bgcolor: "rgba(255,255,255,0.04)", borderRadius: "10px",
  border: "1px solid rgba(255,255,255,0.08)",
};
const addBtnSx = {
  color: ACCENT, textTransform: "none", fontSize: "0.72rem",
  border: `1px dashed ${ACCENT}`, borderRadius: "8px", px: 1.5, mt: 0.5,
};

const mover = (lista, i, d) => {
  const j = i + d;
  if (j < 0 || j >= lista.length) return lista;
  const l = [...lista];
  [l[i], l[j]] = [l[j], l[i]];
  return l;
};

export default function HeaderCmsPanel({
  open, panelLeft = 0, zone, datos = {}, onChange, onClose, onSave, saving = false,
}) {
  const fileRef = useRef(null);
  const meta = ZONE_META[zone] || {};

  const navItems    = Array.isArray(datos.nav_items) ? datos.nav_items : [];
  const logoSrc     = datos._logoPreview || datos.url_logo_resolved;

  // Redes del sitio (web_footer.footer_redes): el orden de la lista es el orden en la web
  const redes = Array.isArray(datos.footer_redes) ? datos.footer_redes : [];
  const setRedes = next => onChange("footer_redes", next.map((r, i) => ({ ...r, orden: i + 1 })));
  const updateRed = (i, cambios) => setRedes(redes.map((r, k) => (k === i ? { ...r, ...cambios } : r)));

  const setNav    = next => onChange("nav_items", next);

  const updateNav = (i, cambios) => setNav(navItems.map((it, idx) => (idx === i ? { ...it, ...cambios } : it)));

  const F = (label, key, { ph = "", help } = {}) => (
    <DarkField key={key} size="small" fullWidth label={label} value={datos[key] ?? ""}
      placeholder={ph} helperText={help}
      onChange={e => onChange(key, e.target.value)} sx={{ mb: 1.5 }} />
  );

  return (
    <CmsPanelRoot open={open} panelLeft={panelLeft}>

      <Box sx={{
        px: 2, py: 1.5, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1,
        borderBottom: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(0,0,0,0.25)", flexShrink: 0,
      }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ color: ACCENT, fontSize: "0.58rem", fontWeight: 700,
            letterSpacing: "0.08em", textTransform: "uppercase" }}>{meta.tag}</Typography>
          <Typography sx={{ fontWeight: 700, color: "#f1f5f9", lineHeight: 1.3, fontSize: "0.9rem" }}>{meta.title}</Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.60rem", display: "block" }}>{meta.sub}</Typography>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: "#94a3b8", flexShrink: 0, "&:hover": { color: ACCENT } }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 1.5 }}>

        {zone === "topbar" && <>
          <SectionTag>Centro</SectionTag>
          {F("Mensaje", "topbar_mensaje_centro", { ph: "Detalles únicos para cada ocasión · Pide por WhatsApp" })}
          {F("Teléfono / WhatsApp", "telefono_numero", { ph: "964 381 275", help: "Se muestra junto al mensaje y es el número de los botones de WhatsApp de la web." })}
          <Sep />
          <SectionTag>Redes sociales</SectionTag>
          <Typography sx={{ fontSize: "0.60rem", color: "#64748b", lineHeight: 1.6, mb: 1.25 }}>
            Se usan en el header, el footer y la página de contacto. Aparecen a la izquierda, en el mismo orden. El enlace de WhatsApp lo arma la web con el teléfono.
          </Typography>
          {redes.map((r, i) => {
            const info = infoRed(r.tipo);
            return (
              <Box key={i} sx={cardSx}>
                <Box sx={{ display: "flex", gap: 0.75, alignItems: "center", mb: 0.75 }}>
                  <Box sx={{ width: 30, height: 30, borderRadius: "50%", background: info.color, color: "#fff", flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <info.Icon sx={{ fontSize: 16 }} />
                  </Box>
                  <DarkField select size="small" label="Red" value={info.tipo} sx={{ flex: 1 }}
                    SelectProps={{ native: true }}
                    onChange={e => updateRed(i, { tipo: e.target.value, etiqueta: infoRed(e.target.value).label })}>
                    {TIPOS_RED.map(t => <option key={t.tipo} value={t.tipo} style={{ color: "#111" }}>{t.label}</option>)}
                  </DarkField>
                </Box>
                <DarkField size="small" fullWidth label="Enlace" placeholder={info.ph} value={r.url || ""}
                  onChange={e => updateRed(i, { url: e.target.value })} />
                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  <IconButton size="small" disabled={i === 0} onClick={() => setRedes(mover(redes, i, -1))} sx={{ color: "#94a3b8" }}>
                    <ArrowUpwardIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                  <IconButton size="small" disabled={i === redes.length - 1} onClick={() => setRedes(mover(redes, i, 1))} sx={{ color: "#94a3b8" }}>
                    <ArrowDownwardIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                  <IconButton size="small" onClick={() => setRedes(redes.filter((_, k) => k !== i))} sx={{ color: "#ef4444" }}>
                    <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                </Box>
              </Box>
            );
          })}
          <Button size="small" startIcon={<AddIcon />} sx={addBtnSx}
            onClick={() => setRedes([...redes, { tipo: "twitter", etiqueta: infoRed("twitter").label, url: "" }])}>
            Agregar red social
          </Button>
        </>}

        {zone === "logo" && <>
          <SectionTag>Logo del sitio</SectionTag>
          <input type="file" ref={fileRef} hidden
            accept="image/jpeg,image/png,image/jpg,image/gif,image/svg+xml,image/webp"
            onChange={e => {
              const file = e.target.files?.[0];
              if (!file) return;
              onChange("_logoFile", file);
              const reader = new FileReader();
              reader.onload = ev => onChange("_logoPreview", ev.target.result);
              reader.readAsDataURL(file);
            }} />
          <Box onClick={() => fileRef.current?.click()} sx={{
            border: `2px dashed ${logoSrc ? ACCENT : "rgba(255,255,255,0.18)"}`, borderRadius: "10px", height: 110,
            display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
            bgcolor: "#172144", overflow: "hidden", mb: 1,
          }}>
            {logoSrc ? (
              <Box component="img" src={logoSrc} alt="Logo" sx={{ maxHeight: 80, maxWidth: "90%", objectFit: "contain" }} />
            ) : (
              <Box sx={{ textAlign: "center", color: "#94a3b8" }}>
                <ImageOutlinedIcon sx={{ fontSize: 32, opacity: 0.5 }} />
                <Typography sx={{ fontSize: "0.62rem" }}>Clic para subir logo</Typography>
              </Box>
            )}
          </Box>
          <Typography sx={{ fontSize: "0.60rem", color: "#64748b", lineHeight: 1.6 }}>
            Se muestra sobre fondo azul marino: usa un logo claro o con fondo transparente (PNG o SVG).
          </Typography>
          {datos._logoPreview && (
            <Button size="small" startIcon={<DeleteOutlineIcon />}
              onClick={() => { onChange("_logoPreview", null); onChange("_logoFile", null); }}
              sx={{ color: "#ef4444", textTransform: "none", fontSize: "0.72rem", mt: 1 }}>
              Quitar imagen nueva
            </Button>
          )}
        </>}

        {zone === "location" && <>
          <Typography sx={{ fontSize: "0.62rem", color: "#94a3b8", lineHeight: 1.6, mb: 1.25 }}>
            El cliente elige <b>envío a domicilio</b>, <b>recojo en Rossety</b> o <b>envío por agencia</b>. La dirección se completa al comprar y los envíos se confirman por WhatsApp.
          </Typography>
          <SectionTag>Sede principal</SectionTag>
          {F("Localidad de la sede", "top_ubicacion", { ph: "Relave, Ayacucho" })}
          {F("Dirección de la tienda (recojo)", "sede_direccion", { ph: "Dirección de la tienda en Relave, Ayacucho" })}
          {F("Horario de atención", "sede_horario", { ph: "Lun - Sáb: 9:00 - 18:00" })}
          <Sep />
          <SectionTag>Envío a otras ciudades</SectionTag>
          {F("Texto informativo", "envio_nacional_texto", { multiline: true, minRows: 3, ph: "Enviamos a todo el Perú por agencia…" })}
        </>}

        {zone === "search" && <>
          <SectionTag>Buscador</SectionTag>
          {F("Texto de ayuda", "buscador_placeholder", { ph: "¿Qué estás buscando?" })}
        </>}

        {zone === "nav" && <>
          {navItems.map((item, i) => (
            <Box key={i} sx={cardSx}>
              <Box sx={{ display: "flex", gap: 0.75, mb: 0.75 }}>
                <DarkField size="small" label="Nombre" value={item.label || ""} sx={{ flex: 1 }}
                  onChange={e => updateNav(i, { label: e.target.value })} />
                <DarkField size="small" label="Enlace" value={item.href || ""} placeholder="/ruta" sx={{ flex: 1 }}
                  onChange={e => updateNav(i, { href: e.target.value })} />
              </Box>
              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <IconButton size="small" disabled={i === 0} onClick={() => setNav(mover(navItems, i, -1))} sx={{ color: "#94a3b8" }}>
                  <ArrowUpwardIcon sx={{ fontSize: 15 }} />
                </IconButton>
                <IconButton size="small" disabled={i === navItems.length - 1} onClick={() => setNav(mover(navItems, i, 1))} sx={{ color: "#94a3b8" }}>
                  <ArrowDownwardIcon sx={{ fontSize: 15 }} />
                </IconButton>
                <IconButton size="small" onClick={() => setNav(navItems.filter((_, k) => k !== i))} sx={{ color: "#ef4444" }}>
                  <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                </IconButton>
              </Box>
            </Box>
          ))}
          <Button size="small" startIcon={<AddIcon />} sx={addBtnSx}
            onClick={() => setNav([...navItems, { label: "Nuevo", href: "/" }])}>
            Agregar enlace
          </Button>
          <Sep />
          <SectionTag>Categorías (desplegable)</SectionTag>
          <Typography sx={{ fontSize: "0.60rem", color: "#64748b", lineHeight: 1.6, mb: 0.75 }}>
            El desplegable «Categorías» toma los nombres de Productos ▸ Categorías:
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
            {(datos.categorias || []).map(c => (
              <Box key={c.slug} sx={{ px: 1, py: 0.25, borderRadius: "999px", border: "1px solid rgba(255,255,255,0.15)",
                fontSize: "0.62rem", color: "#cbd5e1" }}>{c.name}</Box>
            ))}
          </Box>
        </>}

        {zone === "promo" && <>
          <SectionTag>Botón del menú</SectionTag>
          {F("Texto", "nav_promo_texto", { ph: "Temporada girasoles" })}
          {F("Enlace", "nav_promo_url", { ph: "/tienda?cat=girasoles" })}
        </>}

      </Box>

      <Box sx={{ px: 2, py: 1.5, borderTop: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(0,0,0,0.25)", flexShrink: 0 }}>
        <Stack direction="row" spacing={1}>
          <Button fullWidth variant="contained" onClick={onSave} disabled={saving}
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
            sx={{ bgcolor: GOLD, color: "#fff", fontWeight: 700, borderRadius: "9px", "&:hover": { bgcolor: "#6f5423" } }}>
            {saving ? "Guardando..." : "Guardar cambios"}
          </Button>
          <Button variant="outlined" onClick={onClose} sx={{ borderColor: "rgba(255,255,255,0.20)", color: "#94a3b8", minWidth: 44 }}>
            <CloseIcon fontSize="small" />
          </Button>
        </Stack>
      </Box>
    </CmsPanelRoot>
  );
}
