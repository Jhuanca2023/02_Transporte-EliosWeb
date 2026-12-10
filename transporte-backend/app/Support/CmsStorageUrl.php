<?php

namespace App\Support;

/**
 * URLs públicas de archivos CMS (public/storage_/ y assets temp02).
 */
class CmsStorageUrl
{
    public static function forWeb(?string $relativePath, ?string $fallbackAsset = null): string
    {
        if (empty($relativePath)) {
            return $fallbackAsset ? asset($fallbackAsset) : '';
        }

        if (preg_match('#^https?://#i', $relativePath)) {
            return $relativePath;
        }

        $resolved = self::resolveExistingPath($relativePath);
        if ($resolved !== null) {
            return asset($resolved);
        }

        if ($fallbackAsset) {
            return asset(ltrim($fallbackAsset, '/'));
        }

        $normalized = self::normalizePath($relativePath);

        return $normalized !== '' ? asset($normalized) : '';
    }

    /** Para JSON del admin (asset con APP_URL). */
    public static function forApi(?string $relativePath): ?string
    {
        if (empty($relativePath)) {
            return null;
        }

        if (preg_match('#^https?://#i', $relativePath)) {
            return $relativePath;
        }

        $resolved = self::resolveExistingPath($relativePath);

        return asset($resolved ?? self::normalizePath($relativePath));
    }

    /** @return list<string> */
    private static function candidatePaths(string $relativePath): array
    {
        $path = self::normalizePath($relativePath);
        if ($path === '') {
            return [];
        }

        $candidates = [$path];

        // Rutas con subcarpeta (p. ej. storage_/categorias/…) → solo ruta exacta.
        // El fallback por basename provocaba imágenes repetidas en producción.
        if (!str_contains($path, '/')) {
            $basename = basename($path);
            if (!str_starts_with($path, 'storage_/')) {
            }
            if (!str_starts_with($path, 'temp02/img/')) {
                $candidates[] = 'temp02/img/' . $basename;
            }
        }

        return array_values(array_unique($candidates));
    }

    private static function resolveExistingPath(string $relativePath): ?string
    {
        foreach (self::candidatePaths($relativePath) as $candidate) {
            if (is_file(public_path($candidate))) {
                return $candidate;
            }
        }

        return null;
    }

    private static function normalizePath(string $relativePath): string
    {
        return ltrim(str_replace('\\', '/', trim($relativePath)), '/');
    }
}
