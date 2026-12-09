// Reglas del módulo Delivery en el cliente: mismo cálculo que
// DeliveryConfigController::resolverCostoDelivery (backend) para el simulador
// y el mapa, sin tener que guardar antes de ver el efecto.

// Distritos de Lima Metropolitana y Callao (coordenadas aproximadas del centro)
export const DISTRITOS_LIMA = [
  { nombre: 'Chorrillos', lat: -12.1663, lng: -77.0218 },
  { nombre: 'Barranco', lat: -12.1528, lng: -77.02 },
  { nombre: 'Santiago de Surco', lat: -12.147, lng: -76.992 },
  { nombre: 'Miraflores', lat: -12.1191, lng: -77.0282 },
  { nombre: 'San Isidro', lat: -12.0975, lng: -77.0365 },
  { nombre: 'La Molina', lat: -12.0764, lng: -76.946 },
  { nombre: 'San Borja', lat: -12.102, lng: -76.9983 },
  { nombre: 'Surquillo', lat: -12.1115, lng: -77.0018 },
  { nombre: 'Lince', lat: -12.086, lng: -77.0266 },
  { nombre: 'Jesús María', lat: -12.0733, lng: -77.044 },
  { nombre: 'Pueblo Libre', lat: -12.0756, lng: -77.0644 },
  { nombre: 'Magdalena del Mar', lat: -12.09, lng: -77.07 },
  { nombre: 'San Miguel', lat: -12.076, lng: -77.084 },
  { nombre: 'Callao', lat: -12.0566, lng: -77.118 },
  { nombre: 'San Juan de Miraflores', lat: -12.1581, lng: -76.9727 },
  { nombre: 'Villa María del Triunfo', lat: -12.175, lng: -76.9481 },
  { nombre: 'Villa El Salvador', lat: -12.2127, lng: -76.9423 },
  { nombre: 'San Juan de Lurigancho', lat: -11.9887, lng: -77.002 },
  { nombre: 'Ate', lat: -12.027, lng: -76.92 },
  { nombre: 'Lima Cercado', lat: -12.0464, lng: -77.0428 },
  { nombre: 'Breña', lat: -12.06, lng: -77.05 },
  { nombre: 'Rímac', lat: -12.028, lng: -77.028 },
  { nombre: 'La Victoria', lat: -12.065, lng: -77.015 },
  { nombre: 'El Agustino', lat: -12.043, lng: -76.998 },
  { nombre: 'Santa Anita', lat: -12.045, lng: -76.971 },
  { nombre: 'Lurigancho', lat: -11.95, lng: -76.87 },
  { nombre: 'Chaclacayo', lat: -11.978, lng: -76.77 },
  { nombre: 'Cieneguilla', lat: -12.07, lng: -76.87 },
  { nombre: 'Pachacámac', lat: -12.22, lng: -76.87 },
  { nombre: 'Lurín', lat: -12.278, lng: -76.87 },
  { nombre: 'San Luis', lat: -12.075, lng: -76.99 },
  { nombre: 'Independencia', lat: -11.99, lng: -77.055 },
  { nombre: 'Los Olivos', lat: -11.97, lng: -77.07 },
  { nombre: 'San Martín de Porres', lat: -12.01, lng: -77.08 },
  { nombre: 'Comas', lat: -11.94, lng: -77.05 },
  { nombre: 'Carabayllo', lat: -11.88, lng: -77.03 },
  { nombre: 'Puente Piedra', lat: -11.87, lng: -77.075 },
  { nombre: 'Ventanilla', lat: -11.88, lng: -77.14 },
  { nombre: 'La Perla', lat: -12.07, lng: -77.11 },
  { nombre: 'Bellavista', lat: -12.06, lng: -77.11 },
  { nombre: 'Carmen de la Legua', lat: -12.05, lng: -77.1 },
];

export const NOMBRES_DISTRITOS = DISTRITOS_LIMA.map((d) => d.nombre).sort((a, b) => a.localeCompare(b, 'es'));

// Colores por grupo (mapa, chips y tarjetas de reglas)
export const GRUPO_COLOR = {
  tienda: '#dc2626',
  radio: '#2563eb',
  gratis: '#15803d',
  especial: '#0d9488',
  otro: '#d97706',
};

