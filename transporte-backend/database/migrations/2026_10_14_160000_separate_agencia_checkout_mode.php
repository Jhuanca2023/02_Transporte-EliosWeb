<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE web_checkout_opcion MODIFY tipo ENUM('domicilio','recojo','agencia') NOT NULL DEFAULT 'domicilio'");
        DB::table('web_checkout_opcion')->where('tipo', 'domicilio')->where('zona', 'nacional')
            ->where('nombre', 'Envío por agencia')->update(['tipo' => 'agencia']);
    }

    public function down(): void
    {
        DB::table('web_checkout_opcion')->where('tipo', 'agencia')->update(['tipo' => 'domicilio']);
        DB::statement("ALTER TABLE web_checkout_opcion MODIFY tipo ENUM('domicilio','recojo') NOT NULL DEFAULT 'domicilio'");
    }
};
