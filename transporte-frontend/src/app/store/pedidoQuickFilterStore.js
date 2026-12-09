/**
 * Filtro rápido de pedidos desde el buscador del sidebar (código PED-…).
 */

/** @type {string|null} */
let pendingCodigo = null;

/** @type {{ codigo: string, at: number }|null} */
let filterIntent = null;

const INTENT_TTL_MS = 30000;

/** @type {Set<(codigo: string|null) => void>} */
const listeners = new Set();

function notify() {
  const value = pendingCodigo;
  listeners.forEach((fn) => {
    try {
      fn(value);
    } catch {
      /* ignore */
    }
  });
}

/** Código de pedido: PED-XXXX, PED_XXXX o similar. */
export function looksLikePedidoCode(query) {
  const s = String(query || "").trim();
  if (s.length < 3 || s.length > 48) return false;
  if (/\s/.test(s)) return false;
  return /^ped([-_]?[a-z0-9]*)?$/i.test(s) || /^pedido[-_]?\d+/i.test(s);
}

export function setPedidoCodigoFilter(codigo) {
  const value = String(codigo || "").trim();
  pendingCodigo = value || null;
  filterIntent = value ? { codigo: value, at: Date.now() } : null;
  notify();
}

export function getActivePedidoCodigoFilterIntent() {
  if (!filterIntent?.codigo) return null;
  if (Date.now() - filterIntent.at > INTENT_TTL_MS) {
    filterIntent = null;
    return null;
  }
  return filterIntent.codigo;
}

export function clearPedidoCodigoFilterIntent() {
  pendingCodigo = null;
  filterIntent = null;
}

export function subscribePedidoCodigoFilter(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
