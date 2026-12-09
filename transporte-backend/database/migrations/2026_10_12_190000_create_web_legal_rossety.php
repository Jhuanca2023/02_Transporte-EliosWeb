<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Términos y condiciones + Política de privacidad de Rossety, editables por secciones desde
 * admin ▸ Tienda Virtual ▸ Términos y políticas. Las páginas públicas son /terminos-condiciones y /politica-privacidad.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('web_legal_rossety')) {
            Schema::create('web_legal_rossety', function (Blueprint $table) {
                $table->id('id_legal');
                $table->string('slug', 40)->unique();            // terminos | privacidad
                $table->string('titulo', 200);
                $table->string('subtitulo', 500)->nullable();
                $table->text('intro')->nullable();
                $table->string('actualizado', 80)->nullable();   // «Octubre de 2026»
                $table->longText('secciones')->nullable();       // JSON [{titulo, texto}]
                $table->char('Activo', 1)->default('S');
                $table->timestamps();
            });
        }

        $docs = [
            'terminos' => [
                'Términos y condiciones',
                'Las reglas claras para que comprar tu detalle sea tan lindo como recibirlo.',
                'Estos términos regulan el uso del sitio web de Detalles Rossety y las compras que realices a través de él o por WhatsApp. Al navegar, registrarte o hacer un pedido aceptas lo aquí indicado. Si no estás de acuerdo, te pedimos no utilizar el sitio.',
                [
                    ['Quiénes somos', "Detalles Rossety es un emprendimiento de detalles y regalos —ramos, peluches, cajas, accesorios y más— con taller en Relave, Ayacucho. Atendemos pedidos por la tienda web y por WhatsApp (989 914 154)."],
                    ['Uso del sitio y cuenta', "Puedes ver el catálogo sin registrarte. Para comprar y seguir tus pedidos puedes crear una cuenta con tu correo y contraseña.\nTe comprometes a dar datos verdaderos, cuidar tu contraseña y no usar el sitio para fines ilícitos o que afecten su funcionamiento."],
                    ['Productos y fotografías', "Cada detalle se elabora de forma artesanal, por lo que pueden existir pequeñas diferencias de tono, tamaño o acomodo respecto a las fotografías, que son referenciales. Si un producto no tuviera stock, te ofreceremos uno equivalente o la devolución de tu dinero, a tu elección."],
                    ['Precios y promociones', "Los precios están en soles (S/) e incluyen impuestos. Las promociones y cupones (por ejemplo ROSSETY10) tienen la vigencia y condiciones indicadas en cada campaña, están sujetos a stock y no son acumulables salvo que se diga lo contrario."],
                    ['Pedidos y personalización', "Puedes personalizar colores, peluche, chocolates, frase del listón y dedicatoria. Un pedido queda confirmado cuando recibimos tu pago y te lo confirmamos por WhatsApp. Para fechas especiales (San Valentín, Día de la Madre, Navidad) te recomendamos pedir con una semana de anticipación; el resto del año, con 2 a 3 días."],
                    ['Medios de pago', "Aceptamos Yape, transferencia bancaria (BCP) y, cuando está habilitado, pago con tarjeta mediante una pasarela segura. No guardamos los datos de tu tarjeta: los procesa directamente la pasarela de pago. En pagos por transferencia o Yape, el pedido se prepara cuando verificamos el abono."],
                    ['Entregas y envíos', "Hacemos delivery en Huamanga (Ayacucho), puedes recoger en nuestro taller de Relave y enviamos a todo el Perú por agencia (Shalom, Olva), con flete pagado por el cliente al recoger. Elegirás la fecha y el horario al comprar; si no hay nadie para recibir, coordinaremos una nueva entrega y podría aplicar un costo adicional."],
                    ['Cambios y devoluciones', "Como son detalles hechos a pedido y con productos perecibles (flores, chocolates), no se aceptan cambios por gusto. Si tu pedido llega dañado o distinto a lo acordado, escríbenos dentro de las 24 horas con fotos y lo reponemos o devolvemos tu dinero."],
                    ['Libro de Reclamaciones', "Contamos con Libro de Reclamaciones virtual, accesible desde el pie de página. Responderemos tu reclamo o queja en el plazo que establece la ley. Esto no impide acudir a otras vías de solución, como Indecopi."],
                    ['Propiedad intelectual', "El nombre Detalles Rossety, el logotipo, los textos, las fotografías y los diseños del sitio nos pertenecen o se usan con autorización. No puedes copiarlos ni usarlos sin nuestro permiso por escrito."],
                    ['Responsabilidad', "Hacemos lo posible para que el sitio funcione siempre, pero no garantizamos que esté libre de interrupciones. No respondemos por demoras causadas por hechos fuera de nuestro control (fuerza mayor, paros, fallas de transporte). Nada de esto limita los derechos que la ley reconoce a los consumidores."],
                    ['Cambios y contacto', "Podemos actualizar estos términos; la versión vigente es la publicada en esta página, con su fecha de actualización. ¿Dudas? Escríbenos por WhatsApp al 989 914 154."],
                ],
            ],
            'privacidad' => [
                'Política de privacidad',
                'Cuidamos tus datos con el mismo cariño con que armamos tus regalos.',
                'En Detalles Rossety protegemos tus datos personales conforme a la Ley N.° 29733, Ley de Protección de Datos Personales. Esta política explica qué datos recogemos, para qué los usamos y cuáles son tus derechos.',
                [
                    ['Qué datos recogemos', "Nombre, correo, teléfono y, cuando haces un pedido, la dirección, referencia y fecha de entrega, la dedicatoria que quieras incluir y los datos del comprobante (DNI o RUC si pides factura). Si compras con tarjeta, los datos de pago los recibe directamente la pasarela; nosotros no los vemos ni los guardamos."],
                    ['Para qué los usamos', "• Procesar, preparar y entregar tus pedidos.\n• Coordinar contigo por WhatsApp o correo.\n• Emitir tu boleta o factura.\n• Atender consultas, reclamos y sugerencias.\n• Enviarte novedades y ofertas, solo si te suscribes; puedes darte de baja cuando quieras."],
                    ['Con quién los compartimos', "Solo con quienes hacen posible tu pedido: la pasarela de pago, las agencias o repartidores de envío y los proveedores que alojan el sitio. No vendemos tu información. También podemos compartirla si una autoridad competente lo exige."],
                    ['Cookies y almacenamiento', "Usamos cookies y almacenamiento del navegador para recordar tu sesión, tu carrito, tus favoritos y tus direcciones, y para que el sitio funcione bien. Puedes borrarlos o bloquearlos desde tu navegador, aunque algunas funciones podrían dejar de funcionar."],
                    ['Cuánto tiempo los conservamos', "Mientras mantengas tu cuenta o sea necesario para atender tus pedidos, cumplir obligaciones tributarias y resolver posibles reclamos. Luego los eliminamos o anonimizamos."],
                    ['Seguridad', "Aplicamos medidas técnicas y organizativas razonables para proteger tu información contra accesos no autorizados, pérdida o alteración. Ningún sistema es infalible, por eso te pedimos también cuidar tu contraseña."],
                    ['Tus derechos', "Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos (derechos ARCO) escribiéndonos por WhatsApp al 989 914 154 o por los canales de contacto del sitio. Si consideras que no atendimos tu solicitud, puedes acudir a la Autoridad Nacional de Protección de Datos Personales."],
                    ['Menores de edad', "Nuestro sitio está dirigido a personas mayores de edad. Si eres menor, pide a tus padres o tutores que hagan la compra por ti."],
                    ['Cambios a esta política', "Podemos actualizarla cuando sea necesario. Publicaremos la versión vigente en esta página con su fecha de actualización."],
                ],
            ],
        ];

        foreach ($docs as $slug => [$titulo, $sub, $intro, $secs]) {
            if (DB::table('web_legal_rossety')->where('slug', $slug)->exists()) {
                continue;
            }
            DB::table('web_legal_rossety')->insert([
                'slug' => $slug, 'titulo' => $titulo, 'subtitulo' => $sub, 'intro' => $intro, 'actualizado' => 'Octubre de 2026',
                'secciones' => json_encode(array_map(fn ($s) => ['titulo' => $s[0], 'texto' => $s[1]], $secs), JSON_UNESCAPED_UNICODE),
                'Activo' => 'S', 'created_at' => now(), 'updated_at' => now(),
            ]);
        }

        // Menú del admin (Tienda Virtual)
        if (Schema::hasTable('sistema_menu') && Schema::hasTable('sistema_modulo')) {
            $idModulo = DB::table('sistema_modulo')->where('nombre', 'Tienda Virtual')->value('id_modulo');
            $m = DB::table('sistema_menu')->where('url', '/legal-rossety/index')->first();
            if (! $m && $idModulo) {
                $idMenu = (int) DB::table('sistema_menu')->insertGetId([
                    'nombre' => 'Términos y políticas', 'url' => '/legal-rossety/index', 'Activo' => 'S', 'id_modulo' => $idModulo,
                    'Icon' => 'gavel', 'orden' => (int) DB::table('sistema_menu')->where('id_modulo', $idModulo)->max('orden') + 1,
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            } else {
                $idMenu = (int) ($m->id_menu ?? 0);
            }
            if ($idMenu && Schema::hasTable('seguridad_roles_menu') && Schema::hasTable('seguridad_roles')) {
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
        Schema::dropIfExists('web_legal_rossety');
        if (Schema::hasTable('sistema_menu')) {
            $id = DB::table('sistema_menu')->where('url', '/legal-rossety/index')->value('id_menu');
            if ($id && Schema::hasTable('seguridad_roles_menu')) {
                DB::table('seguridad_roles_menu')->where('id_menu', $id)->delete();
            }
            DB::table('sistema_menu')->where('url', '/legal-rossety/index')->delete();
        }
    }
};
