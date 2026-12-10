<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\ElioCms;
use Illuminate\Http\Request;
use App\Mail\ContactMessageMail;
use App\Models\WebContactoMensaje;
use App\Support\EmailTemplate;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Bolsa de trabajo (convocatorias y postulaciones) y formularios públicos
 * de Transportes Elio. Los CV se guardan fuera de public/ (storage/app/postulaciones)
 * y solo se descargan desde el admin autenticado.
 */
class ElioBolsaController extends Controller
{
    private function ok($result = null, string $message = 'OK')
    {
        return response()->json(['success' => true, 'message' => $message, 'result' => $result]);
    }

    /* ---------------------------------------------------------------
     | Convocatorias (admin)
     * ------------------------------------------------------------- */

    public function convocatorias()
    {
        $conteo = DB::table('web_postulacion')->select('id_convocatoria', DB::raw('COUNT(*) as n'))
            ->groupBy('id_convocatoria')->pluck('n', 'id_convocatoria');
        $hoy = now()->toDateString();

        $lista = DB::table('web_convocatoria')->where('Activo', 'S')
            ->orderBy('orden')->orderByDesc('publicado')->orderByDesc('id_convocatoria')->get()
            ->map(function ($c) use ($conteo, $hoy) {
                $c->requisitos = array_values((array) json_decode($c->requisitos ?: '[]', true));
                $c->postulaciones = (int) ($conteo[$c->id_convocatoria] ?? 0);
                $c->estado_web = $c->visible !== 'S' ? 'oculta' : (($c->cierre && $c->cierre < $hoy) ? 'cerrada' : 'publicada');

                return $c;
            });

        return $this->ok($lista);
    }

    public function guardarConvocatoria(Request $request)
    {
        $d = $request->validate([
            'id_convocatoria' => 'nullable|integer|exists:web_convocatoria,id_convocatoria',
            'titulo'          => 'required|string|min:3|max:150',
            'area'            => 'nullable|string|max:80',
            'ciudad'          => 'nullable|string|max:80',
            'modalidad'       => 'nullable|string|max:80',
            'publicado'       => 'nullable|date',
            'cierre'          => 'nullable|date|after_or_equal:publicado',
            'resumen'         => 'nullable|string|max:400',
            'requisitos'      => 'nullable|array|max:20',
            'requisitos.*'    => 'string|max:200',
            'es_ejemplo'      => 'nullable|in:S,N',
            'visible'         => 'nullable|in:S,N',
            'orden'           => 'nullable|integer|min:0|max:9999',
        ], [
            'titulo.required'          => 'Escriba el nombre del puesto.',
            'cierre.after_or_equal'    => 'La fecha de cierre no puede ser anterior a la de publicación.',
        ]);

        $fila = [
            'titulo'     => trim($d['titulo']),
            'area'       => $d['area'] ?? null,
            'ciudad'     => $d['ciudad'] ?? null,
            'modalidad'  => $d['modalidad'] ?? null,
            'publicado'  => $d['publicado'] ?? now()->toDateString(),
            'cierre'     => $d['cierre'] ?? null,
            'resumen'    => $d['resumen'] ?? null,
            'requisitos' => json_encode(array_values(array_filter(array_map('trim', $d['requisitos'] ?? []))), JSON_UNESCAPED_UNICODE),
            'es_ejemplo' => $d['es_ejemplo'] ?? 'N',
            'visible'    => $d['visible'] ?? 'S',
            'orden'      => $d['orden'] ?? 0,
            'updated_at' => now(),
        ];

        if (! empty($d['id_convocatoria'])) {
            DB::table('web_convocatoria')->where('id_convocatoria', $d['id_convocatoria'])->update($fila);
            $id = (int) $d['id_convocatoria'];
        } else {
            $base = Str::slug($fila['titulo']) ?: 'puesto';
            $slug = $base;
            $i = 2;
            while (DB::table('web_convocatoria')->where('slug', $slug)->exists()) {
                $slug = $base . '-' . $i++;
            }
            $id = DB::table('web_convocatoria')->insertGetId($fila + ['slug' => $slug, 'Activo' => 'S', 'created_at' => now()]);
        }
        ElioCms::limpiarCache();

        return $this->ok(['id_convocatoria' => $id], 'Convocatoria guardada');
    }

