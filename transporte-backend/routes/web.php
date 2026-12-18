<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web — Transportes Elio
|--------------------------------------------------------------------------
| Sitio institucional: Inicio, Nosotros, Servicios (y una página por servicio),
| Contacto y Bolsa de trabajo.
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

// slug => URL pública (incluye las páginas de cada servicio: /servicios/carga-general, ...)
$elioPaginas = \App\Support\ElioCms::RUTAS;

foreach ($elioPaginas as $slug => $uri) {
    $archivo = \App\Support\ElioCms::PAGINAS[$slug];
    // Bolsa de trabajo desactivada (config/elio.php): la página lleva a Contacto
    if ($slug === 'bolsa-trabajo' && ! config('elio.bolsa_activa')) {
        Route::get($uri, fn () => redirect('/contacto'))->name($archivo);
        Route::get("/{$archivo}.html", fn () => redirect('/contacto'));
        continue;
    }
    Route::get($uri, fn () => response(
        // El listado de unidades se consulta en cada visita (filtros y página van en la URL)
        $slug === 'venta-unidades'
            ? \App\Support\ElioUnidades::inyectar(\App\Support\ElioCms::publico($slug), request()->query())
            : \App\Support\ElioCms::publico($slug), 200, [
        'Content-Type' => 'text/html; charset=UTF-8',
    ]))->name($archivo === 'index' ? 'home' : $archivo);

    // Enlaces internos de la plantilla (nosotros.html → /nosotros)
    Route::redirect("/{$archivo}.html", $uri, 301);
}

// Ficha de una unidad en venta. Si se ocultó o eliminó, el enlace lleva al catálogo.
Route::get(\App\Support\ElioUnidades::RUTA.'/{slug}', function (string $slug) {
    $u = \App\Support\ElioUnidades::porSlug($slug);
    if (! $u) {
        abort_unless(\Illuminate\Support\Facades\DB::table('web_unidad')->where('slug', $slug)->exists(), 404);

        return redirect(\App\Support\ElioUnidades::RUTA);
    }

    return response(\App\Support\ElioUnidades::ficha($u), 200, ['Content-Type' => 'text/html; charset=UTF-8']);
})->where('slug', '[a-z0-9-]+')->name('venta-unidad');

// Borrador de una unidad dentro del editor del panel (URL firmada, dura una hora)
Route::get('/unidad-preview/{clave}', function (string $clave) {
    $datos = \Illuminate\Support\Facades\Cache::get('elio_unidad_borrador_'.$clave);
    abort_unless(is_array($datos), 404);

    return response(\App\Support\ElioUnidades::ficha(\App\Support\ElioUnidades::preparar((object) $datos), true), 200, [
        'Content-Type' => 'text/html; charset=UTF-8', 'Cache-Control' => 'no-store', 'X-Robots-Tag' => 'noindex, nofollow',
    ]);
})->middleware('signed')->whereUuid('clave')->name('elio.preview-unidad');

Route::get('/cms-preview/{slug}', fn (string $slug) => response($slug === 'venta-unidades'
    ? \App\Support\ElioUnidades::inyectar((new \App\Support\ElioCms())->render($slug, true), [], true)
    : (new \App\Support\ElioCms())->render($slug, true), 200, [
    'Content-Type'  => 'text/html; charset=UTF-8',
    'Cache-Control' => 'no-store',
    'X-Robots-Tag'  => 'noindex, nofollow',
]))->middleware('signed')->where('slug', implode('|', array_keys(\App\Support\ElioCms::PAGINAS)))->name('elio.preview');

/*
 | Archivos subidos desde el panel (editor de páginas, unidades, plantillas de correo…).
 | El servidor web los entrega directo desde la carpeta pública; estas rutas solo actúan si no los
 | encuentra ahí. Pasa en cPanel cuando el disco de subidas quedó en Laravel/public y el sitio se
 | sirve desde public_html (APP_PUBLIC_PATH vacío o configuración en caché): se leen desde donde
 | realmente se guardaron. Solo imágenes y PDF; nunca rutas con «..».
 */
