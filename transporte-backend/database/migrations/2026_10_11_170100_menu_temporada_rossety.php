<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Menú del admin: «Temporada» (sección principal de la home) dentro de Tienda Virtual. */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('sistema_menu') || ! Schema::hasTable('sistema_modulo')) {
            return;
        }
        $idModulo = DB::table('sistema_modulo')->where('nombre', 'Tienda Virtual')->value('id_modulo');
        if (! $idModulo) {
            return;
        }
        $url = '/temporada/index';
        $exists = DB::table('sistema_menu')->where('url', $url)->first();
        if ($exists) {
            $idMenu = (int) $exists->id_menu;
            DB::table('sistema_menu')->where('id_menu', $idMenu)->update(['Activo' => 'S', 'nombre' => 'Temporada', 'id_modulo' => $idModulo, 'updated_at' => now()]);
        } else {
            // Justo después de «Hero home» / «Más pedidos» si existen
            $orden = (int) DB::table('sistema_menu')->where('id_modulo', $idModulo)->where('url', '/producto-destacado/index')->value('orden');
            if ($orden > 0) {
                DB::table('sistema_menu')->where('id_modulo', $idModulo)->where('orden', '>', $orden)->increment('orden');
                $orden++;
            } else {
                $orden = (int) DB::table('sistema_menu')->where('id_modulo', $idModulo)->max('orden') + 1;
            }
            $idMenu = (int) DB::table('sistema_menu')->insertGetId([
                'nombre' => 'Temporada', 'url' => $url, 'Activo' => 'S', 'id_modulo' => $idModulo,
                'Icon' => 'wb_sunny', 'orden' => $orden, 'created_at' => now(), 'updated_at' => now(),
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
        if (Schema::hasTable('sistema_menu')) {
            DB::table('sistema_menu')->where('url', '/temporada/index')->delete();
        }
    }
};
