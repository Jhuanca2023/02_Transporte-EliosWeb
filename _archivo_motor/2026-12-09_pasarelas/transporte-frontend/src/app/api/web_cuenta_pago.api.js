import { apiClient } from '../contexts/JWTAuthContext';

const URL = '/web_cuenta_pago';

export function listar() {
  return apiClient.get(`${URL}/listar`).then((r) => r.data.result);
}
export function crear(params) {
  return apiClient.post(`${URL}/crear`, params).then((r) => r.data.result);
}
export function actualizar(params) {
  return apiClient.post(`${URL}/actualizar`, params).then((r) => r.data.result);
}
export function eliminar(params) {
  return apiClient.delete(`${URL}/eliminar`, { data: params }).then((r) => r.data);
}
export function seccion() {
  return apiClient.get(`${URL}/seccion`).then((r) => r.data.result);
}
export function guardar_seccion(params) {
  return apiClient.post(`${URL}/guardar_seccion`, params).then((r) => r.data.result);
}
