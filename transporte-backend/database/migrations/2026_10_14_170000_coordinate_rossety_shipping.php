<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Cobertura, costo y fecha se confirman por WhatsApp; no hay delivery fijo en Huamanga.
        $domicilio = DB::table('web_checkout_opcion')->where('tipo', 'domicilio')->orderBy('orden')->first();
        DB::table('web_checkout_opcion')->where('tipo', 'domicilio')->update([
            'Activo' => 'N', 'costo' => 0, 'gratis_desde' => null,
            'descripcion' => 'Confirmaremos la cobertura, la fecha y el costo por WhatsApp.',
            'nota_costo' => 'Costo por confirmar por WhatsApp',
        ]);
        if ($domicilio) {
            DB::table('web_checkout_opcion')->where('id', $domicilio->id)->update([
                'nombre' => 'Envío a domicilio por coordinar',
                'descripcion' => 'Confirmaremos si podemos entregar en tu dirección, la fecha y el costo por WhatsApp.',
                'costo' => 0, 'gratis_desde' => null,
                'nota_costo' => 'Costo por confirmar por WhatsApp', 'Activo' => 'S', 'updated_at' => now(),
            ]);
        }
        $envios = DB::table('web_checkout_opcion')->whereIn('tipo', ['domicilio', 'agencia'])->pluck('id');
        DB::table('web_checkout_franja')->whereIn('id_opcion', $envios)->update(['Activo' => 'N']);
        DB::table('web_checkout_opcion')->where('tipo', 'agencia')->update([
            'descripcion' => 'Coordinaremos la empresa, agencia de destino, despacho y flete por WhatsApp.',
            'costo' => 0, 'gratis_desde' => null, 'nota_costo' => 'Flete por confirmar por WhatsApp', 'updated_at' => now(),
        ]);
        DB::table('web_header')->where('id_header', 1)->update([
            'delivery_distritos' => '[]',
            'envio_nacional_texto' => 'Envío por agencia sujeto a coordinación. Confirmaremos el destino y el flete por WhatsApp.',
        ]);
        if (Schema::hasTable('web_preguntas_frecuentes')) {
            DB::table('web_preguntas_frecuentes')->where('badge_seccion', 'rossety')
                ->where('pregunta', '¿Hacen entregas a domicilio?')->where('respuesta', 'like', '%Huamanga%')->update([
                    'respuesta' => 'Puedes solicitar envío a domicilio indicando tu dirección. Confirmamos la cobertura, el costo y la fecha por WhatsApp. También puedes recoger tu pedido en nuestra tienda en Relave, Ayacucho.',
                    'updated_at' => now(),
                ]);
        }
        if (Schema::hasTable('web_legal_rossety')) {
            $doc = DB::table('web_legal_rossety')->where('slug', 'terminos')->first();
            $sections = $doc ? json_decode($doc->secciones ?? '[]', true) : null;
            if (is_array($sections)) {
                $changed = false;
                foreach ($sections as &$section) {
                    if (str_contains($section['texto'] ?? '', 'Hacemos delivery en Huamanga (Ayacucho)')) {
                        $section['texto'] = 'Nuestra tienda está en Relave, Ayacucho. Puedes recoger tu pedido o solicitar envío a domicilio o por agencia. La cobertura, el costo y la fecha de cada envío se confirman por WhatsApp antes del despacho. La fecha elegida al comprar es una solicitud pendiente de confirmación.';
                        $changed = true;
                    }
                }
                unset($section);
                if ($changed) DB::table('web_legal_rossety')->where('slug', 'terminos')->update(['secciones' => json_encode($sections, JSON_UNESCAPED_UNICODE), 'updated_at' => now()]);
            }
        }
    }

    public function down(): void
    {
        // No restaurar automáticamente tarifas y cobertura ficticias.
    }
};
