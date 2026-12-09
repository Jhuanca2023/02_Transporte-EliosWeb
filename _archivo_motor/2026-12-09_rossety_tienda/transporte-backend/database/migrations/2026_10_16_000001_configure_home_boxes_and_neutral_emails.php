<?php

use App\Support\EmailTemplate;
use App\Support\RossetyCatalog;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('web_cajas')) {
            Schema::create('web_cajas', function (Blueprint $t) {
                $t->increments('id');
                $t->string('eyebrow', 120)->nullable(); $t->string('titulo', 200);
                $t->string('texto', 500)->nullable(); $t->string('cta_texto', 80)->nullable();
                $t->string('cta_url', 300)->nullable(); $t->char('Activo', 1)->default('S'); $t->timestamps();
            });
        }
        Schema::table('administracion_producto', function (Blueprint $t) {
            if (!Schema::hasColumn('administracion_producto', 'en_cajas')) $t->char('en_cajas', 1)->default('N');
            if (!Schema::hasColumn('administracion_producto', 'orden_cajas')) $t->unsignedInteger('orden_cajas')->default(0);
        });
        if (!DB::table('web_cajas')->where('id', 1)->exists()) {
            DB::table('web_cajas')->insert(['id'=>1,'eyebrow'=>'Cajas de regalo','titulo'=>'Cajas y detalles',
                'texto'=>'Elige una caja especial para tu regalo. Consulta los precios y presentaciones de cada producto.',
                'cta_texto'=>'Ver todas las cajas','cta_url'=>'/tienda?cat=cajas','Activo'=>'S','created_at'=>now(),'updated_at'=>now()]);
            $order=0;
            foreach (RossetyCatalog::payload()['productos'] as $p) {
                if ($p['cat']==='cajas' || !empty($p['enCajas'])) DB::table('administracion_producto')->where('id_producto',$p['dbId'])->update(['en_cajas'=>'S','orden_cajas'=>++$order]);
            }
        }
        if (Schema::hasTable('rs_email_templates')) {
            $raw=DB::table('rs_email_templates')->where('id',1)->value('config');
            $cfg=json_decode((string)$raw,true) ?: [];
            foreach (['fondo','cabecera','pie','acento','texto','texto_pie','boton','texto_boton'] as $key) $cfg[$key]=EmailTemplate::defaults()[$key];
            DB::table('rs_email_templates')->updateOrInsert(['id'=>1],['config'=>json_encode($cfg,JSON_UNESCAPED_UNICODE),'updated_at'=>now()]);
        }
        $source=DB::table('sistema_menu')->where('url','/hot-wheels/index')->first();
        if ($source && !DB::table('sistema_menu')->where('url','/cajas/index')->exists()) {
            $id=(int)DB::table('sistema_menu')->max('id_menu')+1;
            DB::table('sistema_menu')->insert(['id_menu'=>$id,'nombre'=>'Cajas y detalles','url'=>'/cajas/index','Activo'=>'S',
                'id_modulo'=>$source->id_modulo,'id_menu_padre'=>$source->id_menu_padre,'Icon'=>'inventory_2',
                'orden'=>(int)DB::table('sistema_menu')->where('id_modulo',$source->id_modulo)->max('orden')+1,'created_at'=>now(),'updated_at'=>now()]);
            foreach (DB::table('seguridad_roles_menu')->where('id_menu',$source->id_menu)->pluck('id_roles') as $role) DB::table('seguridad_roles_menu')->insertOrIgnore(['id_roles'=>$role,'id_menu'=>$id]);
        }
    }

    public function down(): void
    {
        // Conservar selección de productos, textos y diseño configurados.
    }
};
