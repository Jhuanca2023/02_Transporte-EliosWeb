<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Páginas legales de Rossety (términos y política de privacidad): un documento HTML editable con TinyMCE en el admin. */
class RossetyLegal
{
    public const SLUGS = ['terminos' => '/terminos-condiciones', 'privacidad' => '/politica-privacidad'];

    /** @return array<string, mixed>|null */
    public static function get(string $slug): ?array
    {
        if (! isset(self::SLUGS[$slug]) || ! Schema::hasTable('web_legal_rossety')) {
            return null;
        }
        $r = DB::table('web_legal_rossety')->where('slug', $slug)->first();

        return $r ? self::fila($r) : null;
    }

    /** @return array<int, array<string, mixed>> */
    public static function todos(): array
    {
        if (! Schema::hasTable('web_legal_rossety')) {
            return [];
        }

        return DB::table('web_legal_rossety')->orderByDesc('slug')->get()->map(fn ($r) => self::fila($r))->all();
    }

    /** Quita scripts y atributos de eventos del HTML guardado desde el editor. */
    public static function limpiar(string $html): string
    {
        $html = preg_replace('#<\s*(script|style|iframe|object|embed)\b[^>]*>.*?<\s*/\s*\1\s*>#is', '', $html) ?? '';
        $html = preg_replace('#\son[a-z]+\s*=\s*("[^"]*"|\'[^\']*\'|[^\s>]+)#i', '', $html) ?? '';

        return preg_replace('#(href|src)\s*=\s*("|\')\s*javascript:[^"\']*\2#i', '$1=$2#$2', $html) ?? '';
    }

    private static function fila(object $r): array
    {
        return [
            'slug' => $r->slug, 'url' => self::SLUGS[$r->slug] ?? '/', 'titulo' => (string) $r->titulo, 'subtitulo' => (string) $r->subtitulo,
            'actualizado' => (string) $r->actualizado, 'activo' => $r->Activo, 'contenido' => (string) ($r->contenido ?? ''),
        ];
    }
}
