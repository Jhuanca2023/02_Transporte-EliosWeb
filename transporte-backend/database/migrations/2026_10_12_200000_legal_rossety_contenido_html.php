<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Los términos y la política pasan a ser un solo documento HTML (editor TinyMCE en el admin). */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('web_legal_rossety')) {
            return;
        }
        if (! Schema::hasColumn('web_legal_rossety', 'contenido')) {
            Schema::table('web_legal_rossety', function (Blueprint $table) {
                $table->longText('contenido')->nullable();
            });
        }
        foreach (DB::table('web_legal_rossety')->get() as $r) {
            if (trim((string) $r->contenido) !== '') {
                continue;
            }
            $html = '';
            if (trim((string) $r->intro) !== '') {
                $html .= '<p>'.e($r->intro).'</p>';
            }
            foreach ((array) json_decode((string) $r->secciones, true) as $i => $s) {
                $html .= '<h2>'.($i + 1).'. '.e($s['titulo'] ?? '').'</h2>';
                $items = [];
                $flush = function () use (&$items, &$html) {
                    if ($items) {
                        $html .= '<ul>'.implode('', array_map(fn ($x) => '<li>'.e($x).'</li>', $items)).'</ul>';
                        $items = [];
                    }
                };
                foreach (preg_split('/\R+/', trim((string) ($s['texto'] ?? ''))) as $linea) {
                    $linea = trim($linea);
                    if ($linea === '') {
                        continue;
                    }
                    if (str_starts_with($linea, '•')) {
                        $items[] = trim(ltrim($linea, '•'));
                    } else {
                        $flush();
                        $html .= '<p>'.e($linea).'</p>';
                    }
                }
                $flush();
            }
            DB::table('web_legal_rossety')->where('id_legal', $r->id_legal)->update(['contenido' => $html]);
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('web_legal_rossety', 'contenido')) {
            Schema::table('web_legal_rossety', function (Blueprint $table) {
                $table->dropColumn('contenido');
            });
        }
    }
};
