import { apiClient } from '../contexts/JWTAuthContext';

export function obtenerFaq() {
  return apiClient.get('/web_faq_rossety/obtener').then((r) => r.data.result);
}
export function guardarFaq(params) {
  return apiClient.post('/web_faq_rossety/guardar', params).then((r) => r.data.result);
}
export function eliminarFaq(id) {
  return apiClient.post('/web_faq_rossety/eliminar', { id }).then((r) => r.data.result);
}
export function ordenarFaq(ids) {
  return apiClient.post('/web_faq_rossety/orden', { ids }).then((r) => r.data.result);
}
export function guardarSeccionFaq(params) {
  return apiClient.post('/web_faq_rossety/seccion', params).then((r) => r.data.result);
}
