import React, { useState, useEffect, useRef } from "react";
import {
  Box, Typography, Button, IconButton, TextField,
  Stack, Divider, CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import SaveIcon          from "@mui/icons-material/Save";
import CloseIcon         from "@mui/icons-material/Close";
import EditIcon          from "@mui/icons-material/Edit";
import PhotoCameraIcon   from "@mui/icons-material/PhotoCamera";
import InstagramIcon     from "@mui/icons-material/Instagram";
import FacebookIcon      from "@mui/icons-material/Facebook";
import WhatsAppIcon      from "@mui/icons-material/WhatsApp";
import YouTubeIcon       from "@mui/icons-material/YouTube";
import MusicNoteIcon     from "@mui/icons-material/MusicNote";
import LinkedInIcon      from "@mui/icons-material/LinkedIn";
import TwitterIcon       from "@mui/icons-material/Twitter";
import LinkIcon          from "@mui/icons-material/Link";
import OpenInNewIcon     from "@mui/icons-material/OpenInNew";
import ArticleIcon       from "@mui/icons-material/Article";
import { injectIntl }   from "react-intl";

import { obtener, actualizar, actualizarLogos, buildFooterTextPayload, normalizeFooterRedes } from "../../../api/web_footer.api";
import "./FooterRossetyPreview.css";
import FooterPaymentEditor from "./FooterPaymentEditor";
import { normalizePaymentLogos } from "./footerPaymentLogos";
import FooterRedesEditor from "./FooterRedesEditor";
import ModalDocumentIndexPage from "../../../components/Modales/modal_footer/ModalDocumentIndexPage";
import { handleErrorMessages, toastSuccess } from "../../../components/notify-messages";
import { WithLoandingPanel } from "../../../utils/withLoandingPanel";
import { authJWTConfig }   from "app/authJWTConfig";
import CmsPanelRoot        from "app/components/cms/CmsPanelRoot";
import useCmsPanelLayout   from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";

const DomainBackend = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;
const ACCENT = "#c0392b";

const imgUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("blob")) return path;
  return DomainBackend + path;
};

const parseJson = (v, fallback = []) => {
  if (!v) return fallback;
  if (Array.isArray(v)) return v;
  try { return JSON.parse(v); } catch { return fallback; }
};

const LEGALES_URLS = {
  "términos y condiciones": "/terminos-condiciones",
  "terminos y condiciones": "/terminos-condiciones",
  "políticas de privacidad": "/politica-privacidad",
  "politicas de privacidad": "/politica-privacidad",
  "libro de reclamaciones": "/libro-reclamaciones",
};

const DEFAULT_LEGALES = [
  {
    "label": "Inicio",
    "url": "/"
  },
  {
    "label": "Tienda",
    "url": "/tienda"
  },
  {
    "label": "Nosotros",
    "url": "/nosotros"
  },
  {
    "label": "Contacto",
    "url": "/contacto"
  },
  {
    "label": "Métodos de pago",
    "url": "/contacto#pagos"
  },
  {
    "label": "Preguntas frecuentes",
    "url": "/contacto#faq"
  }
];

// Mismos valores por defecto que resources/views/web/partials/liam/footer.blade.php
const DEFAULT_TIENDA = [
  {
    "label": "Ramos y Detalles",
    "url": "/tienda?cat=ramos"
  },
  {
    "label": "Peluches",
    "url": "/tienda?cat=peluches"
  },
  {
    "label": "Cajas de Regalo",
    "url": "/tienda?cat=cajas"
  },
  {
    "label": "Accesorios",
    "url": "/tienda?cat=accesorios"
  },
  {
    "label": "Hot Wheels y Motos",
    "url": "/tienda?cat=hotwheels"
  },
  {
    "label": "Globos y Complementos",
    "url": "/tienda?cat=complementos"
  },
  {
    "label": "Temporada Girasoles",
    "url": "/tienda?cat=girasoles"
  }
];

/** Normaliza string legacy o {label,url} → {label, url} */
const normalizeLinkItem = (item, defaultUrl = "/tienda") => {
  if (typeof item === "string") {
    const label = item.trim();
    const key = label.toLowerCase();
    const mapped = LEGALES_URLS[key];
    return { label, url: mapped || defaultUrl };
  }
  if (item && typeof item === "object") {
    const label = String(item.label ?? item.texto ?? item.nombre ?? "").trim();
    const url = String(item.url ?? item.href ?? "").trim() || defaultUrl;
    return { label, url };
  }
  return { label: "", url: defaultUrl };
};

