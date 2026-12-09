<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('administracion_producto', function(Blueprint $table) {
            if (!Schema::hasColumn('administracion_producto','precio_cantidad_desde')) $table->unsignedInteger('precio_cantidad_desde')->nullable();
            if (!Schema::hasColumn('administracion_producto','precio_cantidad_unitario')) $table->decimal('precio_cantidad_unitario',12,2)->nullable();
        });
    }

    public function down(): void
    {
        // Conservar las reglas comerciales configuradas.
    }
};