/** Compara distritos sin tildes ni mayúsculas (igual que el backend). */
export function normalizar(texto) {
  return String(texto || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ');
}

export function incluye(lista, distrito) {
  const clave = normalizar(distrito);
  return (lista || []).some((d) => normalizar(d) === clave);
}

/** Grupo de un distrito según la configuración: gratis > especial > otro. */
export function grupoDistrito(form, distrito) {
  if (incluye(form.distritos_gratis, distrito)) return 'gratis';
  if (incluye(form.distritos_especiales, distrito)) return 'especial';
  return 'otro';
}

const s = (n) => Number(n || 0).toFixed(2);

/**
 * Resultado del delivery para el simulador (espejo del backend).
 * @returns {{costo:number, gratis:boolean, bloqueado:boolean, deshabilitado:boolean, razon:string, mensaje:string, detalle?:string}}
 */
export function resolverDelivery(form, { distrito, subtotal, dentroRadio }) {
  const min = Number(form.monto_minimo_compra) || 0;
  const minRadio = Number(form.monto_minimo_radio) || 0;
  const baja = Number(form.costo_envio_baja_compra) || 0;
  const sub = Number(subtotal) || 0;

  if (!form.delivery_habilitado) {
    return { costo: 0, gratis: false, bloqueado: false, deshabilitado: true, razon: 'Delivery desactivado', mensaje: form.mensaje_delivery_deshabilitado || 'Sin delivery: se coordina la entrega o el recojo.' };
  }

  if (dentroRadio && Number(form.radio_metros_gratis) > 0) {
    if (sub >= minRadio || sub === 0) {
      return { costo: 0, gratis: true, bloqueado: false, razon: 'Radio cercano', mensaje: `¡Envío GRATIS! Está a menos de ${form.radio_metros_gratis} m de la tienda.` };
    }
    return { costo: baja, gratis: false, bloqueado: false, razon: 'Radio cercano · compra baja', mensaje: `Delivery S/ ${s(baja)} — agrega S/ ${s(minRadio - sub)} más y el envío es GRATIS.` };
  }

  const grupo = grupoDistrito(form, distrito);

  if (grupo === 'gratis') {
    if (sub >= min || sub === 0) {
      return { costo: 0, gratis: true, bloqueado: false, razon: 'Distrito gratis', mensaje: `¡Envío GRATIS a ${distrito}!` };
    }
    return { costo: baja, gratis: false, bloqueado: false, razon: 'Distrito gratis · compra baja', mensaje: `Delivery S/ ${s(baja)} — agrega S/ ${s(min - sub)} más y el envío es GRATIS.` };
  }

  const esEspecial = grupo === 'especial';
  const costo = Number(esEspecial ? form.costo_distritos_especiales : form.costo_otros_distritos) || 0;
  const sinMinimo = esEspecial && !!form.distritos_especiales_sin_minimo;
  const razon = esEspecial ? 'Distrito especial' : 'Otro distrito';

  if (!sinMinimo && sub > 0 && sub < min) {
    if (form.bloquear_bajo_minimo) {
      return { costo: 0, gratis: false, bloqueado: true, razon: `${razon} · bloqueado`, mensaje: `No puede comprar: faltan S/ ${s(min - sub)} para la compra mínima de S/ ${s(min)}.` };
    }
    return {
      costo: baja, gratis: false, bloqueado: false, razon: `${razon} · compra baja`,
      mensaje: costo < baja
        ? `Delivery S/ ${s(baja)} — agrega S/ ${s(min - sub)} más y paga solo S/ ${s(costo)}.`
        : `Delivery S/ ${s(baja)} (tarifa para compras menores a S/ ${s(min)}).`,
      detalle: costo >= baja ? 'Ojo: comprar más no abarata el envío con estos montos.' : undefined,
    };
  }

  return {
    costo, gratis: costo <= 0, bloqueado: false, razon,
    mensaje: costo > 0 ? `Delivery a ${distrito}: S/ ${s(costo)}` : `¡Envío GRATIS a ${distrito}!`,
  };
}

/** Advertencias de configuración incoherente (se muestran en la página). */
export function advertenciasConfig(form) {
  const avisos = [];
  const baja = Number(form.costo_envio_baja_compra) || 0;
  const otros = Number(form.costo_otros_distritos) || 0;
  const esp = Number(form.costo_distritos_especiales) || 0;
  if (Number(form.monto_minimo_compra) > 0 && !form.bloquear_bajo_minimo && baja < Math.max(otros, esp)) {
    avisos.push(`El delivery de compra baja (S/ ${s(baja)}) es menor que el normal (S/ ${s(Math.max(otros, esp))}): comprar más saldría más caro. Normalmente el de compra baja es mayor.`);
  }
  if (Number(form.radio_metros_gratis) > 0 && (!form.tienda_latitud || !form.tienda_longitud)) {
    avisos.push('Falta la ubicación (latitud/longitud) de la tienda para aplicar el radio gratis.');
  }
  return avisos;
}

// ── Proyección lat/lng → píxeles (encuadre de Lima Metropolitana) ──
export const MAPA_LIMITES = { latMin: -12.3, latMax: -11.85, lngMin: -77.18, lngMax: -76.74 };

export function latLngToPx(lat, lng, W, H, b = MAPA_LIMITES) {
  return {
    x: ((lng - b.lngMin) / (b.lngMax - b.lngMin)) * W,
    y: ((b.latMax - lat) / (b.latMax - b.latMin)) * H,
  };
}

/** Radio en metros → píxeles (1° lat ≈ 111 km). */
export function metrosEnPx(metros, H, b = MAPA_LIMITES) {
  return metros / (((b.latMax - b.latMin) / H) * 111000);
}
