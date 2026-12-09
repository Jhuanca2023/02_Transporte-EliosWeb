import { apiClient } from '../contexts/JWTAuthContext';
import { from } from 'rxjs';
import { map } from 'rxjs/operators';

const URL = '/web_promo_multiplicador';

export function listar(params = {}) {
  return from(apiClient.get(`${URL}/listar`, { params })).pipe(map(r => r.data.result)).toPromise();
}

export function crear(params) {
  return from(apiClient.post(`${URL}/crear`, params)).pipe(map(r => r.data.result)).toPromise();
}

export function actualizar(params) {
  return from(apiClient.post(`${URL}/actualizar`, params)).pipe(map(r => r.data.result)).toPromise();
}

export function eliminar(params) {
  return from(apiClient.delete(`${URL}/eliminar`, { params })).pipe(map(r => r.data)).toPromise();
}
