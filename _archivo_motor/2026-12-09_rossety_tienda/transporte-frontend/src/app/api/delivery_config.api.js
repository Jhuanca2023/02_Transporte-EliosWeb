import { apiClient } from '../contexts/JWTAuthContext';

const URL = '';

/**
 * Obtiene la configuración activa de delivery desde el backend.
 * GET /api/delivery-config/obtener
 */
export async function obtenerDeliveryConfig() {
  const res = await apiClient.get(`${URL}/delivery-config/obtener`);
  return res.data;
}

/**
 * Actualiza la configuración de delivery.
 * PUT /api/delivery-config/actualizar
 */
export async function actualizarDeliveryConfig(params) {
  const res = await apiClient.put(`${URL}/delivery-config/actualizar`, params);
  return res.data;
}

/**
 * Calcula el costo de delivery para un distrito (y opcionalmente lat/lng del cliente).
 * POST /api/delivery-config/calcular
 */
export async function calcularDeliveryCosto(params) {
  const res = await apiClient.post(`${URL}/delivery-config/calcular`, params);
  return res.data;
}

/**
 * Activa o desactiva el delivery sin tocar el resto de la configuración.
 * PUT /api/delivery-config/estado
 */
export async function cambiarEstadoDelivery(deliveryHabilitado) {
  const res = await apiClient.put(`${URL}/delivery-config/estado`, { delivery_habilitado: deliveryHabilitado });
  return res.data;
}
