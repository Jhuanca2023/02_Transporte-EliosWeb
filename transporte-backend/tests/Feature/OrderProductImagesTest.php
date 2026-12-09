<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\CmsStorageUrl;
use App\Support\PedidoProductoRepositorio;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class OrderProductImagesTest extends TestCase
{
    use DatabaseTransactions;

    private function order(): object
    {
        // Crear un pedido de prueba dentro de la transacción, usando un snapshot existente como fixture.
        $source = DB::table('repositorio_producto as r')
            ->join('ope_pedidos as p', 'p.id_pedido', '=', 'r.id_pedido')
            ->join('administracion_cliente as c', 'c.id_cliente', '=', 'p.id_cliente')
            ->join('ope_pedidos_producto as l', 'l.id_pedido_producto', '=', 'r.id_pedido_producto')
            ->whereNotNull('c.id_usuario')->where('l.pro_url_imagen', 'like', 'storage_cliente/media/%')
            ->orderByDesc('r.id_repositorio_producto')->first(['r.id_repositorio_producto', 'r.id_pedido', 'r.id_pedido_producto']);
        $this->assertNotNull($source);
        $orderData = (array) DB::table('ope_pedidos')->where('id_pedido', $source->id_pedido)->first();
        unset($orderData['id_pedido']);
        $suffix = bin2hex(random_bytes(4));
        $orderData['codigo_pedido'] = 'QA-IMG-'.$suffix;
        $orderData['codigo_boleta_o_factura'] = 'QA-'.$suffix;
        $orderId = DB::table('ope_pedidos')->insertGetId($orderData, 'id_pedido');
        $lineData = (array) DB::table('ope_pedidos_producto')->where('id_pedido_producto', $source->id_pedido_producto)->first();
        unset($lineData['id_pedido_producto']);
        $lineData['id_pedido'] = $orderId;
        $lineId = DB::table('ope_pedidos_producto')->insertGetId($lineData, 'id_pedido_producto');
        $repoData = (array) DB::table('repositorio_producto')->where('id_repositorio_producto', $source->id_repositorio_producto)->first();
        unset($repoData['id_repositorio_producto']);
        $repoData['id_pedido'] = $orderId;
        $repoData['id_pedido_producto'] = $lineId;
        DB::table('repositorio_producto')->insert($repoData);
        $order = DB::table('ope_pedidos')->where('id_pedido', $orderId)->first();
        $client = DB::table('administracion_cliente')->where('id_cliente', $order->id_cliente)->first();
        $this->actingAs(User::findOrFail($client->id_usuario));
        return $order;
    }

    private function lineFromResponse(object $order): object
    {
        $response = $this->get('/mi-cuenta?tab=pedidos')->assertOk();
        $pedido = $response->viewData('pedidos')->firstWhere('id_pedido', $order->id_pedido);
        $line = $pedido->lineas->first();
        $this->assertNotNull($line);
        $response->assertSee('src="'.$line->detalle['imagenes'][0].'"', false);
        return $line;
    }

    public function test_order_thumbnail_and_modal_prefer_purchase_snapshot(): void
    {
        $order = $this->order();
        $line = $this->lineFromResponse($order);
        $repo = PedidoProductoRepositorio::obtenerPorLinea($line->id_pedido_producto);
        $this->assertSame(CmsStorageUrl::forWeb($repo->url_imagen), $line->detalle['imagenes'][0]);
        $this->assertStringNotContainsString('placeholder.svg', $line->detalle['imagenes'][0]);
        $this->assertFileExists(public_path($repo->url_imagen));
    }

    public function test_legacy_cms_image_path_resolves_without_snapshot_or_placeholder_in_gallery(): void
    {
        $order = $this->order();
        DB::table('repositorio_producto')->where('id_pedido', $order->id_pedido)->update(['url_imagen' => 'storage_/missing-order-photo.webp']);
        $repos = DB::table('repositorio_producto')->where('id_pedido', $order->id_pedido)->pluck('id_repositorio_producto');
        DB::table('repositorio_producto_fotos')->whereIn('id_repositorio_producto', $repos)->update(['url_imagen' => 'storage_/missing-gallery-photo.webp']);
        $line = $this->lineFromResponse($order);
        $canonical = 'storage_/'.substr($line->pro_url_imagen, strlen('storage_cliente/'));
        $this->assertSame(asset($canonical), $line->detalle['imagenes'][0]);
        $this->assertSame(CmsStorageUrl::forWeb($line->pro_url_imagen), asset($canonical));
        foreach ($line->detalle['imagenes'] as $url) $this->assertStringNotContainsString('placeholder.svg', $url);
        $this->assertSame(array_values(array_unique($line->detalle['imagenes'])), $line->detalle['imagenes']);
    }
}
