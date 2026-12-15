# Transportes Elio — sitio web y panel administrativo

- **Backend:** Laravel 12 (PHP 8.2 o superior) y MySQL 8. Sirve el sitio público y la API del panel.
- **Panel:** React + Vite en `../transporte-frontend`, publicado en `public/admin`.
- **Sitio público:** plantillas en `resources/elio/*.html`, editables desde el panel (Sitio web) y renderizadas por `App\Support\ElioCms`. Los cambios llegan a la web al pulsar **Publicar**.

## Instalación desde cero

```bash
composer install
cp .env.example .env          # completar base de datos, correo y dominio
php artisan key:generate
php artisan jwt:secret
php artisan migrate           # crea tablas y procedimientos (una sola migración)
php artisan db:seed           # menús, roles, páginas, secciones y primer administrador
php artisan storage:link
```

`db:seed` crea el administrador con `ADMIN_EMAIL` y `ADMIN_PASSWORD` del `.env`.
Si `ADMIN_PASSWORD` está vacío, genera una contraseña temporal y la muestra una sola vez en la consola.
Las claves de inicio de sesión con Google y Microsoft quedan en blanco: se cargan en el panel
(Accesos & Seguridad → Acceso Google).

## Panel administrativo

```bash
cd ../transporte-frontend
pnpm install
NODE_OPTIONS=--max-old-space-size=4096 pnpm run build
DEPLOY_LARAVEL_ADMIN=1 node scripts/deploy-admin-to-laravel.js   # copia dist/ a public/admin
```

En desarrollo: `php artisan serve` (puerto 8000) y `pnpm run dev` (puerto 5173).

### Venta de unidades

- Página pública `/venta-de-unidades` (catálogo con categorías, buscador, filtros y páginas de 9) y
  ficha `/venta-de-unidades/{slug}` con carrusel de fotos y el botón **Solicitar información**.
- Panel → **Venta de unidades**: *Unidades* (listado paginado, editor con vista previa en vivo de la
  ficha), *Categorías* (con foto y orden) y *Solicitudes de información*.
- Cada solicitud se guarda en `web_contacto_mensaje` (origen `web-unidades`) con el código, nombre y
  enlace de la unidad, y llega por correo a `MAIL_CONTACT_TO`. Las unidades vendidas no reciben solicitudes.
- Unidades de ejemplo (opcionales, con la etiqueta «Ejemplo»): `php artisan db:seed --class=UnidadesEjemploSeeder`.

## Variables del sitio (`.env`)

| Variable | Uso |
| --- | --- |
| `ELIO_SITE_URL` | Dominio público: canonical, sitemap y datos estructurados |
| `ELIO_GOOGLE_VERIFICATION`, `ELIO_BING_VERIFICATION` | Verificación en Google Search Console y Bing |
| `ELIO_BOLSA_ACTIVA` | `true` muestra la bolsa de trabajo |
| `MAIL_CONTACT_TO` | Buzón que recibe las cotizaciones del formulario |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Primer administrador al ejecutar `db:seed` |

## Despliegue (cPanel u otro hosting)

1. Subir el código sin `bootstrap/cache/*.php` (la caché local guarda rutas y claves de tu equipo).
2. Subir `.env_produccion` como `.env` y completar las líneas marcadas con `>>> COMPLETAR` (base de datos y contraseña del correo).
3. En la terminal del hosting: `php artisan migrate --force` y, solo la primera vez, `php artisan db:seed --force`.
4. Ejecutar `php artisan optimize:clear` después de cada subida.
5. Dar permisos de escritura a `storage/` y `bootstrap/cache/` (755 o 775).

## Pruebas

```bash
php vendor/bin/phpunit
```

Las pruebas usan la base `bd_transportes_pruebas` (ver `phpunit.xml`) y la vacían en cada corrida.
Nunca apuntes `phpunit.xml` a la base real.

## Comandos útiles

```bash
php artisan optimize:clear          # limpiar cachés
php artisan tinker --execute="App\Support\ElioCms::limpiarCache();"   # tras editar plantillas a mano
```
