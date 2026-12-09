<?php

use App\Models\WebWhatsappConfig;
use App\Support\RossetyWhatsapp;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('web_whatsapp_config')) return;
        $defaults = RossetyWhatsapp::defaults();
        $config = WebWhatsappConfig::firstOrCreate(['id' => 1], $defaults);
        $legacy = preg_match('/valento|liam|vercceli/i', (string) $config->wa_mensaje);
        $old = [
            'wa_burbuja_linea1' => ['👕 ¿Buscas polos de calidad?', '¿Buscas ropa laboral o uniformes?'],
            'wa_burbuja_linea2' => ['¡Escríbenos y te asesoramos!'],
        ];
        foreach ($defaults as $field => $value) {
            $current = $config->getAttribute($field);
            if ($current === null || $current === '' ||
                (is_string($current) && preg_match('/valento|liam vercceli|ropa laboral|uniformes|polos de calidad/i', $current)) ||
                in_array($current, $old[$field] ?? [], true)) {
                $config->setAttribute($field, $value);
            }
        }
        // El número heredado no debe sustituir al contacto real de Rossety.
        if ($legacy && in_array($config->wa_numero, ['51964381275', '51999999999'], true)) {
            $config->wa_numero = $defaults['wa_numero'];
        }
        if ($legacy && $config->wa_badge === '1') $config->wa_badge = '0';
        $config->save();
    }

    public function down(): void
    {
        // Conservar la configuración de Rossety y los cambios del administrador.
    }
};
