<?php

use App\Support\EmailTemplate;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rs_email_templates', function (Blueprint $t) {
            $t->id();
            $t->longText('config');
            $t->timestamps();
        });
        $cfg = EmailTemplate::defaults();
        $h = DB::table('web_header')->where('Activo', 'S')->first();
        $cfg['telefono'] = $h->telefono_numero ?? '';
        $cfg['direccion'] = $h->top_ubicacion ?? '';
        DB::table('rs_email_templates')->insert(['id' => 1, 'config' => json_encode($cfg, JSON_UNESCAPED_UNICODE), 'created_at' => now(), 'updated_at' => now()]);
        $mod = DB::table('sistema_modulo')->where('nombre', 'Tienda Virtual')->value('id_modulo');
        if ($mod) {
            $id = DB::table('sistema_menu')->insertGetId(['nombre' => 'Plantillas de correo', 'url' => '/plantillas-correo/index', 'id_modulo' => $mod, 'Icon' => 'mark_email_read', 'orden' => 100, 'Activo' => 'S', 'created_at' => now(), 'updated_at' => now()]);
            foreach (DB::table('seguridad_roles')->pluck('id_roles') as $role) {
                DB::table('seguridad_roles_menu')->insert(['id_roles' => $role, 'id_menu' => $id]);
            }
        }
    }

    public function down(): void
    {
        $ids = DB::table('sistema_menu')->where('url', '/plantillas-correo/index')->pluck('id_menu');
        DB::table('seguridad_roles_menu')->whereIn('id_menu', $ids)->delete();
        DB::table('sistema_menu')->whereIn('id_menu', $ids)->delete();
        Schema::dropIfExists('rs_email_templates');
    }
};
