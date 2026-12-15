<?php

namespace App\Support;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Venta de unidades: consultas del catálogo público y HTML que se inserta en
 * las plantillas venta-unidades.html (catálogo) y venta-unidad.html (ficha).
 */
class ElioUnidades
{
    public const RUTA = '/venta-de-unidades';

    /** Puntos de la plantilla donde entra el contenido dinámico. */
    private const MARCA_CATEGORIAS = '<!--ELIO:CATEGORIAS-->';
    private const MARCA_CATALOGO = '<!--ELIO:CATALOGO-->';
    private const MARCA_FICHA = '<!--ELIO:FICHA-->';
    private const MARCA_MODAL = '<!--ELIO:MODAL-->';

    public const POR_PAGINA = 9;

    public const ESTADOS = ['disponible' => 'Disponible', 'reservada' => 'Reservada', 'vendida' => 'Vendida'];
    public const CONDICIONES = ['nuevo' => 'Nuevo', 'seminuevo' => 'Seminuevo', 'usado' => 'Usado'];
    public const ORDENES = ['recientes' => 'Más recientes', 'anio' => 'Año más reciente', 'km' => 'Menor kilometraje'];

    public static function url(string $slug): string
    {
        return self::RUTA . '/' . $slug;
    }

    /** Unidades que se ven en la web. */
    private static function visibles()
    {
        return DB::table('web_unidad as u')
            ->leftJoin('web_unidad_categoria as c', fn ($j) => $j->on('c.id_categoria', '=', 'u.id_categoria')->where('c.Activo', 'S'))
            ->where('u.Activo', 'S')->where('u.visible', 'S')
            ->select('u.*', 'c.nombre as categoria', 'c.slug as categoria_slug');
    }

    public static function categorias(): Collection
    {
        $conteo = DB::table('web_unidad')->where('Activo', 'S')->where('visible', 'S')
            ->groupBy('id_categoria')->select('id_categoria', DB::raw('COUNT(*) as n'))->pluck('n', 'id_categoria');

        return DB::table('web_unidad_categoria')->where('Activo', 'S')->where('visible', 'S')
            ->orderBy('orden')->orderBy('nombre')->get()
            ->map(function ($c) use ($conteo) {
                $c->unidades = (int) ($conteo[$c->id_categoria] ?? 0);
                $c->imagen = self::rutaImagen($c->imagen);

                return $c;
            });
    }

    /** Solo valores conocidos: cualquier otro se ignora. */
    public static function filtros(array $in): array
    {
        $texto = fn (string $k) => isset($in[$k]) && is_scalar($in[$k]) ? trim((string) $in[$k]) : '';
        $opcion = fn (string $k, array $validas) => isset($validas[$texto($k)]) ? $texto($k) : '';

        return [
            'q'         => mb_substr($texto('q'), 0, 80),
            'categoria' => preg_match('/^[a-z0-9-]{1,80}$/', $texto('categoria')) ? $texto('categoria') : '',
            'estado'    => $opcion('estado', self::ESTADOS),
            'condicion' => $opcion('condicion', self::CONDICIONES),
            'orden'     => $opcion('orden', self::ORDENES) ?: 'recientes',
            'pagina'    => min(1000, max(1, (int) $texto('pagina'))),
        ];
    }

