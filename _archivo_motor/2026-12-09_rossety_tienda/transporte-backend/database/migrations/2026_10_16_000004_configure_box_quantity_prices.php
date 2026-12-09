<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Solo reglas inequívocas del catálogo indicado; no inventar ofertas para las demás cajas.
        $rules = [
            'caja-snopy'=>[15,3,12], 'caja-kitty'=>[15,3,12], 'caja-primavera'=>[15,3,12],
            'caja-circular-15x15'=>[15,3,12], 'caja-circular-15x15-equipos'=>[20,3,15],
            'caja-cartera'=>[18,6,15], 'caja-cartera-rosa'=>[18,6,15],
            'caja-natural-30x30x10'=>[12,3,10], 'caja-negra-30x25x8'=>[15,3,12],
            'caja-hot-wheels'=>[15,6,12], 'caja-30x30x10-personajes'=>[20,12,10],
        ];
        foreach ($rules as $slug=>[$normal,$minimum,$unit]) {
            DB::table('administracion_producto')->where('slug',$slug)->where('precio',$normal)
                ->whereNull('precio_cantidad_desde')->whereNull('precio_cantidad_unitario')
                ->update(['precio_cantidad_desde'=>$minimum,'precio_cantidad_unitario'=>$unit]);
        }
    }

    public function down(): void
    {
        // Conservar reglas que pueden haber sido modificadas desde el administrador.
    }
};
