<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\EmailTemplate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EmailTemplateController extends Controller
{
    private function authorizeAdmin(): void
    {
        $ok = DB::table('seguridad_perfil_users as u')->join('seguridad_roles_perfil as r', 'r.id_perfil', '=', 'u.id_perfil')->join('seguridad_roles_menu as p', 'p.id_roles', '=', 'r.id_roles')->join('sistema_menu as m', 'm.id_menu', '=', 'p.id_menu')->where('u.id_usuario', auth('api')->id())->where('m.url', '/plantillas-correo/index')->where('m.Activo', 'S')->exists();
        abort_unless($ok, 403);
    }

    private function validated(Request $r): array
    {
        $rules = ['config' => 'required|array', 'config.empresa' => 'required|string|max:100', 'config.logo_width' => 'required|integer|min:80|max:260', 'config.alineacion' => 'required|in:left,center', 'config.ancho' => 'required|integer|min:560|max:720', 'config.radio' => 'required|integer|min:0|max:24', 'config.banner_activo' => 'required|boolean', 'config.banner_titulo' => 'nullable|string|max:100', 'config.banner_texto' => 'nullable|string|max:255', 'config.direccion' => 'nullable|string|max:255', 'config.telefono' => 'nullable|string|max:40', 'config.correo' => 'nullable|email|max:255', 'config.despedida' => 'nullable|string|max:255', 'config.nota' => 'nullable|string|max:255', 'config.templates' => 'required|array'];
        foreach (['fondo', 'cabecera', 'pie', 'acento', 'texto', 'texto_pie', 'boton', 'texto_boton'] as $k) {
            $rules['config.'.$k] = 'required|regex:/^#[0-9a-fA-F]{6}$/';
        }
        foreach (array_keys(EmailTemplate::catalog()) as $k) {
            $rules['config.templates.'.$k.'.titulo'] = 'required|string|max:180';
            $rules['config.templates.'.$k.'.intro'] = 'present|nullable|string|max:3000';
            $rules['config.templates.'.$k.'.boton'] = 'required|string|max:80';
        }
        $v = $r->validate($rules)['config'];
        $allowed = EmailTemplate::defaults();
        $result = array_intersect_key($v, $allowed);
        $result['templates'] = [];
        foreach (array_keys(EmailTemplate::catalog()) as $k) {
            $result['templates'][$k] = array_intersect_key($v['templates'][$k], array_flip(['titulo', 'intro', 'boton']));
        }

        return $result;
    }

    public function index()
    {
        $this->authorizeAdmin();
        $cfg = EmailTemplate::config();

        return response()->json(['config' => $cfg, 'catalog' => EmailTemplate::catalog(), 'logo_url' => EmailTemplate::image($cfg['logo_path'], null, true), 'banner_url' => EmailTemplate::image($cfg['banner_path'], null, true)]);
    }

    public function save(Request $r)
    {
        $this->authorizeAdmin();
        if (is_string($r->input('config'))) {
            $r->merge(['config' => json_decode($r->input('config'), true)]);
        }
        $v = $this->validated($r);
        $r->validate(['logo' => 'nullable|image|mimes:png,jpg,jpeg|max:2048', 'banner' => 'nullable|image|mimes:png,jpg,jpeg|max:5120', 'quitar_banner' => 'nullable|boolean']);
        $old = EmailTemplate::config();
        $v['logo_path'] = $old['logo_path'];
        $v['banner_path'] = $r->boolean('quitar_banner') ? null : $old['banner_path'];
        foreach (['logo', 'banner'] as $key) {
            if ($r->hasFile($key)) {
                $file = $r->file($key);
                $v[$key.'_path'] = $file->storeAs('storage_/plantillas_correo', Str::uuid().'.'.$file->extension(), ['disk' => 'public_imagenes']);
            }
        }
        DB::table('rs_email_templates')->where('id', 1)->update(['config' => json_encode($v, JSON_UNESCAPED_UNICODE), 'updated_at' => now()]);

        return $this->index();
    }

    public function preview(Request $r)
    {
        $this->authorizeAdmin();
        $v = $this->validated($r);
        $type = $r->validate(['tipo' => 'required|in:'.implode(',', array_keys(EmailTemplate::catalog()))])['tipo'];
        $v = array_replace(EmailTemplate::config(), $v);
        if ($r->boolean('quitar_banner')) {
            $v['banner_path'] = null;
        }

        return response()->json(['html' => view('email.shared.message', EmailTemplate::example($type) + ['emailType' => $type, 'emailConfig' => $v])->render()]);
    }
}
