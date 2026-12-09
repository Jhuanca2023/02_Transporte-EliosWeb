/**
 * Store ligero para filtrar productos desde el buscador del sidebar.
 * Mantiene la intención del código unos segundos para evitar que Strict Mode
 * o una segunda carga vacía borren el filtro ya aplicado.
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

/** Indica si el texto parece un código de producto (no un nombre de menú). */
export function looksLikeProductCode(query) {
  const s = String(query || "").trim();
  if (s.length < 3 || s.length > 48) return false;
  if (/\s/.test(s)) return false;
  if (/^ped([-_]|$)/i.test(s)) return false;
  if (!/^[A-Za-z0-9][A-Za-z0-9\-_.]*$/.test(s)) return false;
  return /[0-9]/.test(s) || /-/.test(s);
}

export function setProductoCodigoFilter(codigo) {
  const value = String(codigo || "").trim();
  pendingCodigo = value || null;
  filterIntent = value
    ? { codigo: value, at: Date.now() }
    : null;
  notify();
}

/** Código pendiente reciente (no lo borra; sobrevive al doble mount de Strict Mode). */
export function getActiveCodigoFilterIntent() {
  if (!filterIntent?.codigo) return null;
  if (Date.now() - filterIntent.at > INTENT_TTL_MS) {
    filterIntent = null;
    return null;
  }
  return filterIntent.codigo;
}

export function clearProductoCodigoFilterIntent() {
  pendingCodigo = null;
  filterIntent = null;
}

/** @deprecated Prefer getActiveCodigoFilterIntent + clear al aplicar */
export function consumeProductoCodigoFilter() {
  const value = getActiveCodigoFilterIntent() || pendingCodigo;
  pendingCodigo = null;
  return value;
}

export function peekProductoCodigoFilter() {
  return pendingCodigo || getActiveCodigoFilterIntent();
}

export function subscribeProductoCodigoFilter(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
