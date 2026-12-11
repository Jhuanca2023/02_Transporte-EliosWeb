<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\ElioCms;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

/**
 * Metadatos SEO de las páginas públicas de Transportes Elio.
 * Lee y guarda en web_pagina (titulo_seo / descripcion_seo), que es lo que usa
 * ElioCms para el <title>, la meta description, Open Graph y los datos estructurados.
 * Las páginas no se crean ni desactivan aquí: existen por el sitio (Inicio, Nosotros…).
 */
class MetadatosPaginaController extends Controller
{
    private function paginas()
    {
        $q = DB::table('web_pagina')->where('Activo', 'S')->where('slug', '!=', 'comun');
        if (! config('elio.bolsa_activa')) {
            $q->where('slug', '!=', 'bolsa-trabajo');
        }

        return $q->orderBy('orden_menu')->orderBy('id_pagina');
    }

    private function fila($p): array
    {
        return [
            'id' => $p->id_pagina,
            'nombre_pagina' => $p->ruta !== '' ? $p->ruta : '/'.$p->slug,
            'nombre' => $p->nombre,
            'slug' => $p->slug,
            // Dirección pública real (para la vista previa de Google del panel)
            'url_publica' => ElioCms::abs(ElioCms::ruta($p->slug)),
            'titulo_pagina' => (string) $p->titulo_seo,
            'descripcion_pagina' => (string) $p->descripcion_seo,
            'activo' => 'S',
            'created_at' => $p->created_at,
            'updated_at' => $p->updated_at,
        ];
    }

    private function error(string $msg, $errors = null, int $code = 422)
    {
        return response()->json(array_filter(['success' => false, 'message' => $msg, 'errors' => $errors]), $code);
    }

    /** GET /metadatospagina/obtener?id= */
    public function obtener(Request $request)
    {
        $p = $this->paginas()->where('id_pagina', (int) $request->query('id'))->first();
        if (! $p) {
            return $this->error('Página no encontrada', ['id' => ['La página no existe.']]);
        }

        return response()->json(['success' => true, 'message' => 'Obtener registros!', 'data' => [$this->fila($p)]]);
    }

    /** GET /metadatospagina/listar — solo hay páginas activas */
    public function listar(Request $request)
    {
        $data = $request->query('solo') === 'inactivos' ? [] : $this->paginas()->get()->map(fn ($p) => $this->fila($p))->values();

        return response()->json(['success' => true, 'data' => $data]);
    }

    /** PUT /metadatospagina/actualizar */
    public function actualizar(Request $request)
    {
        $v = Validator::make($request->all(), [
            'id' => 'required|integer',
            'titulo_pagina' => 'required|string|min:10|max:70',
            'descripcion_pagina' => 'required|string|min:50|max:170',
        ], [
            'titulo_pagina.max' => 'El título debe tener como máximo 70 caracteres para que Google lo muestre completo.',
            'descripcion_pagina.max' => 'La descripción debe tener como máximo 170 caracteres para que Google la muestre completa.',
            'descripcion_pagina.min' => 'La descripción debe tener al menos 50 caracteres.',
        ]);
        if ($v->fails()) {
            return $this->error('Error de validación', $v->errors());
        }
        if (! $this->paginas()->where('id_pagina', (int) $request->id)->exists()) {
            return $this->error('Página no encontrada', ['id' => ['La página no existe.']]);
        }

        DB::table('web_pagina')->where('id_pagina', (int) $request->id)->update([
            'titulo_seo' => trim(strip_tags($request->titulo_pagina)),
            'descripcion_seo' => trim(strip_tags($request->descripcion_pagina)),
            'updated_at' => now(),
        ]);
        ElioCms::limpiarCache();

        return response()->json(['success' => true, 'message' => 'Metadatos actualizados. Ya se ven en el sitio web.']);
    }

    public function crear()
    {
        return $this->error('Las páginas del sitio son fijas (Inicio, Nosotros, Servicios, Contacto). Edite sus metadatos desde la lista.');
    }

    public function desactivar()
    {
        return $this->error('Las páginas del sitio no se desactivan desde este módulo.');
    }

    public function restaurar()
    {
        return $this->error('No hay páginas inactivas para restaurar.');
    }
}
