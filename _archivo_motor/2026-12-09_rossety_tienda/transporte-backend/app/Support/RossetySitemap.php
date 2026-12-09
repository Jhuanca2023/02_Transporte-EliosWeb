<?php

namespace App\Support;

use App\Models\Producto;
use App\Models\ProductoCategoria;
use App\Models\ProductoCategoriaSub;
use Illuminate\Http\Response;

class RossetySitemap
{
    public const SECTIONS = ['paginas', 'categorias', 'productos'];

    public static function indexResponse(): Response
    {
        $base = self::base();
        $xml = self::preamble();
        $xml .= '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";

        foreach (self::SECTIONS as $section) {
            $entries = self::entries($section);
            if ($entries === []) {
                continue;
            }

            $loc = htmlspecialchars($base.'/sitemap-'.$section.'.xml', ENT_XML1 | ENT_QUOTES, 'UTF-8');
            $lastmod = self::latest($entries);
            $xml .= "  <sitemap>\n";
            $xml .= "    <loc>{$loc}</loc>\n";
            $xml .= "    <lastmod>{$lastmod}</lastmod>\n";
            $xml .= "  </sitemap>\n";
        }

        $xml .= '</sitemapindex>';

        return self::xml($xml);
    }

    public static function sectionResponse(string $section): Response
    {
        abort_unless(in_array($section, self::SECTIONS, true), 404);

        $xml = self::preamble();
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
        foreach (self::entries($section) as $entry) {
            $loc = htmlspecialchars($entry['loc'], ENT_XML1 | ENT_QUOTES, 'UTF-8');
            $xml .= "  <url>\n";
            $xml .= "    <loc>{$loc}</loc>\n";
            $xml .= "    <lastmod>{$entry['lastmod']}</lastmod>\n";
            $xml .= "    <changefreq>{$entry['changefreq']}</changefreq>\n";
            $xml .= "    <priority>{$entry['priority']}</priority>\n";
            $xml .= "  </url>\n";
        }
        $xml .= '</urlset>';

        return self::xml($xml);
    }

    public static function stylesheetResponse(): Response
    {
        $path = resource_path('sitemap/sitemap.xsl');
        abort_unless(is_file($path), 404);

        return response((string) file_get_contents($path), 200, [
            'Content-Type' => 'text/xsl; charset=UTF-8',
        ]);
    }

    private static function preamble(): string
    {
        return '<?xml version="1.0" encoding="UTF-8"?>'."\n"
            .'<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>'."\n";
    }

    private static function xml(string $xml): Response
    {
        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }

    private static function base(): string
    {
        return rtrim((string) config('app.url'), '/');
    }

    /**
     * @param  array<string, array{loc: string, lastmod: string, changefreq: string, priority: string}>  $entries
     */
    private static function latest(array $entries): string
    {
        $dates = array_column($entries, 'lastmod');
        rsort($dates);

        return $dates[0] ?? now()->toDateString();
    }

    /**
     * @return array<string, array{loc: string, lastmod: string, changefreq: string, priority: string}>
     */
    private static function entries(string $section): array
    {
        $entries = [];
        $push = function (string $path, string $changefreq, string $priority, ?string $lastmod = null, array $query = []) use (&$entries) {
            $loc = $path === '/' ? self::base().'/' : self::base().$path;
            if ($query !== []) {
                $loc .= '?'.http_build_query($query, '', '&', PHP_QUERY_RFC3986);
            }
            if (isset($entries[$loc])) {
                return;
            }
            $entries[$loc] = [
                'loc' => $loc,
                'lastmod' => $lastmod ?: now()->toDateString(),
                'changefreq' => $changefreq,
                'priority' => $priority,
            ];
        };

        $dateOf = function ($model): string {
            $date = $model->updated_at ?? null;
            if ($date instanceof \DateTimeInterface) {
                return $date->format('Y-m-d');
            }

            return now()->toDateString();
        };

        if ($section === 'paginas') {
            foreach ([
                ['path' => '/', 'changefreq' => 'weekly', 'priority' => '1.0'],
                ['path' => '/tienda', 'changefreq' => 'weekly', 'priority' => '0.9'],
                ['path' => '/nosotros', 'changefreq' => 'monthly', 'priority' => '0.8'],
                ['path' => '/contacto', 'changefreq' => 'monthly', 'priority' => '0.7'],
                ['path' => '/terminos-condiciones', 'changefreq' => 'yearly', 'priority' => '0.3'],
                ['path' => '/politica-privacidad', 'changefreq' => 'yearly', 'priority' => '0.3'],
                ['path' => '/libro-reclamaciones', 'changefreq' => 'monthly', 'priority' => '0.4'],
            ] as $page) {
                $push($page['path'], $page['changefreq'], $page['priority']);
            }
        }

        if ($section === 'categorias') {
            $categories = ProductoCategoria::query()->where('Activo', 'S')->get();
            foreach ($categories as $category) {
                $slug = CategoriaTiendaUrl::categorySlug($category);
                if ($slug === '') {
                    continue;
                }
                $push('/tienda', 'weekly', '0.7', $dateOf($category), ['cat' => $slug]);
            }

            $categoriesById = $categories->keyBy('id_producto_categoria');
            $subs = ProductoCategoriaSub::query()->where('Activo', 'S')->get();
            foreach ($subs as $sub) {
                $parent = $categoriesById->get($sub->id_producto_categoria);
                if (! $parent) {
                    continue;
                }
                $catSlug = CategoriaTiendaUrl::categorySlug($parent);
                $subSlug = CategoriaTiendaUrl::subcategorySlug($sub);
                if ($catSlug === '' || $subSlug === '') {
                    continue;
                }
                $push('/tienda', 'monthly', '0.6', $dateOf($sub), ['cat' => $catSlug, 'sub' => $subSlug]);
            }
        }

        if ($section === 'productos') {
            $products = Producto::query()
                ->where('Activo', 'S')
                ->whereNotNull('slug')
                ->where('slug', '<>', '')
                ->get(['slug', 'updated_at']);
            foreach ($products as $product) {
                $slug = trim((string) $product->slug);
                if ($slug === '' || ctype_digit($slug)) {
                    continue;
                }
                $push('/producto', 'weekly', '0.8', $dateOf($product), ['id' => $slug]);
            }
        }

        return $entries;
    }
}
