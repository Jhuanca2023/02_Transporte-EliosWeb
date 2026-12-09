<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
return new class extends Migration {
 public function up(): void {
  if(DB::table('sistema_menu')->where('url','/promo-bloque/index')->exists()) return;
  $module=DB::table('sistema_modulo')->where('nombre','Tienda Virtual')->value('id_modulo');
  if(!$module) return;
  $id=DB::table('sistema_menu')->insertGetId(['nombre'=>'Promociones Rossety','url'=>'/promo-bloque/index','id_modulo'=>$module,'Icon'=>'local_offer','orden'=>101,'Activo'=>'S','created_at'=>now(),'updated_at'=>now()]);
  $productMenus=DB::table('sistema_menu')->whereIn('url',['/producto/index','/productos/index'])->pluck('id_menu');
  foreach(DB::table('seguridad_roles_menu')->whereIn('id_menu',$productMenus)->distinct()->pluck('id_roles') as $role) {
   DB::table('seguridad_roles_menu')->insert(['id_roles'=>$role,'id_menu'=>$id]);
  }
 }
 public function down(): void { }
};
