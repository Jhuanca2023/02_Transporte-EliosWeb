<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
return new class extends Migration {
 public function up(): void {
  DB::table('web_promo_item')->whereIn('nombre',['Peluches','Accesorios'])->where('home_section','tienda')->update(['home_section'=>'propia']);
 }
 public function down(): void { }
};
