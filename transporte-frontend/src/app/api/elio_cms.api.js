import { apiClient } from "../contexts/JWTAuthContext";

/* Editor tipo canvas del sitio web (Transportes Elio) */
const CMS = "/elio-cms";

export const cmsPaginas = () => apiClient.get(`${CMS}/paginas`).then((r) => r.data.result);
export const cmsPagina = (slug) => apiClient.get(`${CMS}/pagina/${slug}`).then((r) => r.data.result);
export const cmsGuardar = (slug, payload) => apiClient.post(`${CMS}/pagina/${slug}/guardar`, payload).then((r) => r.data);
export const cmsDescartar = (slug) => apiClient.post(`${CMS}/pagina/${slug}/descartar`).then((r) => r.data);
export const cmsSeo = (slug, data) => apiClient.post(`${CMS}/pagina/${slug}/seo`, data).then((r) => r.data);
export const cmsPublicar = () => apiClient.post(`${CMS}/publicar`).then((r) => r.data);
export const cmsSubirImagen = (file) => {
  const fd = new FormData();
  fd.append("imagen", file);
  return apiClient.post(`${CMS}/imagen`, fd, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data.result);
};

export const cmsSubirDocumento = (file) => {
  const fd = new FormData();
  fd.append("documento", file);
  return apiClient.post(`${CMS}/documento`, fd, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data.result);
};

/* Bolsa de trabajo */
const BOLSA = "/elio-bolsa";

export const bolsaConvocatorias = () => apiClient.get(`${BOLSA}/convocatorias`).then((r) => r.data.result);
export const bolsaGuardarConvocatoria = (data) => apiClient.post(`${BOLSA}/convocatorias/guardar`, data).then((r) => r.data);
export const bolsaEliminarConvocatoria = (id) => apiClient.post(`${BOLSA}/convocatorias/eliminar`, { id_convocatoria: id }).then((r) => r.data);
export const bolsaPostulaciones = (params) => apiClient.get(`${BOLSA}/postulaciones`, { params }).then((r) => r.data.result);
export const bolsaEstadoPostulacion = (data) => apiClient.post(`${BOLSA}/postulaciones/estado`, data).then((r) => r.data);
export const bolsaDescargarCv = (id) => apiClient.get(`${BOLSA}/postulaciones/${id}/cv`, { responseType: "blob" });
export const cmsWhatsapp = () => apiClient.get(`${CMS}/whatsapp`).then((r) => r.data.result);
export const cmsGuardarWhatsapp = (data) => apiClient.post(`${CMS}/whatsapp`, data).then((r) => r.data);
