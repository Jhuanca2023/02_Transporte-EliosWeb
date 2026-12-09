<?php

namespace Tests\Feature;

use App\Mail\OrderConfirmationMail;
use App\Models\User;
use App\Support\EmailTemplate;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class EmailTemplateTest extends TestCase
{
    use DatabaseTransactions;

    private function admin(): void
    {
        $uid = DB::table('seguridad_perfil_users as u')->join('seguridad_roles_perfil as r', 'r.id_perfil', '=', 'u.id_perfil')->join('seguridad_roles_menu as p', 'p.id_roles', '=', 'r.id_roles')->join('sistema_menu as m', 'm.id_menu', '=', 'p.id_menu')->where('m.url', '/plantillas-correo/index')->value('u.id_usuario');
        $this->actingAs(User::findOrFail($uid), 'api');
    }

    public function test_every_email_uses_shared_design_and_preserves_content(): void
    {
        config(['features.coupons_enabled'=>true]);
        foreach (array_keys(EmailTemplate::catalog()) as $type) {
            $html = view('email.shared.message', EmailTemplate::example($type) + ['emailType' => $type])->render();
            $this->assertStringContainsString('data-email-logo', $html, $type);
            $this->assertStringContainsString('logo-principal.png', $html, $type);
            $this->assertStringContainsString('Detalles Rossety', $html, $type);
            $this->assertStringNotContainsString('Valento', $html, $type);
            $this->assertStringContainsString('/libro-reclamaciones', $html, $type);
        }
        $p = view('email.shared.message', EmailTemplate::example('pedido') + ['emailType' => 'pedido'])->render();
        $this->assertStringContainsString('95.00', $p);
        $this->assertStringContainsString('Ramo de rosas', $p);
        $this->assertStringContainsString('RS-EJEMPLO', $p);
        foreach (['verificacion' => '/account/verify/', 'recuperacion' => '/reset-password/'] as $type => $url) {
            $html = view('email.shared.message', EmailTemplate::example($type) + ['emailType' => $type])->render();
            $this->assertStringContainsString($url.'token-de-ejemplo', $html);
        }
    }

    public function test_admin_can_save_shared_colors_and_per_type_copy(): void
    {
        $this->admin();
        $cfg = EmailTemplate::config();
        $cfg['acento'] = '#123456';
        $cfg['templates']['verificacion']['titulo'] = 'Verifica tu cuenta de regalos';
        $this->postJson('/api/email-template', ['config' => $cfg])->assertOk();
        $this->assertSame('#123456', EmailTemplate::config()['acento']);
        $this->assertSame('Verifica tu cuenta de regalos', EmailTemplate::config()['templates']['verificacion']['titulo']);
        $r = $this->postJson('/api/email-template/preview', ['config' => $cfg, 'tipo' => 'verificacion'])->assertOk();
        $this->assertStringContainsString('#123456', $r->json('html'));
        $this->assertStringContainsString('Verifica tu cuenta de regalos', $r->json('html'));
        $cfg['acento'] = 'red;display:none';
        $this->postJson('/api/email-template', ['config' => $cfg])->assertUnprocessable();
    }

    public function test_uploads_keep_original_png_for_email_compatibility(): void
    {
        $this->admin();
        Storage::fake('public_imagenes');
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aN8sAAAAASUVORK5CYII=');
        $r = $this->post('/api/email-template', ['config' => json_encode(EmailTemplate::config()), 'logo' => UploadedFile::fake()->createWithContent('logo.png', $png), 'banner' => UploadedFile::fake()->createWithContent('banner.png', $png)])->assertOk();
        $saved = $r->json('config');
        $this->assertStringEndsWith('.png', $saved['logo_path']);
        $this->assertStringEndsWith('.png', $saved['banner_path']);
        Storage::disk('public_imagenes')->assertExists($saved['logo_path']);
        Storage::disk('public_imagenes')->assertExists($saved['banner_path']);
    }

    public function test_actual_mime_includes_logo_as_inline_attachment(): void
    {
        $example = EmailTemplate::example('pedido');
        $sent = Mail::mailer('array')->to('qa@example.test')->send(new OrderConfirmationMail($example['pedido']));
        $mime = $sent->getSymfonySentMessage()->getOriginalMessage()->toString();
        $this->assertStringContainsString('Content-Disposition: inline', $mime);
        $this->assertStringContainsString('cid:', $mime);
        $this->assertStringContainsString('image/png', $mime);
    }

    public function test_preview_escapes_text_and_requires_authentication(): void
    {
        $this->getJson('/api/email-template')->assertUnauthorized();
        $this->admin();
        $cfg = EmailTemplate::config();
        $cfg['templates']['contacto']['intro'] = '<script>alert(1)</script>';
        $r = $this->postJson('/api/email-template/preview', ['config' => $cfg, 'tipo' => 'contacto'])->assertOk();
        $this->assertStringNotContainsString('<script>',$r->json('html'));
        $this->assertStringContainsString('&lt;script&gt;',$r->json('html'));
    }
}
