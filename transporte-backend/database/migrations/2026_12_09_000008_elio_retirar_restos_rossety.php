<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Retira lo que quedaba de Rossety (tienda anterior) sin borrar nada:
 *  - Plantilla de correo (rs_email_templates.config) → marca Transportes Elio.
 *    Teléfono, correo y dirección quedan vacíos: se completan con datos reales desde el panel.
 * No recorre todas las tablas ni cambia datos de negocio o nombres internos.
 * down() restaura la configuración anterior de correo.
 */
return new class extends Migration
{
    private const PATRON = 'rossety|valento';

    public function up(): void
    {
        if (!Schema::hasTable('elio_respaldo_rossety')) {
            Schema::create('elio_respaldo_rossety', function (Blueprint $t) {
                $t->id();
                $t->string('tabla', 80);
                $t->string('pk', 80);
                $t->string('valor_pk', 80);
                $t->string('campo', 80);
                $t->longText('valor_anterior')->nullable();
                $t->timestamps();
            });
        }

        if (Schema::hasTable('rs_email_templates')) {
            foreach (DB::table('rs_email_templates')->get() as $r) {
                $cfg = json_decode((string) $r->config, true);
                if (!is_array($cfg) || !preg_match('/' . self::PATRON . '/i', (string) $r->config)) continue;

                DB::table('elio_respaldo_rossety')->insert([
                    'tabla' => 'rs_email_templates', 'pk' => 'id', 'valor_pk' => (string) $r->id, 'campo' => 'config',
                    'valor_anterior' => $r->config, 'created_at' => now(), 'updated_at' => now(),
                ]);

                $fijos = [
                    'empresa' => 'Transportes Elio', 'telefono' => '', 'correo' => '', 'direccion' => '',
                    'logo_path' => 'assets/images/brand/elio-logo-oficial-color.png', 'banner_path' => null,
                    'despedida' => 'Atentamente, el equipo de Transportes Elio.',
                    'nota' => 'Este correo fue generado por el sitio web de Transportes Elio.',
                    'fondo' => '#f6f7f8', 'cabecera' => '#ffffff', 'pie' => '#0062a0',
                ];
                $limpiar = function ($v, $k = null) use (&$limpiar, $fijos) {
                    if (is_array($v)) {
                        foreach ($v as $kk => $vv) $v[$kk] = $limpiar($vv, $kk);
                        return $v;
                    }
                    if (is_string($k) && array_key_exists($k, $fijos)) return $fijos[$k];
                    if (!is_string($v)) return $v;
                    if (preg_match('/@\S*(rossety|valento)/i', $v)) return '';
                    return preg_replace(['/Detalles Rossety/i', '/Rossety|Valento/i'], ['Transportes Elio', 'Transportes Elio'], $v);
                };
                // Solo las claves de primer nivel con datos de marca toman valores fijos
                foreach ($fijos as $k => $v) if (array_key_exists($k, $cfg)) $cfg[$k] = $v;
                foreach ($cfg as $k => $v) if (!array_key_exists($k, $fijos)) $cfg[$k] = $limpiar($v);

                DB::table('rs_email_templates')->where('id', $r->id)->update([
                    'config' => json_encode($cfg, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), 'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        if (!Schema::hasTable('elio_respaldo_rossety')) return;
        foreach (DB::table('elio_respaldo_rossety')->orderByDesc('id')->get() as $b) {
            DB::table($b->tabla)->where($b->pk, $b->valor_pk)->update([$b->campo => $b->valor_anterior]);
        }
        Schema::drop('elio_respaldo_rossety');
    }
};
