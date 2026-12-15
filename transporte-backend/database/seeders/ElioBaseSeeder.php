<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Datos base del sitio y del panel: módulos, menús, roles, perfiles,
 * etiquetas, plantilla de correo, páginas y secciones del CMS.
 *
 * Solo llena tablas vacías, así que no pisa datos de una base en uso.
 * Las claves de inicio de sesión con Google/Microsoft quedan en blanco:
 * se configuran en el panel (Accesos & Seguridad → Acceso Google).
 */
class ElioBaseSeeder extends Seeder
{
    public function run(): void
    {
        $datos = json_decode(file_get_contents(database_path('seeders/data/elio_base.json')), true, 512, JSON_THROW_ON_ERROR);

        DB::statement('SET FOREIGN_KEY_CHECKS=0');
        foreach ($datos as $tabla => $filas) {
            if ($filas === [] || DB::table($tabla)->exists()) {
                continue;
            }
            foreach (array_chunk($filas, 200) as $lote) {
                DB::table($tabla)->insert($lote);
            }
            $this->command?->info("  $tabla: " . count($filas));
        }
        DB::statement('SET FOREIGN_KEY_CHECKS=1');

        // Venta de unidades: página, opción en el menú del sitio y módulo del panel (repetible)
        (require database_path('migrations/2026_12_14_000000_venta_de_unidades.php'))->up();
    }
}
