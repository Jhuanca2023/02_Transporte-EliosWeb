<?php
namespace Tests\Feature;
use Tests\TestCase;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use App\Support\RossetyCatalog;
class ProductDescriptionTest extends TestCase {
 use DatabaseTransactions;
 public function test_rich_description_has_clean_short_summary(): void {
  $id=DB::table('administracion_producto')->where('Activo','S')->value('id_producto');
  $html='<p>Una <strong>rosa</strong></p><p>Amor &amp; cariño<br>Entrega rápida</p>';
  DB::table('administracion_producto')->where('id_producto',$id)->update(['descripcion'=>$html]);
  $p=collect(RossetyCatalog::payload()['productos'])->firstWhere('dbId',$id);
  $this->assertSame($html,$p['descripcion']);
  $this->assertSame(['Una rosa','Amor & cariño','Entrega rápida'],$p['incluye']);
  $this->assertSame(['Descripción & detalles'],RossetyCatalog::descriptionLines('Descripción &amp; detalles'));
  $this->assertSame(['Hola'],RossetyCatalog::descriptionLines('<script>alert(1)</script><p>Hola</p>'));
 }
 public function test_ficha_saves_and_reloads_same_product_description(): void {
  $this->actingAs(User::firstOrFail(),'api');
  $id=DB::table('administracion_producto')->where('Activo','S')->value('id_producto');
  $html='<p>Regalo <strong>especial</strong> para mamá: corazón y alegría.</p>';
  $this->postJson('/api/producto/actualizar_ficha_tecnica',['id_producto'=>$id,'rossety_ficha'=>true,'descripcion_producto'=>$html,'fichas'=>[['titulo'=>'Entrega','descripcion'=>'<p>Envío coordinado.</p>','Activo'=>'S'],['titulo'=>'Pagos','descripcion'=>'<p>Transferencia.</p>','Activo'=>'S']]])->assertOk()->assertJsonPath('result.descripcion_producto',$html);
  $this->assertSame($html,DB::table('administracion_producto')->where('id_producto',$id)->value('descripcion'));
  $this->getJson('/api/producto/obtener_ficha_tecnica?id_producto='.$id.'&rossety_ficha=1')->assertOk()->assertJsonPath('result.descripcion_producto',$html);
 }
}
