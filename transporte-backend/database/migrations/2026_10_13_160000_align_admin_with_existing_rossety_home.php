<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        // Preserve assignments and discounts; these destinations have no renderer in the original website.
        DB::table('web_promo_item')->whereIn('home_section', ['propia', 'coleccion'])
            ->update(['home_section' => 'tienda']);

        // These were inherited demo groups, not sections of the Rossety homepage.
        $defaults = [
            ['Ramos y detalles', 'Arreglos florales'],
            ['Peluches', 'Detalles con peluche'],
            ['Cajas de regalo', 'Regalos personalizados'],
            ['Accesorios', 'Complementos para regalar'],
        ];
        foreach ($defaults as $index => [$name, $category]) {
            DB::table('web_promo_item')->where('nombre', $name)->where('categoria', $category)
                ->update(['nombre' => 'Promoción '.($index + 1), 'categoria' => null]);
        }
    }

    public function down(): void {}
};
