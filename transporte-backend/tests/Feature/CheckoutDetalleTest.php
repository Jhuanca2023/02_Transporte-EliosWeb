<?php

namespace Tests\Feature;

use App\Http\Controllers\Web\RossetyController;
use App\Models\OpePedidos;
use App\Support\RossetyCheckout;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class CheckoutDetalleTest extends TestCase
{
    use DatabaseTransactions;

    private function checkoutRequest(string $modo, array $envio = []): Request
    {
        $product = DB::table('administracion_producto')->where('Activo', 'S')->where('stock', '>', 0)->whereNotNull('slug')->first();
        $option = collect(RossetyCheckout::opciones())->firstWhere('tipo', $modo);
        $method = collect(RossetyCheckout::metodos())->first(fn ($m) => in_array($m['codigo'], ['whatsapp', 'yape', 'transferencia']));
        $this->assertNotNull($product);
        $this->assertNotNull($option);
        return Request::create('/rossety/pedido', 'POST', [
            'items' => [['id' => $product->slug, 'qty' => 1]],
            'cliente' => ['nombre' => 'Prueba', 'apellidos' => 'Checkout', 'correo' => 'qa-checkout@example.test', 'telefono' => '999999999', 'documento' => '12345678'],
            'envio' => $envio,
            'entrega' => ['modo' => $modo, 'opcion_id' => $option['id'], 'fecha' => now()->addDays((int) RossetyCheckout::config()['dias_minimos'])->format('Y-m-d'), 'franja_id' => $option['franjas'][0]['id'] ?? null],
            'pago' => ['codigo' => $method['codigo']],
        ]);
    }

    private function prepare(Request $request): array
    {
        $prepared = (new \ReflectionMethod(RossetyController::class, 'armarPedido'))->invoke(app(RossetyController::class), $request);
        $this->assertIsArray($prepared, is_object($prepared) ? $prepared->getContent() : '');
        return $prepared;
    }

    public function test_pickup_needs_no_customer_address_and_uses_configured_store(): void
    {
        $prepared = $this->prepare($this->checkoutRequest('recojo'));
        $this->assertSame('Recojo en tienda: '.RossetyCheckout::sede()['direccion'], $prepared['data']['envio']['direccion']);
        $this->assertSame('Prueba Checkout', $prepared['data']['entrega']['destinatario']);
        $this->assertSame('', $prepared['data']['envio']['provincia']);
        $this->assertSame('recojo', $prepared['entrega']['modo']);
    }

    public function test_pickup_passes_the_legacy_whatsapp_and_manual_validation(): void
    {
        DB::table('pago_pasarela')->update(['is_activo' => 0]);
        DB::table('pago_pasarela')->where('codigo', 'whatsapp')->update(['is_activo' => 1]);
        DB::table('web_checkout_metodo')->where('codigo', 'whatsapp')->update(['Activo' => 'S']);
        foreach (['enviar_pedido_whatsapp', 'enviar_pago_sin_culqi'] as $method) {
            $request = $this->checkoutRequest('recojo');
            $this->prepare($request);
            // Detener antes de crear/cobrar: llegar al guard del carrito demuestra que pasó el validador real.
            \Gloudemans\Shoppingcart\Facades\Cart::destroy();
            $response = app(\App\Http\Controllers\Web\CheckoutController::class)->{$method}($request);
            $this->assertSame('El carrito está vacío. Seleccione al menos un producto', $response->getData(true)['message']);
        }
    }

    public function test_pickup_passes_online_validation_but_legacy_requests_still_require_location(): void
    {
        $request = $this->checkoutRequest('recojo');
        $prepared = $this->prepare($request);
        $request->merge(['form_data' => $prepared['campos']]);
        $controller = app(\App\Http\Controllers\Web\CheckoutController::class);
        $validate = new \ReflectionMethod($controller, 'validarDatosCheckout');
        $this->assertNull($validate->invoke($controller, $request, false, 'izipay'));
        $request->attributes->remove('rs_checkout');
        $this->assertSame('Completa el campo departamento antes de pagar.', $validate->invoke($controller, $request, false, 'izipay'));
        $this->expectException(\Illuminate\Validation\ValidationException::class);
        $controller->enviar_pago_sin_culqi($request);
    }

    public function test_manifest_uses_page_origin_even_when_app_url_is_localhost(): void
    {
        config(['app.url' => 'http://localhost:8000']);
        $response = $this->get('http://127.0.0.1:8000/checkout')->assertOk();
        $response->assertSee('<link rel="manifest" href="/favicon/site.webmanifest?v=', false);
        $response->assertDontSee('<link rel="manifest" href="http://localhost', false);
        $this->assertFileExists(public_path('favicon/site.webmanifest'));
    }

    public function test_pickup_ignores_buyers_city_and_cannot_be_relabelled_as_delivery(): void
    {
        $request = $this->checkoutRequest('recojo', ['direccion' => 'Casa del cliente', 'departamento' => 'La Libertad', 'provincia' => 'Trujillo', 'distrito' => 'Huanchaco']);
        $prepared = $this->prepare($request);
        $this->assertSame('Recojo en tienda: '.RossetyCheckout::sede()['direccion'], $prepared['data']['envio']['direccion']);
        $entrega = $request->input('entrega');
        $entrega['modo'] = 'agencia';
        $this->expectException(\Illuminate\Validation\ValidationException::class);
        RossetyCheckout::calcularEntrega($entrega, $request->input('envio'), 10);
    }

    public function test_agency_needs_destination_but_no_street_or_map(): void
    {
        $request = $this->checkoutRequest('agencia', ['departamento' => 'La Libertad', 'provincia' => 'Trujillo', 'distrito' => 'Huanchaco']);
        $prepared = $this->prepare($request);
        $this->assertSame('Recojo en agencia: por coordinar', $prepared['data']['envio']['direccion']);
        $this->assertSame('', $prepared['data']['entrega']['mapa']);
        $this->assertSame('agencia', $prepared['entrega']['modo']);
    }

    public function test_home_delivery_still_requires_an_address(): void
    {
        $request = $this->checkoutRequest('domicilio');
        $this->expectException(\Illuminate\Validation\ValidationException::class);
        $this->prepare($request);
    }

    public function test_home_delivery_accepts_any_destination_as_a_request_with_shipping_pending(): void
    {
        foreach ([
            ['direccion' => 'Dirección de prueba S/N', 'departamento' => 'Ayacucho', 'provincia' => 'Parinacochas', 'distrito' => 'Pullo'],
            ['direccion' => 'Dirección de prueba S/N', 'departamento' => 'La Libertad', 'provincia' => 'Trujillo', 'distrito' => 'Huanchaco'],
        ] as $envio) {
            $prepared = $this->prepare($this->checkoutRequest('domicilio', $envio));
            $this->assertEquals(0, $prepared['entrega']['costo']);
            $this->assertTrue($prepared['entrega']['por_coordinar']);
            $this->assertSame('Costo por confirmar por WhatsApp', $prepared['entrega']['nota_costo']);
            $this->assertSame($envio['provincia'], $prepared['data']['envio']['provincia']);
            $this->assertNull($prepared['entrega']['franja']);
        }
    }

    public function test_whatsapp_method_is_visible_only_with_whatsapp_gateway_active(): void
    {
        DB::table('pago_pasarela')->update(['is_activo' => 0]);
        DB::table('pago_pasarela')->where('codigo', 'whatsapp')->update(['is_activo' => 1]);
        DB::table('web_checkout_metodo')->where('codigo', 'whatsapp')->update(['Activo' => 'S']);
        $codes = array_column(RossetyCheckout::metodos(), 'codigo');
        $this->assertContains('whatsapp', $codes);
        $this->assertNotContains('tarjeta_credito', $codes);
        DB::table('pago_pasarela')->where('codigo', 'whatsapp')->update(['is_activo' => 0]);
        $this->assertNotContains('whatsapp', array_column(RossetyCheckout::metodos(), 'codigo'));
    }

    public function test_validated_checkout_keeps_dedication_and_delivery_in_database(): void
    {
        $product = DB::table('administracion_producto')->where('Activo', 'S')->whereNotNull('slug')->first();
        $option = collect(RossetyCheckout::opciones())->first(fn ($o) => $o['tipo'] === 'agencia');
        $method = collect(RossetyCheckout::metodos())->first(fn ($m) => in_array($m['codigo'], ['whatsapp', 'yape', 'transferencia']));
        $this->assertNotNull($product);
        $this->assertNotNull($option);
        $this->assertNotNull($method);
        $dedication = "Felicidades por esta nueva vida.\nCon mucho amor.";
        $request = Request::create('/rossety/pedido', 'POST', [
            'items' => [['id' => $product->slug, 'qty' => 1]],
            'cliente' => ['nombre' => 'Prueba', 'apellidos' => 'Checkout', 'correo' => 'qa-checkout@example.test', 'telefono' => '999999999', 'documento' => '12345678'],
            'envio' => ['direccion' => 'Prueba S/N', 'departamento' => 'Lima', 'provincia' => 'Lima', 'distrito' => 'Lima'],
            'entrega' => ['modo' => 'agencia', 'opcion_id' => $option['id'], 'fecha' => now()->addDays((int) RossetyCheckout::config()['dias_minimos'])->format('Y-m-d'), 'franja_id' => $option['franjas'][0]['id'] ?? null, 'destinatario' => 'Destinatario de prueba', 'telefono' => '999999999', 'transportista' => 'shalom', 'agencia' => 'Agencia de prueba'],
            'pago' => ['codigo' => $method['codigo']],
            'dedicatoria' => $dedication, 'dedicatoria_ocasion' => 'Nacimientos',
        ]);
        $prepared = (new \ReflectionMethod(RossetyController::class, 'armarPedido'))->invoke(app(RossetyController::class), $request);
        $this->assertIsArray($prepared, is_object($prepared) ? $prepared->getContent() : '');
        $snapshot = session('rs_validated_checkout.rs_checkout_detalle');
        $this->assertSame($dedication, $snapshot['dedicatoria']);
        $this->assertSame('Destinatario de prueba', $snapshot['entrega']['destinatario']);
        $this->assertSame($method['codigo'], $snapshot['pago']['codigo']);
        $pedido = OpePedidos::firstOrFail();
        DB::table('ope_pedidos')->where('id_pedido', $pedido->id_pedido)->update([
            'rs_checkout_detalle' => json_encode($snapshot, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
        ]);
        // MySQL normaliza el orden de claves y convierte 0.0 a 0 en JSON.
        $this->assertEquals($snapshot, $pedido->fresh()->rs_checkout_detalle);
    }
}
