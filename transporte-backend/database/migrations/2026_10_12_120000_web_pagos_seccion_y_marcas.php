<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Sección «Métodos de pago» de la home: textos editables y medios de pago con marca/color
 * (BCP, Yape, Plin, Interbank, BBVA, efectivo u otro).
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('web_pagos_seccion')) {
            Schema::create('web_pagos_seccion', function (Blueprint $table) {
                $table->increments('id');
                $table->string('eyebrow', 120)->nullable();
                $table->string('titulo', 200)->nullable();
                $table->string('texto', 400)->nullable();
                $table->char('Activo', 1)->default('S');
                $table->timestamps();
            });
        }
        if (DB::table('web_pagos_seccion')->count() === 0) {
            DB::table('web_pagos_seccion')->insert([
                'id' => 1, 'eyebrow' => 'Métodos de pago', 'titulo' => 'Paga de forma segura',
                'texto' => 'Aceptamos transferencias y Yape. Gracias por tu confianza.', 'Activo' => 'S',
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }

        if (Schema::hasTable('web_cuenta_pago')) {
            Schema::table('web_cuenta_pago', function (Blueprint $table) {
                if (! Schema::hasColumn('web_cuenta_pago', 'marca')) {
                    $table->string('marca', 30)->default('otro');
                }
                if (! Schema::hasColumn('web_cuenta_pago', 'color')) {
                    $table->string('color', 9)->nullable();
                }
            });
            foreach (DB::table('web_cuenta_pago')->get() as $r) {
                $b = strtolower((string) $r->banco);
                $marca = str_contains($b, 'yape') ? 'yape' : (str_contains($b, 'bcp') ? 'bcp' : ($r->marca ?: 'otro'));
                DB::table('web_cuenta_pago')->where('id', $r->id)->update(['marca' => $marca]);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('web_pagos_seccion');
        if (Schema::hasTable('web_cuenta_pago')) {
            Schema::table('web_cuenta_pago', function (Blueprint $table) {
                $table->dropColumn(['marca', 'color']);
            });
        }
    }
};
