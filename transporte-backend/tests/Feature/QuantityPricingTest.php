<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\RossetyPricing;
use App\Support\RossetyCatalog;
use App\Support\RossetyCheckout;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Gloudemans\Shoppingcart\Facades\Cart;
use Tests\TestCase;

class QuantityPricingTest extends TestCase
{
    use DatabaseTransactions;

    private function product(): object
    {
        DB::table('web_promo_item')->update(['Activo'=>'N']);
        DB::table('administracion_producto')->where('slug','caja-circular-15x15')->update([
            'precio'=>15,'precio_cantidad_desde'=>3,'precio_cantidad_unitario'=>12,
            'descuento_porcentaje'=>0,'stock'=>100,'colores_disponibles'=>'[]',
        ]);
        return DB::table('administracion_producto')->where('slug','caja-circular-15x15')->first();
    }

    public function test_threshold_applies_to_every_unit_and_is_removed_below_minimum(): void
    {
        $p=$this->product();$price=RossetyPricing::product($p);
        foreach ([1=>15,2=>30,3=>36,4=>48,6=>72] as $qty=>$total) $this->assertEquals($total,RossetyPricing::lineTotal($price,$qty));
        $this->assertEquals(30,RossetyPricing::lineTotal($price,2));
        $item=collect(RossetyCatalog::payload()['productos'])->firstWhere('dbId',$p->id_producto);
        $this->assertEquals(['desde'=>3,'unitario'=>12],$item['porCantidad']);
        $p->descuento_porcentaje=50;
        $this->assertEquals(22.5,RossetyPricing::lineTotal(RossetyPricing::product($p),3));
    }

    public function test_admin_can_save_reload_and_disable_quantity_price(): void
    {
        $this->actingAs(User::firstOrFail(),'api');$p=$this->product();
        $data=['id_producto'=>$p->id_producto,'nombre'=>$p->nombre,'precio'=>15,'stock'=>100,'Activo'=>'S',
            'id_producto_categoria'=>$p->id_producto_categoria,'precio_cantidad_desde'=>6,'precio_cantidad_unitario'=>11];
        $this->postJson('/api/producto/actualizar',$data)->assertOk();
        $this->assertDatabaseHas('administracion_producto',['id_producto'=>$p->id_producto,'precio_cantidad_desde'=>6,'precio_cantidad_unitario'=>11]);
        $this->getJson('/api/producto/obtener?id='.$p->id_producto)->assertOk()->assertJsonPath('result.0.precio_cantidad_desde',6);
        $data['precio_cantidad_desde']=null;$data['precio_cantidad_unitario']=null;
        $this->postJson('/api/producto/actualizar',$data)->assertOk();
        $this->assertNull(DB::table('administracion_producto')->where('id_producto',$p->id_producto)->value('precio_cantidad_desde'));
        $this->assertNull(DB::table('administracion_producto')->where('id_producto',$p->id_producto)->value('precio_cantidad_unitario'));
    }

    public function test_invalid_or_incomplete_quantity_prices_are_rejected_on_create_and_update(): void
    {
        $this->actingAs(User::firstOrFail(),'api');$p=$this->product();
        foreach ([['precio_cantidad_desde'=>1,'precio_cantidad_unitario'=>12],['precio_cantidad_desde'=>3,'precio_cantidad_unitario'=>16],
            ['precio_cantidad_desde'=>3,'precio_cantidad_unitario'=>null],['precio_cantidad_desde'=>null,'precio_cantidad_unitario'=>12]] as $invalid) {
            foreach (['crear','actualizar'] as $action) $this->postJson('/api/producto/'.$action,['id_producto'=>$p->id_producto,'precio'=>15]+$invalid)->assertUnprocessable();
        }
    }

    public function test_checkout_recalculates_quantity_price_and_ignores_client_price(): void
    {
        $p=$this->product();
        $option=collect(RossetyCheckout::opciones())->first(fn($o)=>$o['tipo']==='agencia');
        $request=Request::create('/rossety/pedido','POST',[
            'items'=>[['id'=>$p->slug,'qty'=>3,'precio'=>0.01]],
            'cliente'=>['nombre'=>'QA','apellidos'=>'Rossety','correo'=>'quantity@example.test','telefono'=>'999999999','documento'=>'12345678'],
            'envio'=>['direccion'=>'Prueba','departamento'=>'Lima','provincia'=>'Lima','distrito'=>'Lima'],
            'entrega'=>['modo'=>'agencia','opcion_id'=>$option['id'],'fecha'=>now()->addDays((int)RossetyCheckout::config()['dias_minimos'])->format('Y-m-d'),'franja_id'=>$option['franjas'][0]['id']??null],
            'pago'=>['codigo'=>'yape'],
        ]);
        $result=(new \ReflectionMethod(\App\Http\Controllers\Web\RossetyController::class,'armarPedido'))->invoke(app(\App\Http\Controllers\Web\RossetyController::class),$request);
        $this->assertIsArray($result);
        $this->assertEquals(36,$result['subtotal']);
        $this->assertEquals(36,Cart::content()->sum(fn($line)=>$line->price*$line->qty));
        $this->assertSame([12.0],Cart::content()->map(fn($line)=>(float)$line->price)->values()->all());
        $this->assertEquals(36+$result['entrega']['costo'],$result['total']);
    }
}
