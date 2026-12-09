import { apiClient, apiFormDataClient } from '../contexts/JWTAuthContext';
import { from } from 'rxjs';
import { map } from 'rxjs/operators';

export const URL = "/web_header";

export function obtener() {
  return from(apiClient.get(`${URL}/obtener`)).pipe(
    map(result => result.data.result)
  ).toPromise();
}

export function actualizar(formData) {
  return from(apiFormDataClient.post(`${URL}/actualizar`, formData)).pipe(
    map(result => result.data.result)
  ).toPromise();
}

/** Sincroniza submenús Inicio/Nosotros/Contacto con anclas de la web y bloques activos. */
export function sincronizar_nav() {
  return from(apiClient.post(`${URL}/sincronizar_nav`)).pipe(
    map(result => result.data.result)
  ).toPromise();
}
