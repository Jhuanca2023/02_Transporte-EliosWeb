<?php

namespace App\Support;

use App\Models\WebFooter;
use App\Models\WebHeader;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class RossetyCatalog
{
    public static function brandName(): string
    {
        return 'Detalles Rossety';
    }

    public static function assetBase(): string
    {
        return rtrim(asset('rossety/assets'), '/');
    }

    /**
     * @return array<string, mixed>
     */
    public static function payload(): array
    {
        $fallback = self::fallbackFromJs();
        $negocio = $fallback['negocio'] ?? [];
        $header = null;
        if (Schema::hasTable('web_header')) {
            $header = WebHeader::query()->where('Activo', 'S')->orderBy('id_header')->first();
        }
        if ($header) {
            $tel = trim((string) ($header->telefono_numero ?? ''));
            if ($tel !== '') {
                $negocio['telefono'] = $tel;
            }
            $wa = preg_replace('/\D+/', '', (string) ($header->topbar_wa_numero ?? ''));
            if ($wa !== '') {
                $negocio['whatsapp'] = str_starts_with($wa, '51') ? $wa : '51'.$wa;
            }
            $ciudad = trim((string) ($header->top_ubicacion ?? ''));
            if ($ciudad !== '') {
                $negocio['direccion'] = $ciudad;
            }
        }

        $whatsapp = RossetyWhatsapp::config();
        $negocio['whatsapp'] = $whatsapp['wa_numero'];
        $categorias = self::categorias($fallback['categorias'] ?? []);
        $productos = self::productos($fallback['productos'] ?? []);
        $promociones = self::promociones($productos);
        $seccionesGrupos = [];
        foreach ($promociones as $group) {
            if (self::homeDestination($group['homeSection'], $group['titulo']) !== 'propia') continue;
            $key = \Illuminate\Support\Str::slug($group['titulo']);
            if ($key === '') continue;
            $seccionesGrupos[$key] ??= ['key' => $key, 'titulo' => $group['titulo'], 'descripcion' => $group['descripcion'], 'productos' => []];
            $seccionesGrupos[$key]['productos'] = array_values(array_unique(array_merge($seccionesGrupos[$key]['productos'], $group['productos'])));
        }
        $payload = [
            'negocio' => $negocio,
            'whatsapp' => $whatsapp,
            'categorias' => $categorias,
            'productos' => $productos,
            'promociones' => $promociones,
            'seccionesGrupos' => array_values($seccionesGrupos),
            'slides' => self::slides(),
            'heroCards' => self::heroCards(),
            'pasos' => self::pasos(),
            'cuentas' => self::cuentas($negocio['pagos'] ?? []),
            'motivos' => self::motivos(),
            'opiniones' => self::opiniones(),
        ];

        return $payload;
    }

    /**
     * @return array<string, mixed>
     */
    public static function viewShared(): array
    {
        $header = null;
        if (Schema::hasTable('web_header')) {
            $header = WebHeader::query()->where('Activo', 'S')->orderBy('id_header')->first();
        }

        $logoUrl = self::logoUrl($header);

        $tel = trim((string) ($header->telefono_numero ?? ''));
        if ($tel === '' || str_contains($tel, '939')) {
            $tel = '989 914 154';
        }
        $ciudad = trim((string) ($header->top_ubicacion ?? ''));
        if ($ciudad === '') {
            $ciudad = 'Relave, Ayacucho';
        }
        $direccion = str_contains($ciudad, 'Perú') ? $ciudad : $ciudad.', Perú';

        return [
            'rsNewsletter' => NewsletterCoupons::config(),
            'rsLogo' => $logoUrl,
            'rsTelefono' => $tel,
            'rsCiudad' => $ciudad,
            'rsDireccion' => $direccion,
            'rsCatalog' => self::payload(),
            'rsHeader' => self::headerWeb($header),
            'rsCinta' => self::cinta(),
            'rsTemporada' => self::temporada(),
            'rsPagos' => self::pagosSeccion(),
            'rsMasPedidos' => self::masPedidos(),
            'rsHotWheels' => self::hotWheels(),
            'rsRamos' => self::ramosDetalles(),
            'rsCajas' => self::cajas(),
        ];
    }

    /**
     * Ubicaciones y entrega: sede (Ayacucho), distritos con delivery local y texto de envío nacional.
     *
     * @return array<string, mixed>
     */
    public static function envioWeb(?WebHeader $header): array
    {
        $dist = json_decode((string) ($header->delivery_distritos ?? ''), true);
        if (! is_array($dist)) $dist = [];
        $ciudad = trim((string) ($header->top_ubicacion ?? ''));

        return [
            'sede' => $ciudad !== '' ? $ciudad : 'Ayacucho',
            'direccion' => trim((string) ($header->sede_direccion ?? '')) ?: ($ciudad !== '' ? $ciudad : 'Ayacucho'),
            'horario' => trim((string) ($header->sede_horario ?? '')) ?: 'Lun - Sáb: 9:00 - 18:00',
            'distritos' => array_values($dist),
            'nacional' => trim((string) ($header->envio_nacional_texto ?? '')) ?: 'Enviamos a todo el Perú por agencia. El flete se coordina por WhatsApp.',
            'departamentos' => Schema::hasTable('ubigeo_peru_departments') ? DB::table('ubigeo_peru_departments')->orderBy('name')->pluck('name')->all() : [],
        ];
    }

    /** Logo del header: mismo criterio en la web y en el admin. */
    public static function logoUrl(?WebHeader $header): string
    {
        $logo = trim((string) ($header->url_logo ?? ''));
        $logoEsAjena = $logo === ''
            || str_contains($logo, 'temp02')
            || str_contains($logo, 'impacto')
            || str_contains($logo, 'rossety');
        if ($logoEsAjena) {
            return asset('rossety/assets/images/inicio/logo-principal.svg');
        }
        if (str_starts_with($logo, 'http')) {
            return $logo;
        }

        return asset(ltrim($logo, '/'));
    }

    /**
     * Textos editables del header (admin ▸ Inicio & Header) con el respaldo que mostraba la web.
     *
     * @return array<string, mixed>
     */
    public static function headerWeb(?WebHeader $header): array
    {
        $txt = static fn ($v, string $def) => trim((string) $v) !== '' ? trim((string) $v) : $def;

        $nav = is_array($header->nav_items ?? null) ? $header->nav_items : [];
        $nav = array_values(array_filter($nav, fn ($i) => is_array($i) && trim((string) ($i['label'] ?? '')) !== ''));
        if (! $nav) {
            $nav = [
                ['label' => 'Inicio', 'href' => '/'],
                ['label' => 'Tienda', 'href' => '/tienda'],
                ['label' => 'Nosotros', 'href' => '/nosotros'],
                ['label' => 'Contacto', 'href' => '/contacto'],
            ];
        }

        $footer = Schema::hasTable('web_footer') ? WebFooter::where('id_footer', 1)->first() : null;

        return [
            'mensaje' => $txt($header->topbar_mensaje_centro ?? '', 'Detalles únicos para cada ocasión · Pide por WhatsApp'),
            'promoTexto' => $txt($header->nav_promo_texto ?? '', 'Temporada girasoles'),
            'promoUrl' => $txt($header->nav_promo_url ?? '', '/tienda?cat=girasoles'),
            'buscador' => $txt($header->buscador_placeholder ?? '', '¿Qué estás buscando?'),
            'nav' => $nav,
            'redes' => LiamPageData::redesSociales($footer) ?? [],
            'envio' => self::envioWeb($header),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    /** Textos de la sección «Temporada» de la home. */
    public static function temporada(): array
    {
        $def = ['eyebrow' => 'Temporada girasoles', 'titulo' => 'La temporada de flores amarillas ya llegó', 'texto' => 'Peluches abeja, cajas amarillas, collares, cuadros 3D y ramos de girasol. Detalles únicos hechos con amor para alegrar su día.', 'cta_texto' => 'Ver toda la temporada', 'cta_url' => '/tienda?cat=girasoles', 'Activo' => 'S'];
        if (! Schema::hasTable('web_temporada')) {
            return $def;
        }
        $r = DB::table('web_temporada')->where('id', 1)->first();

        return $r ? array_merge($def, array_filter((array) $r, fn ($v) => $v !== null && $v !== '')) : $def;
    }

    /** Textos de la sección «Más pedidos» de la home. */
    public static function masPedidos(): array
    {
        $def = ['eyebrow' => 'Los favoritos', 'titulo' => 'Más pedidos', 'texto' => 'Los detalles que más enamoran a nuestros clientes.', 'cta_texto' => 'Ver todos los más pedidos', 'cta_url' => '/tienda?tag=destacado', 'Activo' => 'S'];
        if (! Schema::hasTable('web_mas_pedidos')) {
            return $def;
        }
        $r = DB::table('web_mas_pedidos')->where('id', 1)->first();

        return $r ? array_merge($def, array_filter((array) $r, fn ($v) => $v !== null && $v !== '')) : $def;
    }

    /** Textos de la sección «Ramos y detalles» de la home. */
    public static function ramosDetalles(): array
    {
        $def = ['eyebrow' => 'Recién arreglados', 'titulo' => 'Ramos y detalles', 'texto' => 'Ramos de rosas, tulipanes y sorpresas con peluche, chocolates, globos y luces.', 'cta_texto' => 'Ver todos los ramos', 'cta_url' => '/tienda?cat=ramos', 'Activo' => 'S'];
        if (! Schema::hasTable('web_ramos_detalles')) {
            return $def;
        }
        $r = DB::table('web_ramos_detalles')->where('id', 1)->first();

        return $r ? array_merge($def, array_filter((array) $r, fn ($v) => $v !== null && $v !== '')) : $def;
    }

    public static function cajas(): array
    {
        $defaults = ['eyebrow'=>'Cajas de regalo','titulo'=>'Cajas y detalles','texto'=>'Elige una caja especial para tu regalo.', 'cta_texto'=>'Ver todas las cajas','cta_url'=>'/tienda?cat=cajas','Activo'=>'S'];
        $row = Schema::hasTable('web_cajas') ? DB::table('web_cajas')->where('id',1)->first() : null;
        $config = array_replace($defaults, array_filter((array)$row, fn($value)=>$value!==null));
        $table = isset($config['tabla_precios']) ? json_decode($config['tabla_precios'], true) : null;
        $config['tabla_precios'] = is_array($table) ? $table : self::tablaCajas();
        return $config;
    }

    public static function tablaCajas(): array
    {
        return [
            ['nombre'=>'Snoopy / Kitty','unidad'=>'S/ 15.00','cantidad'=>'Desde 3: S/ 12.00'],
            ['nombre'=>'Circular 15x15','unidad'=>'S/ 15.00','cantidad'=>'Desde 3: S/ 12.00'],
            ['nombre'=>'Cartera','unidad'=>'S/ 18.00','cantidad'=>'Desde 6: S/ 15.00'],
            ['nombre'=>'Natural 30x30x10','unidad'=>'S/ 12.00','cantidad'=>'Desde 3: S/ 10.00'],
            ['nombre'=>'Personajes 30x30x10','unidad'=>'S/ 20.00','cantidad'=>'Docena: S/ 120.00'],
        ];
    }

    /** Textos de la sección «Hot Wheels» de la home. */
    public static function hotWheels(): array
    {
        $def = ['eyebrow' => 'Pasión en cada detalle', 'titulo' => 'Hot Wheels y motos miniatura', 'texto' => 'Venta de motos miniatura y carros Hot Wheels. Ideales para regalar o coleccionar.', 'cta_texto' => 'Ver Hot Wheels y motos', 'cta_url' => '/tienda?cat=hotwheels', 'Activo' => 'S'];
        if (! Schema::hasTable('web_hot_wheels')) {
            return $def;
        }
        $r = DB::table('web_hot_wheels')->where('id', 1)->first();

        return $r ? array_merge($def, array_filter((array) $r, fn ($v) => $v !== null && $v !== '')) : $def;
    }

    /** Sección «Métodos de pago» (textos + medios activos). */
    public static function pagosSeccion(): array
    {
        $def = ['eyebrow' => 'Métodos de pago', 'titulo' => 'Paga de forma segura', 'texto' => 'Aceptamos transferencias y Yape. Gracias por tu confianza.', 'Activo' => 'S'];
        $r = Schema::hasTable('web_pagos_seccion') ? DB::table('web_pagos_seccion')->where('id', 1)->first() : null;
        $cfg = $r ? array_merge($def, array_filter((array) $r, fn ($v) => $v !== null && $v !== '')) : $def;
        $cuentas = Schema::hasTable('web_cuenta_pago')
            ? DB::table('web_cuenta_pago')->where('Activo', 'S')->orderBy('orden')->get()->map(fn ($c) => (array) $c)->all()
            : [];

        return ['cfg' => $cfg, 'cuentas' => $cuentas];
    }

    public static function cinta(): array
    {
        $def = [['ph-gift', 'Detalles únicos'], ['ph-paw-print', 'Peluches de calidad'], ['ph-flower', 'Arreglos florales'], ['ph-heart', 'Hechos con amor'], ['ph-confetti', 'Para cada ocasión']];
        if (! Schema::hasTable('web_cinta_item')) {
            return array_map(fn ($d) => ['icono' => $d[0], 'texto' => $d[1]], $def);
        }

        return DB::table('web_cinta_item')->where('Activo', 'S')->orderBy('orden')->get(['icono', 'texto'])
            ->map(fn ($r) => ['icono' => $r->icono, 'texto' => $r->texto])->all();
    }

    /**
     * @return array<string, mixed>
     */
    private static function fallbackFromJs(): array
    {
        $path = public_path('rossety/assets/js/rossety/data/catalog.js');
        if (! is_file($path)) {
            return ['negocio' => [], 'categorias' => [], 'productos' => []];
        }
        $raw = (string) file_get_contents($path);
        $raw = preg_replace('/^\s*\/\*.*?\*\/\s*/s', '', $raw);
        $raw = preg_replace('/^\s*window\.ROSSETY\s*=\s*/', '', $raw);
        $raw = preg_replace('/;\s*$/', '', trim($raw));
        $data = json_decode($raw, true);

        return is_array($data) ? $data : ['negocio' => [], 'categorias' => [], 'productos' => []];
    }

    /**
     * @param  array<int, array<string, mixed>>  $fallback
     * @return array<int, array<string, mixed>>
     */
    private static function categorias(array $fallback): array
    {
        if (! Schema::hasTable('administracion_producto_categoria')) {
            return $fallback;
        }
        $rows = DB::table('administracion_producto_categoria')->where('Activo', 'S')->orderBy('id_producto_categoria')->get();
        $defaults = collect($fallback)->keyBy('slug');
        $subs = [];
        if (Schema::hasTable('administracion_producto_categoria_sub')) {
            foreach (DB::table('administracion_producto_categoria_sub')
                ->whereIn('id_producto_categoria', $rows->pluck('id_producto_categoria')->all())
                ->where('Activo', 'S')->orderBy('id_producto_categoria_sub')->get() as $sub) {
                $subs[(int) $sub->id_producto_categoria][] = (string) $sub->nombre;
            }
        }
        $out = [];
        foreach ($rows as $row) {
            $slug = self::familiaCategoria((string) $row->slug, (string) $row->nombre);
            if ($slug === '') $slug = \Illuminate\Support\Str::slug((string) $row->nombre) ?: 'categoria-'.$row->id_producto_categoria;
            $cat = $defaults->get($slug, []);
            $img = trim((string) ($row->url_imagen ?? ''));
            $out[] = array_merge($cat, [
                'dbId' => (int) $row->id_producto_categoria,
                'slug' => $slug,
                'name' => (string) $row->nombre,
                'icon' => $cat['icon'] ?? 'ph-tag',
                'blurb' => $cat['blurb'] ?? '',
                'image' => $img !== '' ? self::publicUrl($img) : ($cat['image'] ?? ''),
                'subs' => $subs[(int) $row->id_producto_categoria] ?? [],
                'mostrarInicio' => ($row->mostrar_panel_principal ?? 'S') === 'S',
            ]);
        }
        return $out;
    }

    /** Slug canónico de la tienda (ramos, peluches, cajas, accesorios, hotwheels, complementos, girasoles). */
    public static function familiaCategoria(string $slug, string $nombre = ''): string
    {
        $t = strtolower($slug.' '.$nombre);
        foreach (['girasol' => 'girasoles', 'ramo' => 'ramos', 'pelu' => 'peluches', 'caja' => 'cajas', 'accesor' => 'accesorios',
            'hot' => 'hotwheels', 'moto' => 'hotwheels', 'globo' => 'complementos', 'complement' => 'complementos'] as $clave => $familia) {
            if (str_contains($t, $clave)) {
                return $familia;
            }
        }

        return $slug;
    }

    /**
     * @param  array<int, array<string, mixed>>  $fallback
     * @return array<int, array<string, mixed>>
     */
    private static function productos(array $fallback): array
    {
        if (! Schema::hasTable('administracion_producto')) {
            return self::prefixImages($fallback);
        }
        $rows = DB::table('administracion_producto as p')
            ->leftJoin('administracion_producto_categoria as c', 'c.id_producto_categoria', '=', 'p.id_producto_categoria')
            ->where('p.Activo', 'S')
            ->orderBy('p.id_producto')
            ->get(['p.*', 'c.slug as cat_slug', 'c.nombre as cat_nombre']);
        if ($rows->isEmpty()) {
            return self::prefixImages($fallback);
        }

        $destacados = [];
        if (Schema::hasTable('web_producto_destacado') && Schema::hasColumn('web_producto_destacado', 'id_producto')) {
            $destacados = DB::table('web_producto_destacado')
                ->where('Activo', 'S')
                ->pluck('id_producto')
                ->map(fn ($id) => (int) $id)
                ->all();
        }

        $enMasPedidos = Schema::hasColumn('administracion_producto', 'en_mas_pedidos');

        // Sub-imágenes (administracion_producto_fotos) para la galería de la ficha
        $fotos = [];
        if (Schema::hasTable('administracion_producto_fotos')) {
            $q = DB::table('administracion_producto_fotos')->whereIn('id_producto', $rows->pluck('id_producto')->all());
            if (Schema::hasColumn('administracion_producto_fotos', 'Activo')) {
                $q->where('Activo', 'S');
            }
            foreach ($q->orderBy('orden')->orderBy('id_producto_foto')->get(['id_producto', 'url_imagen']) as $f) {
                $u = trim((string) $f->url_imagen);
                if ($u !== '') {
                    $fotos[(int) $f->id_producto][] = str_starts_with($u, 'http') ? $u : asset(ltrim($u, '/'));
                }
            }
        }

        // Fichas activas del CMS, en el mismo orden del editor.
        $fichas = [];
        if (Schema::hasTable('administracion_producto_ficha_tecnica')) {
            $items = DB::table('administracion_producto_ficha_tecnica')
                ->whereIn('id_producto', $rows->pluck('id_producto')->all())
                ->where('Activo', 'S')->orderBy('orden')->orderBy('id_ficha_tecnica')->get();
            foreach ($items as $item) {
                $tabla = json_decode((string) ($item->nuevo_caracteristicas ?? ''), true);
                $tabla = is_array($tabla) ? array_values(array_filter($tabla, 'is_array')) : [];
                $tipo = in_array($item->tipo ?? '', ['tabla', 'html'], true)
                    ? $item->tipo : ($tabla !== [] ? 'tabla' : 'html');
                $fichas[(int) $item->id_producto][] = [
                    'titulo' => (string) ($item->titulo ?: 'Ficha técnica'),
                    'tipo' => $tipo,
                    'caracteristicas' => $tabla,
                    'descripcion' => (string) ($item->descripcion ?? ''),
                    'enlace' => (string) ($item->nuevo_titulo ?? ''),
                ];
            }
        }

        $base = self::assetBase();
        $offers = RossetyPricing::offers();
        $collection = Schema::hasTable('web_home_coleccion') ? DB::table('web_home_coleccion')->where('Activo', 'S')->pluck('orden', 'id_producto')->all() : [];
        $out = [];
        foreach ($rows as $row) {
            $img = trim((string) ($row->url_imagen ?? ''));
            if ($img !== '' && ! str_starts_with($img, 'http')) {
                $img = asset(ltrim($img, '/'));
            }
            $incluye = self::descriptionLines((string) $row->descripcion);
            $tag = trim((string) ($row->etiqueta_badge ?? ''));
            if ($destacados !== [] && in_array((int) $row->id_producto, $destacados, true)) {
                $tag = 'destacado';
            }
            // Con la sección «Más pedidos» del admin, ella decide qué producto es «destacado»
            if ($enMasPedidos) {
                $tag = (($row->en_mas_pedidos ?? 'N') === 'S') ? 'destacado' : ($tag === 'destacado' ? '' : $tag);
            }
            $pricing = RossetyPricing::product($row, $offers);
            $precio = $pricing['precio'];
            $principal = $img !== '' ? $img : $base.'/images/catalogo/placeholder.svg';
            $galeria = array_values(array_unique(array_merge([$principal], $fotos[(int) $row->id_producto] ?? [])));
            $out[] = [
                'id' => (string) $row->slug,
                'dbId' => (int) $row->id_producto,
                'codigo' => (string) $row->codigo_producto,
                'nombre' => (string) $row->nombre,
                'colores' => RossetyColors::options($row->colores_disponibles ?? null),
                'colorPrincipal' => RossetyColors::options([['hex' => $row->color ?? '']])[0]['hex'] ?? '',
                'descripcion' => (string) ($row->descripcion ?? ''),
                'cat' => self::familiaCategoria((string) ($row->cat_slug ?? ''), (string) ($row->cat_nombre ?? '')),
                'sub' => (string) ($row->ubicacion ?: ''),
                'precio' => $precio,
                'precioOriginal' => $pricing['precioOriginal'],
                'descuentoPorcentaje' => $pricing['descuentoPorcentaje'],
                'pack' => $pricing['pack'],
                'porCantidad' => $pricing['porCantidad'],
                'imagen' => $principal,
                'galeria' => $galeria,
                'fichas' => $fichas[(int) $row->id_producto] ?? [],
                'modelo' => (string) ($row->codigo_producto_new ?: ''),
                'enColeccion' => array_key_exists((int)$row->id_producto, $collection),
                'ordenColeccion' => (int)($collection[$row->id_producto] ?? 999),
                'temporada' => ($row->en_temporada ?? 'N') === 'S',
                'ordenTemporada' => (int) ($row->orden_temporada ?? 0),
                'masPedidos' => ($row->en_mas_pedidos ?? 'N') === 'S',
                'ordenMasPedidos' => (int) ($row->orden_mas_pedidos ?? 0),
                'enHotwheels' => ($row->en_hotwheels ?? 'N') === 'S',
                'ordenHotwheels' => (int) ($row->orden_hotwheels ?? 0),
                'enRamos' => ($row->en_ramos ?? 'N') === 'S',
                'enCajas' => ($row->en_cajas ?? 'N') === 'S',
                'ordenCajas' => (int) ($row->orden_cajas ?? 0),
                'ordenRamos' => (int) ($row->orden_ramos ?? 0),
                'incluye' => $incluye,
                'tag' => $tag !== '' ? $tag : null,
                'precioNota' => (self::familiaCategoria((string) ($row->cat_slug ?? ''), (string) ($row->cat_nombre ?? '')) === 'cajas' && $precio !== null) ? 'Por cantidad' : null,
            ];
        }

        $destinations = ['ramos' => 'enRamos', 'cajas' => 'enCajas', 'mas_pedidos' => 'masPedidos', 'temporada' => 'temporada', 'hotwheels' => 'enHotwheels'];
        foreach (self::promociones($out) as $group) {
            $flag = $destinations[self::homeDestination($group['homeSection'], $group['titulo'])] ?? null;
            if (!$flag) continue;
            foreach ($out as &$product) if (in_array($product['id'], $group['productos'], true)) $product[$flag] = true;
            unset($product);
        }
        return $out;
    }

    /**
     * @param  array<int, array<string, mixed>>  $products
     * @return array<int, array<string, mixed>>
     */
    private static function prefixImages(array $products): array
    {
        $base = self::assetBase();
        foreach ($products as &$p) {
            $img = (string) ($p['imagen'] ?? '');
            if ($img !== '' && ! str_starts_with($img, 'http') && ! str_starts_with($img, '/')) {
                $p['imagen'] = $base.'/'.ltrim($img, '/');
            }
        }

        return $products;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private static function slides(): array
    {
        if (! Schema::hasTable('web_hero_slide')) {
            return [];
        }
        return DB::table('web_hero_slide')->where('Activo', 'S')->orderBy('orden')->get()->map(fn ($r) => [
            'eyebrow' => $r->eyebrow,
            'titulo' => $r->titulo,
            'descripcion' => $r->descripcion,
            'cta' => $r->cta_texto,
            'url' => $r->cta_url,
            'imagen' => self::publicUrl((string) $r->url_imagen),
        ])->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private static function heroCards(): array
    {
        if (! Schema::hasTable('web_hero_card')) {
            return [];
        }
        return DB::table('web_hero_card')->where('Activo', 'S')->orderBy('orden')->get()->map(fn ($r) => [
            'badge' => $r->badge,
            'titulo' => $r->titulo,
            'precio' => $r->precio_texto,
            'url' => $r->url,
            'imagen' => self::publicUrl((string) $r->url_imagen),
        ])->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private static function pasos(): array
    {
        if (! Schema::hasTable('web_paso_pedido')) {
            return [];
        }
        return DB::table('web_paso_pedido')->where('Activo', 'S')->orderBy('orden')->get()->map(fn ($r) => [
            'titulo' => $r->titulo,
            'texto' => $r->texto,
        ])->all();
    }

    /**
     * @param  array<int, mixed>  $fallback
     * @return array<int, array<string, mixed>>
     */
    private static function cuentas(array $fallback): array
    {
        if (! Schema::hasTable('web_cuenta_pago')) {
            return $fallback;
        }
        $rows = DB::table('web_cuenta_pago')->where('Activo', 'S')->orderBy('orden')->get();
        if ($rows->isEmpty()) {
            return $fallback;
        }
        return $rows->map(fn ($r) => [
            'banco' => $r->banco,
            'tipo' => $r->tipo,
            'numero' => $r->numero,
            'titular' => $r->titular,
            'marca' => $r->marca ?? 'otro',
            'color' => $r->color ?? null,
        ])->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private static function motivos(): array
    {
        if (! Schema::hasTable('web_motivo_rossety')) {
            return [];
        }
        return DB::table('web_motivo_rossety')->where('Activo', 'S')->orderBy('orden')->get()->map(fn ($r) => [
            'icono' => $r->icono,
            'titulo' => $r->titulo,
            'texto' => $r->texto,
        ])->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private static function opiniones(): array
    {
        if (! Schema::hasTable('web_testimonios') || ! Schema::hasColumn('web_testimonios', 'badge_seccion')) {
            return [];
        }
        return DB::table('web_testimonios')
            ->where('Activo', 'S')
            ->where('badge_seccion', 'rossety')
            ->orderBy('orden')
            ->get()
            ->map(fn ($r) => [
                'nombre' => $r->nombre,
                'ciudad' => $r->subtitulo,
                'texto' => $r->testimonio,
                'estrellas' => (int) round((float) $r->calificacion),
                'avatar' => self::publicUrl((string) ($r->url_avatar ?? '')),
            ])->all();
    }

    /** Short summaries use plain text; the full description retains the editor's rich HTML. */
    public static function descriptionLines(string $description): array
    {
        $text = html_entity_decode($description, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        if (preg_match('/<[a-z][\s\S]*>/i', $text)) {
            $text = preg_replace('/<(script|style|iframe|object|embed)\b[^>]*>[\s\S]*?<\/\1\s*>/i', '', $text);
            $text = preg_replace('/<br\s*\/?\s*>|<\/(?:p|div|li|h[1-6]|tr|blockquote)\s*>/i', "\n", $text);
            $text = strip_tags($text);
        }
        return array_values(array_filter(array_map('trim', preg_split('/\r\n|\r|\n/', $text) ?: []), fn($line) => $line !== ''));
    }

    /** A custom group reusing an existing section title uses that section's single carousel. */
    public static function homeDestination(string $destination, string $title): string
    {
        if ($destination !== 'propia') return $destination;
        $slug = \Illuminate\Support\Str::slug($title);
        foreach (self::homeSections() as $section) {
            if (in_array($section['id'], ['tienda', 'propia'], true)) continue;
            if ($slug === \Illuminate\Support\Str::slug($section['label'])) return $section['id'];
        }
        return 'propia';
    }

    /** Existing destinations plus explicitly configured custom promotion carousels. */
    public static function homeSections(): array
    {
        $sections = ['tienda' => ['titulo' => 'Solo tienda', 'Activo' => 'S'],
            'mas_pedidos' => self::masPedidos(), 'temporada' => self::temporada(),
            'ramos' => self::ramosDetalles(),
            'cajas' => self::cajas(),
            'hotwheels' => self::hotWheels(),
            'propia' => ['titulo' => 'Carrusel propio de la promoción', 'Activo' => 'S']];
        return collect($sections)->map(fn($section, $id) => [
            'id' => $id, 'label' => $section['titulo'], 'active' => ($section['Activo'] ?? 'S') === 'S',
        ])->values()->all();
    }

    /** Active promotion groups show only active, assigned catalog products. */
    private static function promociones(array $productos): array
    {
        if (! Schema::hasTable('web_promo_item')) return [];
        $byId = collect($productos)->keyBy('dbId');
        $links = Schema::hasTable('web_promo_item_producto') ? DB::table('web_promo_item_producto')->orderBy('orden')->get()->groupBy('id_promo_item') : collect();
        return DB::table('web_promo_item as i')->join('web_promo_bloque as b', 'b.id_promo_bloque', '=', 'i.id_promo_bloque')
            ->where('i.Activo', 'S')->where('b.Activo', 'S')->orderBy('b.orden')->orderBy('i.orden')
            ->get(['i.*', 'b.subtitulo_seccion', 'b.titulo_seccion'])->map(function ($item) use ($links, $byId) {
                $ids = $links->get($item->id_promo_item, collect())->pluck('id_producto')->all();
                if ($item->id_producto) $ids[] = $item->id_producto;
                $products = collect(array_unique($ids))->map(fn($id) => $byId->get($id))->filter()->pluck('id')->values()->all();
                return ['id' => (string)$item->id_promo_item, 'homeSection' => $item->home_section ?? 'tienda', 'titulo' => trim(preg_replace('/\s+/u', ' ', $item->nombre)),
                    'bloque' => $item->subtitulo_seccion ?: $item->titulo_seccion, 'descripcion' => (string)$item->descripcion, 'productos' => $products];
            })->filter(fn($group) => $group['productos'] !== [])->values()->all();
    }

    private static function publicUrl(string $path): string
    {
        $path = trim($path);
        if ($path === '') {
            return '';
        }
        if (str_starts_with($path, 'http') || str_starts_with($path, '/')) {
            return $path;
        }

        return asset(ltrim($path, '/'));
    }
}
