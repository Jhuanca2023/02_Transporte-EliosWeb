export function normalizePaymentLogos(value) {
 if (typeof value === 'string') { try { value = JSON.parse(value); } catch { value = []; } }
 return (Array.isArray(value) ? value : []).filter(p => p && typeof p === 'object' && typeof p.imagen === 'string' && p.imagen.trim()).map((p,i) => ({ id: p.id || 'logo-'+i, nombre: String(p.nombre || p.label || 'Medio de pago'), imagen: p.imagen }));
}
