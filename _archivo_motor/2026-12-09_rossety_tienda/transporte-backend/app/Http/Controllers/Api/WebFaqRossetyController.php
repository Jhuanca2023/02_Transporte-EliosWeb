<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\RossetyFaq;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** Admin ▸ Preguntas frecuentes (canvas): lista, guarda, ordena y elimina las preguntas de Rossety. */
class WebFaqRossetyController extends Controller
{
    private function ok($result = null, string $msg = 'OK'): JsonResponse
    {
        return response()->json(['success' => true, 'message' => $msg, 'result' => $result]);
    }

    public function obtener(): JsonResponse
    {
        return $this->ok(RossetyFaq::seccion(false));
    }

    public function guardar(Request $request): JsonResponse
    {
        $d = $request->validate([
            'id' => 'nullable|integer',
            'pregunta' => 'required|string|max:500',
            'respuesta' => 'required|string|max:3000',
            'Activo' => 'nullable|in:S,N',
        ]);
        $datos = ['pregunta' => $d['pregunta'], 'respuesta' => $d['respuesta'], 'Activo' => $d['Activo'] ?? 'S', 'updated_at' => now()];
        if (! empty($d['id'])) {
            DB::table('web_preguntas_frecuentes')->where('id_pregunta', $d['id'])->where('badge_seccion', RossetyFaq::SECCION)->update($datos);
        } else {
            $sec = RossetyFaq::seccion(false);
            DB::table('web_preguntas_frecuentes')->insert($datos + [
                'badge_seccion' => RossetyFaq::SECCION, 'seccion_eyebrow' => $sec['eyebrow'], 'seccion_titulo' => $sec['titulo'], 'seccion_texto' => $sec['texto'],
                'orden' => (int) DB::table('web_preguntas_frecuentes')->where('badge_seccion', RossetyFaq::SECCION)->max('orden') + 1, 'created_at' => now(),
            ]);
        }

        return $this->ok(RossetyFaq::seccion(false), 'Guardado');
    }

    public function eliminar(Request $request): JsonResponse
    {
        $id = (int) $request->validate(['id' => 'required|integer'])['id'];
        DB::table('web_preguntas_frecuentes')->where('id_pregunta', $id)->where('badge_seccion', RossetyFaq::SECCION)->delete();

        return $this->ok(RossetyFaq::seccion(false), 'Eliminada');
    }

    public function orden(Request $request): JsonResponse
    {
        $request->validate(['ids' => 'required|array', 'ids.*' => 'integer']);
        foreach (array_values($request->ids) as $i => $id) {
            DB::table('web_preguntas_frecuentes')->where('id_pregunta', $id)->where('badge_seccion', RossetyFaq::SECCION)->update(['orden' => 100 + $i]);
        }

        return $this->ok(RossetyFaq::seccion(false), 'Orden actualizado');
    }

    public function seccion(Request $request): JsonResponse
    {
        $d = $request->validate(['eyebrow' => 'nullable|string|max:200', 'titulo' => 'required|string|max:200', 'texto' => 'nullable|string|max:500']);
        DB::table('web_preguntas_frecuentes')->where('badge_seccion', RossetyFaq::SECCION)->update([
            'seccion_eyebrow' => $d['eyebrow'] ?? '', 'seccion_titulo' => $d['titulo'], 'seccion_texto' => $d['texto'] ?? '', 'updated_at' => now(),
        ]);

        return $this->ok(RossetyFaq::seccion(false), 'Encabezado guardado');
    }
}
