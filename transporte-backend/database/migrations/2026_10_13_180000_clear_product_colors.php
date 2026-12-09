<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // La tienda no es textil: ningún producto usa selector de color.
        if (Schema::hasColumn('administracion_producto', 'colores_disponibles')) {
            DB::table('administracion_producto')->update(['colores_disponibles' => '[]']);
        }
        if (Schema::hasColumn('administracion_producto', 'color')) {
            DB::table('administracion_producto')->update(['color' => null]);
        }
    }

    public function down(): void {}
};
