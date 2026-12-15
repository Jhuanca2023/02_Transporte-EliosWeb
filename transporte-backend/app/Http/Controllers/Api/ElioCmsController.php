<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\ElioCms;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;

/**
 * Editor tipo canvas del sitio de Transportes Elio.
 * Los cambios se guardan como borrador (web_seccion.contenido_borrador)
 * y pasan a la web al publicar (web_seccion.contenido).
 */
class ElioCmsController extends Controller
{
    private const SLUGS = ['inicio', 'nosotros', 'servicios', 'servicio-combustibles', 'servicio-carga', 'servicio-escolta', 'venta-unidades', 'contacto', 'bolsa-trabajo', ElioCms::COMUN];

    private function ok($result = null, string $message = 'OK')
    {
        return response()->json(['success' => true, 'message' => $message, 'result' => $result]);
    }

    private function fail(string $message, int $status = 422)
    {
        return response()->json(['success' => false, 'message' => $message, 'result' => null], $status);
    }

    private function idPagina(string $slug): int
    {
        abort_unless(in_array($slug, self::SLUGS, true), 404);
        $id = DB::table('web_pagina')->where('slug', $slug)->value('id_pagina');
        if (! $id && $slug === ElioCms::COMUN) {
            $id = DB::table('web_pagina')->insertGetId([
                'slug' => ElioCms::COMUN, 'nombre' => 'Encabezado y pie', 'ruta' => '', 'en_menu' => 0,
                'orden_menu' => 99, 'Activo' => 'S', 'created_at' => now(), 'updated_at' => now(),
            ]);
        }
        abort_unless($id, 404);

        return (int) $id;
    }

    private function pendientes(?int $idPagina = null): int
    {
        return DB::table('web_seccion')
            ->when($idPagina, fn ($q) => $q->where('id_pagina', $idPagina))
            ->where('Activo', 'S')
            ->whereNotNull('contenido_borrador')
            ->where(fn ($q) => $q->whereNull('contenido')->orWhereColumn('contenido_borrador', '<>', 'contenido'))
            ->count();
    }

    /** GET /elio-cms/paginas */
    public function paginas()
    {
        $this->idPagina(ElioCms::COMUN);
        $slugs = config('elio.bolsa_activa') ? self::SLUGS : array_values(array_diff(self::SLUGS, ['bolsa-trabajo']));
        $paginas = DB::table('web_pagina')->whereIn('slug', $slugs)->orderBy('orden_menu')->orderBy('id_pagina')->get()
            ->map(fn ($p) => [
                'slug' => $p->slug, 'nombre' => $p->nombre, 'ruta' => $p->ruta,
                'titulo_seo' => $p->titulo_seo, 'descripcion_seo' => $p->descripcion_seo,
                'pendientes' => $this->pendientes((int) $p->id_pagina),
            ]);

        return $this->ok(['paginas' => $paginas, 'pendientes' => $this->pendientes()]);
    }

    /** GET /elio-cms/pagina/{slug}: borrador de la página y de los bloques comunes + URL de vista previa firmada */
    public function pagina(string $slug)
    {
        abort_if($slug === ElioCms::COMUN, 404);
        $idPagina = $this->idPagina($slug);
        $pagina = DB::table('web_pagina')->where('id_pagina', $idPagina)->first();
        $this->idPagina(ElioCms::COMUN);
        $cms = new ElioCms();

        return $this->ok([
            'slug'        => $slug,
            'contenido'   => (object) $cms->documento($slug, true),
            'comun'       => (object) $cms->documento(ElioCms::COMUN, true),
            'preview_url' => URL::temporarySignedRoute('elio.preview', now()->addHours(8), ['slug' => $slug]),
            'web_url'     => url(ElioCms::ruta($slug)),
            'titulo_seo'  => $pagina->titulo_seo ?? '',
            'descripcion_seo' => $pagina->descripcion_seo ?? '',
            'og_imagen'   => $pagina->og_imagen ?? '',
            // Para la vista previa de Google: URL pública real y lo que usa la web si los campos quedan vacíos
            'url_publica' => ElioCms::abs(ElioCms::ruta($slug)),
            'seo_plantilla' => ElioCms::seoPlantilla($slug),
            'pendientes'  => $this->pendientes(),
        ]);
    }

