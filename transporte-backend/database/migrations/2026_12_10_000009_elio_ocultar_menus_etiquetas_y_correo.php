<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * - Oculta del menú "Etiquetas de menú" y "Backup DB" (Activo='N'; las pantallas no se borran).
 * - Desactiva las etiquetas de menú que no tienen relación con Transportes Elio
 *   (E-commerce, API REST, Productos, Catálogo, Demo…) y agrega "Sitio web" y "Bolsa de trabajo".
 * - Plantilla de correo: cabecera azul con logo blanco, banner con foto de la flota, pie oscuro.
 * Todo se respalda en elio_respaldo_varios y down() lo deja como estaba.
 */
return new class extends Migration
{
    private const MENUS = ['/administracion-etiquetas/index', '/backup/index'];

    private const ETIQUETAS_FUERA = [
        'marketing', 'conversion', 'hub-soluciones', 'ejemplares', 'desarrollo-web', 'diseno-ui', 'responsive',
        'e-commerce', 'galeria', 'slider', 'footer', 'header', 'preguntas-frecuentes', 'equipo', 'planes',
        'promociones', 'catalogo', 'productos', 'demo', 'sidebar', 'api-rest', 'multinivel', 'integraciones',
        'landing-page', 'tienda-virtual', 'portafolio', 'blog', 'metodologia', 'testimonios',
    ];

    private const ETIQUETAS_NUEVAS = [
        ['Sitio web', 'sitio-web', '#0062a0'],
        ['Bolsa de trabajo', 'bolsa-trabajo', '#4fae1f'],
    ];

    public function up(): void
    {
        if (! Schema::hasTable('elio_respaldo_varios')) {
            Schema::create('elio_respaldo_varios', function (Blueprint $t) {
                $t->id();
                $t->string('tabla', 80);
                $t->string('pk', 80);
                $t->string('valor_pk', 80);
                $t->string('campo', 80);
                $t->longText('valor_anterior')->nullable();
                $t->timestamps();
            });
        }
        $respaldar = function (string $tabla, string $pk, $id, string $campo, $valor) {
            DB::table('elio_respaldo_varios')->insert([
                'tabla' => $tabla, 'pk' => $pk, 'valor_pk' => (string) $id, 'campo' => $campo,
                'valor_anterior' => is_null($valor) ? null : (string) $valor, 'created_at' => now(), 'updated_at' => now(),
            ]);
        };

        foreach (DB::table('sistema_menu')->whereIn('url', self::MENUS)->where('Activo', 'S')->get() as $m) {
            $respaldar('sistema_menu', 'id_menu', $m->id_menu, 'Activo', 'S');
            DB::table('sistema_menu')->where('id_menu', $m->id_menu)->update(['Activo' => 'N']);
        }

        if (Schema::hasTable('administracion_etiquetas')) {
            foreach (DB::table('administracion_etiquetas')->whereIn('slug', self::ETIQUETAS_FUERA)->where('Activo', 'S')->get() as $e) {
                $respaldar('administracion_etiquetas', 'id_etiqueta', $e->id_etiqueta, 'Activo', 'S');
                DB::table('administracion_etiquetas')->where('id_etiqueta', $e->id_etiqueta)->update(['Activo' => 'N', 'updated_at' => now()]);
            }
            foreach (self::ETIQUETAS_NUEVAS as [$nombre, $slug, $color]) {
                if (! DB::table('administracion_etiquetas')->where('slug', $slug)->exists()) {
                    $id = (int) DB::table('administracion_etiquetas')->max('id_etiqueta') + 1;
                    DB::table('administracion_etiquetas')->insert([
                        'id_etiqueta' => $id,
                        'nombre' => $nombre, 'slug' => $slug, 'color' => $color, 'id_roles' => null,
                        'es_recomendada' => 'S', 'Activo' => 'S', 'created_at' => now(), 'updated_at' => now(),
                    ]);
                    $respaldar('administracion_etiquetas', 'id_etiqueta', $id, '__nueva', null);
                }
            }
        }

        if (Schema::hasTable('rs_email_templates') && ($fila = DB::table('rs_email_templates')->where('id', 1)->first())) {
            $respaldar('rs_email_templates', 'id', 1, 'config', $fila->config);
            $cfg = json_decode((string) $fila->config, true) ?: [];
            $cfg = array_replace($cfg, [
                'logo_path' => 'assets/images/brand/elio-logo-oficial-blanco.png',
                'logo_width' => 150, 'alineacion' => 'left', 'radio' => 10, 'ancho' => 640,
                'fondo' => '#eef2f6', 'cabecera' => '#0062a0', 'pie' => '#0d2c47', 'detalle' => '#4fae1f',
                'acento' => '#0062a0', 'texto' => '#1d2a36', 'texto_pie' => '#ffffff',
                'boton' => '#0062a0', 'texto_boton' => '#ffffff',
                'banner_activo' => true, 'banner_path' => 'assets/images/email/banner-cisternas-elio.jpg',
                'banner_titulo' => '', 'banner_texto' => '',
            ]);
            DB::table('rs_email_templates')->where('id', 1)->update([
                'config' => json_encode($cfg, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), 'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        if (! Schema::hasTable('elio_respaldo_varios')) {
            return;
        }
        foreach (DB::table('elio_respaldo_varios')->orderByDesc('id')->get() as $b) {
            if ($b->campo === '__nueva') {
                DB::table($b->tabla)->where($b->pk, $b->valor_pk)->delete();
            } else {
                DB::table($b->tabla)->where($b->pk, $b->valor_pk)->update([$b->campo => $b->valor_anterior]);
            }
        }
        Schema::drop('elio_respaldo_varios');
    }
};
