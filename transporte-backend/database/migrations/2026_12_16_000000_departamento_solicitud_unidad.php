<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('web_contacto_mensaje', 'direccion') && ! Schema::hasColumn('web_contacto_mensaje', 'departamento')) {
            Schema::table('web_contacto_mensaje', function (Blueprint $table) {
                $table->renameColumn('direccion', 'departamento');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('web_contacto_mensaje', 'departamento') && ! Schema::hasColumn('web_contacto_mensaje', 'direccion')) {
            Schema::table('web_contacto_mensaje', function (Blueprint $table) {
                $table->renameColumn('departamento', 'direccion');
            });
        }
    }
};
