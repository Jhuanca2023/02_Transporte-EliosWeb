import { apiClient } from '../contexts/JWTAuthContext';
import { from } from 'rxjs';
import { map } from 'rxjs/operators';

export const URL = '/web_home_coleccion';

export function listar(search = '') {
  return from(apiClient.get(`${URL}/listar`, { params: { search } })).pipe(map((r) => r.data.result)).toPromise();
}
export function toggle(params) {
  return from(apiClient.post(`${URL}/toggle`, params)).pipe(map((r) => r.data)).toPromise();
}
export function actualizar_seccion(params) {
  return from(apiClient.post(`${URL}/actualizar_seccion`, params)).pipe(map((r) => r.data.result)).toPromise();
}
export function reordenar(params) {
  return from(apiClient.post(`${URL}/reordenar`, params)).pipe(map((r) => r.data)).toPromise();
}
