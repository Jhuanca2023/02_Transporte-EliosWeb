<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Ubicaciones / entrega: la sede está en Ayacucho (Huamanga). El cliente elige entre delivery local,
 * recojo en tienda o envío a otra ciudad; el negocio edita estos datos en Header ▸ Envío.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('web_header')) {
            return;
        }
        Schema::table('web_header', function (Blueprint $table) {
            if (! Schema::hasColumn('web_header', 'sede_direccion')) {
                $table->string('sede_direccion', 255)->nullable();
            }
            if (! Schema::hasColumn('web_header', 'sede_horario')) {
                $table->string('sede_horario', 160)->nullable();
            }
            if (! Schema::hasColumn('web_header', 'delivery_distritos')) {
                $table->text('delivery_distritos')->nullable();
            }
            if (! Schema::hasColumn('web_header', 'envio_nacional_texto')) {
                $table->string('envio_nacional_texto', 255)->nullable();
            }
        });

        $fila = DB::table('web_header')->where('id_header', 1)->first();
        if ($fila) {
            DB::table('web_header')->where('id_header', 1)->update([
                'sede_direccion' => $fila->sede_direccion ?: ($fila->top_ubicacion ?: 'Ayacucho'),
                'sede_horario' => $fila->sede_horario ?: 'Lun - Sáb: 9:00 - 18:00',
                'delivery_distritos' => $fila->delivery_distritos ?: json_encode([
                    'Ayacucho', 'San Juan Bautista', 'Carmen Alto', 'Jesús Nazareno', 'Andrés Avelino Cáceres Dorregaray',
                ], JSON_UNESCAPED_UNICODE),
                'envio_nacional_texto' => $fila->envio_nacional_texto ?: 'Enviamos a todo el Perú por agencia (Shalom, Olva). El flete lo paga el cliente y se coordina por WhatsApp.',
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('web_header')) {
            Schema::table('web_header', function (Blueprint $table) {
                $table->dropColumn(['sede_direccion', 'sede_horario', 'delivery_distritos', 'envio_nacional_texto']);
            });
        }
    }
};
