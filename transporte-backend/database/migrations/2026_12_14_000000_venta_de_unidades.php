<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Venta de unidades: categorías y unidades en venta, datos de la unidad en los mensajes de
 * contacto, la página /venta-de-unidades, su opción en el menú del sitio y el módulo del panel.
 *
 * Es repetible: ElioBaseSeeder vuelve a llamar a up() después de cargar elio_base.json, así una
 * instalación nueva también recibe la página, la opción del menú del sitio y el módulo del panel.
 */
return new class extends Migration
{
    private const MODULO = 'Venta de unidades';

    /** [nombre, url, icono, orden] */
    private const MENUS = [
        ['Unidades', '/unidades/lista', 'local_shipping', 0],
        ['Categorías', '/unidades/categorias', 'category', 1],
        ['Solicitudes de información', '/unidades/solicitudes', 'mark_email_unread', 2],
    ];

    private const MENU_PAGINA = '/sitio-web/venta-unidades';

    /** Categorías iniciales con fotos del propio sitio: se editan en el panel. */
    private const CATEGORIAS = [
        ['tractocamiones', 'Tractocamiones', 'assets/images/hero/flota-mercedes-actros-elio-sm.webp'],
        ['cisternas', 'Cisternas', 'assets/images/fleet/cisterna-combustible-volvo.webp'],
        ['camiones', 'Camiones de carga', 'assets/images/services/camion-carga-panamericana-peru-sm.webp'],
        ['camionetas', 'Camionetas', 'assets/images/services/conductor-vista-carretera-sm.webp'],
    ];

    /**
     * Listas de navegación ya guardadas desde el panel: [sección, lista]. En la plantilla la opción
     * nueva entra en la posición 3 (antes de Contacto), así que los índices desde 3 suben uno.
     */
    private const LISTAS = [['encabezado', 'lista1'], ['menu-movil', 'lista1'], ['pie', 'lista3']];
    private const POSICION = 3;

    public function up(): void
    {
        if (! Schema::hasTable('web_unidad_categoria')) {
            Schema::create('web_unidad_categoria', function (Blueprint $t) {
                $t->bigIncrements('id_categoria');
                $t->string('slug', 80)->unique();
                $t->string('nombre', 80);
                $t->string('descripcion', 200)->nullable();
                $t->string('imagen', 500)->nullable();
                $t->unsignedInteger('orden')->default(0);
                $t->enum('visible', ['S', 'N'])->default('S');
                $t->enum('Activo', ['S', 'N'])->default('S');
                $t->timestamps();
            });
            foreach (self::CATEGORIAS as $i => [$slug, $nombre, $imagen]) {
                DB::table('web_unidad_categoria')->insert([
                    'slug' => $slug, 'nombre' => $nombre, 'imagen' => $imagen, 'orden' => $i,
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
        }

        if (! Schema::hasTable('web_unidad')) {
            Schema::create('web_unidad', function (Blueprint $t) {
                $t->bigIncrements('id_unidad');
                $t->unsignedBigInteger('id_categoria')->nullable()->index();
                $t->string('slug', 160)->unique();
                $t->string('codigo', 40)->index();
                $t->string('titulo', 150);
                $t->string('marca', 60)->nullable();
                $t->string('modelo', 80)->nullable();
                $t->unsignedSmallInteger('anio')->nullable();
                $t->unsignedInteger('kilometraje')->nullable();
                $t->enum('condicion', ['nuevo', 'seminuevo', 'usado'])->default('usado');
                $t->enum('estado', ['disponible', 'reservada', 'vendida'])->default('disponible');
                $t->decimal('precio', 12, 2)->nullable();
                $t->enum('moneda', ['USD', 'PEN'])->default('USD');
                $t->string('ubicacion', 100)->nullable();
                $t->string('resumen', 300)->nullable();
                $t->text('descripcion')->nullable();
                $t->json('caracteristicas')->nullable();
                $t->json('imagenes')->nullable();
                $t->enum('destacado', ['S', 'N'])->default('N');
                $t->enum('es_ejemplo', ['S', 'N'])->default('N');
                $t->enum('visible', ['S', 'N'])->default('S');
                $t->enum('Activo', ['S', 'N'])->default('S');
                $t->timestamps();
                $t->index(['Activo', 'visible', 'estado']);
            });
        }

        // La consulta guarda una copia de los datos de la unidad: sigue siendo legible si luego cambia o se elimina
        if (! Schema::hasColumn('web_contacto_mensaje', 'id_unidad')) {
            Schema::table('web_contacto_mensaje', function (Blueprint $t) {
                $t->string('ruc', 11)->nullable()->after('empresa');
                $t->string('direccion', 200)->nullable()->after('ruc');
                $t->unsignedBigInteger('id_unidad')->nullable()->index()->after('tipo_servicio');
                $t->string('unidad_codigo', 40)->nullable()->after('id_unidad');
                $t->string('unidad_titulo', 150)->nullable()->after('unidad_codigo');
                $t->string('unidad_url', 500)->nullable()->after('unidad_titulo');
            });
        }

        $this->pagina();
        $this->menus();
    }

    private function pagina(): void
    {
        if (! DB::table('web_pagina')->exists() || DB::table('web_pagina')->where('slug', 'venta-unidades')->exists()) {
            return;
        }
        DB::table('web_pagina')->insert([
            'slug' => 'venta-unidades', 'nombre' => 'Venta de unidades', 'ruta' => '/venta-de-unidades', 'en_menu' => 1, 'orden_menu' => 3,
            'titulo_seo' => 'Venta de unidades | Transportes Elio',
            'descripcion_seo' => 'Unidades en venta de Transportes Elio: fotos, características y estado de cada una. Solicite información de la unidad que le interesa.',
            'og_imagen' => null, 'Activo' => 'S', 'created_at' => now(), 'updated_at' => now(),
        ]);
        // Solo la primera vez: repetirlo duplicaría la opción en los menús guardados
        $this->navegacion(true);
    }

    private function navegacion(bool $agregar): void
    {
        $comun = DB::table('web_pagina')->where('slug', 'comun')->value('id_pagina');
        if (! $comun) {
            return;
        }
        foreach (self::LISTAS as [$seccion, $lista]) {
            $fila = DB::table('web_seccion')->where('id_pagina', $comun)->where('tipo', $seccion)->first();
            if (! $fila) {
                continue;
            }
            $cambios = [];
            foreach (['contenido', 'contenido_borrador'] as $col) {
                $doc = $fila->$col ? json_decode($fila->$col) : null;
                if (! isset($doc->lists->$lista) || ! is_array($doc->lists->$lista)) {
                    continue;
                }
                $doc->lists->$lista = $agregar ? $this->insertar($doc->lists->$lista) : $this->quitar($doc->lists->$lista);
                $cambios[$col] = json_encode($doc, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            }
            if ($cambios) {
                DB::table('web_seccion')->where('id_seccion', $fila->id_seccion)->update($cambios + ['updated_at' => now()]);
            }
        }
    }

    private function insertar(array $items): array
    {
        $lugar = null;
        foreach ($items as $i => $it) {
            if (($it->tpl ?? 0) >= self::POSICION) {
                $it->tpl++;
                $lugar ??= $i;
            }
        }
        array_splice($items, $lugar ?? count($items), 0, [(object) ['tpl' => self::POSICION, 'visible' => true, 'fields' => new stdClass()]]);

        return $items;
    }

    private function quitar(array $items): array
    {
        $items = array_values(array_filter($items, fn ($it) => ($it->tpl ?? 0) !== self::POSICION));
        foreach ($items as $it) {
            if (($it->tpl ?? 0) > self::POSICION) {
                $it->tpl--;
            }
        }

        return $items;
    }

    private function menus(): void
    {
        // Solo en una base en uso: el menú de «Sitio web» ya existe
        $referencia = DB::table('sistema_menu')->where('url', '/sitio-web/servicios')->first();
        if (! $referencia) {
            return;
        }
        $roles = DB::table('seguridad_roles_menu')->where('id_menu', $referencia->id_menu)->pluck('id_roles');
        $crear = function (int $modulo, string $nombre, string $url, string $icono, int $orden) use ($roles) {
            $id = DB::table('sistema_menu')->where('url', $url)->value('id_menu') ?? DB::table('sistema_menu')->insertGetId([
                'id_modulo' => $modulo, 'id_menu_padre' => null, 'nombre' => $nombre, 'url' => $url, 'Activo' => 'S',
                'orden' => $orden, 'orden_sidebar' => null, 'Icon' => $icono, 'created_at' => now(), 'updated_at' => now(),
            ]);
            // La tabla no tiene clave única: se revisa antes de insertar para no duplicar al repetir
            foreach ($roles as $rol) {
                if (! DB::table('seguridad_roles_menu')->where('id_roles', $rol)->where('id_menu', $id)->exists()) {
                    DB::table('seguridad_roles_menu')->insert(['id_roles' => $rol, 'id_menu' => $id]);
                }
            }
        };

        $crear((int) $referencia->id_modulo, 'Venta de unidades (página)', self::MENU_PAGINA, 'storefront', 5);

        $modulo = DB::table('sistema_modulo')->where('nombre', self::MODULO)->value('id_modulo') ?? DB::table('sistema_modulo')->insertGetId([
            'nombre' => self::MODULO, 'url' => null, 'Activo' => 'S', 'Icon' => 'local_shipping', 'Nivel' => '1', 'Orden' => '6',
            'orden_sidebar' => null, 'expanded' => null, 'created_at' => now(), 'updated_at' => now(),
        ]);
        foreach (self::MENUS as [$nombre, $url, $icono, $orden]) {
            $crear((int) $modulo, $nombre, $url, $icono, $orden);
        }
        // Sin este vínculo el módulo no aparece en el menú lateral de esos roles
        foreach ($roles as $rol) {
            if (! DB::table('seguridad_roles_modulo')->where('id_roles', $rol)->where('id_modulo', $modulo)->exists()) {
                DB::table('seguridad_roles_modulo')->insert(['id_roles' => $rol, 'id_modulo' => $modulo, 'created_at' => now(), 'updated_at' => now()]);
            }
        }
    }

    public function down(): void
    {
        $ids = DB::table('sistema_menu')->whereIn('url', [self::MENU_PAGINA, ...array_column(self::MENUS, 1)])->pluck('id_menu');
        DB::table('seguridad_roles_menu')->whereIn('id_menu', $ids)->delete();
        DB::table('sistema_menu')->whereIn('id_menu', $ids)->delete();
        DB::table('sistema_modulo')->where('nombre', self::MODULO)->delete();

        $pagina = DB::table('web_pagina')->where('slug', 'venta-unidades')->value('id_pagina');
        if ($pagina) {
            $this->navegacion(false);
            DB::table('web_seccion')->where('id_pagina', $pagina)->delete();
            DB::table('web_pagina')->where('id_pagina', $pagina)->delete();
        }

        Schema::table('web_contacto_mensaje', fn (Blueprint $t) => $t->dropColumn(['ruc', 'direccion', 'id_unidad', 'unidad_codigo', 'unidad_titulo', 'unidad_url']));
        Schema::dropIfExists('web_unidad');
        Schema::dropIfExists('web_unidad_categoria');
    }
};
