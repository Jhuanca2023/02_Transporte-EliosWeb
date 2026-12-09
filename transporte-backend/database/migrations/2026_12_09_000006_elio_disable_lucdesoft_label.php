<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Transportes Elio — la etiqueta de menú "Lucdesoft" pertenece a otro proveedor.
 * Se desactiva (Activo = 'N'); no se borra. down() la reactiva.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('administracion_etiquetas')) {
            return;
        }

        DB::table('administracion_etiquetas')
            ->where('slug', 'lucdesoft')
            ->where('Activo', 'S')
            ->update(['Activo' => 'N', 'updated_at' => now()]);
    }

    public function down(): void
    {
        if (!Schema::hasTable('administracion_etiquetas')) {
            return;
        }

        DB::table('administracion_etiquetas')
            ->where('slug', 'lucdesoft')
            ->update(['Activo' => 'S', 'updated_at' => now()]);
    }
};
