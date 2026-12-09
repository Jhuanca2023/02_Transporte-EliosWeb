---
description: Vista previa WhatsApp/Facebook de Detalles Rossety — Open Graph desde el logo, favicon RealFavicon y sin marca Valento
globs: rossety-backend/app/Helpers/Helper.php,rossety-backend/app/Support/SocialSharePreviewData.php,rossety-backend/app/Http/Middleware/SocialSharePreview.php,rossety-backend/resources/views/web/partials/og_meta.blade.php,rossety-backend/resources/views/web/partials/favicon.blade.php,rossety-backend/public/.htaccess,rossety-backend/public/robots.txt
alwaysApply: false
---

# Prompt — Vista previa WhatsApp / Facebook (Open Graph) — Detalles Rossety

Tienda de detalles y regalos. Dominio: `https://rossety.pe` (sin www, sin barra final en la home).
Backend: `rossety-backend`. Admin: `rossety-frontend` — no tocarlo.
No es CENTROFIC, ni Valento, ni Liam Vercceli, ni Hotel De Ville Inn.

## Datos (no cambiar salvo indicación del usuario)

- Logo principal (ya existe): `public/imagenes/logo-principal.png`
  - Wordmark dorado «Rossety» con regalo rojo y lazo verde, fondo blanco. Sirve tal cual para el JPG de Open Graph.
  - No hace falta un PNG intermedio ni convertir un fondo oscuro.
- Favicon (ya existe, RealFavicon): carpeta `public/favicon/`
  - `favicon.ico`, `favicon.svg`, `favicon-96x96.png`, `apple-touch-icon.png`
  - `web-app-manifest-192x192.png`, `web-app-manifest-512x512.png`, `site.webmanifest`
  - Es la «R» dorada con un regalo. No regenerarla desde el wordmark ancho: en 32 px se aplasta.
- Marca: Detalles Rossety
- Dominio producción: `https://rossety.pe`
- Slug corto: `rossety`
- Nombre archivo OG: `rossety-rossety` (ej. `rossety-rossety-square.jpg`)
- Color de marca: `#d62839` (rojo). Fondo de iconos y de la imagen OG: blanco `#ffffff`.
- Layout público: vistas sueltas en `resources/views/web/rossety/` (inicio, tienda, producto, nosotros, contacto, carrito, checkout, favoritos, gracias). Cuenta y login usan `web.rossety.layouts.pagina`.
- `web.base_shop` solo queda para páginas heredadas (términos, privacidad, libro). También debe llevar el favicon y el OG nuevos.
- Proyecto copiado / restos a quitar de OG, favicon y `application-name`:
  - Valento / valentostile (`wa-og/rossety-square.jpg`, `wa-og/rossety-wide.jpg`, `imagenes/rossety-share-og.jpg`, `icon/site.webmanifest` con nombre Valento)
  - Liam Vercceli (constantes `LIAM_OG_*` como fuente de la imagen)
  - LucdeSoft
  - Royal Masajes (`imagenes/royal-share-og*.jpg`, `imagenes/royal-whatsapp-share.jpg`)
- Título OG por defecto (si la BD está vacía o todavía dice Valento / LucdeSoft / Liam / «ropa laboral»): `Detalles Rossety | Detalles y regalos que enamoran`
- Descripción OG por defecto: `Detalles Rossety: ramos, peluches, cajas de regalo, accesorios, Hot Wheels y temporada de girasoles. Pide por WhatsApp.`
- Metadatos BD: `MetadatosPagina::metaVigente($slug)` — campos `titulo_pagina`, `descripcion_pagina`. La imagen OG no va en BD.
- WhatsApp visible de la tienda: 989 914 154. Ubicación: Relave, Ayacucho.

## Estado que había que corregir

