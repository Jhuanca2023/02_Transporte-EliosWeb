<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Instalación nueva de Transportes Elio:
     *   php artisan migrate
     *   php artisan db:seed
     */
    public function run(): void
    {
        $this->call([
            ElioBaseSeeder::class,
            ElioAdminSeeder::class,
        ]);
    }
}
