<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Rules\DocumentoIdentidad;
use App\Support\AvisoContacto;
use App\Support\CmsImageStorage;
use App\Support\ElioCms;
use App\Support\ElioUnidades;
use App\Support\OptimizedMedia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Venta de unidades: unidades y categorías (panel) y la solicitud de
 * información que llega desde la web.
 */
class ElioUnidadesController extends Controller
{
    private function ok($result = null, string $message = 'OK')
    {
        return response()->json(['success' => true, 'message' => $message, 'result' => $result]);
    }

    private function fail(string $message)
    {
        return response()->json(['success' => false, 'message' => $message, 'result' => null], 422);
    }

    /* ---------------------------------------------------------------
     | Unidades (panel)
     * ------------------------------------------------------------- */

    /** GET /elio-unidades?page&per_page&q&id_categoria&estado&visible */
    public function listar(Request $request)
    {
        $d = $request->validate([
            'q'            => 'nullable|string|max:80',
            'id_categoria' => 'nullable|integer',
            'estado'       => ['nullable', Rule::in(array_keys(ElioUnidades::ESTADOS))],
            'visible'      => 'nullable|in:S,N',
            'page'         => 'nullable|integer|min:1',
            'per_page'     => 'nullable|integer|min:1|max:60',
        ]);

        $base = DB::table('web_unidad as u')
            ->leftJoin('web_unidad_categoria as c', 'c.id_categoria', '=', 'u.id_categoria')
            ->where('u.Activo', 'S');
        if (! empty($d['id_categoria'])) {
            $base->where('u.id_categoria', $d['id_categoria']);
        }
        if (! empty($d['visible'])) {
            $base->where('u.visible', $d['visible']);
        }
        ElioUnidades::buscar($base, trim((string) ($d['q'] ?? '')));

        // Totales por estado con los demás filtros aplicados (pestañas del listado)
        $conteo = (clone $base)->groupBy('u.estado')->select('u.estado', DB::raw('COUNT(*) as n'))->pluck('n', 'estado');
        $totales = ['todas' => (int) $conteo->sum()];
        foreach (array_keys(ElioUnidades::ESTADOS) as $e) {
            $totales[$e] = (int) ($conteo[$e] ?? 0);
        }

        if (! empty($d['estado'])) {
            $base->where('u.estado', $d['estado']);
        }
        $pag = $base->select('u.*', 'c.nombre as categoria')->orderByDesc('u.id_unidad')->paginate($d['per_page'] ?? 12);

        $solicitudes = DB::table('web_contacto_mensaje')->whereIn('id_unidad', $pag->pluck('id_unidad'))
            ->groupBy('id_unidad')->select('id_unidad', DB::raw('COUNT(*) as n'))->pluck('n', 'id_unidad');

        return $this->ok([
            'items' => $pag->getCollection()->map(function ($u) use ($solicitudes) {
                $u = $this->fila($u);
                $u->solicitudes = (int) ($solicitudes[$u->id_unidad] ?? 0);

                return $u;
            }),
            'total' => $pag->total(), 'page' => $pag->currentPage(), 'last_page' => $pag->lastPage(), 'per_page' => $pag->perPage(),
            'conteo' => $totales,
        ]);
    }

    private function fila(object $u): object
    {
        $u->caracteristicas = array_values((array) json_decode($u->caracteristicas ?: '[]', true));
        $u->imagenes = array_values((array) json_decode($u->imagenes ?: '[]', true));
        $u->web_url = url(ElioUnidades::url($u->slug));

        return $u;
    }

    public function obtener(int $id)
    {
        $u = DB::table('web_unidad')->where('id_unidad', $id)->where('Activo', 'S')->first();
        abort_unless($u, 404);

        return $this->ok($this->fila($u));
    }

