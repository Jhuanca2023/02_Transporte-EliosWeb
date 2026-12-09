<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Preguntas frecuentes de la home (admin ▸ Preguntas frecuentes). Filas marcadas con badge_seccion = "rossety". */
class RossetyFaq
{
    public const SECCION = 'rossety';

    /** @return array{eyebrow: string, titulo: string, texto: string, items: array<int, array<string, mixed>>} */
    public static function seccion(bool $soloActivos = true): array
    {
        $out = ['eyebrow' => 'Resolvemos tus dudas', 'titulo' => 'Preguntas frecuentes', 'texto' => 'Todo lo que necesitas saber antes de hacer tu pedido.', 'items' => []];
        if (! Schema::hasTable('web_preguntas_frecuentes') || ! Schema::hasColumn('web_preguntas_frecuentes', 'seccion_eyebrow')) {
            return $out;
        }
        $rows = DB::table('web_preguntas_frecuentes')->where('badge_seccion', self::SECCION)->orderBy('orden')->orderBy('id_pregunta')->get();
        if ($f = $rows->first()) {
            foreach (['eyebrow' => 'seccion_eyebrow', 'titulo' => 'seccion_titulo', 'texto' => 'seccion_texto'] as $k => $col) {
                if (trim((string) $f->$col) !== '') {
                    $out[$k] = (string) $f->$col;
                }
            }
        }
        $out['items'] = $rows->when($soloActivos, fn ($c) => $c->where('Activo', 'S'))
            ->map(fn ($r) => ['id' => (int) $r->id_pregunta, 'pregunta' => (string) $r->pregunta, 'respuesta' => (string) $r->respuesta, 'activo' => $r->Activo])
            ->values()->all();

        return $out;
    }
}
