<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\WebWhatsappConfig;
use App\Support\RossetyWhatsapp;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebWhatsappConfigController extends Controller
{
    public function obtener(): JsonResponse
    {
        WebWhatsappConfig::firstOrCreate(['id' => 1], RossetyWhatsapp::defaults());
        return response()->json(['success' => true, 'result' => RossetyWhatsapp::config()]);
    }

    public function actualizar(Request $request): JsonResponse
    {
        if ($request->has('wa_numero')) {
            $request->merge(['wa_numero' => preg_replace('/[\s()+-]+/', '', (string) $request->input('wa_numero'))]);
        }
        $rules = [
            'wa_numero' => ['sometimes', 'required', 'regex:/^[1-9][0-9]{7,14}$/'],
            'wa_delay_segundos' => ['sometimes', 'required', 'numeric', 'min:0', 'max:60'],
            'wa_badge' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:999'],
            'Activo' => ['sometimes', 'required', 'in:S,N'],
        ];
        $rules['wa_mensaje'] = ['sometimes', 'nullable', 'string', 'max:2000'];
        foreach (['wa_burbuja_linea1', 'wa_burbuja_linea2'] as $field) $rules[$field] = ['sometimes', 'nullable', 'string', 'max:200'];
        $rules['wa_label'] = ['sometimes', 'required', 'string', 'max:50'];
        $data = $request->validate($rules, ['wa_numero.regex' => 'Ingresa el número de WhatsApp con código de país, por ejemplo 51989914154.']);
        $cfg = WebWhatsappConfig::firstOrCreate(['id' => 1], RossetyWhatsapp::defaults());
        $cfg->update($data);
        return response()->json(['success' => true, 'result' => RossetyWhatsapp::config()]);
    }
}
