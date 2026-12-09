import { apiClient, apiFormDataClient, } from '../contexts/JWTAuthContext';

import { from } from 'rxjs';
import { map } from 'rxjs/operators';
//Del Laravel
//    Route::get('/precios-peso/listar',    [PrecioPesoController::class, 'listar']);
export const URL = "";

export function listarPreciosPeso() {
  return from(apiClient.get(`${URL}/precios-peso/listar`)).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function crearPrecioPeso(params) {
  return from(apiClient.post(`${URL}/precios-peso/crear`, params)).pipe(
    map(result => result.data)
  ).toPromise();
}

export function obtenerPrecioPeso(params) {
  return from(apiClient.post(`${URL}/precios-peso/obtener`, params)).pipe(
    map(result => result.data)
  ).toPromise();
}


export function actualizarPrecioPeso(id, params) {
  return from(apiClient.put(`${URL}/precios-peso/actualizar/${id}`, params)).pipe(
    map(result => result.data)
  ).toPromise();
}

export function eliminarPrecioPeso(id) {
  return from(apiClient.delete(`${URL}/precios-peso/eliminar/${id}`)).pipe(
    map(result => result.data)
  ).toPromise();
}

export function listarCostosEnvio() {
  return from(apiClient.get(`${URL}/costo-envio/listar`)).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function crearCostoEnvio(params) {
  return from(apiClient.post(`${URL}/costo-envio/crear`, params)).pipe(
    map(result => result.data)
  ).toPromise();
}

export function actualizarCostoEnvio(id, params) {
  return from(apiClient.put(`${URL}/costo-envio/actualizar/${id}`, params)).pipe(
    map(result => result.data)
  ).toPromise();
}

export function eliminarCostoEnvio(id) {
  return from(apiClient.delete(`${URL}/costo-envio/eliminar/${id}`)).pipe(
    map(result => result.data)
  ).toPromise();
}

export function calcularEnvio(params) {
  return from(apiClient.post(`${URL}/calcular-envio`, params)).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function importarPreciosPesoExcel(params) {
  return from(apiFormDataClient.post(`${URL}/precios-peso/importar_excel`, params)).pipe(
    map(result => result.data)
  ).toPromise();
}

export function descargar_reporte(params) {
  return from(apiClient.get(`${URL}/precios-peso/descargar_reporte_x_peso`, { params })).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function listar_productos() {
  return from(apiClient.get(`${URL}/precios-peso/listar_productos`)).pipe(
    map(result => result.data.result)
  ).toPromise();
}