    public function eliminarConvocatoria(Request $request)
    {
        $request->validate(['id_convocatoria' => 'required|integer']);
        DB::table('web_convocatoria')->where('id_convocatoria', $request->id_convocatoria)->update(['Activo' => 'N', 'updated_at' => now()]);
        ElioCms::limpiarCache();

        return $this->ok(null, 'Convocatoria eliminada');
    }

    /* ---------------------------------------------------------------
     | Postulaciones (admin)
     * ------------------------------------------------------------- */

    public function postulaciones(Request $request)
    {
        $q = DB::table('web_postulacion as p')
            ->leftJoin('web_convocatoria as c', 'c.id_convocatoria', '=', 'p.id_convocatoria')
            ->select('p.id_postulacion', 'p.id_convocatoria', 'p.puesto', 'p.nombre', 'p.dni', 'p.correo', 'p.telefono', 'p.ciudad',
                'p.licencia', 'p.experiencia', 'p.mensaje', 'p.cv_nombre_original', 'p.cv_tamano', 'p.estado', 'p.nota_interna',
                'p.created_at', 'c.titulo as convocatoria')
            ->orderByDesc('p.id_postulacion');
        if ($request->filled('id_convocatoria')) {
            $request->id_convocatoria === 'espontanea'
                ? $q->whereNull('p.id_convocatoria')
                : $q->where('p.id_convocatoria', (int) $request->id_convocatoria);
        }
        if ($request->filled('estado')) {
            $q->where('p.estado', $request->estado);
        }

        return $this->ok($q->limit(1000)->get());
    }

    public function estadoPostulacion(Request $request)
    {
        $d = $request->validate([
            'id_postulacion' => 'required|integer|exists:web_postulacion,id_postulacion',
            'estado'         => 'required|in:nuevo,revisado,entrevista,descartado,contratado',
            'nota_interna'   => 'nullable|string|max:2000',
        ]);
        DB::table('web_postulacion')->where('id_postulacion', $d['id_postulacion'])
            ->update(['estado' => $d['estado'], 'nota_interna' => $d['nota_interna'] ?? null, 'updated_at' => now()]);

        return $this->ok(null, 'Postulación actualizada');
    }

    public function descargarCv(int $id)
    {
        $p = DB::table('web_postulacion')->where('id_postulacion', $id)->first();
        abort_unless($p && $p->cv_ruta && Storage::disk('local')->exists($p->cv_ruta), 404);

        return Storage::disk('local')->download($p->cv_ruta, $p->cv_nombre_original ?: basename($p->cv_ruta));
    }

    /* ---------------------------------------------------------------
     | Formularios públicos
     * ------------------------------------------------------------- */

    /** POST /api/web/cotizacion — form#form-contacto de contacto.html */
    public function cotizacion(Request $request)
    {
        if (filled($request->input('web'))) {
            return $this->ok(null, 'Mensaje recibido'); // honeypot
        }
        $d = $request->validate([
            'nombre'   => 'required|string|min:3|max:120',
            'correo'   => 'required|email|max:160',
            'empresa'  => 'nullable|string|max:120',
            'telefono' => 'required|string|max:20',
            'tipo'     => 'required|string|max:80',
            'mensaje'  => 'required|string|min:15|max:1500',
            'acepto'   => 'accepted',
        ]);
        $id = DB::table('web_contacto_mensaje')->insertGetId([
            'nombre'            => strip_tags($d['nombre']),
            'email'             => $d['correo'],
            'empresa'           => isset($d['empresa']) ? strip_tags($d['empresa']) : null,
            'telefono'          => strip_tags($d['telefono']),
            'tipo_servicio'     => strip_tags($d['tipo']),
            'asunto'            => 'Solicitud de cotización',
            'mensaje'           => strip_tags($d['mensaje']),
            'fecha_mensaje'     => now()->toDateString(),
            'acepto_privacidad' => 'S',
            'origen'            => 'web-contacto',
            'estado'            => 'nuevo',
            'email_enviado'     => 'N',
            'ip'                => $request->ip(),
            'user_agent'        => mb_substr((string) $request->userAgent(), 0, 255),
            'created_at'        => now(),
            'updated_at'        => now(),
        ]);
        $this->avisarPorCorreo($id);

        return $this->ok(null, 'Mensaje recibido');
    }

