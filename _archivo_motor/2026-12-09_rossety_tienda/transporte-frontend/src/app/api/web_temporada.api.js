import { apiClient, apiFormDataClient } from '../contexts/JWTAuthContext';

export function obtenerTemporada() {
  return apiClient.get('/web_temporada/obtener').then((r) => r.data.result);
}
export function guardarTemporada(params) {
  return apiClient.post('/web_temporada/guardar', params).then((r) => r.data.result);
}
export function buscarProductosTemporada(q) {
  return apiClient.get('/web_temporada/buscar', { params: { q } }).then((r) => r.data.result);
}
export function cambiarProductoTemporada(params) {
  return apiClient.post('/web_temporada/producto', params).then((r) => r.data.result);
}
export function ordenarTemporada(ids) {
  return apiClient.post('/web_temporada/orden', { ids }).then((r) => r.data.result);
}
export function subirImagenProductoTemporada(id_producto, file) {
  const fd = new FormData();
  fd.append('id_producto', id_producto);
  fd.append('image', file);
  return apiFormDataClient.post('/web_temporada/imagen', fd).then((r) => r.data.result);
}
export function quitarImagenProductoTemporada(id_producto) {
  return apiClient.post('/web_temporada/quitar_imagen', { id_producto }).then((r) => r.data.result);
}
export function reemplazarProductoTemporada(id_actual, id_nuevo) {
  return apiClient.post('/web_temporada/reemplazar', { id_actual, id_nuevo }).then((r) => r.data.result);
}
