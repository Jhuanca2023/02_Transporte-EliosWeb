<?php

namespace App\Support;

use App\Models\WebHeader;
use App\Models\WebWhatsappConfig;
use Illuminate\Support\Facades\Schema;

class RossetyWhatsapp
{
    public static function defaults(): array
    {
        $header = Schema::hasTable('web_header')
            ? WebHeader::where('Activo', 'S')->orderBy('id_header')->first() : null;
        $numero = preg_replace('/\D+/', '', (string) ($header?->topbar_wa_numero ?? ''));
        if (strlen($numero) === 9) $numero = '51'.$numero;

        return [
            'wa_numero' => $numero ?: '51989914154',
            'wa_mensaje' => 'Hola Detalles Rossety, quisiera información de sus productos.',
            'wa_burbuja_linea1' => '¿Buscas un detalle especial?',
            'wa_burbuja_linea2' => 'Escríbenos y te atendemos al instante.',
            'wa_label' => 'Escríbenos por WhatsApp',
            'wa_badge' => '0', 'wa_delay_segundos' => 4, 'Activo' => 'S',
        ];
    }

    public static function config(): array
    {
        $defaults = self::defaults();
        $row = Schema::hasTable('web_whatsapp_config') ? WebWhatsappConfig::find(1) : null;
        $config = array_replace($defaults, array_filter(array_intersect_key($row?->toArray() ?? [], $defaults), fn ($v) => $v !== null));
        $numero = preg_replace('/\D+/', '', (string) $config['wa_numero']);
        $config['wa_numero'] = $numero ?: $defaults['wa_numero'];
        return $config;
    }
}