    /** POST /elio-cms/pagina/{slug}/guardar  { contenido: {...}, comun: {...}, etiquetas: {sec: nombre} } */
    public function guardar(Request $request, string $slug)
    {
        abort_if($slug === ElioCms::COMUN, 404);
        $request->validate([
            'contenido' => 'nullable|array',
            'comun'     => 'nullable|array',
            'etiquetas' => 'nullable|array',
        ]);
        if (strlen((string) $request->getContent()) > 2_000_000) {
            return $this->fail('El contenido es demasiado grande.');
        }
        $etiquetas = (array) $request->input('etiquetas', []);

        DB::transaction(function () use ($request, $slug, $etiquetas) {
            foreach ([$slug => (array) $request->input('contenido', []), ElioCms::COMUN => (array) $request->input('comun', [])] as $pag => $doc) {
                $idPagina = $this->idPagina($pag);
                foreach ($doc as $sec => $c) {
                    if (! is_string($sec) || ! preg_match('/^[a-z0-9-]{1,60}$/', $sec) || ! is_array($c)) {
                        continue;
                    }
                    $json = json_encode($this->limpiar($c), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
                    $fila = DB::table('web_seccion')->where('id_pagina', $idPagina)->where('tipo', $sec)->first();
                    if ($fila) {
                        if ($fila->contenido_borrador !== $json || $fila->Activo !== 'S') {
                            DB::table('web_seccion')->where('id_seccion', $fila->id_seccion)->update([
                                'contenido_borrador' => $json, 'Activo' => 'S', 'updated_at' => now(),
                                'nombre_admin' => mb_substr((string) ($etiquetas[$sec] ?? $fila->nombre_admin), 0, 120),
                            ]);
                        }
                    } else {
                        DB::table('web_seccion')->insert([
                            'id_pagina' => $idPagina, 'tipo' => $sec, 'ancla' => null,
                            'nombre_admin' => mb_substr((string) ($etiquetas[$sec] ?? $sec), 0, 120),
                            'orden' => (int) ($c['orden'] ?? 0), 'visible' => ($c['visible'] ?? true) ? 'S' : 'N',
                            'contenido' => null, 'contenido_borrador' => $json,
                            'Activo' => 'S', 'created_at' => now(), 'updated_at' => now(),
                        ]);
                    }
                }
            }
        });

        return $this->ok(['pendientes' => $this->pendientes()], 'Borrador guardado');
    }

    /** Normaliza el documento de una sección: solo tipos y claves esperados. */
    private function limpiar(array $c): array
    {
        $campos = function ($f) {
            $out = [];
            foreach ((array) $f as $k => $v) {
                if (! is_string($k) || ! preg_match('/^[a-z]+[0-9]+$/', $k)) {
                    continue;
                }
                if (is_string($v)) {
                    $out[$k] = mb_substr(strip_tags($v), 0, 4000);
                } elseif (is_array($v)) {
                    $out[$k] = [
                        'src' => mb_substr(strip_tags((string) ($v['src'] ?? '')), 0, 500),
                        'alt' => mb_substr(strip_tags((string) ($v['alt'] ?? '')), 0, 250),
                    ];
                }
            }

            return $out;
        };
        $out = [];
        if (array_key_exists('visible', $c)) {
            $out['visible'] = (bool) $c['visible'];
        }
        if (isset($c['orden']) && is_numeric($c['orden'])) {
            $out['orden'] = (int) $c['orden'];
        }
        if (! empty($c['fields'])) {
            $out['fields'] = $campos($c['fields']);
        }
        foreach ((array) ($c['lists'] ?? []) as $lk => $items) {
            if (! is_string($lk) || ! preg_match('/^lista[0-9]+$/', $lk) || ! is_array($items)) {
                continue;
            }
            $out['lists'][$lk] = array_values(array_map(fn ($it) => [
                'tpl'     => (int) ($it['tpl'] ?? 0),
                'visible' => ! array_key_exists('visible', (array) $it) || (bool) $it['visible'],
                'fields'  => (object) $campos($it['fields'] ?? []),
            ], array_filter(array_slice($items, 0, 60), 'is_array')));
        }

        return $out;
    }

    /** POST /elio-cms/publicar: pasa todos los borradores a la web */
    public function publicar()
    {
        $n = 0;
        DB::transaction(function () use (&$n) {
            $filas = DB::table('web_seccion')->where('Activo', 'S')->whereNotNull('contenido_borrador')->get();
            foreach ($filas as $f) {
                if ($f->contenido === $f->contenido_borrador) {
                    continue;
                }
                $c = json_decode($f->contenido_borrador, true) ?: [];
                DB::table('web_seccion')->where('id_seccion', $f->id_seccion)->update([
                    'contenido' => $f->contenido_borrador,
                    'visible' => ($c['visible'] ?? true) ? 'S' : 'N',
                    'orden' => (int) ($c['orden'] ?? $f->orden),
                    'publicado_at' => now(), 'updated_at' => now(),
                ]);
                $n++;
            }
        });
        ElioCms::limpiarCache();

        return $this->ok(['publicadas' => $n, 'pendientes' => 0], $n ? 'Cambios publicados en la web' : 'No había cambios por publicar');
    }

    /** POST /elio-cms/pagina/{slug}/descartar: vuelve el borrador de la página (y comunes) a lo publicado */
    public function descartar(string $slug)
    {
        foreach ([$this->idPagina($slug), $this->idPagina(ElioCms::COMUN)] as $id) {
            DB::table('web_seccion')->where('id_pagina', $id)->update(['contenido_borrador' => DB::raw('contenido'), 'updated_at' => now()]);
        }

        return $this->ok(['pendientes' => $this->pendientes()], 'Cambios descartados');
    }

    /** POST /elio-cms/pagina/{slug}/seo */
    public function seo(Request $request, string $slug)
    {
        $id = $this->idPagina($slug);
        $data = $request->validate([
            'titulo_seo'      => 'nullable|string|max:70',
            'descripcion_seo' => 'nullable|string|max:170',
            'og_imagen'       => 'nullable|string|max:500',
        ]);
        DB::table('web_pagina')->where('id_pagina', $id)->update($data + ['updated_at' => now()]);
        ElioCms::limpiarCache();

        return $this->ok($data, 'Datos para buscadores guardados');
    }

    /** GET /elio-cms/whatsapp: número y mensaje del botón flotante */
    public function whatsapp()
    {
        return $this->ok($this->datosWhatsapp());
    }

    private function datosWhatsapp(): array
    {
        $e = DB::table('web_empresa')->first();

        return [
            'numero'  => (string) ($e->whatsapp ?? ''),
            'mensaje' => (string) ($e->whatsapp_mensaje ?? ''),
            'visible' => ($e->whatsapp_visible ?? 'S') !== 'N',
            'enlace'  => ElioCms::enlaceWhatsapp(),
        ];
    }

    /** POST /elio-cms/whatsapp: se aplica a la web al guardar (no pasa por borrador) */
    public function guardarWhatsapp(Request $request)
    {
        $data = $request->validate([
            'numero'  => 'nullable|string|max:25',
            'mensaje' => 'nullable|string|max:255',
            'visible' => 'nullable|boolean',
        ]);
        $numero = trim((string) ($data['numero'] ?? ''));
        if ($numero !== '' && ElioCms::numeroWhatsapp($numero) === '') {
            return $this->fail('Escriba un número válido: 9 dígitos de celular (ej.: 987 654 321) o con código de país (ej.: +51 987 654 321).');
        }
        $valores = [
            'whatsapp'         => $numero === '' ? null : ElioCms::numeroWhatsapp($numero),
            'whatsapp_mensaje' => trim((string) ($data['mensaje'] ?? '')) ?: null,
            'updated_at'       => now(),
        ];
        if ($request->has('visible')) {
            $valores['whatsapp_visible'] = $request->boolean('visible') ? 'S' : 'N';
        }
        $id = DB::table('web_empresa')->value('id_empresa');
        if ($id) {
            DB::table('web_empresa')->where('id_empresa', $id)->update($valores);
        } else {
            DB::table('web_empresa')->insert($valores + ['es_demo' => 'S', 'created_at' => now()]);
        }
        ElioCms::limpiarCache();

        return $this->ok($this->datosWhatsapp(), 'WhatsApp guardado. Ya se aplica en la web.');
    }

    /** POST /elio-cms/imagen (multipart: imagen) */
    public function imagen(Request $request)
    {
        $request->validate(['imagen' => 'required|file|mimes:jpg,jpeg,png,webp,gif|max:8192']);
        $file = $request->file('imagen');
        $nombre = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) ?: 'imagen';
        $ext = strtolower($file->getClientOriginalExtension() ?: 'jpg');
        $dir = 'imagenes/sitio/' . date('Y/m');
        $final = $nombre . '-' . Str::lower(Str::random(6)) . '.' . $ext;
        Storage::disk('public_imagenes')->putFileAs($dir, $file, $final);
        [$w, $h] = @getimagesize($file->getRealPath()) ?: [null, null];

        return $this->ok(['src' => $dir . '/' . $final, 'url' => url($dir . '/' . $final), 'width' => $w, 'height' => $h], 'Imagen subida');
    }

    /** Sube un PDF (políticas, certificados…) para usarlo como enlace del sitio. */
    public function documento(Request $request)
    {
        $request->validate(['documento' => 'required|file|mimes:pdf|mimetypes:application/pdf|max:20480']);
        $file = $request->file('documento');
        if (file_get_contents($file->getRealPath(), false, null, 0, 5) !== '%PDF-') {
            return $this->fail('El archivo no es un PDF válido.');
        }
        $nombre = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) ?: 'documento';
        $dir = 'documentos/sitio/' . date('Y/m');
        $final = $nombre . '-' . Str::lower(Str::random(6)) . '.pdf';
        Storage::disk('public_imagenes')->putFileAs($dir, $file, $final);

        return $this->ok(['href' => '/' . $dir . '/' . $final, 'url' => url($dir . '/' . $final), 'nombre' => $file->getClientOriginalName()], 'PDF subido');
    }
}
