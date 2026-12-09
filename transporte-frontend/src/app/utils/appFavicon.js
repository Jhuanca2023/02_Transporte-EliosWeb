const FAVICON_VERSION_KEY = 'ig_favicon_version';

/**
 * Actualiza las etiquetas <link rel="icon"> en el documento (evita caché del navegador).
 */
export function applyAppFavicon({ svg, ico, png, png16, png32, apple, version } = {}) {
  if (typeof document === 'undefined') return;

  const v = version || Date.now();
  if (version) {
    try {
      localStorage.setItem(FAVICON_VERSION_KEY, String(v));
    } catch {
      /* ignore */
    }
  }

  const bust = (url) => {
    if (!url) return null;
    const sep = url.includes('?') ? '&' : '?';
    return `${url}${sep}v=${v}`;
  };

  const head = document.head;
  [...head.querySelectorAll('link[rel*="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]')].forEach((el) => el.remove());

  const add = (rel, href, type, sizes) => {
    const url = bust(href);
    if (!url) return;
    const link = document.createElement('link');
    link.rel = rel;
    link.href = url;
    if (type) link.type = type;
    if (sizes) link.sizes = sizes;
    head.appendChild(link);
  };

  if (svg) {
    add('icon', svg, 'image/svg+xml');
  }
  if (png16) {
    add('icon', png16, 'image/png', '16x16');
  }
  if (png32) {
    add('icon', png32, 'image/png', '32x32');
  }
  if (png) {
    add('icon', png, 'image/png', '96x96');
  }
  if (apple) {
    add('apple-touch-icon', apple, 'image/png', '180x180');
  }
  if (ico) {
    add('icon', ico, 'image/x-icon');
    add('shortcut icon', ico, 'image/x-icon');
  }
}

export function faviconUrlsFromEnv() {
  const base = import.meta.env.BASE_URL || '/';
  const v = localStorage.getItem(FAVICON_VERSION_KEY) || import.meta.env.VITE_APP_BUILD_ID || '1';
  const q = `?v=${v}`;
  return {
    version: Number(v) || 1,
    png16: `${base}icon/elio-favicon-16.png${q}`,
    png32: `${base}icon/elio-favicon-32.png${q}`,
    png: `${base}icon/elio-favicon-96.png${q}`,
    apple: `${base}icon/elio-touch-icon.png${q}`,
  };
}
