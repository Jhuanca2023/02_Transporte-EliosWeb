<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\RossetyLegal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** Admin ▸ Términos y políticas (canvas): lee y guarda cada documento. */
class WebLegalRossetyController extends Controller
{
    public function obtener(): JsonResponse
    {
        return response()->json(['success' => true, 'result' => RossetyLegal::todos()]);
    }

    public function guardar(Request $request): JsonResponse
    {
        $d = $request->validate([
            'slug' => 'required|in:terminos,privacidad',
            'titulo' => 'required|string|max:200',
            'subtitulo' => 'nullable|string|max:500',
            'actualizado' => 'nullable|string|max:80',
            'Activo' => 'nullable|in:S,N',
            'contenido' => 'nullable|string|max:500000',
        ]);
        DB::table('web_legal_rossety')->where('slug', $d['slug'])->update([
            'titulo' => $d['titulo'], 'subtitulo' => $d['subtitulo'] ?? '', 'actualizado' => $d['actualizado'] ?? '',
            'Activo' => $d['Activo'] ?? 'S', 'contenido' => RossetyLegal::limpiar((string) ($d['contenido'] ?? '')), 'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'message' => 'Guardado', 'result' => RossetyLegal::todos()]);
    }
}
