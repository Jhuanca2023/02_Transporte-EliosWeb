<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up(): void {
  if (!Schema::hasTable('web_promo_item')) return;
  $names = ['Polo Piqué'=>['Ramos y detalles','Arreglos florales'], 'Logo Empresa'=>['Peluches','Detalles con peluche'], 'Dry Team'=>['Cajas de regalo','Regalos personalizados'], 'Alta Visibilidad'=>['Accesorios','Complementos para regalar']];
  foreach(DB::table('web_promo_item')->get() as $item) {
   $name = preg_replace('/\s+/u',' ',trim($item->nombre));
   if (!isset($names[$name])) continue;
   [$title,$category] = $names[$name];
   DB::table('web_promo_item')->where('id_promo_item',$item->id_promo_item)->update(['nombre'=>$title,'categoria'=>$category,'tipo_oferta'=>'porcentaje','multiplicador'=>'%','precio'=>0,'descuento_porcentaje'=>null,'imagen'=>null,'descripcion'=>'','mostrar_precio_portada'=>'N']);
  }
  DB::table('web_promo_bloque')->where('hero_etiqueta','Semplicemente Valento')->update(['hero_etiqueta'=>'Detalles Rossety','hero_titulo'=>'Detalles para sorprender','hero_subtitulo'=>'Ramos, peluches y regalos personalizados','imagen_hero'=>null]);
  DB::table('sistema_menu')->where('url','/promo-bloque/index')->update(['nombre'=>'Promociones Rossety']);
 }
 public function down(): void { /* Preserve administrator content and product associations. */ }
};
