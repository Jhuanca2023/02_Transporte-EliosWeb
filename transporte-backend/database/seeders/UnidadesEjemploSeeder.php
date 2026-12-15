<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Unidades de ejemplo para revisar el catálogo de venta (no se ejecuta con DatabaseSeeder).
 * Llevan la marca "Ejemplo", no se envían a buscadores y se borran desde el panel.
 *
 *   php artisan db:seed --class=UnidadesEjemploSeeder
 */
class UnidadesEjemploSeeder extends Seeder
{
    public function run(): void
    {
        $cat = DB::table('web_unidad_categoria')->where('Activo', 'S')->pluck('id_categoria', 'slug');
        $img = fn (string ...$f) => json_encode(array_map(fn ($x) => ['src' => "assets/images/{$x}", 'alt' => ''], $f), JSON_UNESCAPED_SLASHES);
        $car = fn (array $c) => json_encode(array_map(fn ($k, $v) => ['nombre' => is_int($k) ? '' : $k, 'valor' => $v], array_keys($c), $c), JSON_UNESCAPED_UNICODE);

        $tracto = ['Motor' => '13 L, 440 HP', 'Transmisión' => 'Automatizada de 12 velocidades', 'Configuración' => '6x4', 'GPS satelital', 'Mantenimiento en concesionario'];
        $cisterna = ['Capacidad' => '9,000 galones', 'Compartimentos' => '4', 'Material' => 'Acero al carbono', 'Equipo para materiales peligrosos', 'Válvulas de emergencia'];
        $unidades = [
            ['tractocamiones', 'Tractocamión Mercedes-Benz Actros 2646', 'Mercedes-Benz', 'Actros 2646', 2021, 312000, 'seminuevo', 'disponible', 98000, 'S', $tracto, ['hero/flota-mercedes-actros-elio.webp', 'services/actros-cisterna-atardecer.webp', 'hero/camion-ruta-montana-noche-sm.webp']],
            ['cisternas', 'Cisterna de combustible 9,000 galones', 'Volvo', 'FH 460', 2020, 405000, 'usado', 'disponible', 125000, 'S', $cisterna, ['fleet/cisterna-combustible-volvo.webp', 'fleet/cisternas-volvo-elio-sm.webp', 'services/cisterna-ruta-andina.webp', 'fleet/patio-cisternas.webp']],
            ['tractocamiones', 'Tractocamión Volvo FH 460', 'Volvo', 'FH 460', 2019, 498000, 'usado', 'reservada', null, 'N', $tracto, ['fleet/cisternas-volvo-elio-sm.webp', 'fleet/patio-unidades-planta.webp']],
            ['camiones', 'Camión de carga Freightliner M2', 'Freightliner', 'M2 106', 2020, 280000, 'usado', 'disponible', 68000, 'N', ['Carga útil' => '12 t', 'Carrocería' => 'Furgón', 'Aire acondicionado'], ['services/camion-carga-panamericana-peru-sm.webp', 'services/camion-montanas-tormenta-sm.webp']],
            ['camionetas', 'Camioneta de escolta Toyota Hilux 4x4', 'Toyota', 'Hilux 4x4', 2022, 98000, 'seminuevo', 'disponible', 135000, 'N', ['Tracción' => '4x4', 'Combustible' => 'Diésel', 'Circulina y pértiga', 'Kit de emergencia'], ['services/conductor-vista-carretera-sm.webp']],
            ['cisternas', 'Cisterna de combustible 8,000 galones', 'Volvo', 'FM 440', 2018, 560000, 'usado', 'vendida', 89000, 'N', $cisterna, ['services/cisterna-ruta-andina.webp', 'services/descarga-combustible-cisterna-sm.webp']],
            ['tractocamiones', 'Tractocamión Mercedes-Benz Actros 3344', 'Mercedes-Benz', 'Actros 3344', 2022, 210000, 'seminuevo', 'disponible', 112000, 'N', $tracto, ['services/actros-cisterna-atardecer.webp', 'hero/flota-mercedes-actros-elio-sm.webp']],
            ['camiones', 'Camión plataforma Volvo FMX', 'Volvo', 'FMX 500', 2019, 350000, 'usado', 'disponible', null, 'N', ['Carrocería' => 'Plataforma', 'Configuración' => '6x4'], ['services/camion-montanas-tormenta-sm.webp', 'services/panamericana-sur-peru-sm.webp']],
            ['cisternas', 'Cisterna de combustible 10,000 galones', 'Volvo', 'FH 500', 2021, 260000, 'seminuevo', 'disponible', 148000, 'N', $cisterna, ['fleet/patio-cisternas.webp', 'fleet/cisterna-combustible-volvo.webp']],
            ['camionetas', 'Camioneta Nissan Frontier 4x4', 'Nissan', 'Frontier 4x4', 2021, 120000, 'usado', 'disponible', 105000, 'N', ['Tracción' => '4x4', 'Combustible' => 'Diésel'], []],
        ];

        foreach ($unidades as $i => [$c, $titulo, $marca, $modelo, $anio, $km, $cond, $estado, $precio, $dest, $caract, $fotos]) {
            $slug = Str::slug($titulo) . '-ejemplo';
            if (DB::table('web_unidad')->where('slug', $slug)->exists()) {
                continue;
            }
            $id = DB::table('web_unidad')->insertGetId([
                'id_categoria' => $cat[$c] ?? null, 'slug' => $slug, 'codigo' => '', 'titulo' => $titulo, 'marca' => $marca, 'modelo' => $modelo,
                'anio' => $anio, 'kilometraje' => $km, 'condicion' => $cond, 'estado' => $estado, 'precio' => $precio,
                'moneda' => $c === 'camionetas' ? 'PEN' : 'USD', 'ubicacion' => $i % 3 ? 'Arequipa' : 'Lima',
                'resumen' => 'Unidad de ejemplo para revisar cómo se ve el catálogo.',
                'descripcion' => "Unidad de ejemplo: estos datos no son reales.\nReemplácela o elimínela desde el panel, en Venta de unidades.",
                'caracteristicas' => $car($caract), 'imagenes' => $img(...$fotos), 'destacado' => $dest,
                'es_ejemplo' => 'S', 'visible' => 'S', 'Activo' => 'S', 'created_at' => now()->subMinutes(count($unidades) - $i), 'updated_at' => now(),
            ]);
            DB::table('web_unidad')->where('id_unidad', $id)->update(['codigo' => 'EJ-' . str_pad((string) $id, 4, '0', STR_PAD_LEFT)]);
        }
    }
}