    private function reglas(bool $borrador = false): array
    {
        return [
            'id_unidad'       => ['nullable', 'integer', Rule::exists('web_unidad', 'id_unidad')->where('Activo', 'S')],
            'id_categoria'    => [$borrador ? 'nullable' : 'required', 'integer', Rule::exists('web_unidad_categoria', 'id_categoria')->where('Activo', 'S')],
            'codigo'          => 'nullable|string|max:40',
            'titulo'          => ($borrador ? 'nullable' : 'required|min:3') . '|string|max:150',
            'marca'           => 'nullable|string|max:60',
            'modelo'          => 'nullable|string|max:80',
            'anio'            => 'nullable|integer|min:1950|max:' . (date('Y') + 2),
            'kilometraje'     => 'nullable|integer|min:0|max:9999999',
            'condicion'       => ['nullable', Rule::in(array_keys(ElioUnidades::CONDICIONES))],
            'estado'          => ['nullable', Rule::in(array_keys(ElioUnidades::ESTADOS))],
            'precio'          => 'nullable|numeric|min:0|max:999999999',
            'moneda'          => 'nullable|in:USD,PEN',
            'ubicacion'       => 'nullable|string|max:100',
            'resumen'         => 'nullable|string|max:300',
            'descripcion'     => 'nullable|string|max:5000',
            'caracteristicas'          => 'nullable|array|max:40',
            'caracteristicas.*.nombre' => 'nullable|string|max:60',
            'caracteristicas.*.valor'  => 'nullable|string|max:120',
            'imagenes'        => 'nullable|array|max:15',
            'imagenes.*.src'  => 'required|string|max:500',
            'imagenes.*.alt'  => 'nullable|string|max:160',
            'destacado'       => 'nullable|in:S,N',
            'visible'         => 'nullable|in:S,N',
        ];
    }

    private const MENSAJES = [
        'titulo.required'       => 'Escriba el nombre de la unidad.',
        'titulo.min'            => 'El nombre debe tener al menos 3 caracteres.',
        'id_categoria.required' => 'Elija la categoría de la unidad.',
        'id_categoria.exists'   => 'La categoría elegida ya no existe.',
        'anio.*'                => 'Escriba un año válido.',
        'kilometraje.*'         => 'Escriba un kilometraje válido.',
        'precio.*'              => 'Escriba un precio válido.',
        'imagenes.max'          => 'Puede agregar hasta 15 fotos por unidad.',
        'caracteristicas.max'   => 'Puede agregar hasta 40 características.',
    ];

