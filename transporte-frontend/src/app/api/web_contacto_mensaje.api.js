import { apiClient } from '../contexts/JWTAuthContext';
import { from } from 'rxjs';
import { map } from 'rxjs/operators';

export const URL = '/web_contacto_mensaje';

/** params: page, per_page, q, origen (web-contacto | web-unidades), estado (nuevo | atendido | descartado) */
export function listar(params) {
  return from(apiClient.get(`${URL}/listar`, { params })).pipe(map((r) => r.data.result)).toPromise();
}
export function obtener(params) {
  return from(apiClient.get(`${URL}/obtener`, { params })).pipe(map((r) => r.data.result)).toPromise();
}
export function cambiarEstado(data) {
  return apiClient.post(`${URL}/estado`, data).then((r) => r.data);
}
export function eliminar(data) {
  return from(apiClient.delete(`${URL}/eliminar`, { data })).pipe(map((r) => r.data)).toPromise();
}
