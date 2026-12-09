<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WebCintaItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebCintaItemController extends Controller
{
    public function listar(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Cinta',
            'result' => WebCintaItem::query()->orderBy('orden')->get(),
        ]);
    }

    public function guardar(Request $request): JsonResponse
    {
        $data = $request->validate([
            'id' => 'nullable|integer',
            'orden' => 'nullable|integer',
            'icono' => 'required|string|max:60|regex:/^ph-[a-z0-9-]+$/',
            'texto' => 'required|string|max:120',
            'Activo' => 'nullable|in:S,N',
        ]);
        $row = ! empty($data['id']) ? WebCintaItem::query()->findOrFail($data['id']) : new WebCintaItem();
        $row->fill($data);
        $row->Activo = $data['Activo'] ?? 'S';
        $row->save();

        return response()->json(['success' => true, 'message' => 'Guardado', 'result' => $row]);
    }

    public function eliminar(Request $request): JsonResponse
    {
        WebCintaItem::query()->where('id', (int) $request->input('id'))->delete();

        return response()->json(['success' => true, 'message' => 'Eliminado', 'result' => null]);
    }
}