    public static function catalogo(array $f): LengthAwarePaginator
    {
        $q = self::visibles();
        if ($f['categoria'] !== '') {
            $q->where('c.slug', $f['categoria']);
        }
        if ($f['estado'] !== '') {
            $q->where('u.estado', $f['estado']);
        }
        if ($f['condicion'] !== '') {
            $q->where('u.condicion', $f['condicion']);
        }
        self::buscar($q, $f['q']);

        // Las vendidas siempre al final
        $q->orderByRaw("u.estado = 'vendida'");
        match ($f['orden']) {
            'anio'  => $q->orderByDesc('u.anio'),
            'km'    => $q->orderByRaw('u.kilometraje IS NULL')->orderBy('u.kilometraje'),
            default => $q->orderByRaw("u.destacado = 'S' DESC"),
        };
        $q->orderByDesc('u.id_unidad');

        // Una página fuera de rango (enlace viejo) muestra la última que existe
        $total = (clone $q)->count();
        $pagina = min($f['pagina'], max(1, (int) ceil($total / self::POR_PAGINA)));

        $pag = $q->paginate(self::POR_PAGINA, ['*'], 'pagina', $pagina, $total);
        $pag->setCollection($pag->getCollection()->map(fn ($u) => self::preparar($u)));

        return $pag;
    }

    /** Cada palabra debe aparecer en el título, código, marca, modelo o categoría. */
    public static function buscar($q, string $texto): void
    {
        foreach (array_slice(preg_split('/\s+/u', $texto, -1, PREG_SPLIT_NO_EMPTY) ?: [], 0, 6) as $p) {
            $like = '%' . addcslashes($p, '%_\\') . '%';
            $q->where(fn ($w) => $w->where('u.titulo', 'like', $like)->orWhere('u.codigo', 'like', $like)
                ->orWhere('u.marca', 'like', $like)->orWhere('u.modelo', 'like', $like)->orWhere('c.nombre', 'like', $like));
        }
    }

    public static function porSlug(string $slug): ?object
    {
        $u = self::visibles()->where('u.slug', $slug)->first();

        return $u ? self::preparar($u) : null;
    }

    public static function similares(object $u, int $n = 3): Collection
    {
        return self::visibles()->where('u.id_unidad', '<>', $u->id_unidad ?? 0)->where('u.estado', '<>', 'vendida')
            ->orderByRaw('(u.id_categoria <=> ?) DESC', [$u->id_categoria])->orderByDesc('u.id_unidad')->limit($n)->get()
            ->map(fn ($x) => self::preparar($x));
    }

    /** Fila de la BD (o borrador del editor) → datos listos para las vistas. */
    public static function preparar(object $u): object
    {
        $lista = fn ($v) => is_array($v) ? $v : (array) json_decode((string) ($v ?: '[]'), true);

        $u->imagenes = array_values(array_filter(array_map(function ($i) use ($u) {
            $src = self::rutaImagen($i['src'] ?? '');

            return $src ? ['src' => $src, 'alt' => trim((string) ($i['alt'] ?? '')) ?: $u->titulo] : null;
        }, $lista($u->imagenes))));
        $u->caracteristicas = array_values(array_filter($lista($u->caracteristicas), fn ($c) => trim((string) ($c['valor'] ?? '')) !== ''));
        $u->url = self::url((string) $u->slug);
        $u->estado_txt = self::ESTADOS[$u->estado] ?? $u->estado;
        $u->condicion_txt = self::CONDICIONES[$u->condicion] ?? $u->condicion;
        $u->km_txt = $u->kilometraje !== null && $u->kilometraje !== '' ? number_format((int) $u->kilometraje, 0, '.', ',') . ' km' : null;
        $precio = (float) $u->precio;
        $u->precio_txt = $precio > 0 ? ($u->moneda === 'PEN' ? 'S/ ' : 'US$ ') . number_format($precio, fmod($precio, 1.0) !== 0.0 ? 2 : 0, '.', ',') : null;
        $u->consultable = $u->estado !== 'vendida';

        return $u;
    }

    /** Ruta pública de una imagen propia ("storage_/…" → "/storage_/…"); vacía si no es válida. */
    public static function rutaImagen(?string $src): string
    {
        $src = ltrim(str_replace('\\', '/', (string) $src), '/');

        return preg_match('#^(storage_|imagenes|assets)/[^?\#"<>]+$#', $src) && ! str_contains($src, '..') ? '/' . $src : '';
    }

    /* ---------------------------------------------------------------
     | HTML
     * ------------------------------------------------------------- */

