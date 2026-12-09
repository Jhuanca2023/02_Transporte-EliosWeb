---
description: Sitemap XML de Detalles Rossety — urlset a mano, URLs canónicas de la tienda y Content-Type application/xml
globs: rossety-backend/routes/web.php,rossety-backend/app/Http/Middleware/ForceUtf8Middleware.php,rossety-backend/app/Http/Middleware/SocialSharePreview.php
alwaysApply: false
---

# Sitemap XML — Detalles Rossety

Tienda de detalles y regalos (ramos, peluches, cajas, accesorios, Hot Wheels, temporada). Dominio: `https://rossety.pe` (sin www, sin barra final).
Backend: `rossety-backend`. Admin: `rossety-frontend` — no tocarlo.
Layout público: vistas sueltas en `resources/views/web/rossety/` (inicio, tienda, producto, nosotros, contacto). Assets: `/rossety/` (`public/rossety/assets/css/rossety/*.css`, algunos con `?v=`).
`web.base_shop` queda solo para páginas heredadas (términos, privacidad, libro). No es la home.

No es Valento, ni Liam Vercceli, ni Hotel De Ville Inn. El código salió de ese clon; las URLs públicas ya no.

## Qué está mal hoy

`Route::get('/sitemap.xml')` en `rossety-backend/routes/web.php` ya arma el XML a mano (no Spatie) y responde `application/xml`. El listado sigue siendo el de Valento:

- Estáticas de ropa: `/guia-de-tallas`.
- Categorías en path: `/tienda/{slug}` y `/tienda/{categoria}/{sub}`.
- Fichas: `/web_shopDetail/{slug}`.
- Ofertas: `/tienda/ofertas/{slug}`.

En Rossety esas rutas no son la canónica:

- `RossetyController::tienda` redirige `/tienda/{categoria}/{sub}` a `/tienda?cat={categoria}&sub={sub}`.
- `RossetyController::producto` redirige `/producto/{slug}` a `/producto?id={slug}`.
- `/web_shopDetail/{slug}` redirige a `/producto/{slug}` y esa, otra vez, a la query.
- El menú (`RossetyCatalog`) es Inicio, Tienda, Nosotros, Contacto. Las categorías del header usan `/tienda?cat={slug}`.
- `/guia-de-tallas` es de la tienda de ropa. No está en el menú.

`ForceUtf8Middleware` ya excluye `sitemap.xml` y `robots.txt`, y si el body empieza por `<?xml` pone `application/xml`. Verificar, no reescribir salvo que falte.
`SocialSharePreview` ya no trata a `googlebot` como crawler social y no intercepta `sitemap.xml`. Verificar.

## URLs a incluir

Estáticas (loc sin slash final, salvo la home):

- `/` ? 1.0 weekly (loc `https://rossety.pe/` con barra final)
- `/tienda` ? 0.9 weekly
- `/nosotros` ? 0.8 monthly
- `/contacto` ? 0.7 monthly
- `/terminos-condiciones` ? 0.3 yearly
- `/politica-privacidad` ? 0.3 yearly
- `/libro-reclamaciones` ? 0.4 monthly

Dinámicas (`Activo = 'S'`, slug no vacío; `lastmod` = `updated_at` en `Y-m-d`, o `now()` si no hay timestamp). La canónica lleva query: no pongas el path que responde 302.

- `/tienda?cat={slug}` ? 0.7 weekly — `ProductoCategoria` vía `App\Support\CategoriaTiendaUrl::categorySlug()`. No uses el id ni `/tienda/{slug}`.
- `/tienda?cat={categoria}&sub={sub}` ? 0.6 monthly — `ProductoCategoriaSub` vía `CategoriaTiendaUrl::subcategorySlug()`, solo si la categoría padre está activa.
- `/producto?id={slug}` ? 0.8 weekly — `Producto` con slug no numérico. Nunca `id_producto`, nunca `/web_shopDetail/{slug}`, nunca `/producto/{slug}`.

Escapa la query con `rawurlencode` en el slug y el `loc` completo con `htmlspecialchars(..., ENT_XML1)`.

No incluir: `/admin`, `/api/*`, login, registro, `/mi-cuenta`, `/carrito`, `/checkout`, `/favoritos`, `/gracias`, `/thank-you`, `/buscar`, `/web_checkout/*`, `/web_myAccount/*`, `/ope_pedidos/*`, `/comprobantes/*`, `/subscribe`, `/web_wishlist`, `/shop-detail-lista`.
Tampoco legado del clon: `/about`, `/contact`, `/web_about`, `/web_gallery*`, `/guia-de-tallas`, `/servicio-cliente`, `/delivery-informacion`, `/garantia`, `/devoluciones`, `/ubicacion`, `/libro-reclamos`, `/productos`, `/videos`, `/maquinarias`, `/tienda/ofertas/*`, `/web_shopDetail/*`.
No inventes `/producto/{slug}` como loc: esa URL redirige.

## Implementar

### A) `ForceUtf8Middleware`

Solo verificar:

- Excluir `sitemap.xml` y `robots.txt`.
- Mantener exclusiones de `comprobantes/*`, `cotizacion/ver/*/pdf`, `cotizacion/ver/*/descargar` y `BinaryFileResponse`.
- No forzar `text/html` si el Content-Type ya es xml, json, plain, pdf, image, zip u octet-stream.
- Si el body (trim) empieza por `<?xml`, forzar `Content-Type: application/xml; charset=UTF-8`.

### B) `SocialSharePreview`

Ya existe. No lo crees de nuevo. Verificar que no intercepta `sitemap.xml`, `robots.txt`, `favicon*`, `favicon/*`, `wa-og/*` ni `compartir/*`. El ajuste de `googlebot` ya está fuera de la lista; no lo vuelvas a meter.

### C) `GET /sitemap.xml`

Sustituir el listado Valento dentro del closure que ya existe. Mantener el XML a mano:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://rossety.pe/</loc>
    <lastmod>YYYY-MM-DD</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
```

- Content-Type: `application/xml; charset=UTF-8`.
- Base: `rtrim(config('app.url'), '/')`. En producción `APP_URL=https://rossety.pe` (el comentario `rossety.com` del `.env` local está viejo; el dominio del proyecto es `rossety.pe`).
- Home con barra final; el resto sin slash final.
- `lastmod` de estáticas = `now()->toDateString()`.
- No reintroducir `use Spatie\Sitemap\Sitemap`.

`robots.txt` se corrige en `PROMPT_FIX_SITEMAP_HTML_ROBOTS_ROSSETY.md`. Aquí no tocarlo.

## Verificar

```bash
php artisan route:clear && php artisan config:clear
curl.exe -s -D - http://127.0.0.1:8000/sitemap.xml | Select-Object -First 40
```

Esperado: `Content-Type: application/xml`, body con `<?xml`, `<urlset>`, `<loc>`, `<lastmod>`, `<changefreq>`, `<priority>`. Locs de `/tienda`, `/tienda?cat=`, `/producto?id=` y legales de Rossety. Sin `/guia-de-tallas`, `/web_shopDetail/`, `/tienda/ofertas/`, `/about`, `/libro-reclamos`, `/videos`, `/maquinarias`. `/` y `/nosotros` siguen en `text/html`.
