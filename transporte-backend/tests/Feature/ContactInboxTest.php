<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\WebContactoMensajeController;
use App\Models\WebContactoMensaje;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ContactInboxTest extends TestCase
{
    use DatabaseTransactions;

    private function data(): array
    {
        return ['nombre' => 'Cliente de prueba', 'email' => 'cliente@example.test', 'telefono' => '+51 999 999 999',
            'motivo' => 'Cumpleaños', 'fecha' => '2026-10-20',
            'mensaje' => 'QA consulta '.bin2hex(random_bytes(4)), 'acepto_privacidad' => '1'];
    }

    public function test_contact_submission_is_saved_and_visible_in_admin_without_opening_whatsapp(): void
    {
        Mail::fake();
        $data = $this->data();
        $this->post('/contacto', $data)->assertRedirect(route('contacto.pagina'))->assertSessionHas('success');
        $message = WebContactoMensaje::where('mensaje', $data['mensaje'])->firstOrFail();
        $this->assertSame('51999999999', $message->telefono);
        $this->assertSame('Cumpleaños', $message->producto_interes);
        $this->assertSame('cliente@example.test', $message->email);
        $this->assertSame('2026-10-20', $message->fecha_mensaje);
        $this->assertSame('S', $message->email_enviado);
        $inbox = app(WebContactoMensajeController::class)->listar()->getData(true)['result'];
        $this->assertTrue(collect($inbox)->contains('id', $message->id));
        Mail::assertSent(\App\Mail\ContactMessageMail::class, fn ($mail) => $mail->hasTo(config('mail.contact_to')) && $mail->contacto->id === $message->id);
    }

    public function test_contact_rejects_missing_phone_and_privacy_consent_without_saving(): void
    {
        $data = $this->data();
        $data['telefono'] = '';
        unset($data['acepto_privacidad']);
        $this->from('/contacto')->post('/contacto', $data)->assertRedirect('/contacto')
            ->assertSessionHasErrors(['telefono', 'acepto_privacidad']);
        $this->assertFalse(WebContactoMensaje::where('mensaje', $data['mensaje'])->exists());
    }

    public function test_contact_accepts_local_mobile_without_optional_delivery_date(): void
    {
        Mail::fake();
        $data = $this->data();
        $data['telefono'] = '999999999';
        unset($data['fecha']);
        $this->post('/contacto', $data)->assertSessionHasNoErrors()->assertSessionHas('success');
        $message = WebContactoMensaje::where('mensaje', $data['mensaje'])->firstOrFail();
        $this->assertNull($message->fecha_mensaje);
        $this->assertSame('999999999', $message->telefono);
    }

    public function test_contact_page_has_real_post_form_and_confirmation(): void
    {
        $this->get('/contacto')->assertOk()->assertSee('method="POST"', false)
            ->assertSee('action="/contacto"', false)->assertSee('name="acepto_privacidad"', false)
            ->assertSee('Enviar mensaje')->assertDontSee('se abrirá WhatsApp');
    }
}
