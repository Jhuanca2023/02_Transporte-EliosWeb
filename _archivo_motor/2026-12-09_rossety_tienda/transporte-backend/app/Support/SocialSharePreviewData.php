<?php

namespace App\Support;

use App\Helpers\Helper;
use App\Models\MetadatosPagina;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SocialSharePreviewData
{
    public static function forRequest(Request $request): array
    {
        $slug = self::pageSlug($request);
        $meta = MetadatosPagina::metaVigente($slug);

        $title = self::brandText(
            $meta?->titulo_pagina,
            self::defaultTitle($slug)
        );

        $description = self::brandText(
            $meta?->descripcion_pagina,
            self::defaultDescription($slug)
        );

        if (strlen($description) > 200) {
            $description = Str::limit($description, 197, '…');
        }

        return [
            'title' => $title,
            'description' => $description,
            'image' => Helper::siteOgImageUrl(),
            'imageWidth' => Helper::SITE_OG_IMAGE_WIDTH,
            'imageHeight' => Helper::SITE_OG_IMAGE_HEIGHT,
            'url' => self::canonicalUrlForRequest($request),
            'siteName' => 'Detalles Rossety',
        ];
    }

    private static function canonicalUrlForRequest(Request $request): string
    {
        $path = trim($request->path(), '/');
        $base = Helper::publicBaseUrl();

        return $path === '' ? $base : $base . '/' . $path;
    }

    private static function pageSlug(Request $request): string
    {
        $path = trim($request->path(), '/');

        return match ($path) {
            '', 'home' => 'home',
            'nosotros' => 'web_about',
            'contacto' => 'web_contact',
            'tienda', 'web_gallery' => 'web_gallery',
            'producto' => 'producto',
            'terminos-condiciones', 'web_terminos' => 'web_terminos_condiciones',
            'politica-privacidad' => 'web_politica_privacidad',
            'libro-reclamaciones', 'web_libro_reclamos' => 'web_libro_reclamos',
            'shop-detail-lista' => 'web_shopDetail_lista',
            default => 'home',
        };
    }

    private static function defaultTitle(string $slug): string
    {
        return match ($slug) {
            'web_about' => 'Nosotros | Detalles Rossety',
            'web_contact' => 'Contacto | Detalles Rossety',
            'web_gallery' => 'Tienda | Detalles Rossety',
            'producto' => 'Detalle del producto | Detalles Rossety',
            default => 'Detalles Rossety | Detalles y regalos que enamoran',
        };
    }

    private static function defaultDescription(string $slug): string
    {
        return match ($slug) {
            'web_about' => 'Conoce Detalles Rossety: regalos, ramos y detalles en Relave, Ayacucho.',
            'web_contact' => 'Escríbenos por WhatsApp y te ayudamos a elegir el detalle.',
            'web_gallery' => 'Galería de productos de Detalles Rossety con filtros por categoría, precio y temporada.',
            'producto' => 'Conoce el detalle, precio y contenido de este producto de Detalles Rossety.',
            default => 'Detalles Rossety: ramos, peluches, cajas de regalo, accesorios, Hot Wheels y temporada de girasoles. Pide por WhatsApp.',
        };
    }

    /** Usa el texto de metadatos_paginas salvo que venga vacío o de una marca anterior. */
    private static function brandText(?string $fromDb, string $fallback): string
    {
        $clean = self::cleanText($fromDb);
        if ($clean === '' || preg_match('/rossety|rossety|liam vercceli|ropa laboral|hq business|royal masajes/i', $clean)) {
            return $fallback;
        }

        return $clean;
    }

    private static function cleanText(?string $text): string
    {
        $text = html_entity_decode(strip_tags((string) $text), ENT_QUOTES | ENT_HTML5, 'UTF-8');

        return trim(preg_replace('/\s+/u', ' ', $text) ?? '');
    }
}
