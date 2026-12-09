<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Sección «Más pedidos» de la home: textos editables y hasta 12 productos fijos
 * (administracion_producto.en_mas_pedidos), elegidos desde el admin en canvas.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('web_mas_pedidos')) {
            Schema::create('web_mas_pedidos', function (Blueprint $table) {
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
        if (DB::table('web_mas_pedidos')->count() === 0) {
            DB::table('web_mas_pedidos')->insert([
                'id' => 1,
                'eyebrow' => 'Los favoritos',
                'titulo' => 'Más pedidos',
                'texto' => 'Los detalles que más enamoran a nuestros clientes.',
                'cta_texto' => 'Ver todos los más pedidos',
                'cta_url' => '/tienda?tag=destacado',
                'Activo' => 'S',
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }

        if (Schema::hasTable('administracion_producto')) {
            Schema::table('administracion_producto', function (Blueprint $table) {
                if (! Schema::hasColumn('administracion_producto', 'en_mas_pedidos')) {
                    $table->char('en_mas_pedidos', 1)->default('N');
                }
                if (! Schema::hasColumn('administracion_producto', 'orden_mas_pedidos')) {
                    $table->unsignedInteger('orden_mas_pedidos')->default(0);
                }
            });

            // Conserva lo que la home mostraba como «destacado» (hasta 12 productos)
            if (DB::table('administracion_producto')->where('en_mas_pedidos', 'S')->count() === 0) {
                $ids = DB::table('administracion_producto')
                    ->where('Activo', 'S')->where('codigo_producto', 'like', 'PRS-%')->where('etiqueta_badge', 'destacado')
                    ->orderBy('id_producto')->limit(12)->pluck('id_producto');
                foreach ($ids as $i => $id) {
                    DB::table('administracion_producto')->where('id_producto', $id)->update(['en_mas_pedidos' => 'S', 'orden_mas_pedidos' => $i + 1]);
                }
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('web_mas_pedidos');
        if (Schema::hasTable('administracion_producto')) {
            Schema::table('administracion_producto', function (Blueprint $table) {
                if (Schema::hasColumn('administracion_producto', 'en_mas_pedidos')) {
                    $table->dropColumn(['en_mas_pedidos', 'orden_mas_pedidos']);
                }
            });
        }
    }
};
