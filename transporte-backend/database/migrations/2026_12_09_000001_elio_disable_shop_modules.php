<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Transportes Elio — sitio institucional.
 * Desactiva (Activo = 'N') los menús del admin que pertenecen a la tienda,
 * a las pasarelas de pago y a módulos de clientes anteriores que no existen
 * en la plantilla. No borra filas ni tablas.
 *
 * Guarda el estado previo en sistema_menu_elio_respaldo para que down()
 * deje cada menú exactamente como estaba.
 */
return new class extends Migration
{
    private array $urls = [
        // Comercio y pagos
        '/producto/index', '/producto/importar', '/categoria/index', '/popular/index',
        '/promocion/index', '/ofertas/index', '/producto-destacado/index', '/producto-catalogo/index',
        '/linea-producto/index', '/home-coleccion/index', '/popup-promo/index', '/promo-bloque/index',
        '/pedidos/index', '/facturas/index', '/balance_ventas/index', '/clientes-ventas/index',
        '/vendedor/index', '/suscripciones/index', '/envios/index', '/delivery/index',
        '/configuracion/pasarela', '/cuentas-pago/index', '/checkout-config/index', '/pasos-pedido/index',
        '/libro_reclamo/index', '/cajas/index', '/hot-wheels/index', '/ramos-detalles/index',
        '/lista-detalle/index', '/temporada/index', '/beneficio/index',
        // Páginas y bloques de clientes anteriores que no están en la plantilla
        '/planes/index', '/faq/index', '/legal-rossety/index', '/testimonios/index', '/lookbook/index',
        '/footer-banner/index', '/pagina-productos/index', '/pagina-maquinarias/index',
        '/pagina-galeria/index', '/videos/index', '/hero-slide/index', '/hero-card/index',
        '/confianza-item/index', '/eventos/index', '/publicaciones/index', '/contacto-landing/index',
    ];

    public function up(): void
    {
        if (!Schema::hasTable('sistema_menu')) {
            return;
        }

        if (!Schema::hasTable('sistema_menu_elio_respaldo')) {
            Schema::create('sistema_menu_elio_respaldo', function (Blueprint $table) {
                $table->unsignedBigInteger('id_menu')->primary();
                $table->string('activo_anterior', 1);
                $table->timestamp('created_at')->nullable();
            });
        }

        $filas = DB::table('sistema_menu')
            ->whereIn('url', $this->urls)
            ->where('Activo', 'S')
            ->get(['id_menu', 'Activo']);

        foreach ($filas as $fila) {
            DB::table('sistema_menu_elio_respaldo')->updateOrInsert(
                ['id_menu' => $fila->id_menu],
                ['activo_anterior' => $fila->Activo, 'created_at' => now()]
            );
        }

        DB::table('sistema_menu')
            ->whereIn('id_menu', $filas->pluck('id_menu'))
            ->update(['Activo' => 'N', 'updated_at' => now()]);
    }

    public function down(): void
    {
        if (!Schema::hasTable('sistema_menu') || !Schema::hasTable('sistema_menu_elio_respaldo')) {
            return;
        }

        foreach (DB::table('sistema_menu_elio_respaldo')->get() as $r) {
            DB::table('sistema_menu')->where('id_menu', $r->id_menu)
                ->update(['Activo' => $r->activo_anterior, 'updated_at' => now()]);
        }

        Schema::dropIfExists('sistema_menu_elio_respaldo');
    }
};
