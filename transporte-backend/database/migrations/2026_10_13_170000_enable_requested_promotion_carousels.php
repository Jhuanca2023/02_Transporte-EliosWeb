<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        // Only configure the two default groups requested; keep products and offers intact.
        foreach (['Promoción 2' => 'Peluches', 'Promoción 4' => 'Accesorios'] as $name => $title) {
            DB::table('web_promo_item')->where('nombre', $name)->where('home_section', 'tienda')
                ->update(['nombre' => $title, 'home_section' => 'propia']);
        }
    }

    public function down(): void {}
};
