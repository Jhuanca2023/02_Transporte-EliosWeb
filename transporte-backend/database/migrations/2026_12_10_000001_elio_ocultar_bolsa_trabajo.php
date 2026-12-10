<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Transportes Elio — oculta la Bolsa de trabajo en el panel administrativo.
 * Solo cambia Activo a 'N' (no borra convocatorias, postulaciones ni CV).
 * Para volver a mostrarla: php artisan migrate:rollback --step=1
 * (y ELIO_BOLSA_ACTIVA=true en el .env para la web).
 */
return new class extends Migration
{
    public function up(): void
    {
        $this->activar('N');
    }

    public function down(): void
    {
        $this->activar('S');
    }

    private function activar(string $activo): void
    {
        if (! Schema::hasTable('sistema_modulo') || ! Schema::hasTable('sistema_menu')) {
            return;
        }
        $idBolsa = DB::table('sistema_modulo')->where('nombre', 'Bolsa de trabajo')->value('id_modulo');
        if ($idBolsa) {
            DB::table('sistema_modulo')->where('id_modulo', $idBolsa)->update(['Activo' => $activo, 'updated_at' => now()]);
            DB::table('sistema_menu')->where('id_modulo', $idBolsa)->update(['Activo' => $activo, 'updated_at' => now()]);
        }
        // "Sitio web → Bolsa de trabajo (página)"
        DB::table('sistema_menu')->where('url', '/sitio-web/bolsa-trabajo')->update(['Activo' => $activo, 'updated_at' => now()]);
    }
};