Route::get('/{carpeta}/{ruta}', function (string $carpeta, string $ruta) {
    $ruta = $carpeta.'/'.str_replace('\\', '/', $ruta);
    abort_if(str_contains($ruta, '..') || ! preg_match('/\.(webp|jpe?g|png|gif|avif|svg|pdf)$/i', $ruta), 404);
    $disco = \Illuminate\Support\Facades\Storage::disk('public_imagenes');
    abort_unless($disco->exists($ruta), 404);
    $tipo = str_ends_with(strtolower($ruta), '.svg') ? ['Content-Type' => 'image/svg+xml', 'Content-Security-Policy' => "script-src 'none'"] : [];

    return response()->file($disco->path($ruta), ['Cache-Control' => 'public, max-age=31536000, immutable'] + $tipo);
})->where(['carpeta' => 'imagenes|storage_|documentos', 'ruta' => '.*']);

Route::get('/robots.txt', fn () => response(
    "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /cms-preview\nDisallow: /unidad-preview\nDisallow: /storage/\n\n"
    ."Sitemap: ".\App\Support\ElioCms::abs('/sitemap.xml')."\n",
    200, ['Content-Type' => 'text/plain; charset=UTF-8', 'Cache-Control' => 'public, max-age=3600']
));

// Sitemap: solo páginas públicas que responden 200 (la bolsa entra solo si está activa),
// con la fecha real de la última publicación de cada página.
Route::get('/sitemap.xml', function () use ($elioPaginas) {
    $paginas = \Illuminate\Support\Facades\DB::table('web_pagina')->get()->keyBy('slug');
    $fecha = function (?object $p) {
        if (! $p) return null;
        $sec = \Illuminate\Support\Facades\DB::table('web_seccion')->where('id_pagina', $p->id_pagina)->max('publicado_at');
        $f = max(array_filter([(string) $p->updated_at, (string) $sec]) ?: ['']);
        return $f ? \Illuminate\Support\Carbon::parse($f)->toAtomString() : null;
    };
    $comun = $fecha($paginas->get('comun'));
    $prioridad = ['inicio' => '1.0', 'servicios' => '0.9', 'servicio-combustibles' => '0.9', 'servicio-carga' => '0.8', 'servicio-escolta' => '0.8', 'venta-unidades' => '0.8', 'nosotros' => '0.8', 'contacto' => '0.8', 'bolsa-trabajo' => '0.6'];
    $urls = collect($elioPaginas)
        ->filter(fn ($u, $slug) => $slug !== 'bolsa-trabajo' || config('elio.bolsa_activa'))
        ->map(function ($u, $slug) use ($paginas, $fecha, $comun, $prioridad) {
            $lastmod = max(array_filter([$fecha($paginas->get($slug)), $comun]) ?: ['']);
            return '  <url><loc>'.e(\App\Support\ElioCms::abs($u)).'</loc>'
                .($lastmod ? '<lastmod>'.$lastmod.'</lastmod>' : '')
                .'<changefreq>'.(in_array($slug, ['bolsa-trabajo', 'venta-unidades'], true) ? 'weekly' : 'monthly').'</changefreq>'
                .'<priority>'.($prioridad[$slug] ?? '0.5').'</priority></url>';
        })->implode("\n");
    // Unidades en venta publicadas (las de ejemplo no se envían a buscadores)
    $urls .= \Illuminate\Support\Facades\DB::table('web_unidad')->where('Activo', 'S')->where('visible', 'S')->where('es_ejemplo', 'N')
        ->orderByDesc('id_unidad')->limit(5000)->get(['slug', 'updated_at'])
        ->map(fn ($u) => "\n  <url><loc>".e(\App\Support\ElioCms::abs(\App\Support\ElioUnidades::url($u->slug))).'</loc>'
            .($u->updated_at ? '<lastmod>'.\Illuminate\Support\Carbon::parse($u->updated_at)->toAtomString().'</lastmod>' : '')
            .'<changefreq>weekly</changefreq><priority>0.7</priority></url>')->implode('');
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
})->where('any', '.*');
