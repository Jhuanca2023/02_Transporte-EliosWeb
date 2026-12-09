<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class AccountOrderStatusTest extends TestCase
{
    use DatabaseTransactions;

    public function test_order_badge_and_tracking_follow_admin_states_instead_of_legacy_catalog(): void
    {
        $source = DB::table('ope_pedidos as p')
            ->join('administracion_cliente as c', 'c.id_cliente', '=', 'p.id_cliente')
            ->whereNotNull('c.id_usuario')->first(['p.*', 'c.id_usuario as account_user_id']);
        $this->assertNotNull($source);
        $this->actingAs(User::findOrFail($source->account_user_id));
        $data = (array) $source;
        unset($data['id_pedido'], $data['account_user_id']);
        $suffix = bin2hex(random_bytes(4));
        $data['codigo_pedido'] = 'QA-STATUS-'.$suffix;
        $data['codigo_boleta_o_factura'] = 'QA-'.$suffix;
        $id = DB::table('ope_pedidos')->insertGetId($data, 'id_pedido');

        $labels = [1 => 'Pedido recibido', 2 => 'Pedido confirmado', 3 => 'Preparando pedido',
            4 => 'Pedido listo', 5 => 'En camino', 6 => 'Entregado', 7 => 'Pedido cancelado'];
        foreach ($labels as $status => $label) {
            DB::table('ope_pedidos')->where('id_pedido', $id)->update(['estado' => $status]);
            $response = $this->get('/mi-cuenta?tab=pedidos')->assertOk();
            $order = $response->viewData('pedidos')->firstWhere('id_pedido', $id);
            $this->assertSame($label, $order->estado_nombre);
            $response->assertSee('rs-state--'.$status.'">'.$label.'</span>', false);
            $current = collect($order->seguimiento)->firstWhere('estado', $status === 7 ? 'cancelado' : 'actual');
            $this->assertSame($label, $current['titulo']);
        }
    }
}
