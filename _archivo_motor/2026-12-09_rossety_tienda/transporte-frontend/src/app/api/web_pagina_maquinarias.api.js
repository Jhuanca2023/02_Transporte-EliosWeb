import { apiClient, apiFormDataClient } from '../contexts/JWTAuthContext';
import { from } from 'rxjs';
import { map } from 'rxjs/operators';

export const URL = '/web_pagina_maquinarias';

export function obtener() {
  return from(apiClient.get(`${URL}/obtener`)).pipe(map((r) => r.data.result)).toPromise();
}

export function actualizar_pagina(params) {
  return from(apiFormDataClient.post(`${URL}/actualizar_pagina`, params)).pipe(map((r) => r.data.result)).toPromise();
}

export function crear_item(params) {
  return from(apiFormDataClient.post(`${URL}/crear_item`, params)).pipe(map((r) => r.data.result)).toPromise();
}

export function actualizar_item(params) {
  return from(apiFormDataClient.post(`${URL}/actualizar_item`, params)).pipe(map((r) => r.data.result)).toPromise();
}

export function eliminar_item(params) {
  return from(apiClient.delete(`${URL}/eliminar_item`, { data: params })).pipe(map((r) => r.data)).toPromise();
}
