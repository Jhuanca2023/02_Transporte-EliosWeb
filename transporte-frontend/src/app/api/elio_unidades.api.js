import { apiClient } from "../contexts/JWTAuthContext";

/* Venta de unidades: catálogo, categorías y vista previa de la ficha */
const U = "/elio-unidades";
const res = (r) => r.data.result;

export const unidadesListar = (params) => apiClient.get(U, { params }).then(res);
export const unidadObtener = (id) => apiClient.get(`${U}/${id}`).then(res);
export const unidadGuardar = (data) => apiClient.post(`${U}/guardar`, data).then((r) => r.data);
export const unidadDuplicar = (id) => apiClient.post(`${U}/duplicar`, { id_unidad: id }).then((r) => r.data);
export const unidadCambiar = (data) => apiClient.post(`${U}/cambiar`, data).then((r) => r.data);
export const unidadEliminar = (id) => apiClient.post(`${U}/eliminar`, { id_unidad: id }).then((r) => r.data);
export const unidadVistaPrevia = (data) => apiClient.post(`${U}/vista-previa`, data).then(res);
export const unidadSubirImagen = (file) => {
  const fd = new FormData();
  fd.append("imagen", file);
  return apiClient.post(`${U}/imagen`, fd, { headers: { "Content-Type": "multipart/form-data" } }).then(res);
};

export const categoriasListar = () => apiClient.get(`${U}/categorias`).then(res);
export const categoriaGuardar = (data) => apiClient.post(`${U}/categorias/guardar`, data).then((r) => r.data);
export const categoriasOrdenar = (ids) => apiClient.post(`${U}/categorias/ordenar`, { ids }).then((r) => r.data);
export const categoriaEliminar = (id) => apiClient.post(`${U}/categorias/eliminar`, { id_categoria: id }).then((r) => r.data);
