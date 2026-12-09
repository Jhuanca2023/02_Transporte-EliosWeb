<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\PedidosController;
use App\Http\Controllers\Web\CheckoutController;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class OrderStockApprovalTest extends TestCase
{
    use DatabaseTransactions;

    private function fixture(): array
    {
        $source = DB::table('ope_pedidos_producto')->where('id_producto', '>', 0)->first();
        $order = (array) DB::table('ope_pedidos')->where('id_pedido', $source->id_pedido)->first();
        unset($order['id_pedido']);
        $suffix = bin2hex(random_bytes(4));
        $order['codigo_pedido'] = 'QA-ST-'.$suffix;
        $order['codigo_boleta_o_factura'] = 'QA-'.$suffix;
        $order['comprobante_conforme'] = 0;
        $order['stock_descontado_at'] = null;
        $order['stock_repuesto_at'] = null;
        $order['estado'] = 1;
        $order['notificar_estado'] = 0;
        $order['pasarela_metodo'] = 'whatsapp';
        $order['pasarela_estado_pago'] = 'pendiente';
        $user = User::firstOrFail();
        $order['id_usuario'] = $user->id;
        $id = DB::table('ope_pedidos')->insertGetId($order, 'id_pedido');
        $line = (array) $source;
        unset($line['id_pedido_producto']);
        $line['id_pedido'] = $id;
        $line['id_repositorio_producto'] = null;
        $line['pro_nombre'] = 'Producto de prueba';
        $line['pro_cantidad'] = 2;
        DB::table('ope_pedidos_producto')->insert($line);
        DB::table('administracion_producto')->where('id_producto', $source->id_producto)
            ->update(['stock' => 10, 'tallas_variantes' => null]);
        $this->actingAs($user);
        return [$id, (int) $source->id_producto, $line];
    }

    private function approve(int $id, bool $approved = true)
    {
        return app(PedidosController::class)->actualizar_comprobante_conforme(Request::create('/', 'PUT', [
            'id_pedido' => $id, 'comprobante_conforme' => $approved,
        ]));
    }

    private function stock(int $id): int
    {
        return (int) DB::table('administracion_producto')->where('id_producto', $id)->value('stock');
    }

    private function changeStatus(int $id, int $status)
    {
        return app(PedidosController::class)->actualizar_estado_pedido(Request::create('/', 'PUT', [
            'id_pedido' => $id, 'estado' => $status, 'observacion' => 'QA cambio de estado',
        ]));
    }

    public function test_whatsapp_approval_deducts_once_even_after_unchecking_and_reapproving(): void
    {
        [$id, $product] = $this->fixture();
        // Incluye pedidos que ya fueron marcados por el endpoint anterior, sin descuento.
        DB::table('ope_pedidos')->where('id_pedido', $id)->update(['comprobante_conforme' => 1]);
        $this->assertSame(200, $this->approve($id)->getStatusCode());
        $this->assertSame(8, $this->stock($product));
        $this->assertNotNull(DB::table('ope_pedidos')->where('id_pedido', $id)->value('stock_descontado_at'));
        $this->approve($id);
        $this->approve($id, false);
        $this->approve($id);
        $this->assertSame(8, $this->stock($product));
    }

    public function test_insufficient_stock_rolls_back_all_lines_and_approval(): void
    {
        [$id, $product, $line] = $this->fixture();
        $line['pro_cantidad'] = 9;
        DB::table('ope_pedidos_producto')->insert($line);
        $this->assertSame(422, $this->approve($id)->getStatusCode());
        $this->assertSame(10, $this->stock($product));
        $order = DB::table('ope_pedidos')->where('id_pedido', $id)->first();
        $this->assertSame(0, (int) $order->comprobante_conforme);
        $this->assertNull($order->stock_descontado_at);
    }

    public function test_online_checkout_marks_approval_and_admin_does_not_deduct_again(): void
    {
        [$id, $product] = $this->fixture();
        // Simular el descuento que ya realizó procesarProductosCarrito antes de guardar el pago.
        DB::table('administracion_producto')->where('id_producto', $product)->update(['stock' => 8]);
        $method = new \ReflectionMethod(CheckoutController::class, 'actualizarInformacionPago');
        $method->invoke(app(CheckoutController::class), $id, [
            'metodo' => 'stripe', 'estado' => 'completado', 'transaccion_id' => 'qa-test',
        ], false, Request::create('/'));
        $order = DB::table('ope_pedidos')->where('id_pedido', $id)->first();
        $this->assertSame(1, (int) $order->comprobante_conforme);
        $this->assertNotNull($order->stock_descontado_at);
        $this->assertSame(200, $this->approve($id)->getStatusCode());
        $this->assertSame(8, $this->stock($product));
    }

    public function test_whatsapp_checkout_leaves_approval_pending_without_stock_marker(): void
    {
        [$id, $product] = $this->fixture();
        $method = new \ReflectionMethod(CheckoutController::class, 'actualizarInformacionPago');
        $method->invoke(app(CheckoutController::class), $id, [
            'metodo' => 'whatsapp', 'estado' => 'pendiente',
        ], false, Request::create('/'));
        $order = DB::table('ope_pedidos')->where('id_pedido', $id)->first();
        $this->assertSame(0, (int) $order->comprobante_conforme);
        $this->assertNull($order->stock_descontado_at);
        $this->assertSame(10, $this->stock($product));
    }

    public function test_approval_deducts_only_the_purchased_size(): void
    {
        [$id, $product] = $this->fixture();
        DB::table('administracion_producto')->where('id_producto', $product)->update([
            'tallas_variantes' => json_encode([
                ['talla' => 'M', 'precio' => 10, 'stock' => 6],
                ['talla' => 'L', 'precio' => 10, 'stock' => 4],
            ]),
        ]);
        DB::table('ope_pedidos_producto')->where('id_pedido', $id)->update(['pro_nombre' => 'Prueba · Talla M']);
        $this->assertSame(200, $this->approve($id)->getStatusCode());
        $variants = json_decode(DB::table('administracion_producto')->where('id_producto', $product)->value('tallas_variantes'), true);
        $this->assertSame(4, $variants[0]['stock']);
        $this->assertSame(4, $variants[1]['stock']);
        $this->assertSame(8, $this->stock($product));
    }

    public function test_unassigned_user_cannot_approve_or_deduct_stock(): void
    {
        [$id, $product] = $this->fixture();
        DB::table('ope_pedidos')->where('id_pedido', $id)->update(['id_usuario' => null]);
        $user = new User(['name' => 'QA', 'email' => 'qa@example.test']);
        $user->id = 99999999;
        $this->actingAs($user);
        $this->assertSame(403, $this->approve($id)->getStatusCode());
        $this->assertSame(10, $this->stock($product));
    }

    public function test_cancelling_approved_order_returns_stock_once_and_reactivation_deducts_it_again(): void
    {
        [$id, $product] = $this->fixture();
        $this->assertSame(200, $this->approve($id)->getStatusCode());
        $this->assertSame(8, $this->stock($product));
        $this->assertSame(200, $this->changeStatus($id, 7)->getStatusCode());
        $this->assertSame(10, $this->stock($product));
        $this->assertNotNull(DB::table('ope_pedidos')->where('id_pedido', $id)->value('stock_repuesto_at'));
        $this->assertSame(400, $this->changeStatus($id, 7)->getStatusCode());
        $this->assertSame(10, $this->stock($product));
        $this->assertSame(422, $this->approve($id)->getStatusCode());
        $this->assertSame(10, $this->stock($product));
        $this->assertSame(200, $this->changeStatus($id, 2)->getStatusCode());
        $this->assertSame(8, $this->stock($product));
        $this->assertNull(DB::table('ope_pedidos')->where('id_pedido', $id)->value('stock_repuesto_at'));
        $this->assertSame(200, $this->changeStatus($id, 7)->getStatusCode());
        $this->assertSame(10, $this->stock($product));
        $this->assertSame(3, DB::table('ope_pedidos_estado_historial')->where('id_pedido', $id)->count());
    }

    public function test_cancelling_pending_whatsapp_order_does_not_invent_stock(): void
    {
        [$id, $product] = $this->fixture();
        $this->assertSame(200, $this->changeStatus($id, 7)->getStatusCode());
        $this->assertSame(10, $this->stock($product));
        $this->assertNull(DB::table('ope_pedidos')->where('id_pedido', $id)->value('stock_repuesto_at'));
        $this->assertSame(200, $this->changeStatus($id, 1)->getStatusCode());
        $this->assertSame(10, $this->stock($product));
    }

    public function test_cancelling_online_order_restores_previously_deducted_stock(): void
    {
        [$id, $product] = $this->fixture();
        DB::table('administracion_producto')->where('id_producto', $product)->update(['stock' => 8]);
        DB::table('ope_pedidos')->where('id_pedido', $id)->update([
            'stock_descontado_at' => now(), 'comprobante_conforme' => 1,
            'pasarela_metodo' => 'stripe', 'pasarela_estado_pago' => 'completado',
        ]);
        $this->assertSame(200, $this->changeStatus($id, 7)->getStatusCode());
        $this->assertSame(10, $this->stock($product));
    }

    public function test_reactivation_without_stock_preserves_cancelled_state_and_history(): void
    {
        [$id, $product] = $this->fixture();
        $this->approve($id);
        $this->changeStatus($id, 7);
        DB::table('administracion_producto')->where('id_producto', $product)->update(['stock' => 1]);
        $this->assertSame(422, $this->changeStatus($id, 2)->getStatusCode());
        $this->assertSame(1, $this->stock($product));
        $order = DB::table('ope_pedidos')->where('id_pedido', $id)->first();
        $this->assertSame(7, (int) $order->estado);
        $this->assertNotNull($order->stock_repuesto_at);
        $this->assertSame(1, DB::table('ope_pedidos_estado_historial')->where('id_pedido', $id)->count());
    }

    public function test_cancellation_restores_only_the_purchased_size(): void
    {
        [$id, $product] = $this->fixture();
        DB::table('administracion_producto')->where('id_producto', $product)->update([
            'tallas_variantes' => json_encode([
                ['talla' => 'M', 'precio' => 10, 'stock' => 6],
                ['talla' => 'L', 'precio' => 10, 'stock' => 4],
            ]),
        ]);
        DB::table('ope_pedidos_producto')->where('id_pedido', $id)->update(['pro_nombre' => 'Prueba · Talla M']);
        $this->approve($id);
        $this->assertSame(200, $this->changeStatus($id, 7)->getStatusCode());
        $variants = json_decode(DB::table('administracion_producto')->where('id_producto', $product)->value('tallas_variantes'), true);
        $this->assertSame(6, $variants[0]['stock']);
        $this->assertSame(4, $variants[1]['stock']);
        $this->assertSame(10, $this->stock($product));
    }

    public function test_failed_restoration_rolls_back_all_lines_state_and_history(): void
    {
        [$id, $product, $line] = $this->fixture();
        DB::table('ope_pedidos_producto')->where('id_pedido', $id)->update(['pro_nombre' => 'Prueba · Talla M']);
        $line['pro_nombre'] = 'Prueba · Talla L';
        DB::table('ope_pedidos_producto')->insert($line);
        DB::table('administracion_producto')->where('id_producto', $product)->update([
            'tallas_variantes' => json_encode([
                ['talla' => 'M', 'precio' => 10, 'stock' => 6],
                ['talla' => 'L', 'precio' => 10, 'stock' => 4],
            ]),
        ]);
        $this->assertSame(200, $this->approve($id)->getStatusCode());
        // Una talla fue retirada del catálogo después de la venta.
        DB::table('administracion_producto')->where('id_producto', $product)->update([
            'stock' => 4, 'tallas_variantes' => json_encode([['talla' => 'M', 'precio' => 10, 'stock' => 4]]),
        ]);
        $this->assertSame(422, $this->changeStatus($id, 7)->getStatusCode());
        $this->assertSame(4, $this->stock($product));
        $order = DB::table('ope_pedidos')->where('id_pedido', $id)->first();
        $this->assertSame(1, (int) $order->estado);
        $this->assertNull($order->stock_repuesto_at);
        $this->assertSame(0, DB::table('ope_pedidos_estado_historial')->where('id_pedido', $id)->count());
    }
}
