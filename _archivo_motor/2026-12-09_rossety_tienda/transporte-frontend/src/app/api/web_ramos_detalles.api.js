import { apiClient, apiFormDataClient } from '../contexts/JWTAuthContext';

export function obtenerRamosDetalles() {
  return apiClient.get('/web_ramos_detalles/obtener').then((r) => r.data.result);
}
export function guardarRamosDetalles(params) {
  return apiClient.post('/web_ramos_detalles/guardar', params).then((r) => r.data.result);
}
export function buscarProductosRamosDetalles(q) {
  return apiClient.get('/web_ramos_detalles/buscar', { params: { q } }).then((r) => r.data.result);
}
export function cambiarProductoRamosDetalles(params) {
  return apiClient.post('/web_ramos_detalles/producto', params).then((r) => r.data.result);
}
export function ordenarRamosDetalles(ids) {
  return apiClient.post('/web_ramos_detalles/orden', { ids }).then((r) => r.data.result);
}
export function subirImagenProductoRamosDetalles(id_producto, file) {
  const fd = new FormData();
  fd.append('id_producto', id_producto);
  fd.append('image', file);
  return apiFormDataClient.post('/web_ramos_detalles/imagen', fd).then((r) => r.data.result);
}
export function quitarImagenProductoRamosDetalles(id_producto) {
  return apiClient.post('/web_ramos_detalles/quitar_imagen', { id_producto }).then((r) => r.data.result);
}
export function reemplazarProductoRamosDetalles(id_actual, id_nuevo) {
  return apiClient.post('/web_ramos_detalles/reemplazar', { id_actual, id_nuevo }).then((r) => r.data.result);
}