    /**
     * Aviso por correo al equipo comercial (MAIL_CONTACT_TO o el correo del CMS).
     * Si el correo falla, el mensaje igual queda guardado y visible en el panel.
     */
    private function avisarPorCorreo(int $id): void
    {
        $destino = EmailTemplate::correoContacto();
        if ($destino === '') {
            Log::warning('Contacto web: no hay correo de destino configurado (MAIL_CONTACT_TO).', ['id' => $id]);

            return;
        }
        try {
            Mail::to($destino)->send(new ContactMessageMail(WebContactoMensaje::findOrFail($id)));
            DB::table('web_contacto_mensaje')->where('id', $id)->update(['email_enviado' => 'S']);
        } catch (\Throwable $e) {
            Log::error('Contacto web: no se pudo enviar el correo.', ['id' => $id, 'error' => $e->getMessage()]);
        }
    }

    /** POST /api/web/postulacion — form#form-postulacion de bolsa-trabajo.html (multipart) */
    public function postulacion(Request $request)
    {
        abort_unless(config('elio.bolsa_activa'), 404);
        if (filled($request->input('web'))) {
            return $this->ok(null, 'Postulación recibida');
        }
        $d = $request->validate([
            'puesto'      => 'required|string|max:150',
            'nombre'      => 'required|string|min:3|max:120',
            'dni'         => 'required|string|max:12',
            'correo'      => 'required|email|max:160',
            'telefono'    => 'required|string|max:20',
            'ciudad'      => 'required|string|max:80',
            'licencia'    => 'nullable|string|max:40',
            'experiencia' => 'required|string|max:40',
            'mensaje'     => 'nullable|string|max:800',
            'cv'          => 'required|file|mimes:pdf,doc,docx|max:5120',
            'acepto'      => 'accepted',
        ], [
            'cv.mimes' => 'El CV debe ser PDF, DOC o DOCX.',
            'cv.max'   => 'El CV no puede superar 5 MB.',
        ]);

        $conv = DB::table('web_convocatoria')->where('slug', $d['puesto'])->where('Activo', 'S')->first();
        $file = $request->file('cv');
        $ruta = $file->storeAs('postulaciones/' . date('Y/m'), Str::uuid() . '.' . strtolower($file->getClientOriginalExtension()), 'local');

        DB::table('web_postulacion')->insert([
            'id_convocatoria'    => $conv->id_convocatoria ?? null,
            'puesto'             => $conv->titulo ?? ($d['puesto'] === 'espontanea' ? 'Postulación espontánea' : strip_tags($d['puesto'])),
            'nombre'             => strip_tags($d['nombre']),
            'dni'                => strip_tags($d['dni']),
            'correo'             => $d['correo'],
            'telefono'           => strip_tags($d['telefono']),
            'ciudad'             => strip_tags($d['ciudad']),
            'licencia'           => isset($d['licencia']) ? strip_tags($d['licencia']) : null,
            'experiencia'        => strip_tags($d['experiencia']),
            'mensaje'            => isset($d['mensaje']) ? strip_tags($d['mensaje']) : null,
            'cv_ruta'            => $ruta,
            'cv_nombre_original' => mb_substr($file->getClientOriginalName(), 0, 255),
            'cv_tamano'          => $file->getSize(),
            'acepto_privacidad'  => 'S',
            'estado'             => 'nuevo',
            'email_enviado'      => 'N',
            'ip'                 => $request->ip(),
            'user_agent'         => mb_substr((string) $request->userAgent(), 0, 255),
            'created_at'         => now(),
            'updated_at'         => now(),
        ]);

        return $this->ok(null, 'Postulación recibida');
    }
}
