<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('rs_newsletter_deliveries', function (Blueprint $t) {
            $t->unsignedTinyInteger('intentos')->default(0);
            $t->timestamp('reintentar_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('rs_newsletter_deliveries', fn (Blueprint $t) => $t->dropColumn(['intentos', 'reintentar_at']));
    }
};
