import { useEffect } from 'react';
import { applyAppFavicon, faviconUrlsFromEnv } from 'app/utils/appFavicon';
import { obtenerFavicon } from 'app/api/favicon.api';

/**
 * Carga favicon desde API (producción) o public/ (dev) y fuerza recarga en la pestaña.
 */
export default function useAppFavicon() {
  useEffect(() => {
    let cancelled = false;

    const applyLocal = () => {
      if (!cancelled) applyAppFavicon(faviconUrlsFromEnv());
    };

    obtenerFavicon()
      .then((data) => {
        if (cancelled || !data) {
          applyLocal();
          return;
        }
        const local = faviconUrlsFromEnv();
        applyAppFavicon({
          ...local,
          svg: data.svg || local.svg,
          ico: data.ico || local.ico,
          png: data.png || local.png,
          version: data.version,
        });
      })
      .catch(applyLocal);

    return () => {
      cancelled = true;
    };
  }, []);
}
