import { apiClient } from '../contexts/JWTAuthContext';
import { from } from 'rxjs';
import { map } from 'rxjs/operators';

export const obtenerCarritoConfig = () =>
  from(apiClient.get('/web_carrito_config/obtener')).pipe(map((r) => r.data?.result ?? r.data));

export const actualizarCarritoConfig = (data) =>
  from(apiClient.post('/web_carrito_config/actualizar', data)).pipe(map((r) => r.data?.result ?? r.data));
