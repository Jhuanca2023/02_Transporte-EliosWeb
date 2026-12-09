<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Support\RossetyCatalog;

class RossetyController extends Controller
{
    private function page(string $view, array $extra = [])
    {
        return response()
            ->view($view, array_merge(RossetyCatalog::viewShared(), $extra))
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    }

    public function inicio()
    {
        return $this->page('web.rossety.inicio');
    }

    public function nosotros()
    {
        return $this->page('web.rossety.nosotros');
    }

    public function terminos()
    {
        return $this->legal('terminos');
    }

    public function privacidad()
    {
        return $this->legal('privacidad');
    }

    private function legal(string $slug)
    {
        $doc = \App\Support\RossetyLegal::get($slug);
        abort_if(! $doc || $doc['activo'] !== 'S', 404);

        return $this->page('web.rossety.legal', ['doc' => $doc]);
    }

    public function contacto()
    {
        return $this->page('web.rossety.contacto');
    }

    public function tienda(?string $category = null, ?string $subcategory = null)
    {
        if ($category && ! request()->query('cat')) {
            $qs = 'cat='.urlencode($category);
            if ($subcategory) {
                $qs .= '&sub='.urlencode($subcategory);
            }

            return redirect('/tienda?'.$qs);
        }

        return $this->page('web.rossety.tienda');
    }

    public function producto(?string $slug = null)
    {
        if ($slug && ! request()->query('id')) {
            return redirect('/producto?id='.urlencode($slug));
        }

        return $this->page('web.rossety.producto');
    }

    // Favoritos, carrito, checkout, cupones, pedidos y pagos se retiraron:
    // el sitio de Transportes Elio es institucional (ver _archivo_motor).
}
