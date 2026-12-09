<?php

namespace Tests\Feature;

use App\Http\Middleware\CheckAllowedDomains;
use App\Http\Middleware\ForceCorsForApi;
use App\Mail\ContactMessageMail;
use App\Models\WebContactoMensaje;
use App\Support\ContactoValento;
use App\Support\EmailTemplate;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class RossetyProductionTest extends TestCase
{
    use DatabaseTransactions;

    public function test_production_check_identifies_pending_settings_without_sending_mail(): void
    {
        Mail::fake();
        $this->artisan('rossety:production-check')->expectsOutputToContain('[PENDIENTE] APP_ENV=production')->assertExitCode(1);
        Mail::assertNothingOutgoing();
    }

    public function test_corporate_recipient_overrides_old_footer_and_email_template(): void
    {
        config(['mail.contact_to' => 'infoventas@rossety.pe']);
        DB::table('web_footer')->update(['contacto_email' => 'ventas@valentostile.pe']);
        $this->assertSame('infoventas@rossety.pe', ContactoValento::ventasEmail());
        $this->assertSame('infoventas@rossety.pe', EmailTemplate::config()['correo']);
        $this->assertArrayNotHasKey('stream', config('mail.mailers.smtp'));
    }

    public function test_contact_keeps_message_when_smtp_is_unavailable(): void
    {
        Mail::shouldReceive('to')->once()->andThrow(new \RuntimeException('SMTP unavailable'));
        $message = 'Consulta SMTP '.bin2hex(random_bytes(4));
        $this->post('/contacto', ['nombre'=>'QA', 'email'=>'cliente@example.test', 'telefono'=>'999999999', 'motivo'=>'Regalo', 'mensaje'=>$message, 'acepto_privacidad'=>1])
            ->assertRedirect(route('contacto.pagina'))->assertSessionHas('success');
        $this->assertDatabaseHas('web_contacto_mensaje', ['mensaje'=>$message, 'email_enviado'=>'N']);
    }

    public function test_contact_mail_has_whatsapp_reply_when_customer_has_no_email(): void
    {
        config(['mail.from.address'=>'infoventas@rossety.pe','mail.contact_to'=>'infoventas@rossety.pe']);
        $mail = new ContactMessageMail(new WebContactoMensaje(['nombre'=>'QA','telefono'=>'999999999','email'=>'','asunto'=>'Regalo','mensaje'=>'Consulta']));
        $html = $mail->render();
        $this->assertStringContainsString('https://wa.me/51999999999', $html);
        $this->assertStringContainsString('Responder por WhatsApp', $html);
        $this->assertStringNotContainsString('mailto:?subject', $html);
        $this->assertTrue($mail->hasFrom('infoventas@rossety.pe'));
    }

    public function test_api_middlewares_use_the_same_production_origins(): void
    {
        config(['cors.allowed_origins'=>['https://rossety.pe','https://www.rossety.pe'],'cors.allowed_origins_patterns'=>[]]);
        foreach (['https://rossety.pe','https://www.rossety.pe','https://untrusted.example','http://localhost:5173'] as $origin) {
            $request = Request::create('/api/check','GET',[],[],[],['HTTP_ORIGIN'=>$origin]);
            $allowed = str_starts_with($origin, 'https://rossety.pe') || $origin === 'https://www.rossety.pe';
            $next = fn () => response('ok');
            $this->assertSame($allowed ? 200 : 403, (new CheckAllowedDomains)->handle($request, $next)->status());
            $response = (new ForceCorsForApi)->handle($request, $next);
            $this->assertSame($allowed ? $origin : null, $response->headers->get('Access-Control-Allow-Origin'));
        }
    }
}
