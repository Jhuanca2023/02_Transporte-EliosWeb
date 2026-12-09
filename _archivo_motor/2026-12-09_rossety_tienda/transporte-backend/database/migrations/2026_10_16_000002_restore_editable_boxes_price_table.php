<?php

use App\Support\RossetyCatalog;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('web_cajas','tabla_precios')) {
            Schema::table('web_cajas',fn(Blueprint $table)=>$table->json('tabla_precios')->nullable());
        }
        DB::table('web_cajas')->whereNull('tabla_precios')->update([
            'tabla_precios'=>json_encode(RossetyCatalog::tablaCajas(),JSON_UNESCAPED_UNICODE),
        ]);
    }

    public function down(): void
    {
        // Conservar las filas que el administrador haya configurado.
    }
};
