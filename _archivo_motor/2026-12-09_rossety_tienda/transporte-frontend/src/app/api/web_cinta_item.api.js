import { apiClient } from '../contexts/JWTAuthContext';

export function listarCinta() {
  return apiClient.get('/web_cinta_item/listar').then((r) => r.data.result);
}
export function guardarCintaItem(params) {
  return apiClient.post('/web_cinta_item/guardar', params).then((r) => r.data.result);
}
export function eliminarCintaItem(params) {
  return apiClient.delete('/web_cinta_item/eliminar', { data: params }).then((r) => r.data);
}
