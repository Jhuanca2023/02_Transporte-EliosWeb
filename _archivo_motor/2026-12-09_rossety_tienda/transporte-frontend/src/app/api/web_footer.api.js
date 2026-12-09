import { apiClient, apiFormDataClient } from '../contexts/JWTAuthContext';

import { from } from 'rxjs';
import { map } from 'rxjs/operators';

export const URL = "/web_footer";

const FOOTER_TEXT_FIELDS = [
  "id_footer",
  "rossety_footer_config",
  "nuestros_horarios",
  "sobre_la_empresa",
  "descripcion_footer",
  "titulo_sobre_nosotros",
  "etiqueta_redes",
  "titulo_llamanos",
  "titulo_escribenos",
  "titulo_ubicacion",
  "footer_telefonos",
  "footer_emails",
  "footer_redes",
  "texto_copyright",
  "nav_footer",
  "links_tienda",
  "links_legales",
  "horarios_data",
  "metodos_pago",
  "whatsapp_numero",
  "red_social_facebook",
  "red_social_youtobe",
  "red_social_twitter",
  "red_social_instagram",
  "red_social_linkedin",
  "red_social_tiktok",
  "contacto_direccion",
  "contacto_telefono",
  "contacto_telefono_secundario",
  "contacto_email",
  "url_mapa",
  "url_whatsapp",
  "whatsapp_mensaje",
  "footer_cta_subtitulo",
  "footer_cta_titulo",
  "Activo",
];

export function parseFooterRedes(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Lista dinámica de redes: usa footer_redes o migra campos legacy del registro. */
export function normalizeFooterRedes(row) {
  const parsed = parseFooterRedes(row?.footer_redes);
  if (parsed.length > 0 || Array.isArray(row?.footer_redes) || String(row?.footer_redes || "").trim() === "[]") {
    return [...parsed]
      .map((r, i) => ({
        tipo: r.tipo || "whatsapp",
        url: r.url || "",
        etiqueta: r.etiqueta || "",
        orden: r.orden ?? i + 1,
      }))
      .sort((a, b) => (a.orden || 0) - (b.orden || 0));
  }

  const list = [];
  let orden = 1;
  const push = (tipo, url) => {
    const u = String(url || "").trim();
    if (u) list.push({ tipo, url: u, etiqueta: "", orden: orden++ });
  };

  push("instagram", row?.red_social_instagram);
  push("facebook", row?.red_social_facebook || row?.url_facebook);
  push("tiktok", row?.red_social_tiktok);
  push("whatsapp", row?.url_whatsapp);
  push("youtube", row?.red_social_youtobe || row?.red_social_youtube);
  push("linkedin", row?.red_social_linkedin);
  push("twitter", row?.red_social_twitter);

  return list;
}

export function buildFooterTextPayload(data) {
  const payload = { id_footer: data.id_footer ?? 1, Activo: data.Activo ?? "S" };
  FOOTER_TEXT_FIELDS.forEach((key) => {
    if (key === "id_footer" || key === "Activo") return;
    if (data[key] === undefined || data[key] === null) return;
    if (key === "footer_redes" && Array.isArray(data[key])) {
      payload[key] = JSON.stringify(data[key]);
      return;
    }
    if (["links_tienda", "links_legales", "horarios_data", "metodos_pago"].includes(key)) {
      payload[key] = typeof data[key] === "string" ? data[key] : JSON.stringify(data[key]);
      return;
    }
    payload[key] = data[key];
  });
  return payload;
}

export function obtener(params) {
  return from(apiClient.get(`${URL}/obtener`, { params })).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function listar() {
  return from(apiClient.get(`${URL}/listar`)).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function crear(params) {
  return from(apiClient.post(`${URL}/crear`, params)).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function actualizar(params, payments = [], paymentFiles = {}) {
  let body = params;
  let client = apiClient;
  if (Object.keys(paymentFiles).length) {
    body = new FormData();
    Object.entries(params).forEach(([key, value]) => body.append(key, value));
    payments.forEach((payment, index) => { const file = paymentFiles[payment.id]; if (file) body.append('pago_imagenes['+index+']', file, file.name); });
    client = apiFormDataClient;
  }
  return from(client.post(`${URL}/actualizar`, body)).pipe(
    map((result) => {
      if (!result.data?.success) {
        throw new Error(result.data?.message || "Error al actualizar footer");
      }
      return result.data.result;
    })
  ).toPromise();
}

/** Logos vía multipart (axios debe poner el boundary solo; no fijar Content-Type). */
export function actualizarLogos(formData) {
  return from(apiFormDataClient.post(`${URL}/actualizar_logos`, formData)).pipe(
    map((result) => result.data.result)
  ).toPromise();
}

export function eliminar(params) {
  return from(apiClient.delete(`${URL}/eliminar`, { params })).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function obtener_document(params) {
  return from(apiClient.get(`${URL}/obtener_document`, { params })).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function actualizar_document(params) {
  return from(apiClient.post(`${URL}/actualizar_document`, params)).pipe(
    map(result => result.data.result)
  ).toPromise();
}
