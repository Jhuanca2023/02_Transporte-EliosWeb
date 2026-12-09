import { apiClient } from '../contexts/JWTAuthContext';

export function obtenerLegal() {
  return apiClient.get('/web_legal_rossety/obtener').then((r) => r.data.result);
}
export function guardarLegal(params) {
  return apiClient.post('/web_legal_rossety/guardar', params).then((r) => r.data.result);
}
