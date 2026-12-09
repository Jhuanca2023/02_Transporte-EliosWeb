import { apiClient, apiFormDataClient } from '../contexts/JWTAuthContext';
import { from } from 'rxjs';
import { map } from 'rxjs/operators';

const URL = "/web-popup";

export function obtener() {
  return from(apiClient.get(`${URL}/obtener`)).pipe(
    map(r => r.data.result)
  ).toPromise();
}

export function actualizar(params) {
  return from(apiFormDataClient.post(`${URL}/actualizar`, params)).pipe(
    map(r => r.data.result)
  ).toPromise();
}

export function toggle() {
  return from(apiClient.post(`${URL}/toggle`)).pipe(
    map(r => r.data.result)
  ).toPromise();
}

export function historial() {
  return from(apiClient.get(`${URL}/historial`)).pipe(
    map(r => r.data.result || [])
  ).toPromise();
}

export function historial_guardar(params = {}) {
  return from(apiClient.post(`${URL}/historial_guardar`, params)).pipe(
    map(r => r.data)
  ).toPromise();
}

export function historial_nueva() {
  return from(apiClient.post(`${URL}/historial_nueva`)).pipe(
    map(r => r.data)
  ).toPromise();
}

export function historial_restaurar(params) {
  return from(apiClient.post(`${URL}/historial_restaurar`, {
    id_historial: params.id_historial ?? params.id,
    guardar_actual: params.guardar_actual ? 1 : 0,
  })).pipe(
    map(r => r.data)
  ).toPromise();
}

export function historial_eliminar(params) {
  return from(apiClient.delete(`${URL}/historial_eliminar`, {
    params: { id_historial: params.id_historial ?? params.id },
  })).pipe(
    map(r => r.data)
  ).toPromise();
}
