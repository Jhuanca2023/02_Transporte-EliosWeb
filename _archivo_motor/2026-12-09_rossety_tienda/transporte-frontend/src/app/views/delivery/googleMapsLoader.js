// Carga única del script de Google Maps JavaScript API (sin dependencias npm).
// Google avisa una clave inválida / sin facturación mediante window.gm_authFailure.

let promesa = null;
let claveCargada = null;
const oyentesError = new Set();

window.gm_authFailure = () => {
  oyentesError.forEach((fn) => fn('Google rechazó la API key (revisa que sea válida, que tenga Maps JavaScript API habilitada, facturación activa y este dominio permitido).'));
};

/** Suscribe un callback al fallo de autenticación de Google. Devuelve la función para desuscribir. */
export function onGoogleMapsAuthError(fn) {
  oyentesError.add(fn);
  return () => oyentesError.delete(fn);
}

/**
 * @param {string} apiKey
 * @returns {Promise<typeof google.maps>}
 */
export function loadGoogleMaps(apiKey) {
  if (!apiKey) return Promise.reject(new Error('Falta la API key de Google Maps.'));
  if (window.google?.maps?.Map && claveCargada === apiKey) return Promise.resolve(window.google.maps);

  // Google Maps no permite cargarse dos veces con claves distintas en la misma página
  if (claveCargada && claveCargada !== apiKey) {
    return Promise.reject(new Error('La API key cambió: recarga la página para usar la nueva clave.'));
  }
  if (promesa) return promesa;

  claveCargada = apiKey;
  promesa = new Promise((resolve, reject) => {
    const cb = `__valentoGmapsReady_${Date.now()}`;
    window[cb] = () => {
      delete window[cb];
      resolve(window.google.maps);
    };
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly&loading=async&language=es&region=PE&callback=${cb}`;
    script.async = true;
    script.onerror = () => {
      promesa = null;
      claveCargada = null;
      script.remove();
      reject(new Error('No se pudo descargar Google Maps (revisa la conexión a internet).'));
    };
    document.head.appendChild(script);
  });

  return promesa;
}
