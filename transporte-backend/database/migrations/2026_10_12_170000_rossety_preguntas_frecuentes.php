<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Preguntas frecuentes de Rossety (home, debajo de «Opiniones»). Se marcan con badge_seccion = "rossety",
 * igual que las opiniones, para convivir con los datos heredados. Editables en admin ▸ Tienda Virtual ▸ Preguntas frecuentes.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('web_preguntas_frecuentes')) {
            return;
        }
        Schema::table('web_preguntas_frecuentes', function (Blueprint $table) {
            if (! Schema::hasColumn('web_preguntas_frecuentes', 'seccion_eyebrow')) {
                $table->string('seccion_eyebrow', 200)->nullable();
            }
            if (! Schema::hasColumn('web_preguntas_frecuentes', 'seccion_texto')) {
                $table->string('seccion_texto', 500)->nullable();
            }
        });

        if (DB::table('web_preguntas_frecuentes')->where('badge_seccion', 'rossety')->count() === 0) {
            $faqs = [
                ['¿Puedo personalizar mi ramo o detalle?', 'Sí. Puedes elegir los colores, el peluche, los chocolates y la frase del listón o la tarjeta. Cuéntanos tu idea por WhatsApp y la armamos a tu gusto.'],
                ['¿Con cuánta anticipación debo hacer mi pedido?', 'Recomendamos pedir con 2 a 3 días de anticipación. En fechas especiales (San Valentín, Día de la Madre, Navidad) te sugerimos reservar con una semana.'],
                ['¿Hacen entregas a domicilio?', 'Sí. Hacemos delivery en Huamanga (Ayacucho) y también puedes recoger tu pedido en nuestro taller en Relave. Al comprar eliges tu dirección, la fecha y el horario de entrega.'],
                ['¿Envían a otras ciudades del Perú?', 'Enviamos a todo el país por agencia (Shalom, Olva). El flete lo paga el cliente al recoger y te lo confirmamos por WhatsApp.'],
                ['¿Cómo puedo pagar?', 'Puedes pagar por Yape o transferencia BCP, y cuando la pasarela está habilitada, también con tarjeta de débito o crédito. Todos los datos de pago aparecen al finalizar tu compra.'],
                ['¿Venden cajas y accesorios por mayor?', 'Sí. Las cajas tienen precio especial desde 3 o 6 unidades, y por docena en algunos modelos. Mira la categoría Cajas de Regalo o escríbenos para cotizar tu pedido.'],
                ['¿Pueden agregar una dedicatoria?', 'Claro. En el resumen de tu compra puedes redactar una dedicatoria con sugerencias por ocasión (cumpleaños, aniversario, amor, amistad y más) y la incluimos en tu regalo.'],
                ['¿Emiten boleta o factura?', 'Sí. Al finalizar la compra eliges boleta o factura; para factura necesitamos tu RUC y razón social.'],
            ];
            foreach ($faqs as $i => [$q, $a]) {
                DB::table('web_preguntas_frecuentes')->insert([
                    'badge_seccion' => 'rossety',
                    'seccion_eyebrow' => 'Resolvemos tus dudas',
                    'seccion_titulo' => 'Preguntas frecuentes',
                    'seccion_texto' => 'Todo lo que necesitas saber antes de hacer tu pedido.',
                    'pregunta' => $q, 'respuesta' => $a, 'orden' => 100 + $i, 'Activo' => 'S',
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
        }

        // Menú del admin: la entrada «FAQ» heredada se renombra y se reactiva
        if (Schema::hasTable('sistema_menu')) {
            $m = DB::table('sistema_menu')->where('url', '/faq/index')->first();
            $idModulo = DB::table('sistema_modulo')->where('nombre', 'Tienda Virtual')->value('id_modulo');
            if ($m) {
                DB::table('sistema_menu')->where('id_menu', $m->id_menu)->update(['nombre' => 'Preguntas frecuentes', 'Activo' => 'S', 'id_modulo' => $idModulo ?: $m->id_modulo, 'Icon' => 'help_outline', 'updated_at' => now()]);
                $idMenu = (int) $m->id_menu;
            } elseif ($idModulo) {
                $idMenu = (int) DB::table('sistema_menu')->insertGetId([
                    'nombre' => 'Preguntas frecuentes', 'url' => '/faq/index', 'Activo' => 'S', 'id_modulo' => $idModulo,
                    'Icon' => 'help_outline', 'orden' => (int) DB::table('sistema_menu')->where('id_modulo', $idModulo)->max('orden') + 1,
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            if (! empty($idMenu) && Schema::hasTable('seguridad_roles_menu') && Schema::hasTable('seguridad_roles')) {
                foreach (DB::table('seguridad_roles')->pluck('id_roles') as $idRoles) {
                    if (! DB::table('seguridad_roles_menu')->where('id_roles', $idRoles)->where('id_menu', $idMenu)->exists()) {
                        DB::table('seguridad_roles_menu')->insert(['id_roles' => $idRoles, 'id_menu' => $idMenu]);
                    }
                }
            }
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('web_preguntas_frecuentes')) {
            DB::table('web_preguntas_frecuentes')->where('badge_seccion', 'rossety')->delete();
            Schema::table('web_preguntas_frecuentes', function (Blueprint $table) {
                foreach (['seccion_eyebrow', 'seccion_texto'] as $c) {
                    if (Schema::hasColumn('web_preguntas_frecuentes', $c)) {
                        $table->dropColumn($c);
                    }
                }
            });
        }
    }
};