    /** Inserta categorías y listado en la página ya renderizada (la estructura va en caché; el listado, no). */
    public static function inyectar(string $html, array $entrada = [], bool $editor = false): string
    {
        $f = self::filtros($entrada);
        $categorias = self::categorias();

        return str_replace([self::MARCA_CATEGORIAS, self::MARCA_CATALOGO, self::MARCA_MODAL], [
            view('elio.unidades.categorias', compact('categorias', 'f'))->render(),
            view('elio.unidades.catalogo', ['unidades' => self::catalogo($f), 'categorias' => $categorias, 'f' => $f])->render(),
            view('elio.unidades.formulario', ['previa' => $editor])->render(),
        ], $html);
    }

    /** Página completa de una unidad. $previa: borrador del editor del panel (sin envío ni indexación). */
    public static function ficha(object $u, bool $previa = false): string
    {
        $titulo = $u->titulo . ' en venta | Transportes Elio';
        $descripcion = $u->resumen ?: 'Unidad en venta ' . $u->codigo . ': ' . implode(', ', array_filter([$u->titulo, $u->anio, $u->km_txt, $u->ubicacion])) . '. Solicite información a Transportes Elio.';

        $html = ElioCms::paginaInterna('venta-unidad', [
            'titulo'      => $titulo,
            'descripcion' => $descripcion,
            'ruta'        => $u->url,
            'imagen'      => $u->imagenes[0]['src'] ?? '/assets/images/hero/flota-mercedes-actros-elio-sm.webp',
            'nombre'      => $u->titulo,
            'padre'       => ['Venta de unidades', self::RUTA],
            'noindex'     => $previa || $u->es_ejemplo === 'S',
            'estatica'    => $previa,
            'schema'      => self::schema($u, $descripcion),
        ]);

        return str_replace([self::MARCA_FICHA, self::MARCA_MODAL], [
            view('elio.unidades.ficha', ['u' => $u, 'similares' => $previa ? collect() : self::similares($u), 'previa' => $previa])->render(),
            view('elio.unidades.formulario', ['previa' => $previa])->render(),
        ], $html);
    }

    /** Datos de la unidad para buscadores (Product). La oferta solo se publica si hay precio. */
    private static function schema(object $u, string $descripcion): array
    {
        $producto = array_filter([
            '@type'       => 'Product',
            '@id'         => ElioCms::abs($u->url) . '#unidad',
            'name'        => $u->titulo,
            'sku'         => $u->codigo,
            'description' => $descripcion,
            'category'    => $u->categoria,
            'image'       => array_map(fn ($i) => ElioCms::abs($i['src']), $u->imagenes),
            'brand'       => $u->marca ? ['@type' => 'Brand', 'name' => $u->marca] : null,
            'model'       => $u->modelo,
        ]);
        if ((float) $u->precio > 0) {
            $producto['offers'] = [
                '@type' => 'Offer', 'url' => ElioCms::abs($u->url), 'price' => number_format((float) $u->precio, 2, '.', ''), 'priceCurrency' => $u->moneda,
                'itemCondition' => 'https://schema.org/' . ($u->condicion === 'nuevo' ? 'NewCondition' : 'UsedCondition'),
                'availability' => 'https://schema.org/' . ['disponible' => 'InStock', 'reservada' => 'LimitedAvailability', 'vendida' => 'SoldOut'][$u->estado],
            ];
        }

        return $producto;
    }

    /** Enlace al catálogo conservando los filtros. */
    public static function enlace(array $f, array $cambios = []): string
    {
        $f = array_merge($f, $cambios);
        $f = array_filter($f, fn ($v, $k) => $v !== '' && ! ($k === 'pagina' && (int) $v <= 1) && ! ($k === 'orden' && $v === 'recientes'), ARRAY_FILTER_USE_BOTH);

        return self::RUTA . ($f ? '?' . http_build_query($f) : '') . '#catalogo';
    }
}
