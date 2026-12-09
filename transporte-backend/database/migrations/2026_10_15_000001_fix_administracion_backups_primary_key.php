<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() !== 'mysql' || !Schema::hasTable('administracion_backups')) {
            return;
        }

        // Algunas bases importadas perdieron la clave primaria y el autoincremento.
        $column = DB::selectOne("SHOW COLUMNS FROM `administracion_backups` WHERE Field = 'id_backup'");
        if (!$column) {
            throw new RuntimeException('La tabla administracion_backups no tiene la columna id_backup.');
        }

        $primary = DB::select("SHOW INDEX FROM `administracion_backups` WHERE Key_name = 'PRIMARY'");
        if (!$primary) {
            $duplicates = DB::table('administracion_backups')
                ->select('id_backup')->groupBy('id_backup')->havingRaw('COUNT(*) > 1')->exists();
            if ($duplicates) {
                throw new RuntimeException('Hay IDs de backup duplicados; revise los registros antes de reparar la clave primaria.');
            }
            DB::statement('ALTER TABLE `administracion_backups` ADD PRIMARY KEY (`id_backup`)');
        } elseif (count($primary) !== 1 || $primary[0]->Column_name !== 'id_backup') {
            throw new RuntimeException('La clave primaria de administracion_backups no corresponde a id_backup.');
        }

        if (!str_contains(strtolower($column->Extra), 'auto_increment')) {
            DB::statement('ALTER TABLE `administracion_backups` MODIFY `id_backup` INT UNSIGNED NOT NULL AUTO_INCREMENT');
        }
    }

    public function down(): void
    {
        // No quitar la clave: es necesaria para registrar y gestionar los backups.
    }
};
