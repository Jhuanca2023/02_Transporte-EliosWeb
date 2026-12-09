<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ope_pedidos', function (Blueprint $table) {
            $table->timestamp('stock_descontado_at')->nullable();
        });

        // Estos pagos ya descontaron inventario en el checkout anterior.
        DB::table('ope_pedidos')
            ->where('pasarela_estado_pago', 'completado')
            ->whereIn('pasarela_metodo', ['culqi', 'stripe', 'paypal', 'izipay'])
            ->update(['stock_descontado_at' => now(), 'comprobante_conforme' => 1]);
    }

    public function down(): void
    {
        Schema::table('ope_pedidos', fn (Blueprint $table) => $table->dropColumn('stock_descontado_at'));
    }
};
