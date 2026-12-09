<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Proceso de compra «Pasarela de pago» (Perfil ▸ Entrega ▸ Pago), editable desde el admin (Tienda Virtual ▸ Checkout).
 * Tablas con prefijo web_checkout_: config, métodos de pago, opciones de entrega + franjas horarias,
 * y ocasiones + sugerencias para la dedicatoria.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('web_checkout_config')) {
            Schema::create('web_checkout_config', function (Blueprint $t) {
                $t->unsignedInteger('id')->primary();
                $t->unsignedSmallInteger('dias_minimos')->default(1);      // anticipación mínima para entregar
                $t->unsignedSmallInteger('dias_visibles')->default(14);    // cuántos días se pueden elegir
                $t->char('entrega_domingos', 1)->default('S');
                $t->unsignedSmallInteger('dedicatoria_max')->default(240);
                $t->char('dedicatoria_activa', 1)->default('S');
                $t->timestamps();
            });
            DB::table('web_checkout_config')->insert(['id' => 1, 'created_at' => now(), 'updated_at' => now()]);
        }

        if (! Schema::hasTable('web_checkout_metodo')) {
            Schema::create('web_checkout_metodo', function (Blueprint $t) {
                $t->increments('id');
                $t->string('codigo', 40)->unique();
                $t->string('nombre', 80);
                $t->string('descripcion', 200)->nullable();
                $t->text('instrucciones')->nullable();        // admite {yape_numero} {yape_titular} {bcp_numero} {bcp_titular} {total}
                $t->string('marcas', 200)->nullable();        // logos: visa,maestro,mastercard,amex,diners,pagoefectivo
                $t->char('solo_pasarela', 1)->default('N');   // S = solo aparece cuando hay una pasarela de pago activa
                $t->char('Activo', 1)->default('S');
                $t->unsignedSmallInteger('orden')->default(0);
                $t->timestamps();
            });
            $now = now();
            DB::table('web_checkout_metodo')->insert([
                ['codigo' => 'whatsapp', 'nombre' => 'Pedido por WhatsApp', 'descripcion' => 'Coordinas el pago y la entrega con nuestra asesora', 'instrucciones' => 'Enviaremos tu pedido a nuestra asesora por WhatsApp. Ella confirmará el stock y te indicará cómo pagar.', 'marcas' => null, 'solo_pasarela' => 'N', 'Activo' => 'S', 'orden' => 1, 'created_at' => $now, 'updated_at' => $now],
                ['codigo' => 'yape', 'nombre' => 'Yape', 'descripcion' => null, 'instrucciones' => 'Yapea {total} al número {yape_numero} a nombre de {yape_titular} y envíanos la captura por WhatsApp.', 'marcas' => 'yape', 'solo_pasarela' => 'N', 'Activo' => 'S', 'orden' => 2, 'created_at' => $now, 'updated_at' => $now],
                ['codigo' => 'tarjeta_debito', 'nombre' => 'Tarjeta de débito', 'descripcion' => null, 'instrucciones' => 'Serás redirigido a la pasarela segura para ingresar los datos de tu tarjeta.', 'marcas' => 'visa,maestro,mastercard', 'solo_pasarela' => 'S', 'Activo' => 'S', 'orden' => 3, 'created_at' => $now, 'updated_at' => $now],
                ['codigo' => 'tarjeta_credito', 'nombre' => 'Tarjeta de crédito', 'descripcion' => null, 'instrucciones' => 'Serás redirigido a la pasarela segura para ingresar los datos de tu tarjeta.', 'marcas' => 'amex,visa,diners,mastercard', 'solo_pasarela' => 'S', 'Activo' => 'S', 'orden' => 4, 'created_at' => $now, 'updated_at' => $now],
                ['codigo' => 'pagoefectivo', 'nombre' => 'Pago Efectivo', 'descripcion' => null, 'instrucciones' => 'Generaremos un código CIP para que pagues en agentes, bodegas o desde la banca por internet.', 'marcas' => 'pagoefectivo', 'solo_pasarela' => 'S', 'Activo' => 'S', 'orden' => 5, 'created_at' => $now, 'updated_at' => $now],
                ['codigo' => 'transferencia', 'nombre' => 'Transferencia bancaria', 'descripcion' => null, 'instrucciones' => 'Transfiere {total} a la cuenta BCP {bcp_numero} a nombre de {bcp_titular} y envíanos el comprobante por WhatsApp.', 'marcas' => null, 'solo_pasarela' => 'N', 'Activo' => 'S', 'orden' => 6, 'created_at' => $now, 'updated_at' => $now],
            ]);
        }

        if (! Schema::hasTable('web_checkout_opcion')) {
            Schema::create('web_checkout_opcion', function (Blueprint $t) {
                $t->increments('id');
                $t->string('nombre', 80);
                $t->string('descripcion', 200)->nullable();
                $t->enum('tipo', ['domicilio', 'recojo'])->default('domicilio');
                $t->enum('zona', ['local', 'nacional'])->default('local');   // local = Huamanga (delivery propio); nacional = otras ciudades
                $t->decimal('costo', 8, 2)->default(0);
                $t->decimal('gratis_desde', 10, 2)->nullable();               // envío gratis desde este monto
                $t->string('nota_costo', 120)->nullable();                    // texto cuando el costo se coordina (p. ej. «Flete a cargo del cliente»)
                $t->char('Activo', 1)->default('S');
                $t->unsignedSmallInteger('orden')->default(0);
                $t->timestamps();
            });
            $now = now();
            $deliveryId = DB::table('web_checkout_opcion')->insertGetId(['nombre' => 'Delivery Clásico', 'descripcion' => 'Entrega en Huamanga el día elegido', 'tipo' => 'domicilio', 'zona' => 'local', 'costo' => 10, 'gratis_desde' => null, 'nota_costo' => null, 'Activo' => 'S', 'orden' => 1, 'created_at' => $now, 'updated_at' => $now]);
            DB::table('web_checkout_opcion')->insert([
                ['nombre' => 'Recojo en tienda', 'descripcion' => 'Recoge tu pedido en nuestro taller', 'tipo' => 'recojo', 'zona' => 'local', 'costo' => 0, 'gratis_desde' => null, 'nota_costo' => null, 'Activo' => 'S', 'orden' => 2, 'created_at' => $now, 'updated_at' => $now],
                ['nombre' => 'Envío por agencia', 'descripcion' => 'Enviamos a todo el Perú por agencia (Shalom, Olva)', 'tipo' => 'domicilio', 'zona' => 'nacional', 'costo' => 0, 'gratis_desde' => null, 'nota_costo' => 'Flete a cargo del cliente', 'Activo' => 'S', 'orden' => 3, 'created_at' => $now, 'updated_at' => $now],
            ]);
        }

        if (! Schema::hasTable('web_checkout_franja')) {
            Schema::create('web_checkout_franja', function (Blueprint $t) {
                $t->increments('id');
                $t->unsignedInteger('id_opcion');
                $t->string('etiqueta', 60);
                $t->char('Activo', 1)->default('S');
                $t->unsignedSmallInteger('orden')->default(0);
                $t->timestamps();
                $t->index('id_opcion');
            });
            $delivery = DB::table('web_checkout_opcion')->where('nombre', 'Delivery Clásico')->value('id');
            if ($delivery) {
                foreach (['09:00 a. m. – 12:00 p. m.', '12:00 p. m. – 03:00 p. m.', '03:00 p. m. – 06:00 p. m.', '06:00 p. m. – 08:00 p. m.'] as $i => $e) {
                    DB::table('web_checkout_franja')->insert(['id_opcion' => $delivery, 'etiqueta' => $e, 'Activo' => 'S', 'orden' => $i + 1, 'created_at' => now(), 'updated_at' => now()]);
                }
            }
        }

        if (! Schema::hasTable('web_checkout_ocasion')) {
            Schema::create('web_checkout_ocasion', function (Blueprint $t) {
                $t->increments('id');
                $t->string('nombre', 60);
                $t->char('Activo', 1)->default('S');
                $t->unsignedSmallInteger('orden')->default(0);
                $t->timestamps();
            });
        }
        if (! Schema::hasTable('web_checkout_sugerencia')) {
            Schema::create('web_checkout_sugerencia', function (Blueprint $t) {
                $t->increments('id');
                $t->unsignedInteger('id_ocasion');
                $t->string('texto', 240);
                $t->char('Activo', 1)->default('S');
                $t->unsignedSmallInteger('orden')->default(0);
                $t->timestamps();
                $t->index('id_ocasion');
            });
        }
        if (DB::table('web_checkout_ocasion')->count() === 0) {
            $datos = [
                'Nacimientos' => ['¡Bienvenido al mundo, pequeño! Que tu llegada llene de luz y alegría a toda la familia.', 'Felicidades por esta nueva vida. Que crezca rodeado de mucho amor.', 'Un angelito más en casa. ¡Muchas felicidades, papás!'],
                'Agradecimiento' => ['Gracias por cada palabra y cada momento compartido. Que todos tus días estén llenos de alegría. Con mucho cariño y agradecimiento.', '¡Gracias por demostrarme que siempre puedo contar contigo!', 'No hay regalo que se compare con todo lo que haces por mí, pero espero que este detalle te saque una sonrisa. Gracias por estar siempre.'],
                'Amor' => ['Eres la persona que quiero.', 'Hemos pasado momentos increíbles, buenos, malos pero sobre todo: inolvidables. Cada uno es muy importante para mí. Te amo.', 'Gracias por estar a mi lado siempre.', 'Las flores más lindas para la persona más bella. Llenas mis días de mucha alegría. Con todo mi amor para ti.'],
                'Condolencias' => ['Te acompañamos en este momento de dolor. Que el recuerdo de tu ser querido te dé fortaleza.', 'Nuestras más sinceras condolencias. Estamos contigo.', 'Que la paz y el cariño de quienes te queremos te abracen en estos días.'],
                'Aniversario' => ['Feliz aniversario, amor mío.', 'Te amo hoy más que nunca.', 'Un año más juntos es un regalo.', 'Gracias por tantos momentos felices. ¡Feliz aniversario!'],
                'Cumpleaños' => ['¡Feliz cumpleaños! Que este nuevo año de vida esté lleno de alegría y sueños cumplidos.', 'Hoy celebramos lo mucho que vales. ¡Muchas felicidades!', 'Que todos tus deseos se hagan realidad. ¡Disfruta tu día!'],
                'Matrimonio' => ['¡Felicidades por su matrimonio! Que el amor los acompañe siempre.', 'Que esta nueva etapa juntos esté llena de felicidad. ¡Los queremos mucho!', 'Hoy comienza su mejor historia. ¡Enhorabuena!'],
                'Amistad' => ['Gracias por ser mi amigo/a.', 'Siempre estás ahí para mí.', 'Tu amistad es un regalo valioso.'],
                'Mejórate Pronto' => ['Te deseamos una pronta recuperación. ¡Ánimo, eres fuerte!', 'Que este detalle te saque una sonrisa mientras te recuperas. Mejórate pronto.', 'Pensamos mucho en ti. ¡Recupérate pronto!'],
            ];
            $o = 0;
            foreach ($datos as $nombre => $textos) {
                $id = DB::table('web_checkout_ocasion')->insertGetId(['nombre' => $nombre, 'Activo' => 'S', 'orden' => ++$o, 'created_at' => now(), 'updated_at' => now()]);
                foreach ($textos as $i => $texto) {
                    DB::table('web_checkout_sugerencia')->insert(['id_ocasion' => $id, 'texto' => $texto, 'Activo' => 'S', 'orden' => $i + 1, 'created_at' => now(), 'updated_at' => now()]);
                }
            }
        }

        $this->menu();
    }

    /** Menú del admin: «Checkout» dentro de Tienda Virtual (después de «Temporada»). */
    private function menu(): void
    {
        if (! Schema::hasTable('sistema_menu') || ! Schema::hasTable('sistema_modulo')) {
            return;
        }
        $idModulo = DB::table('sistema_modulo')->where('nombre', 'Tienda Virtual')->value('id_modulo');
        if (! $idModulo) {
            return;
        }
        $url = '/checkout-config/index';
        $exists = DB::table('sistema_menu')->where('url', $url)->first();
        if ($exists) {
            $idMenu = (int) $exists->id_menu;
            DB::table('sistema_menu')->where('id_menu', $idMenu)->update(['Activo' => 'S', 'nombre' => 'Checkout', 'id_modulo' => $idModulo, 'updated_at' => now()]);
        } else {
            $orden = (int) DB::table('sistema_menu')->where('id_modulo', $idModulo)->max('orden') + 1;
            $idMenu = (int) DB::table('sistema_menu')->insertGetId([
                'nombre' => 'Checkout', 'url' => $url, 'Activo' => 'S', 'id_modulo' => $idModulo,
                'Icon' => 'shopping_cart_checkout', 'orden' => $orden, 'created_at' => now(), 'updated_at' => now(),
            ]);
        }
        if (Schema::hasTable('seguridad_roles_menu') && Schema::hasTable('seguridad_roles')) {
            foreach (DB::table('seguridad_roles')->pluck('id_roles') as $idRoles) {
                if (! DB::table('seguridad_roles_menu')->where('id_roles', $idRoles)->where('id_menu', $idMenu)->exists()) {
                    DB::table('seguridad_roles_menu')->insert(['id_roles' => $idRoles, 'id_menu' => $idMenu]);
                }
            }
        }
    }

    public function down(): void
    {
        foreach (['web_checkout_sugerencia', 'web_checkout_ocasion', 'web_checkout_franja', 'web_checkout_opcion', 'web_checkout_metodo', 'web_checkout_config'] as $t) {
            Schema::dropIfExists($t);
        }
        if (Schema::hasTable('sistema_menu')) {
            DB::table('sistema_menu')->where('url', '/checkout-config/index')->delete();
        }
    }
};
