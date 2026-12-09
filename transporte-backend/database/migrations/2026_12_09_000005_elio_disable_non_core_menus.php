<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Transportes Elio — deja en el menú del admin solo las pantallas que existen.
 * Las pantallas de tienda/Rossety se retiraron del admin (ver _archivo_motor/2026-12-09_rossety_tienda),
 * así que todo menú activo cuya URL no esté en la lista del núcleo pasa a Activo = 'N'.
 * No borra filas. down() devuelve cada menú a su estado anterior.
 */
return new class extends Migration
{
    private array $nucleo = [
        '/dashboard/default', '/charts/echarts', '/usuarios/index', '/perfiles/index', '/roles/index',
        '/menu/index', '/menu/orden', '/administracion-etiquetas/index', '/objetos/index', '/profile/index',
        '/backup/index', '/plantillas-correo/index', '/metadatospagina/index', '/configuracion/auth-proveedor',
        '/configuracion/favicon', '/contacto-mensajes/index', '/informe-sistema/index', '/informe_sistema/index',
    ];

    public function up(): void
    {
        if (!Schema::hasTable('sistema_menu')) {
            return;
        }

        if (!Schema::hasTable('sistema_menu_elio_respaldo_nucleo')) {
            Schema::create('sistema_menu_elio_respaldo_nucleo', function (Blueprint $table) {
                $table->unsignedBigInteger('id_menu')->primary();
                $table->string('activo_anterior', 1);
                $table->timestamp('created_at')->nullable();
            });
        }

        $filas = DB::table('sistema_menu')
            ->where('Activo', 'S')
            ->whereNotNull('url')
            ->where('url', '<>', '')
            ->whereNotIn('url', $this->nucleo)
            ->get(['id_menu', 'Activo']);

        foreach ($filas as $fila) {
            DB::table('sistema_menu_elio_respaldo_nucleo')->updateOrInsert(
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
        if (!Schema::hasTable('sistema_menu') || !Schema::hasTable('sistema_menu_elio_respaldo_nucleo')) {
            return;
        }

        foreach (DB::table('sistema_menu_elio_respaldo_nucleo')->get() as $r) {
            DB::table('sistema_menu')->where('id_menu', $r->id_menu)
                ->update(['Activo' => $r->activo_anterior, 'updated_at' => now()]);
        }

        Schema::dropIfExists('sistema_menu_elio_respaldo_nucleo');
    }
};