const normalizeLinks = (raw, fallback, defaultUrl = "/tienda") => {
  const arr = Array.isArray(raw) ? raw : parseJson(raw, fallback);
  return (Array.isArray(arr) ? arr : fallback).map((i) => normalizeLinkItem(i, defaultUrl));
};

const linkHref = (item, fallback = "/tienda") => {
  if (typeof item === "string") {
    return LEGALES_URLS[item.toLowerCase().trim()] || fallback;
  }
  return item?.url || item?.href || fallback;
};

const LEGAL_DOCUMENTS = [
  { id: 2, label: "Términos y Condiciones", url: "/terminos-condiciones" },
  { id: 3, label: "Política de Privacidad", url: "/politica-privacidad" },
];

const legalHref = (item) => {
  if (item && typeof item === "object" && (item.url || item.href)) {
    return item.url || item.href;
  }
  const label = typeof item === "string" ? item : (item?.label || "");
  return LEGALES_URLS[String(label || "").toLowerCase().trim()] || "/terminos-condiciones";
};

const publicUrl = (path) => /^https?:\/\//i.test(path) ? path : `${DomainBackend.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;

const RED_ICON_BY_TIPO = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  tiktok: MusicNoteIcon,
  whatsapp: WhatsAppIcon,
  youtube: YouTubeIcon,
  linkedin: LinkedInIcon,
  twitter: TwitterIcon,
};

// ─── Styled ───────────────────────────────────────────────────────────────────
const DarkField = styled(TextField)(() => ({
  "& .MuiInputBase-root": { backgroundColor: "rgba(255,255,255,0.07)", color: "#f1f5f9", borderRadius: 6 },
  "& .MuiInputBase-input": { color: "#f1f5f9", WebkitTextFillColor: "#f1f5f9" },
  "& .MuiInputBase-input.Mui-disabled": {
    color: "#e2e8f0",
    WebkitTextFillColor: "#e2e8f0",
    opacity: 1,
  },
  "& .MuiInputBase-root.Mui-disabled": {
    backgroundColor: "rgba(255,255,255,0.05)",
    opacity: 1,
  },
  "& .MuiInputLabel-root": { color: "#94a3b8" },
  "& .MuiInputLabel-root.Mui-disabled": { color: "#94a3b8" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(192,57,43,0.6)" },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT },
  "& .MuiInputLabel-root.Mui-focused": { color: ACCENT },
}));

const SectionTag = styled(Typography)(() => ({
  fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.10em",
  textTransform: "uppercase", color: ACCENT, marginBottom: 4, marginTop: 2,
}));

const Sep = () => <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 1.5 }} />;

// ─── Upload mini ──────────────────────────────────────────────────────────────
function ImgUpload({ src, onChange, size = 72 }) {
  const ref = useRef();
  return (
    <Box
      onClick={() => ref.current.click()}
      sx={{
        width: size, height: size, borderRadius: 1, cursor: "pointer",
        border: "2px dashed rgba(255,255,255,0.2)", display: "flex",
        alignItems: "center", justifyContent: "center", flexShrink: 0,
        bgcolor: "rgba(255,255,255,0.05)", overflow: "hidden",
        "&:hover": { borderColor: ACCENT },
      }}
    >
      {src
        ? <Box component="img" src={src} sx={{ width: "100%", height: "100%", objectFit: "contain" }} />
        : <PhotoCameraIcon sx={{ color: "#475569", fontSize: 22 }} />
      }
      <input ref={ref} type="file" accept="image/*" hidden onChange={e => onChange(e.target.files[0])} />
    </Box>
  );
}

// ─── Zonas editables del canvas ───────────────────────────────────────────────
const ZONES = [
  {
    "id": "marca",
    "label": "Logo y descripción"
  },
  {
    "id": "redes",
    "label": "Redes sociales"
  },
  {
    "id": "tienda",
    "label": "Categorías"
  },
  {
    "id": "legales",
    "label": "Enlaces"
  },
  {
    "id": "horarios",
    "label": "Contacto y horarios"
  },
  {
    "id": "pagos",
    "label": "Medios de pago"
  },
  {
    "id": "reclamos",
    "label": "Libro de Reclamaciones"
  },
  {
    "id": "bottom",
    "label": "Copyright y lema"
  },
  {
    "id": "legal",
    "label": "Términos y políticas"
  }
];

