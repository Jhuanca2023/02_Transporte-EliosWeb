<?php
namespace Tests\Feature;
use App\Support\RossetyPricing;
use App\Support\RossetyCatalog;
use App\Support\RossetyCheckout;
use App\Support\NewsletterCoupons;
use App\Http\Controllers\Web\RossetyController;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Gloudemans\Shoppingcart\Facades\Cart;
use Tests\TestCase;
class RossetyPricingTest extends TestCase {
 use DatabaseTransactions;
 private function product(): object {
  DB::table('web_promo_item')->update(['Activo'=>'N']);
  $id=DB::table('administracion_producto')->where('Activo','S')->value('id_producto');
  DB::table('administracion_producto')->where('id_producto',$id)->update(['precio'=>100,'stock'=>20,'descuento_porcentaje'=>20,'colores_disponibles'=>'[]']);
  return DB::table('administracion_producto')->where('id_producto',$id)->first();
 }
 private function promotion(object $product, string $type='porcentaje'): int {
  $block=DB::table('web_promo_bloque')->value('id_promo_bloque');
  DB::table('web_promo_bloque')->where('id_promo_bloque',$block)->update(['Activo'=>'S']);
  return DB::table('web_promo_item')->insertGetId(['id_promo_bloque'=>$block,'id_producto'=>$product->id_producto,'nombre'=>'Regalos QA','categoria'=>'Rossety','tipo_oferta'=>$type,'multiplicador'=>'3x','precio'=>100,'descuento_porcentaje'=>10,'orden'=>100,'Activo'=>'S']);
 }
 public function test_product_discount_is_visible_in_catalog_and_zero_price_is_valid(): void {
  $p=$this->product();$price=RossetyPricing::product($p);
  $this->assertEquals(80,$price['precio']);$this->assertEquals(160,RossetyPricing::lineTotal($price,2));
  $item=collect(RossetyCatalog::payload()['productos'])->firstWhere('dbId',$p->id_producto);
  $this->assertEquals(80,$item['precio']);$this->assertEquals(100,$item['precioOriginal']);$this->assertEquals(20,$item['descuentoPorcentaje']);
  $p->descuento_porcentaje=100;$this->assertEquals(0,RossetyPricing::product($p)['precio']);
 }
 public function test_active_group_takes_priority_without_stacking_and_disabled_offers_expire(): void {
  $p=$this->product();$id=$this->promotion($p);
  $this->assertEquals(90,RossetyPricing::product($p)['precio']);
  $this->assertContains($p->slug,collect(RossetyCatalog::payload()['promociones'])->firstWhere('id',(string)$id)['productos']);
  DB::table('web_promo_item')->where('id_promo_item',$id)->update(['Activo'=>'N']);
  $this->assertEquals(80,RossetyPricing::product($p)['precio']);
  DB::table('web_promo_item')->where('id_promo_item',$id)->update(['Activo'=>'S']);
  DB::table('web_promo_bloque')->update(['Activo'=>'N']);
  $this->assertEquals(80,RossetyPricing::product($p)['precio']);
 }
 public function test_pack_quantity_and_cent_exact_saved_lines(): void {
  $p=$this->product();$this->promotion($p,'pack');$price=RossetyPricing::product($p);
  $this->assertEquals(100,RossetyPricing::lineTotal($price,1));
  $this->assertEquals(100,RossetyPricing::lineTotal($price,3));
  $this->assertEquals(200,RossetyPricing::lineTotal($price,4));
  $units=RossetyPricing::units(100,3);
  $this->assertEquals(3,array_sum(array_column($units,'qty')));
  $this->assertEquals(100,array_sum(array_map(fn($u)=>$u['qty']*$u['price'],$units)));
 }
 public function test_assignment_accepts_product_discount_and_moving_clears_old_legacy_link(): void {
  $p=$this->product();$old=$this->promotion($p);$next=$this->promotion($p);
  $controller=app(\App\Http\Controllers\Api\WebPromoBloqueController::class);
  $r=$controller->asignarProductoItem(Request::create('/','POST',['id_producto'=>$p->id_producto,'id_promo_item'=>$next]));
  $this->assertTrue($r->getData(true)['success']);
  $this->assertNull(DB::table('web_promo_item')->where('id_promo_item',$old)->value('id_producto'));
  $this->assertEquals(20,DB::table('administracion_producto')->where('id_producto',$p->id_producto)->value('descuento_porcentaje'));
  $controller->quitarProductoItem(Request::create('/','POST',['id_producto'=>$p->id_producto,'id_promo_item'=>$next]));
  $this->assertEquals(80,RossetyPricing::product($p)['precio']);
 }
 private function prepare(object $p, int $qty=2, ?string $coupon=null, ?string $color=null, array $extra=[]): array {
  $option=collect(RossetyCheckout::opciones())->first(fn($o)=>$o['tipo']==='agencia');
  $this->assertNotNull($option);
  $email='qa-price@example.test';
  $request=Request::create('/rossety/pedido','POST',[
   'items'=>array_merge([['id'=>$p->slug,'qty'=>$qty,'precio'=>1,'color'=>$color]],$extra),
   'cliente'=>['nombre'=>'QA','apellidos'=>'Rossety','correo'=>$email,'telefono'=>'999999999','documento'=>'12345678'],
   'envio'=>['direccion'=>'Prueba','departamento'=>'Lima','provincia'=>'Lima','distrito'=>'Lima'],
   'entrega'=>['modo'=>'agencia','opcion_id'=>$option['id'],'fecha'=>now()->addDays((int)RossetyCheckout::config()['dias_minimos'])->format('Y-m-d'),'franja_id'=>$option['franjas'][0]['id']??null],
   'pago'=>['codigo'=>'yape'],'cupon'=>$coupon
  ]);
  $result=(new \ReflectionMethod(RossetyController::class,'armarPedido'))->invoke(app(RossetyController::class),$request);
  $this->assertIsArray($result, is_object($result)?$result->getContent():'');
  return $result;
 }
 public function test_checkout_recalculates_discount_and_coupon_and_rejects_client_price(): void {
  config(['features.coupons_enabled'=>true]);
  $p=$this->product();
  DB::table('web_suscriptores')->insert(['email'=>'qa-price@example.test','unsubscribe_token'=>str_repeat('q',32),'created_at'=>now(),'updated_at'=>now()]);
  DB::table('rs_newsletter_config')->where('id',1)->update(['activo'=>true,'porcentaje'=>10,'vigencia_dias'=>30]);
  $coupon=NewsletterCoupons::issue('qa-price@example.test');$result=$this->prepare($p,2,$coupon->codigo);
  $this->assertEquals(160,$result['subtotal']);$this->assertEquals(16,$result['descuento']);
  $this->assertEquals(144+$result['entrega']['costo'],$result['total']);
  $this->assertEquals(160,Cart::content()->sum(fn($i)=>$i->price*$i->qty));
 }
 public function test_colors_reach_catalog_and_order_as_separate_lines(): void {
  $p=$this->product();$options=[['hex'=>'#FF0000','nombre'=>'Rojo'],['hex'=>'#0000FF','nombre'=>'Azul']];
  DB::table('administracion_producto')->where('id_producto',$p->id_producto)->update(['colores_disponibles'=>json_encode($options),'color'=>'#0000FF']);
  $catalog=collect(RossetyCatalog::payload()['productos'])->firstWhere('dbId',$p->id_producto);
  $this->assertSame($options,$catalog['colores']);$this->assertSame('#0000FF',$catalog['colorPrincipal']);
  $result=$this->prepare($p,2,null,'#FF0000',[['id'=>$p->slug,'qty'=>1,'color'=>'#0000FF']]);
  $this->assertEquals(240,$result['subtotal']);
  $this->assertEquals(['Rojo','Azul'],Cart::content()->map(fn($line)=>$line->options['color'])->values()->all());
  $this->assertEquals(3,Cart::count());
 }
 public function test_invalid_color_cannot_be_ordered(): void {
  $p=$this->product();$p->colores_disponibles='[{"hex":"#FF0000","nombre":"Rojo"}]';
  $this->expectException(\Illuminate\Validation\ValidationException::class);
  \App\Support\RossetyColors::select($p,'#0000FF');
 }
 public function test_pack_checkout_stores_exact_total_without_rounding_drift(): void {
  $p=$this->product();$this->promotion($p,'pack');$result=$this->prepare($p,3);
  $this->assertEquals(100,$result['subtotal']);
  $this->assertEquals(100,Cart::content()->sum(fn($i)=>$i->price*$i->qty));
 }
}
