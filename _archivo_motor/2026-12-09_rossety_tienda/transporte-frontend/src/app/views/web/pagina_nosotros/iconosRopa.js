// Íconos de trazo (estilo Lucide) para las tarjetas de "Nuestros valores".
// Se guardan en valores_json como SVG completo (`icon`) + su clave (`icon_key`);
// la web (/nosotros) imprime el SVG tal cual, así que no necesita esta lista.

export const ICONOS_ROPA = [
  // ── Prendas y confección ──
  { key: "camiseta", label: "Camiseta", grupo: "Prendas y confección",
    paths: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>' },
  { key: "percha", label: "Percha", grupo: "Prendas y confección",
    paths: '<path d="M12 6a2 2 0 1 1 2-2"/><path d="M12 6v2l-9 7a1.5 1.5 0 0 0 1 2.7h16a1.5 1.5 0 0 0 1-2.7l-9-7"/>' },
  { key: "tijeras", label: "Tijeras", grupo: "Prendas y confección",
    paths: '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>' },
  { key: "cinta-metrica", label: "Cinta métrica", grupo: "Prendas y confección",
    paths: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>' },
  { key: "hilo", label: "Hilo y costura", grupo: "Prendas y confección",
    paths: '<path d="M8 3h8"/><path d="M8 21h8"/><rect x="9" y="3" width="6" height="18" rx="1"/><path d="M9 8l6 3"/><path d="M9 12l6 3"/>' },
  { key: "etiqueta", label: "Etiqueta", grupo: "Prendas y confección",
    paths: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1"/>' },
  { key: "bolsa", label: "Bolsa de compras", grupo: "Prendas y confección",
    paths: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
  { key: "paleta", label: "Colores", grupo: "Prendas y confección",
    paths: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>' },
  { key: "bordado", label: "Personalización", grupo: "Prendas y confección",
    paths: '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><circle cx="9" cy="9" r="2"/>' },

  // ── Negocio y servicio ──
  { key: "stock", label: "Stock", grupo: "Negocio y servicio",
    paths: '<path d="M21 8L12 3L3 8l9 5l9-5z"/><path d="M3 12l9 5l9-5"/><path d="M3 16l9 5l9-5"/>' },
  { key: "paquete", label: "Paquete", grupo: "Negocio y servicio",
    paths: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>' },
  { key: "camion", label: "Despacho", grupo: "Negocio y servicio",
    paths: '<rect x="1" y="4" width="14" height="11" rx="1"/><path d="M15 8h4l3 3v4h-7V8z"/><circle cx="5.5" cy="17.5" r="2.5"/><circle cx="18.5" cy="17.5" r="2.5"/>' },
  { key: "reloj", label: "Rapidez", grupo: "Negocio y servicio",
    paths: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>' },
  { key: "usuarios", label: "Colectividades", grupo: "Negocio y servicio",
    paths: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
  { key: "casco", label: "Protección laboral", grupo: "Negocio y servicio",
    paths: '<path d="M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2z"/><path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/><path d="M4 15v-3a6 6 0 0 1 6-6"/><path d="M14 6a6 6 0 0 1 6 6v3"/>' },

  // ── Valores ──
  { key: "escudo", label: "Confianza", grupo: "Valores",
    paths: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>' },
  { key: "estrella", label: "Excelencia", grupo: "Valores",
    paths: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' },
  { key: "corazon", label: "Pasión", grupo: "Valores",
    paths: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>' },
  { key: "medalla", label: "Calidad", grupo: "Valores",
    paths: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>' },
  { key: "hoja", label: "Sostenibilidad", grupo: "Valores",
    paths: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>' },
  { key: "bombilla", label: "Innovación", grupo: "Valores",
    paths: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A6 6 0 1 0 7.5 11.5c.76.76 1.23 1.52 1.41 2.5"/>' },
  { key: "destellos", label: "Estilo", grupo: "Valores",
    paths: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/><path d="M19 3v4"/><path d="M21 5h-4"/>' },
];

export const GRUPOS_ICONOS = [...new Set(ICONOS_ROPA.map((i) => i.grupo))];

/** SVG completo con el mismo formato que usa la web. */
export const svgIcono = (key) => {
  const ic = ICONOS_ROPA.find((i) => i.key === key);
  if (!ic) return "";
  return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ic.paths}</svg>`;
};

/** Clave del ícono de un valor: usa icon_key o la deduce comparando el SVG guardado. */
export const claveIcono = (valor) => {
  if (valor?.icon_key && ICONOS_ROPA.some((i) => i.key === valor.icon_key)) return valor.icon_key;
  const svg = (valor?.icon || "").replace(/\s+/g, "");
  const hit = ICONOS_ROPA.find((i) => svg.includes(i.paths.replace(/\s+/g, "")));
  return hit ? hit.key : null;
};
