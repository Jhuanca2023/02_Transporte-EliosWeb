<?php

namespace Tests\Feature;

use App\Mail\ContactMessageMail;
use App\Models\WebContactoMensaje;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Tests\TestCase;

class ContactEmailTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        config(['database.default'=>'sqlite','database.connections.sqlite.database'=>':memory:',
            'mail.from.address'=>'infoventas@rossety.pe','mail.contact_to'=>'infoventas@rossety.pe']);
        DB::purge('sqlite');
        Schema::create('web_contacto_mensaje', function (Blueprint $table) {
            $table->id();
            foreach (['nombre','apellido','email','telefono','asunto','producto_interes','mensaje','email_enviado'] as $field) $table->string($field)->nullable();
            $table->date('fecha_mensaje')->nullable();
            $table->timestamps();
        });
    }

    private function payload(): array
    {
        return ['nombre'=>'Cliente QA','email'=>' cliente@example.test ','telefono'=>'999999999','motivo'=>'Regalo',
            'mensaje'=>'Consulta de regalo','acepto_privacidad'=>1];
    }

    public function test_contact_saves_email_and_sends_notification_with_customer_reply_address(): void
    {
        Mail::fake();
        $this->post('/contacto', $this->payload())->assertRedirect(route('contacto.pagina'))->assertSessionHas('success');
        $message = WebContactoMensaje::firstOrFail();
        $this->assertSame('cliente@example.test', $message->email);
        $this->assertSame('S', $message->email_enviado);
        Mail::assertSent(ContactMessageMail::class, fn ($mail) => $mail->hasTo('infoventas@rossety.pe') && $mail->contacto->id === $message->id);
        $mail = (new ContactMessageMail($message))->build();
        $this->assertTrue($mail->hasReplyTo('cliente@example.test'));
        $this->assertTrue($mail->hasFrom('infoventas@rossety.pe'));
    }

    public function test_contact_rejects_missing_and_invalid_email_without_sending_or_saving(): void
    {
        Mail::fake();
        foreach (['', 'correo-invalido'] as $email) {
            $data = $this->payload(); $data['email'] = $email;
            $this->from('/contacto')->post('/contacto', $data)->assertRedirect('/contacto')->assertSessionHasErrors('email');
        }
        $this->assertSame(0, WebContactoMensaje::count());
        Mail::assertNothingOutgoing();
    }

    public function test_smtp_failure_preserves_contact_and_logs_safe_authentication_diagnosis(): void
    {
        Mail::shouldReceive('to')->once()->andThrow(new \RuntimeException('535 Incorrect authentication data secret-value'));
        Log::spy();
        $this->post('/contacto', $this->payload())->assertRedirect(route('contacto.pagina'))->assertSessionHas('success');
        $this->assertSame('N', WebContactoMensaje::firstOrFail()->email_enviado);
        Log::shouldHaveReceived('error')->withArgs(fn ($message, $context) => str_contains($context['diagnostico'], 'autenticacion_smtp') && !str_contains(json_encode($context), 'secret-value'));
    }

    public function test_api_identifies_rossety_and_does_not_link_to_missing_documentation(): void
    {
        config(['l5-swagger.defaults.paths.docs'=>storage_path('nonexistent-docs-qa')]);
        $this->getJson('/api')->assertOk()->assertJsonPath('message','Bienvenido a la API de Rossety')->assertJsonPath('documentation',null);
    }
}