// ─── CANVAS FOOTER (réplica de resources/views/web/rossety/partials/footer.blade.php) ──
// Estilos copiados de public/temp02/css/footer-luxe.css. Si cambias el footer de la
// web, actualiza también este bloque para que la vista previa siga igual.
const VF_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Montserrat:wght@400;500;600&display=swap";


const FOOTER_CONFIG_DEFAULTS = { pagos_titulo: "Medios de pago", whatsapp_etiqueta: "WhatsApp", direccion_etiqueta: "Dirección", horario_etiqueta: "Horario", reclamos_titulo: "Libro de Reclamaciones", reclamos_subtitulo: "Tu opinión nos importa", reclamos_imagen: "rossety/assets/images/inicio/libro-reclamaciones.png" };
const footerConfig = (data) => {
 let value = data?.rossety_footer_config;
 if (typeof value === "string") { try { value = JSON.parse(value); } catch { value = {}; } }
 return { ...FOOTER_CONFIG_DEFAULTS, ...(value && !Array.isArray(value) && typeof value === "object" ? value : {}) };
};
function FooterEditZone({ id, active, onEdit, children, className = "" }) {
 const label = ZONES.find(z => z.id === id)?.label || id;
 return <div className={'rsc-edit-zone '+className+(active === id ? ' is-active' : '')} onClick={e => {e.stopPropagation();onEdit(id);}}>
 {children}<IconButton className="rsc-edit-button" size="small" aria-label={'Editar '+label} title={'Editar '+label} onClick={e => {e.stopPropagation();onEdit(id);}}><EditIcon sx={{fontSize:16}}/></IconButton></div>;
}
function FooterCanvas({ data, logoSrc, onEdit, active }) {
 const cats = normalizeLinks(data?.links_tienda, DEFAULT_TIENDA);
 const links = normalizeLinks(data?.links_legales, DEFAULT_LEGALES);
 const redes = normalizeFooterRedes(data).filter(r => String(r.url || '').trim());
 const hours = parseJson(data?.horarios_data, [{dia:'Lun - Sáb',hora:'9:00 - 20:00'},{dia:'Domingos',hora:'con pedido previo'}]);
 const payments = normalizePaymentLogos(data?.metodos_pago);
 const conf = footerConfig(data);
 const zone = (id, children, className = '') => <FooterEditZone id={id} active={active} onEdit={onEdit} className={className}>{children}</FooterEditZone>;
 const title = (text, icon) => <h3 className="rsc-footer__title"><span className="rsc-footer__icon"><i className={'ph-fill '+icon}/></span>{text}</h3>;
 const list = items => <ul className="rsc-footer__links">{items.map((l,i)=><li key={i}><a href={l.url}><i className="ph-bold ph-caret-right"/>{l.label}</a></li>)}</ul>;
 const icons = {facebook:'ph-facebook-logo',tiktok:'ph-tiktok-logo',instagram:'ph-instagram-logo',whatsapp:'ph-whatsapp-logo',youtube:'ph-youtube-logo',twitter:'ph-x-logo',linkedin:'ph-linkedin-logo'};
 return <div className="rossety-footer-preview">
 <link rel="stylesheet" href={VF_FONTS_HREF}/>
 <link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.0.3/src/fill/style.css"/>
 <link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.0.3/src/bold/style.css"/>

 <footer className="rsc-footer rsc-footer--in">
 <span className="rsc-footer__glow rsc-footer__glow--1"/><span className="rsc-footer__glow rsc-footer__glow--2"/>
 <div className="rsc-container rsc-footer__top">
 <div className="rsc-footer__col rsc-footer__brand">
 {zone('marca',<><a href="/"><img className="rsc-footer__logo" src={logoSrc || publicUrl('/rossety/assets/images/inicio/logo-principal.svg')} alt="Detalles Rossety"/></a><p className="rsc-footer__about">{data?.descripcion_footer ?? 'Detalles únicos para cada ocasión. Ramos, peluches, cajas y accesorios hechos con amor para sorprender a quien más quieres.'}</p></>)}
 {zone('redes',<div className="rsc-footer__social">{redes.map((r,i)=><a key={i} href={r.url} aria-label={r.etiqueta || r.tipo}><i className={'ph-fill '+(icons[r.tipo] || 'ph-link')}/></a>)}</div>)}
 </div>
 {zone('tienda',<>{title(data?.titulo_sobre_nosotros ?? 'Categorías','ph-gift')}{list(cats)}</>,'rsc-footer__col')}
 <div className="rsc-footer__col">{zone('legales',<>{title(data?.titulo_escribenos ?? 'Enlaces','ph-compass')}{list(links)}</>)}
 {zone('pagos',<><p className="rsc-footer__mini">{conf.pagos_titulo}</p><div className="rsc-footer__pay">{payments.map(p => <img key={p.id} className="rsc-footer__payment-logo" src={imgUrl(p.imagen)} alt={p.nombre} loading="lazy"/>)}</div></>)}
 </div>
 <div className="rsc-footer__col">{zone('horarios',<>{title(data?.titulo_llamanos ?? 'Contáctanos','ph-chat-circle-dots')}<ul className="rsc-footer__contact"><li><span className="rsc-footer__ci"><i className="ph-fill ph-whatsapp-logo"/></span><span><small>{conf.whatsapp_etiqueta}</small>{data?.contacto_telefono}</span></li><li><span className="rsc-footer__ci"><i className="ph-fill ph-map-pin"/></span><span><small>{conf.direccion_etiqueta}</small>{data?.contacto_direccion}</span></li><li><span className="rsc-footer__ci"><i className="ph-fill ph-clock"/></span><span><small>{conf.horario_etiqueta}</small>{hours.map((h,i)=><React.Fragment key={i}>{h.dia} {h.hora}{i<hours.length-1 && <br/>}</React.Fragment>)}</span></li></ul></>)}
 {zone('reclamos',<a className="rsc-claims" href={publicUrl('/libro-reclamaciones')}><img src={imgUrl(conf.reclamos_imagen)} alt=""/><span className="rsc-claims__text"><b>{conf.reclamos_titulo}</b><small>{conf.reclamos_subtitulo}</small></span><i className="ph-bold ph-arrow-up-right"/></a>)}
 </div></div>
 <div className="rsc-footer__divider"><span><i className="ph-fill ph-heart"/></span></div>
 <div className="rsc-container rsc-footer__bottom">{zone('bottom',<span>{String(data?.texto_copyright ?? ('© '+new Date().getFullYear()+' Detalles Rossety. Todos los derechos reservados.')).replace(/<[^>]*>/g,'')}</span>)}{zone('legal',<nav className="rsc-footer__legal"><a>Términos y condiciones</a><i /><a>Políticas de privacidad</a></nav>)}{zone('bottom',<span className="rsc-footer__slogan">{data?.footer_cta_subtitulo ?? 'Detalles que enamoran, momentos que perduran.'}</span>)}</div>
 </footer></div>;
}

