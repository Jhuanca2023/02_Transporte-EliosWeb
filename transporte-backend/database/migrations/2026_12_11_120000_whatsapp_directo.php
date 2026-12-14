<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Botón flotante de WhatsApp: abre el chat con la empresa y un mensaje escrito.
 * Las columnas ya existen en web_empresa; aquí solo se asegura la fila y el mensaje inicial.
 * El número lo escribe el cliente en el panel (Sitio web → Botón de WhatsApp).
 * SQL equivalente para producción: BD/whatsapp-produccion-2026-12-11/whatsapp_directo.sql
 */
return new class extends Migration
{
    private const MENSAJE = 'Hola, quisiera cotizar un servicio de transporte.';

    public function up(): void
    {
        if (! DB::table('web_empresa')->exists()) {
            DB::table('web_empresa')->insert([
                'nombre_comercial' => 'Transportes Elio',
                'whatsapp_mensaje' => self::MENSAJE,
                'whatsapp_visible' => 'S',
                'es_demo'          => 'S',
                'created_at'       => now(),
                'updated_at'       => now(),
            ]);

            return;
        }

        DB::table('web_empresa')
            ->where(fn ($q) => $q->whereNull('whatsapp_mensaje')->orWhere('whatsapp_mensaje', ''))
            ->update(['whatsapp_mensaje' => self::MENSAJE, 'updated_at' => now()]);
    }

    public function down(): void
    {
        DB::table('web_empresa')->where('whatsapp_mensaje', self::MENSAJE)->update(['whatsapp_mensaje' => null]);
    }
};