- `Helper::LIAM_OG_IMAGE` apuntaba a `wa-og/rossety-square.jpg`.
- `SocialSharePreviewData` decía `siteName = Valento` y el texto «Ropa laboral y textil».
- `og_meta.blade.php` y `favicon.blade.php` decían Valento y buscaban `imagenes/rossety-favicon-32.png` e `icon/favicon-96x96.png`.
- `public/icon/site.webmanifest` se llamaba Valento, theme `#202232`.
- `public/favicon/site.webmanifest` ya decía Rossety, pero los iconos apuntaban a `/web-app-manifest-*.png` en la raíz, y los archivos están en `/favicon/`.
- Las vistas `web/rossety/*.blade.php` solo tenían `rossety/assets/images/fav.png` y no tenían `og:*`.
- `public/.htaccess` redirigía las imágenes viejas a `wa-og/rossety-square.jpg`.
- `public/artisan-clear.php` comprobaba `rossety-square` y el depurador de Facebook apuntaba a `valentostile.com`.
- `SocialSharePreview` ya existía y ya no incluye `googlebot`. No crear otro middleware.

## Implementar

### 1. Imágenes

- Fuente OG: `public/imagenes/logo-principal.png`. Aplanar transparencia sobre blanco RGB(255,255,255).
- Script: `scripts/generate_rossety_brand_icons.php`. Ejecutarlo en la raíz `rossety-backend`.
- Generar:
  - `public/wa-og/rossety-rossety-square.jpg` — 1200×1200 (principal WhatsApp)
  - `public/wa-og/rossety-rossety-wide.jpg` — 1200×630
  - `public/og-share.jpg` (copia del square; `.htaccess` igual lo redirige al square)
  - `public/imagenes/rossety-favicon-32.png` — solo un recorte a 32 px del `favicon-96x96.png` que ya existe
- Copiar, sin redibujar:
  - `public/favicon/favicon.ico` → `public/favicon.ico`
  - `public/favicon/favicon.svg` → `public/favicon.svg`
  - `public/favicon/apple-touch-icon.png` → `public/apple-touch-icon.png`
  - `public/favicon/web-app-manifest-512x512.png` → `public/icon/rossety-icon-512.png`
- No sustituir los PNG/SVG/ICO de `public/favicon/`.

### 2. Código Laravel

- `app/Helpers/Helper.php`:
  - `SITE_OG_IMAGE = 'wa-og/rossety-rossety-square.jpg'`
  - ancho y alto 1200
  - `LIAM_OG_IMAGE` y `ROYAL_OG_IMAGE` quedan como alias de `SITE_OG_IMAGE` para no romper llamadas viejas
  - `siteOgImageUrl()` solo busca el square, el wide y `og-share.jpg`. Quitar `wa-og/rossety-wide.jpg` e `imagenes/rossety-share-og.jpg`.
  - `og:url` de la home sin barra final (`canonicalShareUrl` / `sharePageUrl`).
  - `og:image` sin query string.
- `app/Support/SocialSharePreviewData.php`:
  - `siteName = Detalles Rossety`
  - Título y descripción desde `metaVigente`. Si vienen vacíos o contienen Valento, LucdeSoft, Liam Vercceli, «ropa laboral», HQ Business o Royal Masajes, usar los textos por defecto de Rossety.
  - Slugs: home, nosotros → `web_about`, contacto → `web_contact`, tienda → `web_gallery`, producto, términos, privacidad, libro.
- `app/Http/Middleware/SocialSharePreview.php` ya existe. No duplicarlo.
  - No interceptar: `sitemap.xml`, `robots.txt`, `favicon*`, `favicon/*`, `apple-touch-icon*`, `site.webmanifest`, `wa-og/*`, `compartir/*`, `icon/*`, `imagenes/*`.
  - Crawlers: facebookexternalhit, facebot, WhatsApp, Twitterbot, LinkedInBot, TelegramBot, Slackbot, Discordbot.
  - Sin `googlebot` ni `google-inspectiontool`.
