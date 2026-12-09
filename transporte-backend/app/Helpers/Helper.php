<?php

namespace App\Helpers;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Utilidades generales del sitio y del admin.
 * (Las funciones de carrito, promociones, envíos y OG de clientes anteriores
 *  se retiraron; ver _archivo_motor/2026-12-09_rossety_tienda.)
 */
class Helper
{
    /** URL pública para imágenes del CMS (ruta relativa a public/ o URL absoluta). */
    public static function cmsAssetUrl(?string $path): string
    {
        if (empty(trim((string) $path))) {
            return '';
        }
        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        return asset($path);
    }

    /** ID de embed de YouTube a partir de URL watch, youtu.be, shorts o embed. */
    public static function youtubeEmbedId(?string $url): ?string
    {
        if (empty($url)) {
            return null;
        }
        if (preg_match('/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/', $url, $m)) {
            return $m[1];
        }

        return null;
    }

    /** Ruta física de public/ (o public_html en hosting compartido). */
    public static function getPublicHtmlPath($relativePath = '')
    {
        $root = env('APP_PUBLIC_PATH') ?: public_path();
        if (! is_dir($root) && is_dir(base_path('../public_html'))) {
            $root = base_path('../public_html');
        }

        $relative = ltrim(str_replace(['/', '\\'], DIRECTORY_SEPARATOR, (string) $relativePath), '/\\');

        return rtrim($root, '/\\') . ($relative !== '' ? DIRECTORY_SEPARATOR . $relative : '');
    }

    /**
     * Verifica si el usuario tiene el objeto de seguridad (sistema_objetos.nombre) vía menú o módulo.
     */
    public static function usuarioTieneObjetoNombre(int $userId, string $nombreObjeto): bool
    {
        if ($userId <= 0) {
            return false;
        }
        if ($userId === 1) {
            return true;
        }

        $objRow = DB::table('sistema_objetos')->where('nombre', $nombreObjeto)->first();
        if (! $objRow) {
            return false;
        }
        $idObjetos = (int) $objRow->id_objetos;

        $cnt = DB::table('seguridad_perfil_users as SPU')
            ->join('seguridad_roles_perfil as SRP', 'SPU.id_perfil', '=', 'SRP.id_perfil')
            ->join('seguridad_menu_objetos_roles as SMOR', 'SMOR.id_roles', '=', 'SRP.id_roles')
            ->join('sistema_menu_objetos as SMO', 'SMO.id_menu_objetos', '=', 'SMOR.id_menu_objetos')
            ->where('SPU.id_usuario', $userId)
            ->where('SMO.id_objetos', $idObjetos)
            ->count();

        if ($cnt > 0) {
            return true;
        }

        if (Schema::hasTable('seguridad_modulo_objetos_roles')) {
            return DB::table('seguridad_perfil_users as SPU')
                ->join('seguridad_roles_perfil as SRP', 'SPU.id_perfil', '=', 'SRP.id_perfil')
                ->join('seguridad_modulo_objetos_roles as SMOR', 'SMOR.id_roles', '=', 'SRP.id_roles')
                ->join('sistema_modulo_objetos as SMO', 'SMO.id_modulo_objetos', '=', 'SMOR.id_modulo_objetos')
                ->where('SPU.id_usuario', $userId)
                ->where('SMO.id_objetos', $idObjetos)
                ->count() > 0;
        }

        return false;
    }

    /**
     * URL pública del sitio. Si APP_URL apunta a localhost en producción,
     * usa el host real de la petición.
     */
    public static function publicBaseUrl(): string
    {
        $configured = rtrim((string) config('app.url'), '/');

        if ($configured !== '' && ! str_contains($configured, 'localhost') && ! str_contains($configured, '127.0.0.1')) {
            $base = $configured;
        } else {
            $host = request()->getHttpHost();
            if ($host !== '' && ! str_contains($host, 'localhost') && ! str_starts_with($host, '127.0.0.1')) {
                $base = (request()->isSecure() ? 'https' : 'http') . '://' . $host;
            } elseif ($configured !== '') {
                $base = $configured;
            } else {
                $base = rtrim(url('/'), '/');
            }
        }

        if (str_starts_with((string) config('app.url'), 'https://') || request()->isSecure()) {
            $base = preg_replace('#^http://#i', 'https://', $base);
        }

        return rtrim($base, '/');
    }

    /** URL absoluta (requerida por Open Graph). */
    public static function cmsAbsoluteUrl(?string $path): string
    {
        if (empty(trim((string) $path))) {
            return '';
        }

        $url = self::cmsAssetUrl($path);

        if (str_contains($url, 'localhost') || str_contains($url, '127.0.0.1')) {
            $relative = ltrim((string) parse_url($url, PHP_URL_PATH), '/');
            $url = self::publicBaseUrl() . '/' . $relative;
        }

        if (str_starts_with((string) config('app.url'), 'https://') || request()->isSecure()) {
            $url = preg_replace('#^http://#i', 'https://', $url);
        }

        return $url;
    }

    /** URL canónica de la página actual (home sin barra final). */
    public static function sharePageUrl(): string
    {
        $base = self::publicBaseUrl();
        $path = trim((string) request()->path(), '/');

        return $path === '' ? $base : $base . '/' . $path;
    }
}
