<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Cinta de beneficios bajo el hero de la home (ícono + texto), editable desde el admin. */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('web_cinta_item')) {
            Schema::create('web_cinta_item', function (Blueprint $table) {
                $table->increments('id');
                $table->unsignedInteger('orden')->default(0);
                $table->string('icono', 60)->default('ph-gift');
                $table->string('texto', 120);
                $table->char('Activo', 1)->default('S');
                $table->timestamps();
            });
        }
        if (DB::table('web_cinta_item')->count() === 0) {
            foreach ([
                ['ph-gift', 'Detalles únicos'], ['ph-paw-print', 'Peluches de calidad'], ['ph-flower', 'Arreglos florales'],
                ['ph-heart', 'Hechos con amor'], ['ph-confetti', 'Para cada ocasión'],
            ] as $i => [$icono, $texto]) {
                DB::table('web_cinta_item')->insert([
                    'orden' => $i + 1, 'icono' => $icono, 'texto' => $texto, 'Activo' => 'S',
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('web_cinta_item');
    }
};
