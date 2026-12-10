<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Transportes Elio — "Sitio web → Encabezado" y "Sitio web → Pie de página" en el menú lateral.
 * Abren el editor canvas directamente en ese bloque común (se comparte en todas las páginas).
 * Mismos permisos que "Sitio web → Inicio".
 */
return new class extends Migration
{
    private const MENUS = [
        ['Encabezado', '/sitio-web/encabezado', 'web_asset', 5],
        ['Pie de página', '/sitio-web/pie', 'vertical_align_bottom', 6],
    ];

    public function up(): void
    {
        if (! Schema::hasTable('sistema_menu')) {
            return;
        }
        $inicio = DB::table('sistema_menu')->where('url', '/sitio-web/inicio')->first();
        if (! $inicio) {
            return;
        }
        $roles = Schema::hasTable('seguridad_roles_menu')
            ? DB::table('seguridad_roles_menu')->where('id_menu', $inicio->id_menu)->pluck('id_roles')->unique()
            : collect();

        foreach (self::MENUS as [$nombre, $url, $icon, $orden]) {
            $id = DB::table('sistema_menu')->where('url', $url)->value('id_menu');
            if ($id) {
                DB::table('sistema_menu')->where('id_menu', $id)->update(['Activo' => 'S', 'nombre' => $nombre, 'updated_at' => now()]);
            } else {
                $id = DB::table('sistema_menu')->insertGetId([
                    'id_modulo' => $inicio->id_modulo, 'id_menu_padre' => null, 'nombre' => $nombre, 'url' => $url,
                    'Activo' => 'S', 'orden' => $orden, 'Icon' => $icon, 'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            foreach ($roles as $rol) {
                if (! DB::table('seguridad_roles_menu')->where('id_roles', $rol)->where('id_menu', $id)->exists()) {
                    DB::table('seguridad_roles_menu')->insert(['id_roles' => $rol, 'id_menu' => $id]);
                }
            }
        }
    }

    public function down(): void
    {
        if (! Schema::hasTable('sistema_menu')) {
            return;
        }
        $ids = DB::table('sistema_menu')->whereIn('url', array_column(self::MENUS, 1))->pluck('id_menu');
        if (Schema::hasTable('seguridad_roles_menu')) {
            DB::table('seguridad_roles_menu')->whereIn('id_menu', $ids)->delete();
        }
        DB::table('sistema_menu')->whereIn('id_menu', $ids)->delete();
    }
};
