<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WebCuentaPago;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WebCuentaPagoController extends Controller
{
    public function listar(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Listar cuentas',
            'result' => WebCuentaPago::query()->orderBy('orden')->get(),
        ]);
    }

    public function crear(Request $request): JsonResponse
    {
        $data = $request->validate([
            'banco' => 'required|string|max:40',
            'marca' => 'nullable|string|max:30',
            'color' => ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'tipo' => 'nullable|string|max:80',
            'numero' => 'required|string|max:40',
            'titular' => 'required|string|max:160',
            'orden' => 'nullable|integer',
            'Activo' => 'nullable|in:S,N',
        ]);
        $row = WebCuentaPago::query()->create($data + [
            'orden' => $data['orden'] ?? (int) WebCuentaPago::query()->max('orden') + 1,
            'Activo' => $data['Activo'] ?? 'S',
        ]);

        return response()->json(['success' => true, 'message' => 'Cuenta creada', 'result' => $row]);
    }

    public function actualizar(Request $request): JsonResponse
    {
        $data = $request->validate([
            'id' => 'required|integer',
            'banco' => 'required|string|max:40',
            'marca' => 'nullable|string|max:30',
            'color' => ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'tipo' => 'nullable|string|max:80',
            'numero' => 'required|string|max:40',
            'titular' => 'required|string|max:160',
            'orden' => 'nullable|integer',
            'Activo' => 'nullable|in:S,N',
        ]);
        $row = WebCuentaPago::query()->findOrFail($data['id']);
        $row->fill($data);
        $row->save();

        return response()->json(['success' => true, 'message' => 'Cuenta actualizada', 'result' => $row]);
    }

    public function seccion(): JsonResponse
    {
        return response()->json(['success' => true, 'message' => 'Sección', 'result' => DB::table('web_pagos_seccion')->where('id', 1)->first()]);
    }

    public function guardar_seccion(Request $request): JsonResponse
    {
        $data = $request->validate([
            'eyebrow' => 'nullable|string|max:120',
            'titulo' => 'required|string|max:200',
            'texto' => 'nullable|string|max:400',
            'Activo' => 'nullable|in:S,N',
        ]);
        DB::table('web_pagos_seccion')->updateOrInsert(['id' => 1], $data + ['updated_at' => now(), 'created_at' => now()]);

        return response()->json(['success' => true, 'message' => 'Sección guardada', 'result' => DB::table('web_pagos_seccion')->where('id', 1)->first()]);
    }

    public function eliminar(Request $request): JsonResponse
    {
        WebCuentaPago::query()->where('id', (int) $request->input('id'))->delete();

        return response()->json(['success' => true, 'message' => 'Cuenta eliminada', 'result' => null]);
    }
}
