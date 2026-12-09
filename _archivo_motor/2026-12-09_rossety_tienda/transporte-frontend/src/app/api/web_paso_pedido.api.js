import { apiClient } from '../contexts/JWTAuthContext';

const URL = '/web_paso_pedido';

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
