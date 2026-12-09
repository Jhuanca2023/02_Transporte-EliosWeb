<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Sección «Hot Wheels» de la home: textos editables y hasta 12 productos fijos
 * (administracion_producto.en_hotwheels), elegidos desde el admin en canvas. Incluye su entrada de menú.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('web_hot_wheels')) {
            Schema::create('web_hot_wheels', function (Blueprint $table) {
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
        if (DB::table('web_hot_wheels')->count() === 0) {
            DB::table('web_hot_wheels')->insert([
                'id' => 1,
                'eyebrow' => 'Pasión en cada detalle',
                'titulo' => 'Hot Wheels y motos miniatura',
                'texto' => 'Venta de motos miniatura y carros Hot Wheels. Ideales para regalar o coleccionar.',
                'cta_texto' => 'Ver Hot Wheels y motos',
                'cta_url' => '/tienda?cat=hotwheels',
                'Activo' => 'S',
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }

        if (Schema::hasTable('administracion_producto')) {
            Schema::table('administracion_producto', function (Blueprint $table) {
                if (! Schema::hasColumn('administracion_producto', 'en_hotwheels')) {
                    $table->char('en_hotwheels', 1)->default('N');
                }
                if (! Schema::hasColumn('administracion_producto', 'orden_hotwheels')) {
                    $table->unsignedInteger('orden_hotwheels')->default(0);
                }
            });

            // Conserva lo que la home mostraba: los primeros productos de la familia «hotwheels»
            if (DB::table('administracion_producto')->where('en_hotwheels', 'S')->count() === 0) {
                $filas = DB::table('administracion_producto as p')
                    ->leftJoin('administracion_producto_categoria as c', 'c.id_producto_categoria', '=', 'p.id_producto_categoria')
                    ->where('p.Activo', 'S')->where('p.codigo_producto', 'like', 'PRS-%')
                    ->orderBy('p.id_producto')
                    ->get(['p.id_producto', 'c.slug as cat_slug', 'c.nombre as cat_nombre']);
                $orden = 0;
                foreach ($filas as $f) {
                    if (\App\Support\RossetyCatalog::familiaCategoria((string) $f->cat_slug, (string) $f->cat_nombre) !== 'hotwheels') {
                        continue;
                    }
                    DB::table('administracion_producto')->where('id_producto', $f->id_producto)->update(['en_hotwheels' => 'S', 'orden_hotwheels' => ++$orden]);
                    if ($orden >= 8) {
                        break;
                    }
                }
            }
        }

        $this->menu();
    }

    /** Menú del admin: «Hot Wheels» dentro de Tienda Virtual (después de «Más pedidos»). */
    private function menu(): void
    {
        if (! Schema::hasTable('sistema_menu') || ! Schema::hasTable('sistema_modulo')) {
            return;
        }
        $idModulo = DB::table('sistema_modulo')->where('nombre', 'Tienda Virtual')->value('id_modulo');
        if (! $idModulo) {
            return;
        }
        $url = '/hot-wheels/index';
        $exists = DB::table('sistema_menu')->where('url', $url)->first();
        if ($exists) {
            $idMenu = (int) $exists->id_menu;
            DB::table('sistema_menu')->where('id_menu', $idMenu)->update(['Activo' => 'S', 'nombre' => 'Hot Wheels', 'id_modulo' => $idModulo, 'updated_at' => now()]);
        } else {
            $orden = (int) DB::table('sistema_menu')->where('id_modulo', $idModulo)->where('url', '/producto-destacado/index')->value('orden');
            if ($orden > 0) {
                DB::table('sistema_menu')->where('id_modulo', $idModulo)->where('orden', '>', $orden)->increment('orden');
                $orden++;
            } else {
                $orden = (int) DB::table('sistema_menu')->where('id_modulo', $idModulo)->max('orden') + 1;
            }
            $idMenu = (int) DB::table('sistema_menu')->insertGetId([
                'nombre' => 'Hot Wheels', 'url' => $url, 'Activo' => 'S', 'id_modulo' => $idModulo,
                'Icon' => 'two_wheeler', 'orden' => $orden, 'created_at' => now(), 'updated_at' => now(),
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
        Schema::dropIfExists('web_hot_wheels');
        if (Schema::hasTable('sistema_menu')) {
            DB::table('sistema_menu')->where('url', '/hot-wheels/index')->delete();
        }
        if (Schema::hasTable('administracion_producto')) {
            Schema::table('administracion_producto', function (Blueprint $table) {
                if (Schema::hasColumn('administracion_producto', 'en_hotwheels')) {
                    $table->dropColumn(['en_hotwheels', 'orden_hotwheels']);
                }
            });
        }
    }
};
