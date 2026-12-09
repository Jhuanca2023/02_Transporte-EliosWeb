import { apiClient, apiFormDataClient } from '../contexts/JWTAuthContext';

export function obtenerMasPedidos() {
  return apiClient.get('/web_mas_pedidos/obtener').then((r) => r.data.result);
}
export function guardarMasPedidos(params) {
  return apiClient.post('/web_mas_pedidos/guardar', params).then((r) => r.data.result);
}
export function buscarProductosMasPedidos(q) {
  return apiClient.get('/web_mas_pedidos/buscar', { params: { q } }).then((r) => r.data.result);
}
export function cambiarProductoMasPedidos(params) {
  return apiClient.post('/web_mas_pedidos/producto', params).then((r) => r.data.result);
}
export function ordenarMasPedidos(ids) {
  return apiClient.post('/web_mas_pedidos/orden', { ids }).then((r) => r.data.result);
}
export function subirImagenProductoMasPedidos(id_producto, file) {
  const fd = new FormData();
  fd.append('id_producto', id_producto);
  fd.append('image', file);
  return apiFormDataClient.post('/web_mas_pedidos/imagen', fd).then((r) => r.data.result);
}
export function quitarImagenProductoMasPedidos(id_producto) {
  return apiClient.post('/web_mas_pedidos/quitar_imagen', { id_producto }).then((r) => r.data.result);
}
export function reemplazarProductoMasPedidos(id_actual, id_nuevo) {
  return apiClient.post('/web_mas_pedidos/reemplazar', { id_actual, id_nuevo }).then((r) => r.data.result);
}
