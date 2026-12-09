import { apiClient, apiFormDataClient } from '../contexts/JWTAuthContext';
import { from } from 'rxjs';
import { map } from 'rxjs/operators';

const URL = '/web_promo_bloque';

export function listar() {
  return from(apiClient.get(`${URL}/listar`)).pipe(map(r => r.data.result)).toPromise();
}

export function crear(params) {
  return from(apiFormDataClient.post(`${URL}/crear`, params)).pipe(map(r => r.data.result)).toPromise();
}

export function actualizar(params) {
  return from(apiFormDataClient.post(`${URL}/actualizar`, params)).pipe(map(r => r.data.result)).toPromise();
}

export function eliminar(params) {
  return from(apiClient.delete(`${URL}/eliminar`, { params })).pipe(map(r => r.data)).toPromise();
}

export function crearItem(params) {
  return from(apiFormDataClient.post(`${URL}/crear_item`, params)).pipe(map(r => r.data.result)).toPromise();
}

export function actualizarItem(params) {
  return from(apiFormDataClient.post(`${URL}/actualizar_item`, params)).pipe(map(r => r.data.result)).toPromise();
}

export function eliminarItem(params) {
  return from(apiClient.delete(`${URL}/eliminar_item`, { params })).pipe(map(r => r.data)).toPromise();
}

/** Vincular múltiples productos del catálogo a un bloque de ofertas. */
export function vincularProductos(params) {
  return from(apiClient.post(`${URL}/vincular_productos`, params)).pipe(map(r => r.data.result)).toPromise();
}

/** Árbol bloque → submódulos (para modal en Productos). */
export function listarArbol() {
  return from(apiClient.get(`${URL}/listar_arbol`)).pipe(map(r => r.data.result)).toPromise();
}

export function asignacionProducto(params) {
  return from(apiClient.get(`${URL}/asignacion_producto`, { params })).pipe(map(r => r.data.result)).toPromise();
}

export function asignarProductoItem(params) {
  return from(apiClient.post(`${URL}/asignar_producto_item`, params)).pipe(map(r => r.data.result)).toPromise();
}

export function quitarProductoItem(params) {
  return from(apiClient.post(`${URL}/quitar_producto_item`, params)).pipe(map(r => r.data)).toPromise();
}
