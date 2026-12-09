import { apiClient, apiFormDataClient } from '../contexts/JWTAuthContext';

export function listarSlides() {
  return apiClient.get('/web_hero_rossety/slides').then((r) => r.data.result);
}
export function guardarSlide(params) {
  return apiClient.post('/web_hero_rossety/slide', params).then((r) => r.data.result);
}
export function eliminarSlide(params) {
  return apiClient.delete('/web_hero_rossety/slide', { data: params }).then((r) => r.data);
}
export function listarCards() {
  return apiClient.get('/web_hero_rossety/cards').then((r) => r.data.result);
}
export function guardarCard(params) {
  return apiClient.post('/web_hero_rossety/card', params).then((r) => r.data.result);
}
export function eliminarCard(params) {
  return apiClient.delete('/web_hero_rossety/card', { data: params }).then((r) => r.data);
}

// Versiones con imagen (multipart): `image` es el archivo; el resto, los campos del registro.
const aFormData = (params) => {
  const fd = new FormData();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v === undefined || v === null || k === 'image') return;
    fd.append(k, v);
  });
  if (params?.image) fd.append('image', params.image);
  return fd;
};
export function guardarSlideForm(params) {
  return apiFormDataClient.post('/web_hero_rossety/slide', aFormData(params)).then((r) => r.data.result);
}
export function guardarCardForm(params) {
  return apiFormDataClient.post('/web_hero_rossety/card', aFormData(params)).then((r) => r.data.result);
}
