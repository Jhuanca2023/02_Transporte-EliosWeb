<?php

return [
    /*
    | Bolsa de trabajo (portal de empleo)
    | false → no se muestra en la web: sin enlaces ni bloque en Contacto, y /bolsa-trabajo
    | redirige a /contacto. Los datos (convocatorias, postulaciones, CV) se conservan.
    | Para volver a mostrarla: ELIO_BOLSA_ACTIVA=true en el .env (y php artisan config:clear).
    */
    'bolsa_activa' => (bool) env('ELIO_BOLSA_ACTIVA', false),

    /*
    | SEO
    | url_sitio: dominio público definitivo, con https y sin barra final
    |   (ej. https://www.transporteselio.pe). Fija canonical, Open Graph y sitemap.
    |   Si queda vacío se usa el dominio con el que llega la visita.
    | verificacion_google / verificacion_bing: solo el código "content" que entregan
    |   Google Search Console y Bing Webmaster Tools (método etiqueta HTML).
    */
    'url_sitio'           => env('ELIO_SITE_URL'),
    'verificacion_google' => env('ELIO_GOOGLE_VERIFICATION'),
    'verificacion_bing'   => env('ELIO_BING_VERIFICATION'),
];
