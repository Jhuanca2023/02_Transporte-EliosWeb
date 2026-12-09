<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Transportes Elio — menú del admin para el editor canvas y la bolsa de trabajo.
 *
 *  · Página "comun" (encabezado, menú móvil, pie y WhatsApp) en web_pagina.
 *  · Módulo "Sitio web": Inicio, Nosotros, Servicios, Contacto, Bolsa de trabajo.
 *  · Módulo "Bolsa de trabajo": Convocatorias, Postulaciones.
 *  · Módulos heredados del motor anterior (tienda, footer, galería, WhatsApp, etc.)
 *    pasan a Activo='N' con respaldo en sistema_modulo_elio_respaldo. No se borra nada.
 *  · Convocatorias de ejemplo de template/assets/data/puestos.js (es_ejemplo='S').
 *
 * Idempotente. down() revierte.
 */
return new class extends Migration
{
    private const MODULOS_VIEJOS = [63, 80, 82, 83, 92, 93, 94, 95];

    private const PAGINAS = [
        ['Inicio', '/sitio-web/inicio', 'home'],
        ['Nosotros', '/sitio-web/nosotros', 'groups'],
        ['Servicios', '/sitio-web/servicios', 'local_shipping'],
        ['Contacto', '/sitio-web/contacto', 'call'],
        ['Bolsa de trabajo (página)', '/sitio-web/bolsa-trabajo', 'badge'],
    ];

    public function up(): void
    {
        if (! Schema::hasTable('sistema_modulo') || ! Schema::hasTable('sistema_menu')) {
            return;
        }

        // Página común
        if (Schema::hasTable('web_pagina') && ! DB::table('web_pagina')->where('slug', 'comun')->exists()) {
            DB::table('web_pagina')->insert([
                'slug' => 'comun', 'nombre' => 'Encabezado y pie', 'ruta' => '', 'en_menu' => 0,
                'orden_menu' => 99, 'Activo' => 'S', 'created_at' => now(), 'updated_at' => now(),
            ]);
        }

        // Respaldo de módulos viejos
        if (! Schema::hasTable('sistema_modulo_elio_respaldo')) {
            Schema::create('sistema_modulo_elio_respaldo', function (Blueprint $t) {
                $t->unsignedBigInteger('id_modulo')->primary();
                $t->string('activo_anterior', 1);
                $t->timestamp('created_at')->nullable();
            });
        }
        foreach (DB::table('sistema_modulo')->whereIn('id_modulo', self::MODULOS_VIEJOS)->get() as $m) {
            DB::table('sistema_modulo_elio_respaldo')->insertOrIgnore([
                'id_modulo' => $m->id_modulo, 'activo_anterior' => $m->Activo, 'created_at' => now(),
            ]);
        }

        // "Plantillas de correo" colgaba de "Tienda Virtual": pasa a Administración
        DB::table('sistema_menu')->where('url', '/plantillas-correo/index')->where('id_modulo', 95)
            ->update(['id_modulo' => 69, 'updated_at' => now()]);

        DB::table('sistema_modulo')->whereIn('id_modulo', self::MODULOS_VIEJOS)->update(['Activo' => 'N', 'updated_at' => now()]);

        // Módulos nuevos
        $idSitio = $this->modulo('Sitio web', 'language', '5');
        $idBolsa = $this->modulo('Bolsa de trabajo', 'work', '6');

        $menus = [];
        foreach (self::PAGINAS as $i => [$nombre, $url, $icon]) {
            $menus[] = $this->menu($idSitio, $nombre, $url, $i, $icon);
        }
        $menus[] = $this->menu($idBolsa, 'Convocatorias', '/bolsa/convocatorias', 0, 'campaign');
        $menus[] = $this->menu($idBolsa, 'Postulaciones', '/bolsa/postulaciones', 1, 'assignment_ind');

        // Permisos: los roles que administran el sistema ven los módulos nuevos
        $roles = DB::table('seguridad_roles_modulo')->where('id_modulo', 69)->pluck('id_roles')->unique();
        foreach ($roles as $rol) {
            foreach ([$idSitio, $idBolsa] as $mod) {
                DB::table('seguridad_roles_modulo')->insertOrIgnore([
                    'id_roles' => $rol, 'id_modulo' => $mod, 'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            foreach ($menus as $menu) {
                if (! DB::table('seguridad_roles_menu')->where('id_roles', $rol)->where('id_menu', $menu)->exists()) {
                    DB::table('seguridad_roles_menu')->insert(['id_roles' => $rol, 'id_menu' => $menu]);
                }
            }
        }

        // Convocatorias de ejemplo (mismo contenido que template/assets/data/puestos.js)
        if (Schema::hasTable('web_convocatoria') && ! DB::table('web_convocatoria')->exists()) {
            $ejemplos = [
                ['conductor-cisterna', 'Conductor de cisterna de combustible', 'Operaciones', 'Arequipa', 'Tiempo completo',
                    'Conducción de unidades de transporte de hidrocarburos en rutas de costa y sierra.',
                    ['Licencia de conducir A-IIIc', 'Capacitación en materiales peligrosos (Hazmat)', 'Disponibilidad para viajar']],
                ['mecanico-automotriz', 'Mecánico automotriz de vehículos pesados', 'Mantenimiento', 'Arequipa', 'Tiempo completo',
                    'Mantenimiento preventivo y correctivo de tractos y semirremolques en el taller de la planta.',
                    ['Formación técnica en mecánica automotriz', 'Experiencia en vehículos pesados']],
                ['asistente-hsec', 'Asistente HSEC', 'HSEC', 'Lima', 'Tiempo completo',
                    'Apoyo en la gestión de seguridad, salud ocupacional, medio ambiente y comunidades.',
                    ['Formación en seguridad industrial o afines', 'Conocimiento de normas ISO 45001 e ISO 14001']],
            ];
            foreach ($ejemplos as $i => [$slug, $titulo, $area, $ciudad, $modalidad, $resumen, $req]) {
                DB::table('web_convocatoria')->insert([
                    'slug' => $slug, 'titulo' => $titulo, 'area' => $area, 'ciudad' => $ciudad, 'modalidad' => $modalidad,
                    'publicado' => '2026-12-01', 'cierre' => null, 'resumen' => $resumen,
                    'requisitos' => json_encode($req, JSON_UNESCAPED_UNICODE), 'es_ejemplo' => 'S',
                    'orden' => $i, 'visible' => 'S', 'Activo' => 'S', 'created_at' => now(), 'updated_at' => now(),
                ]);
            }
        }
    }

    private function modulo(string $nombre, string $icon, string $orden): int
    {
        $id = DB::table('sistema_modulo')->where('nombre', $nombre)->value('id_modulo');
        if ($id) {
            DB::table('sistema_modulo')->where('id_modulo', $id)->update(['Activo' => 'S', 'updated_at' => now()]);

            return (int) $id;
        }

        return (int) DB::table('sistema_modulo')->insertGetId([
            'nombre' => $nombre, 'url' => null, 'Activo' => 'S', 'Icon' => $icon, 'Nivel' => '1', 'Orden' => $orden,
            'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    private function menu(int $idModulo, string $nombre, string $url, int $orden, string $icon): int
    {
        $id = DB::table('sistema_menu')->where('url', $url)->where('id_modulo', $idModulo)->value('id_menu');
        if ($id) {
            DB::table('sistema_menu')->where('id_menu', $id)->update(['Activo' => 'S', 'nombre' => $nombre, 'updated_at' => now()]);

            return (int) $id;
        }

        return (int) DB::table('sistema_menu')->insertGetId([
            'id_modulo' => $idModulo, 'id_menu_padre' => null, 'nombre' => $nombre, 'url' => $url,
            'Activo' => 'S', 'orden' => $orden, 'Icon' => $icon, 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        if (Schema::hasTable('sistema_modulo_elio_respaldo')) {
            foreach (DB::table('sistema_modulo_elio_respaldo')->get() as $r) {
                DB::table('sistema_modulo')->where('id_modulo', $r->id_modulo)->update(['Activo' => $r->activo_anterior, 'updated_at' => now()]);
            }
        }
        $ids = DB::table('sistema_modulo')->whereIn('nombre', ['Sitio web', 'Bolsa de trabajo'])->pluck('id_modulo');
        DB::table('sistema_menu')->whereIn('id_modulo', $ids)->update(['Activo' => 'N', 'updated_at' => now()]);
        DB::table('sistema_modulo')->whereIn('id_modulo', $ids)->update(['Activo' => 'N', 'updated_at' => now()]);
        DB::table('web_convocatoria')->where('es_ejemplo', 'S')->update(['Activo' => 'N', 'updated_at' => now()]);
    }
};
