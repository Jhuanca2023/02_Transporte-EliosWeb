<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web — Transportes Elio
|--------------------------------------------------------------------------
| Sitio institucional: Inicio, Nosotros, Servicios, Contacto y Bolsa de trabajo.
| Sin tienda, carrito, pagos ni cuentas de clientes (archivado en _archivo_motor).
|
| Cada página se arma con la plantilla (resources/elio/*.html) y el contenido
| publicado desde el admin (App\Support\ElioCms). /cms-preview/{slug} muestra
| el borrador dentro del editor; solo abre con URL firmada.
*/

if (! function_exists('adminSpaResponse')) {
    /**
     * Local (APP_ENV=local): redirige a Vite :5173 — no usa public/admin.
     * Probar build local: ADMIN_DIST_PATH=C:/.../systemWeb-Frontend/dist
     * Producción: public/admin/index.html
     */
    function adminSpaResponse(?string $any = null)
    {
        if (app()->environment('local') && ! env('ADMIN_DIST_PATH')) {
            $frontend = rtrim(env('APP_URL_FROND', 'http://localhost:5173'), '/');
            $path = '/admin' . ($any ? '/'.$any : '');
            $qs = request()->getQueryString();

            return redirect()->away($frontend . $path . ($qs ? '?'.$qs : ''));
        }

        $devPath = env('ADMIN_DIST_PATH');
        $indexHtml = $devPath
            ? rtrim($devPath, '/\\') . '/index.html'
            : public_path('admin/index.html');

        if (! file_exists($indexHtml)) {
            abort(404, 'Panel admin no encontrado. Ejecute pnpm run build:production en systemWeb-Frontend.');
        }

        return response(file_get_contents($indexHtml), 200, [
            'Content-Type' => 'text/html; charset=UTF-8',
        ]);
    }
}

$elioPaginas = [
    '/'              => 'index',
    '/nosotros'      => 'nosotros',
    '/servicios'     => 'servicios',
    '/contacto'      => 'contacto',
    '/bolsa-trabajo' => 'bolsa-trabajo',
];

foreach ($elioPaginas as $uri => $archivo) {
    // Bolsa de trabajo desactivada (config/elio.php): la página lleva a Contacto
    if ($archivo === 'bolsa-trabajo' && ! config('elio.bolsa_activa')) {
        Route::get($uri, fn () => redirect('/contacto'))->name($archivo);
        Route::get("/{$archivo}.html", fn () => redirect('/contacto'));
        continue;
    }
    $slug = $archivo === 'index' ? 'inicio' : $archivo;
    Route::get($uri, fn () => response(\App\Support\ElioCms::publico($slug), 200, [
        'Content-Type' => 'text/html; charset=UTF-8',
    ]))->name($archivo === 'index' ? 'home' : $archivo);

    // Enlaces internos de la plantilla (nosotros.html → /nosotros)
    Route::redirect("/{$archivo}.html", $uri, 301);
}

Route::get('/cms-preview/{slug}', fn (string $slug) => response((new \App\Support\ElioCms())->render($slug, true), 200, [
    'Content-Type'  => 'text/html; charset=UTF-8',
    'Cache-Control' => 'no-store',
    'X-Robots-Tag'  => 'noindex, nofollow',
]))->middleware('signed')->where('slug', 'inicio|nosotros|servicios|contacto|bolsa-trabajo')->name('elio.preview');

Route::get('/robots.txt', fn () => response(
    "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /cms-preview\nDisallow: /storage/\n\n"
    ."Sitemap: ".\App\Support\ElioCms::abs('/sitemap.xml')."\n",
    200, ['Content-Type' => 'text/plain; charset=UTF-8', 'Cache-Control' => 'public, max-age=3600']
));

// Sitemap: solo páginas públicas que responden 200 (la bolsa entra solo si está activa),
// con la fecha real de la última publicación de cada página.
Route::get('/sitemap.xml', function () use ($elioPaginas) {
    $slugs = ['/' => 'inicio', '/nosotros' => 'nosotros', '/servicios' => 'servicios', '/contacto' => 'contacto', '/bolsa-trabajo' => 'bolsa-trabajo'];
    $paginas = \Illuminate\Support\Facades\DB::table('web_pagina')->get()->keyBy('slug');
    $fecha = function (?object $p) {
        if (! $p) return null;
        $sec = \Illuminate\Support\Facades\DB::table('web_seccion')->where('id_pagina', $p->id_pagina)->max('publicado_at');
        $f = max(array_filter([(string) $p->updated_at, (string) $sec]) ?: ['']);
        return $f ? \Illuminate\Support\Carbon::parse($f)->toAtomString() : null;
    };
    $comun = $fecha($paginas->get('comun'));
    $prioridad = ['inicio' => '1.0', 'servicios' => '0.9', 'nosotros' => '0.8', 'contacto' => '0.8', 'bolsa-trabajo' => '0.6'];
    $urls = collect(array_keys($elioPaginas))
        ->filter(fn ($u) => $u !== '/bolsa-trabajo' || config('elio.bolsa_activa'))
        ->map(function ($u) use ($slugs, $paginas, $fecha, $comun, $prioridad) {
            $slug = $slugs[$u] ?? ltrim($u, '/');
            $lastmod = max(array_filter([$fecha($paginas->get($slug)), $comun]) ?: ['']);
            return '  <url><loc>'.e(\App\Support\ElioCms::abs($u)).'</loc>'
                .($lastmod ? '<lastmod>'.$lastmod.'</lastmod>' : '')
                .'<changefreq>'.($slug === 'bolsa-trabajo' ? 'weekly' : 'monthly').'</changefreq>'
                .'<priority>'.($prioridad[$slug] ?? '0.5').'</priority></url>';
        })->implode("\n");
    return response("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n{$urls}\n</urlset>\n",
        200, ['Content-Type' => 'application/xml; charset=UTF-8', 'Cache-Control' => 'public, max-age=3600']);
});

// ========= Es una ruta para el compilador de admin ==========================
// Dev:  ADMIN_DIST_PATH=C:/xampp/htdocs_pro/01-miweb/miweb-Frontend/dist
// Prod: dejar vacío → usa public/admin automáticamente
Route::get('/admin/{any?}', function () {
    if (app()->environment('local') && ! env('ADMIN_DIST_PATH')) {
        $frontend = rtrim(env('APP_URL_FROND', 'http://localhost:5173'), '/');
        $any = request()->route('any') ?? '';
        $path = '/admin' . ($any ? '/'.$any : '');
        $qs = request()->getQueryString();

        return redirect()->away($frontend . $path . ($qs ? '?'.$qs : ''));
    }

    $devPath = env('ADMIN_DIST_PATH');
    $indexHtml = $devPath
        ? rtrim($devPath, '/\\') . '/index.html'
        : public_path('admin/index.html');
    // En local, si el build del admin no existe, redirigir al Vite dev server (5173)
    if (!file_exists($indexHtml)) {
        $frontend = rtrim(env('APP_URL_FROND', 'http://localhost:5173'), '/');
        $any = request()->route('any') ?? '';
        $path = '/admin' . ($any ? '/'.$any : '');
        $qs = request()->getQueryString();
        $url = $frontend . $path . ($qs ? ('?'.$qs) : '');
        return redirect()->away($url);
    }
    return file_get_contents($indexHtml);
})->where('any', '.*');

Route::get('/admin', function () {
    if (app()->environment('local') && ! env('ADMIN_DIST_PATH')) {
        $frontend = rtrim(env('APP_URL_FROND', 'http://localhost:5173'), '/');

        return redirect()->away($frontend . '/admin');
    }

    $devPath = env('ADMIN_DIST_PATH');
    $indexHtml = $devPath
        ? rtrim($devPath, '/\\') . '/index.html'
        : public_path('admin/index.html');
    if (!file_exists($indexHtml)) {
        $frontend = rtrim(env('APP_URL_FROND', 'http://localhost:5173'), '/');
        return redirect()->away($frontend . '/admin');
    }
    return file_get_contents($indexHtml);
});
