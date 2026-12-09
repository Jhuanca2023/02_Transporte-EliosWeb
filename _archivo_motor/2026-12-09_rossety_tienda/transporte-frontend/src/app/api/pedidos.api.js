import { apiClient, apiFormDataClient } from '../contexts/JWTAuthContext';

import { from } from 'rxjs';
import { map } from 'rxjs/operators';

export const URL = "/pedidos";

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

export function actualizar(params) {
  return from(apiClient.put(`${URL}/actualizar`, params)).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function eliminar(params) {
  return from(apiClient.delete(`${URL}/eliminar`, { params })).pipe(
    map(result => result.data.result)
  ).toPromise();
}



export function listar_factura() {
  return from(apiClient.get(`${URL}/listar_factura`)).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function actualizar_estado_pedido(params) {
  if (params instanceof FormData) {
    return from(
      apiFormDataClient.post(`${URL}/actualizar_estado_pedido`, params)
    ).pipe(map((result) => result.data.result)).toPromise();
  }
  return from(apiClient.put(`${URL}/actualizar_estado_pedido`, params)).pipe(
    map((result) => result.data.result)
  ).toPromise();
}

export function actualizar_estado_devolucion(params) {
  return from(apiClient.put(`${URL}/actualizar_estado_devolucion`, params)).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function listar_filtro(params) {
  return from(apiClient.get(`${URL}/listar_filtro`, { params })).pipe(
    map(result => result.data.data)
  ).toPromise();
}

export function asignar_pedido_usuario(params) {
  return from(apiClient.put(`${URL}/asignar_usuario`, params)).pipe(
    map((result) => result.data.result)
  ).toPromise();
}

export function actualizar_comprobante_conforme(params) {
  return from(apiClient.put(`${URL}/actualizar_comprobante_conforme`, params)).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function listar_historial_estados(params) {
  return from(apiClient.get(`${URL}/historial_estados`, { params })).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function actualizar_historial_estado(params) {
  return from(apiClient.put(`${URL}/historial_estados/actualizar`, params)).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function eliminar_historial_estado(params) {
  return from(apiClient.delete(`${URL}/historial_estados/eliminar`, { params })).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function eliminar_historial_por_estado(params) {
  return from(apiClient.delete(`${URL}/historial_estados/eliminar_por_estado`, { params })).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function eliminar_todo_historial(params) {
  return from(apiClient.delete(`${URL}/historial_estados/eliminar_todo`, { params })).pipe(
    map(result => result.data.message)
  ).toPromise();
}