- `resources/views/web/social_preview.blade.php`: meta OG completo. Sin favicon ni apple-touch-icon.
- `resources/views/web/partials/og_meta.blade.php`: `og:site_name` Detalles Rossety, imagen square, 1200×1200. Si la vista pasa `$ogTitle` / `$ogDescription`, usarlos.
- `resources/views/web/partials/favicon.blade.php`: marca Detalles Rossety, archivos de `public/favicon/`, `theme-color` `#d62839`.
- `resources/views/web/rossety/partials/brand_head.blade.php`: incluye favicon + `og_meta`. Sustituye el `shortcut icon` de `fav.png` en inicio, tienda, producto, nosotros, contacto, carrito, checkout, favoritos, gracias, `layouts/pagina` y `partials/page_open`.
- `web.base_shop` y `web.base_landing` ya incluyen esos partials; al actualizarlos heredan la marca.
- `public/compartir/index.html`: HTML estático. `og:url` = `https://rossety.pe` (sin barra). `og:image` absoluta a `https://rossety.pe/wa-og/rossety-rossety-square.jpg`. Sin favicon.
- `public/.htaccess` — 301 de las imágenes viejas:
  - `imagenes/royal-share-og*.jpg`
  - `imagenes/royal-whatsapp-share.jpg`
  - `imagenes/rossety-share-og*.jpg`
  - `wa-og/rossety-square.jpg` → square nuevo
  - `wa-og/rossety-wide.jpg` → wide nuevo
  - `og-share.jpg` → square nuevo
- `public/favicon/site.webmanifest` y `public/icon/site.webmanifest`: nombre «Detalles Rossety», short_name «Rossety», iconos bajo `/favicon/`, `theme_color` `#d62839`, `background_color` `#ffffff`.
- `public/robots.txt`: mantener `Allow: /wa-og/` y `Allow: /compartir/`. Añadir `Allow: /rossety/` y `Allow: /favicon/`. No usar `Disallow: /*?*` (el CSS lleva `?v=` y las fichas canónicas usan `?id=` / `?cat=`).
- `public/artisan-clear.php`: el diagnóstico OG busca `wa-og/rossety-rossety-square.jpg`. El depurador de Facebook apunta a `https://rossety.pe`, `https://rossety.pe/` y `https://rossety.pe/compartir`. Avisar si el título sigue diciendo Valento, LucdeSoft o Royal.

## Verificar

```bash
php scripts/generate_rossety_brand_icons.php
php artisan view:clear
curl.exe -s -A "WhatsApp/2.0" http://127.0.0.1:8000/ | findstr /I "og:image og:title og:url og:site_name"
curl.exe -s http://127.0.0.1:8000/compartir/ | findstr /I "og:image og:url"
```

Esperado:

- Crawler: `og:site_name` Detalles Rossety, `og:image` termina en `wa-og/rossety-rossety-square.jpg`, sin query string, 1200×1200. Ese HTML no lleva favicon ni apple-touch-icon.
- `og:url` de la home sin barra final. En local sale `http://localhost:8000` porque `APP_URL` es local. En producción, con `APP_URL=https://rossety.pe`, sale `https://rossety.pe`.
- `/compartir/` apunta a `https://rossety.pe/wa-og/rossety-rossety-square.jpg`.
- El JPG square es el wordmark sobre blanco (unos 96 KB por el detalle del logo). No es el cuadrado negro de otra marca.
- La home en el navegador muestra el favicon de `public/favicon/` y el título «Detalles Rossety».

## Al subir a cPanel

1. Subir `public/wa-og/`, `public/compartir/`, `public/favicon/`, `public/favicon.ico`, `public/apple-touch-icon.png`, `public/.htaccess` y los PHP/Blade tocados.
2. Confirmar `APP_URL=https://rossety.pe` (el comentario `rossety.com` del `.env` local está viejo).
3. Limpiar caché con `artisan-clear.php`.
4. Facebook Debugger: depurar `https://rossety.pe`, `https://rossety.pe/` y `https://rossety.pe/compartir`.
5. Compartir `https://rossety.pe/compartir` en un chat nuevo de WhatsApp.
6. Si el móvil sigue con la miniatura anterior, borrar la caché de WhatsApp. No hace falta esperar días si el Debugger ya re-rastreó.

## Restricciones

- La imagen OG no se guarda en BD. Solo título y descripción salen de `metadatos_paginas`.
- Sin query string en `og:image`.
- Sin favicon ni apple-touch en `social_preview.blade.php` ni en `compartir/index.html`.
- `og:url` de la home siempre sin barra final.
- Trabajar solo en `rossety-backend`. No tocar `rossety-frontend`.
- No volver a generar el set de `public/favicon/` desde el logo ancho.