function LinksEditor({ form, setArr, fieldKey, fallback, defaultUrl = "/tienda" }) {
    const items = normalizeLinks(form?.[fieldKey], fallback, defaultUrl);
    const updateItem = (i, patch) => {
      const next = items.map((it, j) => (j === i ? { ...it, ...patch } : it));
      setArr(fieldKey, next);
    };
    return (
      <Box>
        {items.map((item, i) => (
          <Box key={i} sx={{ mb: 1.2, p: 1, borderRadius: 1, border: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(255,255,255,0.02)" }}>
            <Box sx={{ display: "flex", gap: 0.5, mb: 0.6 }}>
              <DarkField
                size="small"
                fullWidth
                label="Texto"
                placeholder="Nombre del enlace"
                value={item.label}
                onChange={(e) => updateItem(i, { label: e.target.value })}
              />
              <IconButton
                size="small"
                onClick={() => setArr(fieldKey, items.filter((_, j) => j !== i))}
                sx={{ color: "#e74c3c", alignSelf: "center" }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
            <DarkField
              size="small"
              fullWidth
              label="URL"
              placeholder="/tienda o https://..."
              value={item.url}
              onChange={(e) => updateItem(i, { url: e.target.value })}
              InputProps={{
                endAdornment: item.url ? (
                  <IconButton
                    size="small"
                    href={item.url.startsWith("http") ? item.url : publicUrl(item.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: "#94a3b8" }}
                  >
                    <OpenInNewIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                ) : null,
              }}
            />
          </Box>
        ))}
        <Button
          size="small"
          onClick={() => setArr(fieldKey, [...items, { label: "", url: defaultUrl }])}
          sx={{ color: ACCENT, textTransform: "none", fontSize: "0.72rem" }}
        >
          + Agregar enlace
        </Button>
      </Box>
    );
}

// ─── PANEL CMS ─────────────────────────────────────────────────────────────────
function FooterPanel({ section, form, logoSrc, onChange, onLogoChange, onClose, onSave, saving, onDocumentOpen, onPaymentsChange }) {
  const set = (k, v) => onChange(k, v);

  const parseArr = (key, fallback) => parseJson(form?.[key], fallback);
  const setArr   = (key, arr)      => set(key, JSON.stringify(arr));

  const meta = ZONES.find(z => z.id === section) || {};
  const conf = footerConfig(form);
  const configField = (key, label) => <DarkField key={key} fullWidth size="small" label={label} value={conf[key]} onChange={e => set("rossety_footer_config", JSON.stringify({...conf,[key]:e.target.value}))} sx={{mb:1.5}}/>;

  // helpers para arrays de links {label, url}



  return (
    <>
      <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <Typography sx={{ fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#f97316" }}>
          Editar sección
        </Typography>
        <Typography sx={{ fontSize: "1.05rem", fontWeight: 700, color: "#f1f5f9", lineHeight: 1.2, mt: 0.3 }}>
          {meta.label}
        </Typography>
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", px: 2.5, py: 2 }}>

        {/* ── MARCA ── */}
        {["marca", "redes"].includes(section) && (<>
          <SectionTag>Logo</SectionTag>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
            <ImgUpload src={logoSrc} onChange={onLogoChange} size={72} />
            <Typography sx={{ fontSize: "0.68rem", color: "#64748b" }}>
              Haz clic para cambiar el logo
            </Typography>
          </Box>
          <Sep />
          <SectionTag>Descripción</SectionTag>
          <DarkField fullWidth size="small" multiline rows={3}
            value={form?.descripcion_footer || ""}
            onChange={e => set("descripcion_footer", e.target.value)} />
          <Sep />
          <SectionTag>Redes sociales</SectionTag>
          <Typography sx={{ fontSize: "0.65rem", color: "#64748b", mb: 1.5, lineHeight: 1.5 }}>
            Agrega, edita, elimina u ordena los iconos que aparecen bajo la descripción del footer.
          </Typography>
          <FooterRedesEditor
            redes={Array.isArray(form?.footer_redes) ? form.footer_redes : normalizeFooterRedes(form)}
            onChange={(list) => onChange("footer_redes", list)}
          />
        </>)}

        {/* ── TIENDA ── */}
        {section === "tienda" && (<>
          <SectionTag>Título de columna</SectionTag>
          <DarkField fullWidth size="small" value={form?.titulo_sobre_nosotros ?? "Categorías"} onChange={e => set("titulo_sobre_nosotros", e.target.value)} />
          <Sep />
          <SectionTag>Enlaces</SectionTag>
          <Typography sx={{ fontSize: "0.65rem", color: "#64748b", mb: 1, lineHeight: 1.5 }}>
            Cada ítem tiene texto visible y URL de destino (ej. <code>/tienda</code> o una URL completa).
          </Typography>
          <LinksEditor form={form} setArr={setArr} fieldKey="links_tienda" fallback={DEFAULT_TIENDA} defaultUrl="/tienda" />
        </>)}

        {/* ── LEGALES ── */}
        {section === "legales" && (<>
          <SectionTag>Título de columna</SectionTag>
          <DarkField fullWidth size="small" value={form?.titulo_escribenos ?? "Enlaces"} onChange={e => set("titulo_escribenos", e.target.value)} />
          <Sep />
          <SectionTag>Enlaces del menú</SectionTag>
          <Typography sx={{ fontSize: "0.65rem", color: "#64748b", mb: 1, lineHeight: 1.5 }}>
            Edita los enlaces de navegación del footer. Cada enlace tiene texto y URL de destino.
          </Typography>
          <LinksEditor form={form} setArr={setArr} fieldKey="links_legales" fallback={DEFAULT_LEGALES} defaultUrl="/terminos-condiciones" />
          <Button
            size="small"
            onClick={() => onChange("links_legales", JSON.stringify(DEFAULT_LEGALES))}
            sx={{ color: ACCENT, textTransform: "none", fontSize: "0.72rem", mt: 0.5 }}
          >
            Restaurar enlaces por defecto
          </Button>
          <Sep />
          <SectionTag>Contenido de las páginas</SectionTag>
          <Typography sx={{ fontSize: "0.65rem", color: "#64748b", mb: 1.2, lineHeight: 1.5 }}>
            Edita el texto legal que verá el cliente al hacer clic en cada enlace del menú.
          </Typography>
          <Stack spacing={0.8}>
            {LEGAL_DOCUMENTS.map((doc) => (
              <Box
                key={doc.id}
                sx={{
                  display: "flex", alignItems: "center", gap: 0.8,
                  p: 1, borderRadius: 1,
                  border: "1px solid rgba(255,255,255,0.1)",
                  bgcolor: "rgba(255,255,255,0.03)",
                }}
              >
                <ArticleIcon sx={{ fontSize: 18, color: ACCENT, flexShrink: 0 }} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#f1f5f9" }}>
                    {doc.label}
                  </Typography>
                  <Typography sx={{ fontSize: "0.58rem", color: "#64748b" }}>{doc.url}</Typography>
                </Box>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<EditIcon sx={{ fontSize: 14 }} />}
                  onClick={() => onDocumentOpen?.(doc.id)}
                  sx={{
                    fontSize: "0.62rem", textTransform: "none", flexShrink: 0,
                    borderColor: "rgba(255,255,255,0.2)", color: "#e2e8f0",
                    "&:hover": { borderColor: ACCENT, color: "#fff" },
                  }}
                >
                  Editar
                </Button>
                <IconButton
                  size="small"
                  href={publicUrl(doc.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ color: "#94a3b8", "&:hover": { color: ACCENT } }}
                >
                  <OpenInNewIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>
            ))}
          </Stack>
        </>)}

        {/* ── HORARIOS ── */}
        {section === "horarios" && (<>
          <SectionTag>Contacto</SectionTag>{configField("whatsapp_etiqueta", "Etiqueta WhatsApp")}{configField("direccion_etiqueta", "Etiqueta de dirección")}{configField("horario_etiqueta", "Etiqueta de horario")}<DarkField fullWidth size="small" label="Título" value={form?.titulo_llamanos ?? "Contáctanos"} onChange={e => set("titulo_llamanos", e.target.value)} /><Sep />
          <DarkField fullWidth size="small" label="Teléfono / WhatsApp" value={form?.contacto_telefono || ""} onChange={e => set("contacto_telefono", e.target.value)} />
          <Box mt={1} />
          <DarkField fullWidth size="small" label="Email" value={form?.contacto_email || ""} onChange={e => set("contacto_email", e.target.value)} />
          <Box mt={1} />
          <DarkField fullWidth size="small" label="Dirección" value={form?.contacto_direccion || ""} onChange={e => set("contacto_direccion", e.target.value)} />
          <Sep />
          <SectionTag>Mensaje de WhatsApp</SectionTag><DarkField fullWidth size="small" multiline rows={3} label="Mensaje al abrir WhatsApp" value={form?.whatsapp_mensaje || ""} onChange={e => set("whatsapp_mensaje", e.target.value)} /><Sep /><SectionTag>Horarios</SectionTag>
          <Typography sx={{ fontSize: "0.65rem", color: "#64748b", mb: 1, lineHeight: 1.5 }}>
            Agrega los días y horarios de atención que se mostrarán en el footer.
          </Typography>
          {parseArr("horarios_data", [{dia:"Lun - Sáb",hora:"9:00 - 20:00"},{dia:"Domingos",hora:"con pedido previo"}]).map((h, i) => {
            const rows = parseArr("horarios_data", []);
            return (
              <Box key={i} sx={{ mb: 1, display: "flex", gap: 0.5, alignItems: "center" }}>
                <DarkField size="small" label="Día" value={h.dia || ""}
                  onChange={e => { const next = [...rows]; next[i] = { ...h, dia: e.target.value }; setArr("horarios_data", next); }} />
                <DarkField size="small" label="Hora" value={h.hora || ""}
                  onChange={e => { const next = [...rows]; next[i] = { ...h, hora: e.target.value }; setArr("horarios_data", next); }} />
                <IconButton size="small" onClick={() => setArr("horarios_data", rows.filter((_, j) => j !== i))} sx={{ color: "#e74c3c" }}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
            );
          })}
          <Button
            size="small"
            onClick={() => setArr("horarios_data", [...parseArr("horarios_data", []), { dia: "", hora: "" }])}
            sx={{ color: ACCENT, textTransform: "none", fontSize: "0.72rem" }}
          >
            + Agregar horario
          </Button>
        </>)}

        {section === "pagos" && <>
 {configField("pagos_titulo", "Título")}
 <FooterPaymentEditor value={form?.metodos_pago} onChange={onPaymentsChange} imageUrl={imgUrl} disabled={saving}/>
 </>}
 {section === "reclamos" && <>
 {configField("reclamos_titulo", "Título del libro")}{configField("reclamos_subtitulo", "Texto debajo del título")}{configField("reclamos_imagen", "Ruta o URL de la imagen")}
 <Typography sx={{fontSize:14,color:'#cbd5e1'}}>El libro abre el mismo formulario de reclamaciones en todas las páginas.</Typography>
 <Button href={publicUrl('/libro-reclamaciones')} target="_blank" rel="noopener noreferrer">Ver Libro de Reclamaciones</Button>
 </>}

        {/* ── TÉRMINOS Y POLÍTICAS ── */}
        {section === "legal" && (<>
          <Typography sx={{ fontSize: "0.8rem", color: "#cbd5e1", lineHeight: 1.6, mb: 2 }}>
            Estas dos páginas se redactan con el editor de texto completo (títulos, listas, negritas, enlaces). Elige cuál quieres editar:
          </Typography>
          <Button fullWidth variant="contained" href={import.meta.env.BASE_URL + "legal-rossety/index?doc=terminos"} sx={{ mb: 1.25, textTransform: "none", bgcolor: "#c0392b", "&:hover": { bgcolor: "#a93226" } }}>Editar Términos y condiciones</Button>
          <Button fullWidth variant="contained" href={import.meta.env.BASE_URL + "legal-rossety/index?doc=privacidad"} sx={{ textTransform: "none", bgcolor: "#c0392b", "&:hover": { bgcolor: "#a93226" } }}>Editar Políticas de privacidad</Button>
        </>)}

        {/* ── BOTTOM ── */}
        {section === "bottom" && (<>
          <SectionTag>Texto de copyright (izquierda)</SectionTag>
          <DarkField fullWidth size="small" value={form?.texto_copyright || ""} onChange={e => set("texto_copyright", e.target.value)}
            placeholder="© 2026 <strong>Rossety</strong>. Todos los derechos reservados." />
          <Typography sx={{ fontSize: "0.62rem", color: "#64748b", mt: 0.5, lineHeight: 1.5 }}>
            Puedes usar &lt;strong&gt; para resaltar en dorado. Vacío = texto por defecto.
          </Typography>
          <Sep />
          <SectionTag>Lema</SectionTag>
          <DarkField fullWidth size="small" value={form?.footer_cta_subtitulo || ""} onChange={e => set("footer_cta_subtitulo", e.target.value)}
            placeholder="Detalles que enamoran, momentos que perduran." />
        </>)}
      </Box>

      <Box sx={{ px: 2.5, py: 2, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <Stack direction="row" spacing={1}>
          <Button
            fullWidth variant="contained"
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
            onClick={onSave} disabled={saving}
            sx={{ background: "linear-gradient(135deg,#c0392b,#e74c3c)", color: "#fff", fontWeight: 700, borderRadius: 1.5, textTransform: "none" }}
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

// ─── PÁGINA PRINCIPAL ─────────────────────────────────────────────────────────
function FooterIndexPage(props) {
  const { setLoading } = props;
  const [data, setData]             = useState(null);
  const [draftFooter, setDraftFooter] = useState({});
  const [section, setSection]       = useState(null);   // footer section id
  const [saving, setSaving]         = useState(false);
  const [logoFile, setLogoFile]     = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [docModalId, setDocModalId] = useState(2);

  const [paymentFiles, setPaymentFiles] = useState({});
  const paymentUrls = useRef(new Set());
  useEffect(() => () => { paymentUrls.current.forEach(url => URL.revokeObjectURL(url)); }, []);
  const clearPayments = () => { paymentUrls.current.forEach(url => URL.revokeObjectURL(url)); paymentUrls.current.clear(); setPaymentFiles({}); };
  const handlePaymentsChange = (logos, uploads = {}) => {
    const ids = new Set(logos.map(p => p.id));
    logos.forEach(p => { if (p.imagen.startsWith('blob:')) paymentUrls.current.add(p.imagen); });
    setPaymentFiles(prev => Object.fromEntries(Object.entries({...prev, ...uploads}).filter(([id]) => ids.has(id))));
    setDraftFooter(prev => ({...prev, metodos_pago: logos}));
  };

  const mergedFooter = { ...(data || {}), ...draftFooter };

  const handleFooterChange = (key, value) => {
    setDraftFooter((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "contacto_email") next.footer_emails = value;
      if (key === "contacto_telefono") next.footer_telefonos = value;
      return next;
    });
  };

  const openLegalDocument = (id) => {
    setDocModalId(id);
    setDocModalOpen(true);
  };

  const panelOpen = !!section;
  const { panelLeft, panelWidth } = useCmsPanelLayout();
  useCmsPanelPush(panelOpen);

  const cargar = async () => {
    try {
      const res = await obtener({ id: 1 });
      const row = Array.isArray(res) ? res[0] : res;
      if (row) {
        row.links_tienda = JSON.stringify(
          normalizeLinks(row.links_tienda, DEFAULT_TIENDA, "/tienda")
        );
        row.links_legales = JSON.stringify(
          normalizeLinks(row.links_legales, DEFAULT_LEGALES, "/terminos-condiciones")
        );
        row.footer_redes = normalizeFooterRedes(row);
      }
      setData(row);
    } catch (e) { handleErrorMessages("Error al cargar footer", e); }
  };

  useEffect(() => {
    setLoading(true);
    cargar().finally(() => setLoading(false));
  }, [setLoading]);

  const handleLogoChange = (file) => {
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const onSave = async () => {
    setSaving(true);
    try {
      if (logoFile) {
        const fd = new FormData();
        fd.append("id_footer", 1);

        fd.append("logo_footer", logoFile, logoFile.name);
        await actualizarLogos(fd);
      }
      const payments = normalizePaymentLogos(mergedFooter.metodos_pago);
      const payload = buildFooterTextPayload({ ...mergedFooter, metodos_pago: payments, id_footer: 1 });
      const saved = await actualizar(payload, payments, paymentFiles);
      const row = saved && !Array.isArray(saved) ? saved : (Array.isArray(saved) ? saved[0] : null);
      if (row) setData(row);
      else await cargar();
      setDraftFooter({});
      setLogoFile(null);
      setLogoPreview(null);
      clearPayments();
      toastSuccess("Footer actualizado");
      setSection(null);
    } catch (e) { handleErrorMessages("Error al guardar", e); }
    finally { setSaving(false); }
  };

  const logoSrc = logoPreview || imgUrl(mergedFooter.logo_footer || mergedFooter.logo_menu);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f0f4f8" }}>
      {/* Panel */}
      <CmsPanelRoot open={panelOpen} panelLeft={panelLeft} panelWidth={panelWidth}
        sx={{ display: "flex", flexDirection: "column" }}>
        {panelOpen && data && (
          <FooterPanel
            section={section}
            form={mergedFooter}
            onChange={handleFooterChange}
            logoSrc={logoSrc}
            onLogoChange={handleLogoChange}
            onClose={() => { setSection(null); setDraftFooter({}); clearPayments(); }}
            onSave={onSave}
            saving={saving}
            onDocumentOpen={openLegalDocument}
            onPaymentsChange={handlePaymentsChange}
          />
        )}
      </CmsPanelRoot>

      {docModalOpen && (
        <ModalDocumentIndexPage
          key={docModalId}
          idFooterTerminos={docModalId}
          cmsPanelOpen={panelOpen}
          showPopup={{
            isVisiblePopUp: docModalOpen,
            setisVisiblePopUp: setDocModalOpen,
          }}
        />
      )}

      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
          <Box>
            <Typography sx={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: ACCENT }}>
              Administrador CMS
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, color: "#1e293b" }}>
              Footer de Rossety
            </Typography>
            <Typography sx={{ fontSize: "0.78rem", color: "#64748b" }}>
              Haz clic en un bloque o en su lápiz. Los cambios se muestran aquí antes de guardarlos.
            </Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            {ZONES.map(z => (
              <Button key={z.id} size="small" onClick={() => setSection(z.id)}
                sx={{ fontSize: "0.68rem", textTransform: "none", color: ACCENT, border: `1px solid ${ACCENT}`, borderRadius: 1.5, px: 1.5 }}>
                {z.label}
              </Button>
            ))}
          </Box>
        </Box>

        {/* Footer Canvas */}
        <Box sx={{ overflowX: "auto", borderRadius: 2 }}><Box sx={{ minWidth: 1100 }}><FooterCanvas data={mergedFooter} logoSrc={logoSrc} onEdit={setSection} active={section} /></Box></Box>
      </Box>
    </Box>
  );
}

export default injectIntl(WithLoandingPanel(FooterIndexPage));
