---
description: Search Console Detalles Rossety — sitemap como XML (no HTML) y robots.txt sin bloquear CSS/JS ni las URLs ?cat= / ?id=
globs: rossety-backend/public/robots.txt,rossety-backend/routes/web.php,rossety-backend/app/Http/Middleware/ForceUtf8Middleware.php,rossety-backend/app/Http/Middleware/SocialSharePreview.php
alwaysApply: false
---

# Sitemap HTML + robots.txt — Detalles Rossety

Complementa `PROMPT_FIX_SITEMAP_XML_ROSSETY.md` (qué URLs van en el sitemap). Este archivo cubre Search Console: el sitemap no puede llegar como HTML, y `robots.txt` no puede bloquear CSS/JS con `?v=` ni las canónicas `/tienda?cat=` y `/producto?id=`.

Dominio: `https://rossety.pe`
Backend: `rossety-backend` — no tocar `rossety-frontend` ni `public/admin/`.
Páginas públicas: `resources/views/web/rossety/*.blade.php`. CSS/JS con cache-bust: `rossety/assets/css/rossety/*.css?v=` (p. ej. `cuenta.css` en `web.rossety.layouts.pagina`).
Imágenes CMS: `/storage_/`. Logo: `/imagenes/logo-principal.png`. Favicon real: `/favicon/` (`favicon.ico`, `favicon.svg`, `favicon-96x96.png`, `apple-touch-icon.png`, `web-app-manifest-192x192.png`, `web-app-manifest-512x512.png`, `site.webmanifest`). OG: `/wa-og/`, `/compartir/`.
Assets de la tienda: `/rossety/`.
Legacy del clon Valento (no es la piel pública): `/temp02/`, `/temp/`, `/plugins/`, `/build/`, `/assets/`, `/css/`, `/icon/`.

Tienda real: `/tienda`, `/tienda?cat={categoria}`, `/tienda?cat={categoria}&sub={sub}`, ficha `/producto?id={slug}`. Carrito `/carrito` y checkout `/checkout` no se indexan. `/shop-detail-lista` redirige a `/carrito`.

## Implementar

1. `ForceUtf8Middleware` — el prompt del sitemap XML ya lo deja verificado:
   - Excluir `robots.txt` y `sitemap.xml`.
   - Body que empieza por `<?xml` ? `application/xml; charset=UTF-8`.
   - No forzar `text/html` si el Content-Type ya es xml, json, plain, pdf, image, zip u octet-stream.
   - Mantener `comprobantes/*`, PDFs de cotización y `BinaryFileResponse`.

2. `SocialSharePreview` (`app/Http/Middleware/SocialSharePreview.php`) — ya existe:
   - No debe haber `googlebot` ni `googlebot*` ni `google-inspectiontool`. Si se queda, Google recibe el HTML mínimo de OG en vez de la página y del sitemap.
   - No interceptar: `sitemap.xml`, `robots.txt`, `favicon*`, `favicon/*`, `apple-touch-icon*`, `site.webmanifest`, `wa-og/*`, `compartir/*`, `icon/*`, `imagenes/*`.
   - Dejar WhatsApp, Facebook, Twitter, LinkedIn, Telegram, Slack y Discord.

3. `GET /sitemap.xml` — si el prompt XML ya reemplazó el listado Valento, solo verificar Content-Type `application/xml` y las locs `/tienda?cat=` y `/producto?id=`. No volver a Spatie ni a `/web_shopDetail/{slug}`.

4. Reescribir `rossety-backend/public/robots.txt`:
   - No agregar `Disallow: /*?*`, `/*?view=`, `/*?orden=` ni `/*?filter=`. Rompe `rossety/assets/css/rossety/*.css?v=`, los favicons `?v=` y las canónicas `?cat=` / `?id=`.
   - No dejar `Sitemap:` con `localhost` ni con `url()`.
   - Mantener Disallow de sistema: `/admin/` `/storage/` `/vendor/` `/node_modules/` `/app/` `/bootstrap/` `/config/` `/database/` `/resources/` `/routes/` `/tests/` `/.env` `/composer.lock` `/package-lock.json` `/yarn.lock` `/login` `/registration` `/web_checkout/` `/comprobantes/`.
   - Disallow de flujos que no son contenido: `/shop-detail-lista` `/web_shopDetail_lista` `/web_myAccount/` `/web_buscar_productos` `/ope_pedidos/` `/mi-cuenta` `/web_wishlist` `/thank-you` `/gracias` `/buscar` `/carrito` `/checkout` `/favoritos`.
   - Disallow de landings del clon que no están en el menú: `/productos` `/videos` `/maquinarias` `/about` `/web_about` `/web_gallery` `/guia-de-tallas`.
   - Allow: `/rossety/` `/favicon/` `/storage_/` `/imagenes/` `/wa-og/` `/compartir/` y, por restos del clon, `/temp02/` `/temp/` `/plugins/` `/build/` `/assets/` `/css/` `/icon/`.
   - Allow de favicons sueltos: `/favicon.ico`, `/favicon.svg`, `/favicon-`, `/apple-touch-icon.png`, `/site.webmanifest`, `/sitemap.xml`.
   - `Disallow: /storage/` no bloquea `/storage_/`; declarar `Allow: /storage_/` igual.
   - Sitemap fijo: `https://rossety.pe/sitemap.xml`.

5. `Route::get('/robots.txt')` en `routes/web.php`:
   - Servir el contenido de `public/robots.txt` con `Content-Type: text/plain; charset=UTF-8`.
   - El fallback, si faltara el archivo, debe decir lo mismo: `Sitemap: https://rossety.pe/sitemap.xml`.
   - Con Apache el archivo estático gana; la ruta es respaldo. Los dos deben coincidir.

## No hacer

- No usar `Disallow: /*?*`. Las fichas y categorías de Rossety viven en query string.
- No poner `Sitemap:` con `localhost` ni con `url()` en el archivo estático.
- No bloquear `/rossety/`, `/favicon/`, `/storage_/`, `/wa-og/` ni `/compartir/`.
- No dejar `googlebot` dentro de `SocialSharePreview`.
- No reintroducir Spatie ni URLs Valento (`/web_shopDetail/{slug}`, `/guia-de-tallas`, `/libro-reclamos`, ficha por id).
- No tocar `rossety-frontend` ni `public/admin/`.

## Verificar

```bash
php artisan route:clear && php artisan config:clear
curl.exe -s -D - http://127.0.0.1:8000/sitemap.xml | Select-Object -First 20
curl.exe -s -A "Googlebot/2.1" http://127.0.0.1:8000/sitemap.xml | findstr urlset
curl.exe -s -D - http://127.0.0.1:8000/robots.txt
```

Esperado: sitemap `application/xml` con `<?xml` y `<urlset>` también para Googlebot. Robots sin `/*?*`, con `Allow: /rossety/` y `Allow: /favicon/`, y `Sitemap: https://rossety.pe/sitemap.xml`.

Después del deploy: Search Console ? volver a enviar `https://rossety.pe/sitemap.xml` y probar `robots.txt` sobre una página cuyo CSS lleva `?v=` y sobre `/tienda?cat=` y `/producto?id=`.
