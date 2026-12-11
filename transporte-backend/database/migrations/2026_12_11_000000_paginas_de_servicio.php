<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Una página por servicio (/servicios/transporte-de-combustibles, /servicios/carga-general,
 * /servicios/camioneta-de-escolta) y su entrada en el menú «Sitio web» del panel.
 *
 * En una instalación nueva estas filas llegan con el seeder (database/seeders/data/elio_base.json);
 * aquí solo se agregan a una base que ya está en uso, sin tocar lo que haya.
 */
return new class extends Migration
{
    private const PAGINAS = [
        ['servicio-combustibles', 'Servicio: Combustibles líquidos', '/servicios/transporte-de-combustibles',
            'Transporte de combustibles líquidos | Transportes Elio',
            'Transporte terrestre de combustibles líquidos con unidades certificadas por OSINERGMIN, DREM y MTC, conductores con formación Hazmat y monitoreo GPS.'],
        ['servicio-carga', 'Servicio: Carga en general', '/servicios/carga-general',
            'Transporte de carga en general | Transportes Elio',
            'Transporte de carga en general por carretera en el Perú, con análisis de riesgos por ruta (IPERC), procedimientos de carga y descarga y monitoreo GPS.'],
        ['servicio-escolta', 'Servicio: Camioneta de escolta', '/servicios/camioneta-de-escolta',
            'Camioneta de escolta en carretera | Transportes Elio',
            'Camioneta de escolta para acompañar unidades de transporte en carretera: apoyo a la operación en convoy y a la seguridad vial en todo el recorrido.'],
    ];

    /** id_menu => [slug, nombre, icono, orden] */
    private const MENUS = [
        261 => ['servicio-combustibles', 'Servicio · Combustibles', 'local_gas_station', 3],
        262 => ['servicio-carga', 'Servicio · Carga general', 'inventory_2', 4],
        263 => ['servicio-escolta', 'Servicio · Escolta', 'directions_car', 5],
    ];

    /** Orden del menú «Sitio web» con las páginas nuevas debajo de Servicios */
    private const ORDEN = [252 => 0, 253 => 1, 254 => 2, 255 => 6, 256 => 7, 259 => 8, 260 => 9];

    public function up(): void
    {
        $ahora = now();

        if (DB::table('web_pagina')->exists()) {
            foreach (self::PAGINAS as [$slug, $nombre, $ruta, $titulo, $descripcion]) {
                if (! DB::table('web_pagina')->where('slug', $slug)->exists()) {
                    DB::table('web_pagina')->insert([
                        'slug' => $slug, 'nombre' => $nombre, 'ruta' => $ruta, 'en_menu' => 0, 'orden_menu' => 3, // junto a Servicios
                        'titulo_seo' => $titulo, 'descripcion_seo' => $descripcion, 'og_imagen' => null,
                        'Activo' => 'S', 'created_at' => $ahora, 'updated_at' => $ahora,
                    ]);
                }
            }
        }

        // Menú del panel: solo si ya existe el módulo «Sitio web» (id_modulo 97)
        if (! DB::table('sistema_menu')->where('id_menu', 254)->where('id_modulo', 97)->exists()) {
            return;
        }
        $roles = DB::table('seguridad_roles_menu')->where('id_menu', 254)->pluck('id_roles');
        foreach (self::MENUS as $id => [$slug, $nombre, $icono, $orden]) {
            if (! DB::table('sistema_menu')->where('id_menu', $id)->exists()) {
                DB::table('sistema_menu')->insert([
                    'id_menu' => $id, 'id_modulo' => 97, 'id_menu_padre' => null, 'nombre' => $nombre,
                    'url' => '/sitio-web/' . $slug, 'Activo' => 'S', 'orden' => $orden, 'orden_sidebar' => null,
                    'Icon' => $icono, 'created_at' => $ahora, 'updated_at' => $ahora,
                ]);
            }
            foreach ($roles as $rol) {
                DB::table('seguridad_roles_menu')->insertOrIgnore(['id_roles' => $rol, 'id_menu' => $id]);
            }
        }
        foreach (self::ORDEN as $id => $orden) {
            DB::table('sistema_menu')->where('id_menu', $id)->where('id_modulo', 97)->update(['orden' => $orden]);
        }
    }

    public function down(): void
    {
        $ids = array_keys(self::MENUS);
        DB::table('seguridad_roles_menu')->whereIn('id_menu', $ids)->delete();
        DB::table('sistema_menu')->whereIn('id_menu', $ids)->delete();
        foreach (self::ORDEN as $id => $orden) {
            $antes = [255 => 3, 256 => 4, 259 => 5, 260 => 6][$id] ?? null;
            if ($antes !== null) {
                DB::table('sistema_menu')->where('id_menu', $id)->update(['orden' => $antes]);
            }
        }
        $paginas = DB::table('web_pagina')->whereIn('slug', array_column(self::PAGINAS, 0))->pluck('id_pagina');
        DB::table('web_seccion')->whereIn('id_pagina', $paginas)->delete();
        DB::table('web_pagina')->whereIn('id_pagina', $paginas)->delete();
    }
};
