<?php
namespace Tests\Feature;
use Tests\TestCase;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use App\Support\RossetyCatalog;
use App\Models\WebHomeColeccion;
use App\Http\Controllers\Api\WebHomeColeccionController;
class RossetyHomePlacementTest extends TestCase {
 use DatabaseTransactions;
 public function test_new_product_can_enable_collection_at_creation(): void {
  $this->actingAs(\App\Models\User::firstOrFail(),'api');
  \Illuminate\Support\Facades\Storage::fake('public_imagenes');
  $r=$this->post('/api/producto/crear',['nombre'=>'QA colección '.uniqid(),'precio'=>20,'stock'=>2,'descripcion'=>'Detalle de prueba','Activo'=>'S','id_producto_categoria'=>DB::table('administracion_producto_categoria')->value('id_producto_categoria'),'en_home'=>'1','colores_disponibles'=>'[]','tallas_variantes'=>'[]','pro_imagen'=>\Illuminate\Http\UploadedFile::fake()->image('gift.png',300,300)]);
  $r->assertOk();$this->assertTrue($r->json('success'),$r->getContent());
  $id=$r->json('id_producto');
  $this->assertTrue(WebHomeColeccion::where('id_producto',$id)->where('Activo','S')->exists());
  $this->assertTrue(collect(RossetyCatalog::payload()['productos'])->firstWhere('dbId',$id)['enColeccion']);
 }
 public function test_collection_toggle_publishes_product_and_reactivates_inactive_row(): void {
  $id=DB::table('administracion_producto')->where('Activo','S')->value('id_producto');
  WebHomeColeccion::updateOrCreate(['id_producto'=>$id],['Activo'=>'N','orden'=>1]);
  $r=app(WebHomeColeccionController::class)->toggle(Request::create('/','POST',['id_producto'=>$id]));
  $this->assertTrue($r->getData(true)['en_home']);
  $this->assertTrue(collect(RossetyCatalog::payload()['productos'])->firstWhere('dbId',$id)['enColeccion']);
  $this->get('/')->assertOk()->assertDontSee('js-slider-collection');
 }
 public function test_group_uses_existing_ramos_section_without_generating_duplicate(): void {
  $id=DB::table('administracion_producto')->where('Activo','S')->value('id_producto');
  DB::table('administracion_producto')->where('id_producto',$id)->update(['en_ramos'=>'N']);
  DB::table('web_promo_item')->update(['Activo'=>'N']);
  $block=DB::table('web_promo_bloque')->value('id_promo_bloque');
  DB::table('web_promo_bloque')->where('id_promo_bloque',$block)->update(['Activo'=>'S']);
  $item=DB::table('web_promo_item')->insertGetId(['id_promo_bloque'=>$block,'id_producto'=>$id,'nombre'=>'Ramos y detalles','home_section'=>'ramos','tipo_oferta'=>'porcentaje','orden'=>1,'Activo'=>'S']);
  $this->assertTrue(collect(RossetyCatalog::payload()['productos'])->firstWhere('dbId',$id)['enRamos']);
  $html=$this->get('/')->assertOk()->getContent();
  $this->assertSame(1,substr_count($html,'class="rs-slider js-slider-new"'));
  $this->assertStringNotContainsString('js-promo-products',$html);
  DB::table('web_promo_item')->where('id_promo_item',$item)->update(['Activo'=>'N']);
  $this->assertFalse(collect(RossetyCatalog::payload()['productos'])->firstWhere('dbId',$id)['enRamos']);
 }
 public function test_arbitrary_promotion_names_do_not_create_home_sections(): void {
  $id=DB::table('administracion_producto')->where('Activo','S')->value('id_producto');
  $block=DB::table('web_promo_bloque')->value('id_promo_bloque');
  DB::table('web_promo_bloque')->where('id_promo_bloque',$block)->update(['Activo'=>'S']);
  DB::table('web_promo_item')->insert(['id_promo_bloque'=>$block,'id_producto'=>$id,'nombre'=>'QA unexpected section','home_section'=>'tienda','tipo_oferta'=>'porcentaje','orden'=>1,'Activo'=>'S']);
  $this->assertNotContains('QA unexpected section',array_column(RossetyCatalog::payload()['seccionesGrupos'],'titulo'));
  $this->get('/')->assertOk()->assertDontSee('<h2 class="rs-head__title">QA unexpected section</h2>', false);
 }
 public function test_admin_destinations_match_existing_home_titles(): void {
  DB::table('web_ramos_detalles')->where('id',1)->update(['titulo'=>'Ramos configurados QA']);
  $sections=collect(RossetyCatalog::homeSections())->keyBy('id');
  $this->assertSame(['tienda','mas_pedidos','temporada','ramos','cajas','hotwheels','propia'],$sections->keys()->all());
  $this->assertSame('Ramos configurados QA',$sections['ramos']['label']);
  $this->assertSame(RossetyCatalog::cajas()['titulo'],$sections['cajas']['label']);
  $controller=app(\App\Http\Controllers\Api\WebPromoBloqueController::class);
  $tree=$controller->listarArbol()->getData(true)['result'];
  $this->assertSame(RossetyCatalog::homeSections(),$tree[0]['home_sections']);
 }
 public function test_api_rejects_nonexistent_home_destinations(): void {
  $this->actingAs(\App\Models\User::firstOrFail(),'api');
  foreach(['coleccion','peluches'] as $destination) {
   $this->postJson('/api/web_promo_bloque/crear_item',['home_section'=>$destination])->assertStatus(422);
  }
 }
 public function test_custom_carousel_merges_duplicates_and_hides_when_empty_or_disabled(): void {
  DB::table('web_promo_item')->update(['Activo'=>'N']);
  $id=DB::table('administracion_producto')->where('Activo','S')->value('id_producto');
  $block=DB::table('web_promo_bloque')->value('id_promo_bloque');
  DB::table('web_promo_bloque')->where('id_promo_bloque',$block)->update(['Activo'=>'S']);
  $base=['id_promo_bloque'=>$block,'id_producto'=>$id,'home_section'=>'propia','tipo_oferta'=>'porcentaje','orden'=>1,'Activo'=>'S'];
  $first=DB::table('web_promo_item')->insertGetId($base+['nombre'=>'Peluches']);
  $second=DB::table('web_promo_item')->insertGetId($base+['nombre'=>'PELUCHES']);
  DB::table('web_promo_item')->insert(array_merge($base,['nombre'=>'Vacía QA','id_producto'=>null]));
  $sections=RossetyCatalog::payload()['seccionesGrupos'];
  $this->assertCount(1,$sections);$this->assertCount(1,$sections[0]['productos']);
  $html=$this->get('/')->assertOk()->getContent();
  $this->assertSame(1,substr_count($html,'data-home-section="peluches"'));
  $this->assertStringNotContainsString('data-home-section="vacia-qa"',$html);
  DB::table('web_promo_item')->whereIn('id_promo_item',[$first,$second])->update(['Activo'=>'N']);
  $this->assertSame([],RossetyCatalog::payload()['seccionesGrupos']);
 }
 public function test_custom_group_using_existing_title_reuses_existing_carousel(): void {
  $this->assertSame('ramos',RossetyCatalog::homeDestination('propia',RossetyCatalog::ramosDetalles()['titulo']));
  $this->assertSame('propia',RossetyCatalog::homeDestination('propia','Peluches'));
 }
 public function test_custom_carousel_requires_title(): void {
  $this->actingAs(\App\Models\User::firstOrFail(),'api');
  $this->postJson('/api/web_promo_bloque/crear_item',['id_promo_bloque'=>DB::table('web_promo_bloque')->value('id_promo_bloque'),'home_section'=>'propia','nombre'=>' '])->assertStatus(422)->assertJsonValidationErrors('nombre');
 }
 public function test_admin_offer_summary_reports_unconfigured_percent_and_pack_offers(): void {
  $item=DB::table('web_promo_item')->first();
  $controller=app(\App\Http\Controllers\Api\WebPromoBloqueController::class);
  $summary=function() use($controller,$item) {
   $blocks=$controller->listar()->getData(true)['result'];
   foreach($blocks as $block) foreach($block['items'] as $row) if($row['id_promo_item']===$item->id_promo_item) return $row;
   return [];
  };
  DB::table('web_promo_item')->where('id_promo_item',$item->id_promo_item)->update(['tipo_oferta'=>'porcentaje','descuento_porcentaje'=>null,'precio'=>0]);
  $this->assertFalse($summary()['oferta_configurada']);$this->assertNull($summary()['oferta_label']);
  DB::table('web_promo_item')->where('id_promo_item',$item->id_promo_item)->update(['descuento_porcentaje'=>10]);
  $this->assertSame('10% de descuento',$summary()['oferta_label']);
  DB::table('web_promo_item')->where('id_promo_item',$item->id_promo_item)->update(['tipo_oferta'=>'pack','multiplicador'=>'2X','precio'=>35]);
  $this->assertSame('2 unidades por S/ 35.00',$summary()['oferta_label']);
 }
 public function test_empty_collection_remains_empty_when_admin_opens_its_editor(): void {
  DB::table('web_home_coleccion')->update(['Activo'=>'N']);
  $r=app(WebHomeColeccionController::class)->listar(Request::create('/'));
  $this->assertSame(0,$r->getData(true)['result']['total_en_home']);
 }
}
