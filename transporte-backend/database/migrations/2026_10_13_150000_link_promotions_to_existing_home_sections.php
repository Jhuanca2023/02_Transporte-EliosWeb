<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
return new class extends Migration {
 public function up(): void {
  Schema::table('web_promo_item',fn(Blueprint $t)=>$t->string('home_section',24)->default('tienda'));
  foreach(['Ramos y detalles'=>'ramos','Cajas de regalo'=>'cajas'] as $name=>$section) DB::table('web_promo_item')->where('nombre',$name)->update(['home_section'=>$section]);
 }
 public function down(): void {Schema::table('web_promo_item',fn(Blueprint $t)=>$t->dropColumn('home_section'));}
};
