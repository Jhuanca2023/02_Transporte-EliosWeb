import { apiClient, apiFormDataClient } from '../contexts/JWTAuthContext';

export function obtenerCajas() {
  return apiClient.get('/web_cajas/obtener').then((r) => r.data.result);
}
export function guardarCajas(params) {
  return apiClient.post('/web_cajas/guardar', params).then((r) => r.data.result);
}
export function buscarProductosCajas(q) {
  return apiClient.get('/web_cajas/buscar', { params: { q } }).then((r) => r.data.result);
}
export function cambiarProductoCajas(params) {
  return apiClient.post('/web_cajas/producto', params).then((r) => r.data.result);
}
export function ordenarCajas(ids) {
  return apiClient.post('/web_cajas/orden', { ids }).then((r) => r.data.result);
}
export function subirImagenProductoCajas(id_producto, file) {
  const fd = new FormData();
  fd.append('id_producto', id_producto);
  fd.append('image', file);
  return apiFormDataClient.post('/web_cajas/imagen', fd).then((r) => r.data.result);
}
export function quitarImagenProductoCajas(id_producto) {
  return apiClient.post('/web_cajas/quitar_imagen', { id_producto }).then((r) => r.data.result);
}
export function reemplazarProductoCajas(id_actual, id_nuevo) {
  return apiClient.post('/web_cajas/reemplazar', { id_actual, id_nuevo }).then((r) => r.data.result);
}
