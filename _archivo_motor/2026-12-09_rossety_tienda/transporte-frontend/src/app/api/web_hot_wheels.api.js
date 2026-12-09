import { apiClient, apiFormDataClient } from '../contexts/JWTAuthContext';

export function obtenerHotWheels() {
  return apiClient.get('/web_hot_wheels/obtener').then((r) => r.data.result);
}
export function guardarHotWheels(params) {
  return apiClient.post('/web_hot_wheels/guardar', params).then((r) => r.data.result);
}
export function buscarProductosHotWheels(q) {
  return apiClient.get('/web_hot_wheels/buscar', { params: { q } }).then((r) => r.data.result);
}
export function cambiarProductoHotWheels(params) {
  return apiClient.post('/web_hot_wheels/producto', params).then((r) => r.data.result);
}
export function ordenarHotWheels(ids) {
  return apiClient.post('/web_hot_wheels/orden', { ids }).then((r) => r.data.result);
}
export function subirImagenProductoHotWheels(id_producto, file) {
  const fd = new FormData();
  fd.append('id_producto', id_producto);
  fd.append('image', file);
  return apiFormDataClient.post('/web_hot_wheels/imagen', fd).then((r) => r.data.result);
}
export function quitarImagenProductoHotWheels(id_producto) {
  return apiClient.post('/web_hot_wheels/quitar_imagen', { id_producto }).then((r) => r.data.result);
}
export function reemplazarProductoHotWheels(id_actual, id_nuevo) {
  return apiClient.post('/web_hot_wheels/reemplazar', { id_actual, id_nuevo }).then((r) => r.data.result);
}
