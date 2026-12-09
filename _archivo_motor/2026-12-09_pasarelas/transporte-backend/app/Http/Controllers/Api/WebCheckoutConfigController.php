<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\RossetyCheckout;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Admin ▸ Tienda Virtual ▸ Checkout: configuración del proceso de compra (tablas web_checkout_*).
 * Un solo guardado genérico por tipo: config | metodo | opcion | franja | ocasion | sugerencia.
 */
class WebCheckoutConfigController extends Controller
{
    private function reglas(string $tipo): array
    {
        $sn = 'nullable|in:S,N';

        return match ($tipo) {
            'config' => ['table' => 'web_checkout_config', 'rules' => [
                'dias_minimos' => 'required|integer|min:0|max:60', 'dias_visibles' => 'required|integer|min:1|max:90',
                'entrega_domingos' => $sn, 'dedicatoria_max' => 'required|integer|min:20|max:1000', 'dedicatoria_activa' => $sn,
            ]],
            'metodo' => ['table' => 'web_checkout_metodo', 'rules' => [
                'nombre' => 'required|string|max:80', 'descripcion' => 'nullable|string|max:200', 'instrucciones' => 'nullable|string|max:1000',
                'marcas' => 'nullable|string|max:200', 'Activo' => $sn, 'orden' => 'nullable|integer|min:0|max:999',
            ]],
            'opcion' => ['table' => 'web_checkout_opcion', 'rules' => [
                'nombre' => 'required|string|max:80', 'descripcion' => 'nullable|string|max:200', 'tipo' => 'required|in:domicilio,recojo,agencia',
                'zona' => 'required|in:local,nacional', 'costo' => 'required|numeric|min:0|max:9999', 'gratis_desde' => 'nullable|numeric|min:0|max:99999',
                'nota_costo' => 'nullable|string|max:120', 'Activo' => $sn, 'orden' => 'nullable|integer|min:0|max:999',
            ]],
            'franja' => ['table' => 'web_checkout_franja', 'rules' => [
                'id_opcion' => 'required|integer|exists:web_checkout_opcion,id', 'etiqueta' => 'required|string|max:60', 'Activo' => $sn, 'orden' => 'nullable|integer|min:0|max:999',
            ]],
            'ocasion' => ['table' => 'web_checkout_ocasion', 'rules' => [
                'nombre' => 'required|string|max:60', 'Activo' => $sn, 'orden' => 'nullable|integer|min:0|max:999',
            ]],
            'sugerencia' => ['table' => 'web_checkout_sugerencia', 'rules' => [
                'id_ocasion' => 'required|integer|exists:web_checkout_ocasion,id', 'texto' => 'required|string|max:240', 'Activo' => $sn, 'orden' => 'nullable|integer|min:0|max:999',
            ]],
            default => abort(422, 'Tipo no válido'),
        };
    }

    public function obtener(): JsonResponse
    {
        return response()->json(['success' => true, 'message' => 'Checkout', 'result' => [
            'config' => RossetyCheckout::config(),
            'pasarela' => RossetyCheckout::pasarelaActiva(),
            'metodos' => RossetyCheckout::metodos(false),
            'opciones' => RossetyCheckout::opciones(false),
            'ocasiones' => RossetyCheckout::ocasiones(false),
            'cuentas' => RossetyCheckout::cuentas(),
            'sede' => RossetyCheckout::sede(),
        ]]);
    }

    public function guardar(Request $request): JsonResponse
    {
        $tipo = (string) $request->input('entidad');
        $def = $this->reglas($tipo);
        $data = $request->validate($def['rules']);
        $id = (int) $request->input('id', 0);
        $table = $def['table'];

        foreach (['Activo', 'entrega_domingos', 'dedicatoria_activa'] as $k) {
            if (array_key_exists($k, $data) && $data[$k] === null) {
                unset($data[$k]);
            }
        }
        if (array_key_exists('gratis_desde', $data) && ($data['gratis_desde'] === null || $data['gratis_desde'] === '')) {
            $data['gratis_desde'] = null;
        }
        $data['updated_at'] = now();

        if ($tipo === 'config') {
            DB::table($table)->updateOrInsert(['id' => 1], $data + ['created_at' => now()]);
            $id = 1;
        } elseif ($id > 0) {
            DB::table($table)->where('id', $id)->update($data);
        } else {
            if (! isset($data['orden'])) {
                $data['orden'] = (int) DB::table($table)->max('orden') + 1;
            }
            $id = (int) DB::table($table)->insertGetId($data + ['created_at' => now()]);
        }

        return response()->json(['success' => true, 'message' => 'Guardado', 'result' => ['id' => $id]]);
    }

    public function eliminar(Request $request): JsonResponse
    {
        $tipo = (string) $request->input('entidad');
        $id = (int) $request->input('id');
        if (! in_array($tipo, ['opcion', 'franja', 'ocasion', 'sugerencia'], true) || $id <= 0) {
            return response()->json(['success' => false, 'message' => 'No se puede eliminar eso.', 'result' => null], 422);
        }
        DB::transaction(function () use ($tipo, $id) {
            if ($tipo === 'opcion') {
                DB::table('web_checkout_franja')->where('id_opcion', $id)->delete();
                DB::table('web_checkout_opcion')->where('id', $id)->delete();
            } elseif ($tipo === 'ocasion') {
                DB::table('web_checkout_sugerencia')->where('id_ocasion', $id)->delete();
                DB::table('web_checkout_ocasion')->where('id', $id)->delete();
            } else {
                DB::table('web_checkout_'.$tipo)->where('id', $id)->delete();
            }
        });

        return response()->json(['success' => true, 'message' => 'Eliminado', 'result' => null]);
    }
}
