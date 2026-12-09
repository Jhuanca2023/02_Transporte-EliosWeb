import { apiClient } from '../contexts/JWTAuthContext';

export function obtenerCheckoutCfg() {
  return apiClient.get('/web_checkout_cfg/obtener').then((r) => r.data.result);
}
export function guardarCheckoutCfg(params) {
  return apiClient.post('/web_checkout_cfg/guardar', params).then((r) => r.data.result);
}
export function eliminarCheckoutCfg(entidad, id) {
  return apiClient.post('/web_checkout_cfg/eliminar', { entidad, id }).then((r) => r.data.result);
}
