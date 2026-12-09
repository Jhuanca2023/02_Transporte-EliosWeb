<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('ope_pedidos', 'rs_checkout_detalle')) {
            Schema::table('ope_pedidos', function (Blueprint $table) {
                $table->json('rs_checkout_detalle')->nullable();
            });
        }
    }

    public function down(): void
    {
        Schema::table('ope_pedidos', fn (Blueprint $table) => $table->dropColumn('rs_checkout_detalle'));
    }
};
