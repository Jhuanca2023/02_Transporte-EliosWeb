<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $email = 'infoventas@rossety.pe';
        if (Schema::hasTable('web_footer')) {
            foreach (['contacto_email', 'footer_emails'] as $column) {
                if (Schema::hasColumn('web_footer', $column)) DB::table('web_footer')->update([$column => $email]);
            }
        }
        if (Schema::hasTable('rs_email_templates')) {
            $config = json_decode((string) DB::table('rs_email_templates')->where('id', 1)->value('config'), true);
            if (is_array($config)) {
                $config['correo'] = $email;
                $config['empresa'] = 'Detalles Rossety';
                DB::table('rs_email_templates')->where('id', 1)->update(['config' => json_encode($config, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
            }
        }
        if (Schema::hasTable('web_terminos') && Schema::hasColumn('web_terminos', 'descripcion')) {
            foreach (DB::table('web_terminos')->get(['id_footer_document', 'descripcion']) as $row) {
                $html = preg_replace('/[a-z0-9._%+\-]+@(?:valentostile\.(?:pe|com)|liamverc+el+i\.(?:com|pe))|ventas@rossety\.pe/i', $email, (string) $row->descripcion);
                if ($html !== $row->descripcion) DB::table('web_terminos')->where('id_footer_document', $row->id_footer_document)->update(['descripcion' => $html]);
            }
        }
    }

    public function down(): void
    {
        // No restaurar direcciones de una empresa anterior.
    }
};
