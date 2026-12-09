<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rs_newsletter_config', function (Blueprint $t) {
            $t->id();
            $t->boolean('activo')->default(true);
            $t->unsignedTinyInteger('porcentaje')->default(10);
            $t->unsignedInteger('vigencia_dias')->default(30);
            $t->string('titulo')->default('Suscríbete y obtén {porcentaje}% de descuento');
            $t->string('subtitulo')->default('Recibe ofertas exclusivas, novedades y códigos especiales antes que nadie');
            $t->timestamps();
        });
        DB::table('rs_newsletter_config')->insert(['id' => 1, 'created_at' => now(), 'updated_at' => now()]);
        Schema::create('rs_newsletter_campaigns', function (Blueprint $t) {
            $t->id();
            $t->string('tipo');
            $t->string('asunto');
            $t->text('contenido');
            $t->string('url')->nullable();
            $t->unsignedTinyInteger('porcentaje')->nullable();
            $t->unsignedInteger('vigencia_dias')->default(30);
            $t->string('estado')->default('borrador');
            $t->timestamps();
        });
        Schema::create('rs_newsletter_coupons', function (Blueprint $t) {
            $t->id();
            $t->string('codigo', 40)->unique();
            $t->string('email')->index();
            $t->unsignedBigInteger('campaign_id')->nullable();
            $t->unsignedTinyInteger('porcentaje');
            $t->boolean('primera_compra')->default(false);
            $t->timestamp('vence_at');
            $t->unsignedBigInteger('pedido_id')->nullable();
            $t->string('reserva', 64)->nullable();
            $t->timestamp('reserva_hasta')->nullable();
            $t->timestamps();
        });
        Schema::create('rs_newsletter_deliveries', function (Blueprint $t) {
            $t->id();
            $t->unsignedBigInteger('campaign_id');
            $t->string('email');
            $t->string('estado')->default('pendiente');
            $t->text('error')->nullable();
            $t->timestamp('enviado_at')->nullable();
            $t->timestamps();
            $t->unique(['campaign_id', 'email']);
        });
        Schema::table('ope_pedidos', function (Blueprint $t) {
            $t->decimal('rs_descuento', 12, 2)->default(0);
            $t->string('rs_cupon', 40)->nullable();
            $t->decimal('rs_total', 12, 2)->nullable();
        });
        $mod = DB::table('sistema_modulo')->where('nombre', 'Tienda Virtual')->value('id_modulo');
        if ($mod) {
            $id = DB::table('sistema_menu')->insertGetId(['nombre' => 'Suscripciones y campañas', 'url' => '/suscripciones/index', 'id_modulo' => $mod, 'Icon' => 'email', 'orden' => 99, 'Activo' => 'S', 'created_at' => now(), 'updated_at' => now()]);
            foreach (DB::table('seguridad_roles')->pluck('id_roles') as $role) {
                DB::table('seguridad_roles_menu')->insert(['id_roles' => $role, 'id_menu' => $id]);
            }
        }
    }

    public function down(): void
    {
        $ids = DB::table('sistema_menu')->where('url', '/suscripciones/index')->pluck('id_menu');
        DB::table('seguridad_roles_menu')->whereIn('id_menu', $ids)->delete();
        DB::table('sistema_menu')->whereIn('id_menu', $ids)->delete();
        Schema::table('ope_pedidos', fn (Blueprint $t) => $t->dropColumn(['rs_descuento', 'rs_cupon', 'rs_total']));
        foreach (['rs_newsletter_deliveries', 'rs_newsletter_coupons', 'rs_newsletter_campaigns', 'rs_newsletter_config'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};
