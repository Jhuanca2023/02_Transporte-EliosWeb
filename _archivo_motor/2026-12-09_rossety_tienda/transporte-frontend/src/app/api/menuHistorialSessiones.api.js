import { apiClient } from "../contexts/JWTAuthContext";
import { from } from "rxjs";
import { map } from "rxjs/operators";

const URL = "/menu/historial_sessiones";

export function listarHistorialSessiones(limit = 6) {
  return from(
    apiClient.get(`${URL}/listar`, { params: { limit } })
  )
    .pipe(map((r) => r.data.result || []))
    .toPromise();
}

/** Sin `path` borra todo el historial del usuario. */
export function eliminarHistorialSessiones(path) {
  return from(apiClient.post(`${URL}/eliminar`, path ? { path } : {}))
    .pipe(map((r) => r.data.result || []))
    .toPromise();
}

export function registrarHistorialSessiones(params) {
  return from(apiClient.post(`${URL}/registrar`, params))
    .pipe(map((r) => r.data.result || []))
    .toPromise();
}
