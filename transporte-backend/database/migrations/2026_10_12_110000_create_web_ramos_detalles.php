<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Sección «Ramos y detalles» de la home: textos editables y hasta 12 productos fijos
 * (administracion_producto.en_ramos), elegidos desde el admin en canvas. Incluye su entrada de menú.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('web_ramos_detalles')) {
            Schema::create('web_ramos_detalles', function (Blueprint $table) {
                $table->increments('id');
                $table->string('eyebrow', 120)->nullable();
                $table->string('titulo', 200)->nullable();
                $table->string('texto', 500)->nullable();
                $table->string('cta_texto', 80)->nullable();
                $table->string('cta_url', 300)->nullable();
                $table->char('Activo', 1)->default('S');
                $table->timestamps();
            });
        }
        if (DB::table('web_ramos_detalles')->count() === 0) {
            DB::table('web_ramos_detalles')->insert([
                'id' => 1,
                'eyebrow' => 'Recién arreglados',
                'titulo' => 'Ramos y detalles',
                'texto' => 'Ramos de rosas, tulipanes y sorpresas con peluche, chocolates, globos y luces.',
                'cta_texto' => 'Ver todos los ramos',
                'cta_url' => '/tienda?cat=ramos',
                'Activo' => 'S',
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }

        if (Schema::hasTable('administracion_producto')) {
            Schema::table('administracion_producto', function (Blueprint $table) {
                if (! Schema::hasColumn('administracion_producto', 'en_ramos')) {
                    $table->char('en_ramos', 1)->default('N');
                }
                if (! Schema::hasColumn('administracion_producto', 'orden_ramos')) {
                    $table->unsignedInteger('orden_ramos')->default(0);
                }
            });

            // Conserva lo que la home mostraba: los primeros productos de la familia «ramos»
            if (DB::table('administracion_producto')->where('en_ramos', 'S')->count() === 0) {
                $filas = DB::table('administracion_producto as p')
                    ->leftJoin('administracion_producto_categoria as c', 'c.id_producto_categoria', '=', 'p.id_producto_categoria')
                    ->where('p.Activo', 'S')->where('p.codigo_producto', 'like', 'PRS-%')
                    ->orderBy('p.id_producto')
                    ->get(['p.id_producto', 'c.slug as cat_slug', 'c.nombre as cat_nombre']);
                $orden = 0;
                foreach ($filas as $f) {
                    if (\App\Support\RossetyCatalog::familiaCategoria((string) $f->cat_slug, (string) $f->cat_nombre) !== 'ramos') {
                        continue;
                    }
                    DB::table('administracion_producto')->where('id_producto', $f->id_producto)->update(['en_ramos' => 'S', 'orden_ramos' => ++$orden]);
                    if ($orden >= 10) {
                        break;
                    }
                }
            }
        }

        $this->menu();
    }

    /** Menú del admin: «Ramos y detalles» dentro de Tienda Virtual (después de «Más pedidos»). */
    private function menu(): void
    {
        if (! Schema::hasTable('sistema_menu') || ! Schema::hasTable('sistema_modulo')) {
            return;
        }
        $idModulo = DB::table('sistema_modulo')->where('nombre', 'Tienda Virtual')->value('id_modulo');
        if (! $idModulo) {
            return;
        }
        $url = '/ramos-detalles/index';
        $exists = DB::table('sistema_menu')->where('url', $url)->first();
        if ($exists) {
            $idMenu = (int) $exists->id_menu;
            DB::table('sistema_menu')->where('id_menu', $idMenu)->update(['Activo' => 'S', 'nombre' => 'Ramos y detalles', 'id_modulo' => $idModulo, 'updated_at' => now()]);
        } else {
            $orden = (int) DB::table('sistema_menu')->where('id_modulo', $idModulo)->where('url', '/producto-destacado/index')->value('orden');
            if ($orden > 0) {
                DB::table('sistema_menu')->where('id_modulo', $idModulo)->where('orden', '>', $orden)->increment('orden');
                $orden++;
            } else {
                $orden = (int) DB::table('sistema_menu')->where('id_modulo', $idModulo)->max('orden') + 1;
            }
            $idMenu = (int) DB::table('sistema_menu')->insertGetId([
                'nombre' => 'Ramos y detalles', 'url' => $url, 'Activo' => 'S', 'id_modulo' => $idModulo,
                'Icon' => 'local_florist', 'orden' => $orden, 'created_at' => now(), 'updated_at' => now(),
            ]);
        }

        if (Schema::hasTable('seguridad_roles_menu') && Schema::hasTable('seguridad_roles')) {
            foreach (DB::table('seguridad_roles')->pluck('id_roles') as $idRoles) {
                $ya = DB::table('seguridad_roles_menu')->where('id_roles', $idRoles)->where('id_menu', $idMenu)->exists();
                if (! $ya) {
                    DB::table('seguridad_roles_menu')->insert(['id_roles' => $idRoles, 'id_menu' => $idMenu]);
                }
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('web_ramos_detalles');
        if (Schema::hasTable('sistema_menu')) {
            DB::table('sistema_menu')->where('url', '/ramos-detalles/index')->delete();
        }
        if (Schema::hasTable('administracion_producto')) {
            Schema::table('administracion_producto', function (Blueprint $table) {
                if (Schema::hasColumn('administracion_producto', 'en_ramos')) {
                    $table->dropColumn(['en_ramos', 'orden_ramos']);
                }
            });
        }
    }
};
