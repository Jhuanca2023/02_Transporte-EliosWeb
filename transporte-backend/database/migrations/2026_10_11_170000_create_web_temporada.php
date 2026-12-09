<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Sección principal «Temporada» de la home: textos editables y hasta 4 productos fijos
 * (administracion_producto.en_temporada), sin rotación automática.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('web_temporada')) {
            Schema::create('web_temporada', function (Blueprint $table) {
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
        if (DB::table('web_temporada')->count() === 0) {
            DB::table('web_temporada')->insert([
                'id' => 1,
                'eyebrow' => 'Temporada girasoles',
                'titulo' => 'La temporada de flores amarillas ya llegó',
                'texto' => 'Peluches abeja, cajas amarillas, collares, cuadros 3D y ramos de girasol. Detalles únicos hechos con amor para alegrar su día.',
                'cta_texto' => 'Ver toda la temporada',
                'cta_url' => '/tienda?cat=girasoles',
                'Activo' => 'S',
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }

        if (Schema::hasTable('administracion_producto')) {
            Schema::table('administracion_producto', function (Blueprint $table) {
                if (! Schema::hasColumn('administracion_producto', 'en_temporada')) {
                    $table->char('en_temporada', 1)->default('N');
                }
                if (! Schema::hasColumn('administracion_producto', 'orden_temporada')) {
                    $table->unsignedInteger('orden_temporada')->default(0);
                }
            });

            // Conserva lo que la home mostraba: los 4 primeros productos de girasol
            if (DB::table('administracion_producto')->where('en_temporada', 'S')->count() === 0) {
                $ids = DB::table('administracion_producto')
                    ->where('Activo', 'S')->where('codigo_producto', 'like', 'PRS-%')->where('etiqueta_badge', 'girasol')
                    ->orderBy('id_producto')->limit(4)->pluck('id_producto');
                foreach ($ids as $i => $id) {
                    DB::table('administracion_producto')->where('id_producto', $id)->update(['en_temporada' => 'S', 'orden_temporada' => $i + 1]);
                }
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('web_temporada');
        if (Schema::hasTable('administracion_producto')) {
            Schema::table('administracion_producto', function (Blueprint $table) {
                if (Schema::hasColumn('administracion_producto', 'en_temporada')) {
                    $table->dropColumn(['en_temporada', 'orden_temporada']);
                }
            });
        }
    }
};
