<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WebContactoMensaje;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebContactoMensajeController extends Controller
{
    /**
     * Bandeja paginada: ?page&per_page&q&origen&estado
     * origen: web-contacto (cotizaciones) | web-unidades (venta de unidades)
     */
    public function listar(Request $request): JsonResponse
    {
        $d = $request->validate([
            'page'     => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100',
            'q'        => 'nullable|string|max:80',
            'origen'   => 'nullable|in:web-contacto,web-unidades',
            'estado'   => 'nullable|in:nuevo,atendido,descartado',
        ]);

        $q = WebContactoMensaje::query();
        // Los mensajes antiguos pueden no tener origen: son del formulario de contacto
        match ($d['origen'] ?? null) {
            'web-unidades' => $q->where('origen', 'web-unidades'),
            'web-contacto' => $q->where(fn ($w) => $w->whereNull('origen')->orWhere('origen', '<>', 'web-unidades')),
            default        => null,
        };
        if (! empty($d['q'])) {
            $like = '%' . addcslashes(trim($d['q']), '%_\\') . '%';
            $q->where(function ($w) use ($like) {
                foreach (['nombre', 'apellido', 'email', 'telefono', 'empresa', 'ruc', 'departamento', 'asunto', 'unidad_codigo', 'unidad_titulo'] as $col) {
                    $w->orWhere($col, 'like', $like);
                }
            });
        }
        $nuevos = (clone $q)->where('estado', 'nuevo')->count();
        if (! empty($d['estado'])) {
            $q->where('estado', $d['estado']);
        }
        $pag = $q->orderByDesc('created_at')->orderByDesc('id')->paginate($d['per_page'] ?? 15);

        return response()->json([
            'success' => true,
            'message' => 'Listar mensajes',
            'result'  => [
                'items' => $pag->items(), 'total' => $pag->total(), 'nuevos' => $nuevos,
                'page' => $pag->currentPage(), 'last_page' => $pag->lastPage(), 'per_page' => $pag->perPage(),
            ],
        ]);
    }

    public function estado(Request $request): JsonResponse
    {
        $d = $request->validate([
            'id'     => 'required|exists:web_contacto_mensaje,id',
            'estado' => 'required|in:nuevo,atendido,descartado',
        ]);
        WebContactoMensaje::whereKey($d['id'])->update(['estado' => $d['estado']]);

        return response()->json(['success' => true, 'message' => 'Mensaje actualizado']);
    }

    public function obtener(Request $request): JsonResponse
    {
        $request->validate(['id' => 'required|exists:web_contacto_mensaje,id']);

        return response()->json([
            'success' => true,
            'message' => 'Obtener mensaje',
            'result'  => WebContactoMensaje::findOrFail($request->id),
        ]);
    }

    public function eliminar(Request $request): JsonResponse
    {
        $request->validate(['id' => 'required|exists:web_contacto_mensaje,id']);

        $mensaje = WebContactoMensaje::findOrFail($request->id);
        $mensaje->delete();

        return response()->json([
            'success' => true,
            'message' => 'Mensaje eliminado correctamente.',
        ]);
    }
}