    private function columnas(array $d): array
    {
        $texto = fn (string $k) => trim(strip_tags((string) ($d[$k] ?? ''))) ?: null;

        return [
            'id_categoria' => $d['id_categoria'] ?? null,
            'titulo'       => $texto('titulo') ?? '',
            'marca'        => $texto('marca'),
            'modelo'       => $texto('modelo'),
            'anio'         => $d['anio'] ?? null,
            'kilometraje'  => $d['kilometraje'] ?? null,
            'condicion'    => $d['condicion'] ?? 'usado',
            'estado'       => $d['estado'] ?? 'disponible',
            'precio'       => (float) ($d['precio'] ?? 0) > 0 ? $d['precio'] : null,
            'moneda'       => $d['moneda'] ?? 'USD',
            'ubicacion'    => $texto('ubicacion'),
            'resumen'      => $texto('resumen'),
            'descripcion'  => $texto('descripcion'),
            'caracteristicas' => json_encode(array_values(array_filter(array_map(fn ($c) => [
                'nombre' => trim(strip_tags((string) ($c['nombre'] ?? ''))), 'valor' => trim(strip_tags((string) ($c['valor'] ?? ''))),
            ], $d['caracteristicas'] ?? []), fn ($c) => $c['valor'] !== '')), JSON_UNESCAPED_UNICODE),
            'imagenes' => json_encode(array_values(array_filter(array_map(fn ($i) => [
                'src' => ltrim(ElioUnidades::rutaImagen($i['src'] ?? ''), '/'), 'alt' => trim(strip_tags((string) ($i['alt'] ?? ''))),
            ], $d['imagenes'] ?? []), fn ($i) => $i['src'] !== '')), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            'destacado'    => $d['destacado'] ?? 'N',
            'visible'      => $d['visible'] ?? 'S',
        ];
    }

    public function guardar(Request $request)
    {
        $d = $request->validate($this->reglas(), self::MENSAJES);
        $id = $d['id_unidad'] ?? null;
        $codigo = Str::upper(trim(strip_tags((string) ($d['codigo'] ?? ''))));
        if ($codigo !== '' && DB::table('web_unidad')->where('Activo', 'S')->where('codigo', $codigo)->when($id, fn ($q) => $q->where('id_unidad', '<>', $id))->exists()) {
            return $this->fail("El código {$codigo} ya lo usa otra unidad.");
        }
        $fila = $this->columnas($d) + ['updated_at' => now()];

        $id = DB::transaction(function () use ($id, $codigo, $fila) {
            if ($id) {
                // Al editarla deja de ser un ejemplo
                DB::table('web_unidad')->where('id_unidad', $id)->update($fila + ['es_ejemplo' => 'N'] + ($codigo !== '' ? ['codigo' => $codigo] : []));

                return (int) $id;
            }

            return $this->insertar($fila, $codigo);
        });

        return $this->ok($this->fila(DB::table('web_unidad')->where('id_unidad', $id)->first()), 'Unidad guardada');
    }

    /** Sin código propio se asigna uno correlativo: U-0001, U-0002… */
    private function insertar(array $fila, string $codigo): int
    {
        $base = Str::limit(Str::slug($fila['titulo']) ?: 'unidad', 140, '');
        $slug = $base;
        for ($i = 2; DB::table('web_unidad')->where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }
        $id = DB::table('web_unidad')->insertGetId($fila + ['slug' => $slug, 'codigo' => $codigo, 'Activo' => 'S', 'created_at' => now()]);
        if ($codigo === '') {
            $n = $id;
            do {
                $codigo = 'U-' . str_pad((string) $n++, 4, '0', STR_PAD_LEFT);
            } while (DB::table('web_unidad')->where('codigo', $codigo)->exists());
            DB::table('web_unidad')->where('id_unidad', $id)->update(['codigo' => $codigo]);
        }

        return (int) $id;
    }

    /** Copia oculta para cargar rápido unidades parecidas. */
    public function duplicar(Request $request)
    {
        $request->validate(['id_unidad' => 'required|integer']);
        $u = DB::table('web_unidad')->where('id_unidad', $request->id_unidad)->where('Activo', 'S')->first();
        abort_unless($u, 404);
        $fila = array_diff_key((array) $u, array_flip(['id_unidad', 'slug', 'codigo', 'Activo', 'created_at']));
        $fila['titulo'] = Str::limit($u->titulo, 140, '') . ' (copia)';
        $fila['visible'] = 'N';
        $fila['updated_at'] = now();

        return $this->ok(['id_unidad' => DB::transaction(fn () => $this->insertar($fila, ''))], 'Unidad duplicada. Queda oculta hasta que la publique.');
    }

    /** Cambio rápido desde el listado. */
    public function cambiar(Request $request)
    {
        $d = $request->validate([
            'id_unidad' => ['required', 'integer', Rule::exists('web_unidad', 'id_unidad')->where('Activo', 'S')],
            'visible'   => 'required_without:estado|in:S,N',
            'estado'    => ['required_without:visible', Rule::in(array_keys(ElioUnidades::ESTADOS))],
        ]);
        DB::table('web_unidad')->where('id_unidad', $d['id_unidad'])->update(array_diff_key($d, ['id_unidad' => 1]) + ['updated_at' => now()]);

        return $this->ok(null, 'Unidad actualizada');
    }

    public function eliminar(Request $request)
    {
        $request->validate(['id_unidad' => 'required|integer']);
        DB::table('web_unidad')->where('id_unidad', $request->id_unidad)->update(['Activo' => 'N', 'updated_at' => now()]);

        return $this->ok(null, 'Unidad eliminada');
    }

    /** Foto de unidad o categoría: se comprime a WebP. */
    public function imagen(Request $request)
    {
        $request->validate(['imagen' => OptimizedMedia::RULE_REQUIRED], ['imagen.*' => 'Use una imagen JPG, PNG o WebP que no supere el tamaño permitido.']);
        $src = ltrim(CmsImageStorage::store($request->file('imagen'), 'unidades'), '/');

        return $this->ok(['src' => $src, 'url' => url($src)], 'Imagen subida');
    }

    /** POST: guarda el borrador del editor por una hora y devuelve la URL firmada de la ficha real. */
    public function vistaPrevia(Request $request)
    {
        $d = $request->validate($this->reglas(true) + ['clave' => 'required|uuid'], self::MENSAJES);
        $cat = ! empty($d['id_categoria']) ? DB::table('web_unidad_categoria')->where('id_categoria', $d['id_categoria'])->first() : null;
        $u = $this->columnas($d);
        Cache::put('elio_unidad_borrador_' . $d['clave'], [
            'id_unidad' => $d['id_unidad'] ?? 0, 'slug' => 'vista-previa', 'codigo' => Str::upper(trim((string) ($d['codigo'] ?? ''))) ?: 'U-0000',
            'titulo' => $u['titulo'] ?: 'Nombre de la unidad', 'categoria' => $cat->nombre ?? null, 'categoria_slug' => $cat->slug ?? null, 'es_ejemplo' => 'N',
        ] + $u, now()->addHour());

        return $this->ok(['url' => URL::temporarySignedRoute('elio.preview-unidad', now()->addHour(), ['clave' => $d['clave']])]);
    }

    /* ---------------------------------------------------------------
     | Categorías (panel)
     * ------------------------------------------------------------- */

    public function categorias()
    {
        $conteo = DB::table('web_unidad')->where('Activo', 'S')->groupBy('id_categoria')
            ->select('id_categoria', DB::raw('COUNT(*) as n'))->pluck('n', 'id_categoria');

        return $this->ok(DB::table('web_unidad_categoria')->where('Activo', 'S')->orderBy('orden')->orderBy('nombre')->get()
            ->each(function ($c) use ($conteo) {
                $c->unidades = (int) ($conteo[$c->id_categoria] ?? 0);
            }));
    }

    public function guardarCategoria(Request $request)
    {
        $d = $request->validate([
            'id_categoria' => 'nullable|integer|exists:web_unidad_categoria,id_categoria',
            'nombre'       => ['required', 'string', 'min:2', 'max:80',
                Rule::unique('web_unidad_categoria', 'nombre')->where('Activo', 'S')->ignore($request->id_categoria, 'id_categoria')],
            'descripcion'  => 'nullable|string|max:200',
            'imagen'       => 'nullable|string|max:500',
            'visible'      => 'nullable|in:S,N',
        ], [
            'nombre.required' => 'Escriba el nombre de la categoría.',
            'nombre.unique'   => 'Ya existe una categoría con ese nombre.',
        ]);
        $fila = [
            'nombre' => trim(strip_tags($d['nombre'])), 'descripcion' => trim(strip_tags((string) ($d['descripcion'] ?? ''))) ?: null,
            'imagen' => ltrim(ElioUnidades::rutaImagen($d['imagen'] ?? ''), '/') ?: null, 'visible' => $d['visible'] ?? 'S', 'updated_at' => now(),
        ];
        if (! empty($d['id_categoria'])) {
            DB::table('web_unidad_categoria')->where('id_categoria', $d['id_categoria'])->update($fila);
        } else {
            $base = Str::limit(Str::slug($fila['nombre']) ?: 'categoria', 70, '');
            $slug = $base;
            for ($i = 2; DB::table('web_unidad_categoria')->where('slug', $slug)->exists(); $i++) {
                $slug = "{$base}-{$i}";
            }
            $orden = (int) DB::table('web_unidad_categoria')->where('Activo', 'S')->max('orden') + 1;
            DB::table('web_unidad_categoria')->insert($fila + ['slug' => $slug, 'orden' => $orden, 'Activo' => 'S', 'created_at' => now()]);
        }

        return $this->ok(null, 'Categoría guardada');
    }

    public function ordenarCategorias(Request $request)
    {
        $d = $request->validate(['ids' => 'required|array|max:200', 'ids.*' => 'integer']);
        DB::transaction(function () use ($d) {
            foreach (array_values($d['ids']) as $i => $id) {
                DB::table('web_unidad_categoria')->where('id_categoria', $id)->update(['orden' => $i, 'updated_at' => now()]);
            }
        });

        return $this->ok(null, 'Orden guardado');
    }

    public function eliminarCategoria(Request $request)
    {
        $request->validate(['id_categoria' => 'required|integer']);
        $n = DB::table('web_unidad')->where('Activo', 'S')->where('id_categoria', $request->id_categoria)->count();
        if ($n) {
            return $this->fail($n === 1 ? 'Hay 1 unidad en esta categoría. Cámbiela de categoría antes de eliminarla.' : "Hay {$n} unidades en esta categoría. Cámbielas de categoría antes de eliminarla.");
        }
        DB::table('web_unidad_categoria')->where('id_categoria', $request->id_categoria)->update(['Activo' => 'N', 'updated_at' => now()]);

        return $this->ok(null, 'Categoría eliminada');
    }

    /* ---------------------------------------------------------------
     | Web pública
     * ------------------------------------------------------------- */

    /** POST /api/web/unidad-consulta — form#form-unidad. Los datos de la unidad salen de la BD, no del formulario. */
    public function consulta(Request $request)
    {
        if (filled($request->input('web'))) {
            return $this->ok(null, 'Solicitud recibida'); // honeypot
        }
        $request->merge([
            'ruc' => preg_replace('/\s+/', '', (string) $request->input('ruc')),
            'telefono' => preg_replace('/\D+/', '', (string) $request->input('telefono')),
            'telefono_confirmacion' => preg_replace('/\D+/', '', (string) $request->input('telefono_confirmacion')),
        ]);
        $d = $request->validate([
            'unidad'    => 'required|string|max:160',
            'nombre'    => 'required|string|min:3|max:120',
            'correo'    => 'required|email|max:160',
            'correo_confirmacion' => 'required|email|max:160|same:correo',
            'telefono'  => ['required', 'string', 'max:20', 'regex:/^\+?[\d\s()-]{7,20}$/'],
            'telefono_confirmacion' => ['required', 'string', 'max:20', 'regex:/^\+?[\d\s()-]{7,20}$/', 'same:telefono'],
            'ruc'       => ['nullable', new DocumentoIdentidad()],
            'departamento' => 'required|string|min:2|max:100',
            'mensaje'   => 'nullable|string|max:1500',
            'acepto'    => 'accepted',
        ], [
            'nombre.*'        => 'Ingrese su nombre completo o la razón social.',
            'correo.*'        => 'Ingrese un correo válido.',
            'correo_confirmacion.*' => 'Repita el mismo correo electrónico.',
            'telefono.*'      => 'Ingrese un teléfono válido.',
            'telefono_confirmacion.*' => 'Repita el mismo teléfono.',
            'departamento.*'  => 'Ingrese su departamento.',
            'mensaje.*'       => 'El mensaje puede tener hasta 1500 caracteres.',
            'acepto.*'        => 'Debe aceptar el tratamiento de sus datos.',
        ]);

        $u = ElioUnidades::porSlug($d['unidad']);
        if (! $u || ! $u->consultable) {
            return $this->fail('Esta unidad ya no está disponible. Revise las demás unidades en venta.');
        }

        $id = DB::table('web_contacto_mensaje')->insertGetId([
            'nombre'            => strip_tags($d['nombre']),
            'email'             => $d['correo'],
            'telefono'          => strip_tags($d['telefono']),
            'ruc'               => filled($d['ruc'] ?? null) ? $d['ruc'] : null,
            'departamento'      => strip_tags($d['departamento']),
            'asunto'            => Str::limit("Información de la unidad {$u->codigo} · {$u->titulo}", 190),
            'producto_interes'  => Str::limit("{$u->codigo} · {$u->titulo}", 190),
            'tipo_servicio'     => 'Venta de unidades',
            'id_unidad'         => $u->id_unidad,
            'unidad_codigo'     => $u->codigo,
            'unidad_titulo'     => $u->titulo,
            'unidad_url'        => ElioCms::abs($u->url),
            'mensaje'           => filled($d['mensaje'] ?? null) ? strip_tags($d['mensaje']) : null,
            'fecha_mensaje'     => now()->toDateString(),
            'acepto_privacidad' => 'S',
            'origen'            => 'web-unidades',
            'estado'            => 'nuevo',
            'email_enviado'     => 'N',
            'ip'                => $request->ip(),
            'user_agent'        => mb_substr((string) $request->userAgent(), 0, 255),
            'created_at'        => now(),
            'updated_at'        => now(),
        ]);
        AvisoContacto::enviar($id);

        return $this->ok(null, 'Solicitud recibida');
    }
}
