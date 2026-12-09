<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Enlace opcional al que lleva la captura de un testimonio al hacer clic (si está vacío, la imagen se amplía). */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('web_testimonios') && ! Schema::hasColumn('web_testimonios', 'url_enlace')) {
            Schema::table('web_testimonios', function (Blueprint $table) {
                $table->string('url_enlace', 500)->nullable()->after('url_captura');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('web_testimonios') && Schema::hasColumn('web_testimonios', 'url_enlace')) {
            Schema::table('web_testimonios', function (Blueprint $table) {
                $table->dropColumn('url_enlace');
            });
        }
    }
};
