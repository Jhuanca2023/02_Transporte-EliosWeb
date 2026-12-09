<?php

namespace App\Http\Controllers\Web;

use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Http;
use App\Models\MetadatosPagina;
use App\Models\WebContactoMensaje;

class ContactoController extends Controller
{
    public function web_contact()
    {
        $metaData = MetadatosPagina::metaVigente('web_contact');
        return view('web.pages.web_contact', compact('metaData'));
    }

    public function submitForm(Request $request)
    {
        $request->validate([
            'txt_nombre'           => 'required|string|max:100',
            'txt_email'            => 'required|email',
            'txt_asunto'           => 'required|string|max:150',
            'txt_mensaje'          => 'required|string|max:2000',
            'g-recaptcha-response' => 'required',
        ], [
            'g-recaptcha-response.required' => 'Por favor, verifica que no eres un robot.',
        ]);

        if (!app()->environment('local')) {
            $this->verifyRecaptcha($request);
        }

        Mail::send('email.formContacto', [
            'txt_nombre'   => $request->input('txt_nombre'),
            'txt_telefono' => $request->input('txt_telefono'),
            'txt_email'    => $request->input('txt_email'),
            'txt_asunto'   => $request->input('txt_asunto'),
            'txt_mensaje'  => $request->input('txt_mensaje'),
        ], function ($message) use ($request) {
            $message->from(config('mail.from.address'), \App\Support\EmailTemplate::config()['empresa']);
            $message->to(config('mail.contact_to'));
            $message->subject('Nuevo mensaje de contacto');
            $message->replyTo($request->input('txt_email'), $request->input('txt_nombre'));
        });

        return redirect()->back()->with('success', '¡Mensaje enviado correctamente!');
    }

    /** Formulario página /contacto */
    public function submitPagina(Request $request)
    {
        $request->merge([
            'telefono' => preg_replace('/[\s()+-]/', '', (string) $request->input('telefono')),
            'email' => trim((string) $request->input('email')),
        ]);
        $data = $request->validate([
            'nombre' => 'required|string|max:100',
            'email' => 'required|email|max:150',
            'telefono' => ['required', 'string', 'regex:/^(?:51)?9\d{8}$/'],
            'motivo' => 'required|string|max:200',
            'fecha' => 'nullable|date',
            'mensaje' => 'required|string|max:2000',
            'acepto_privacidad' => 'accepted',
        ], [
            'email.required' => 'Indica tu correo electrónico para poder responderte.',
            'email.email' => 'Ingresa un correo electrónico válido.',
            'telefono.required' => 'Indica tu celular para responderte por WhatsApp.',
            'telefono.regex' => 'Ingresa un celular peruano de 9 dígitos, con o sin el prefijo +51.',
            'acepto_privacidad.accepted' => 'Debes aceptar la Política de Privacidad.',
        ]);
        $mensaje = WebContactoMensaje::create([
            'nombre' => $data['nombre'], 'apellido' => '', 'email' => $data['email'],
            'telefono' => $data['telefono'], 'asunto' => $data['motivo'],
            'producto_interes' => $data['motivo'], 'fecha_mensaje' => $data['fecha'] ?? null,
            'mensaje' => $data['mensaje'], 'email_enviado' => 'N',
        ]);
        try {
            Mail::to(\App\Support\ContactoValento::ventasEmail())->send(new \App\Mail\ContactMessageMail($mensaje));
            $mensaje->update(['email_enviado' => 'S']);
        } catch (\Throwable $e) {
            // El mensaje permanece en el administrador aunque el servidor SMTP no responda.
            $reason = strtolower($e->getMessage());
            $diagnosis = match (true) {
                str_contains($reason, 'authenticat'), str_contains($reason, '535') => 'autenticacion_smtp: revisa MAIL_USERNAME y la contraseña del buzón MAIL_PASSWORD',
                str_contains($reason, 'certificate'), str_contains($reason, 'peer certificate') => 'certificado_smtp: usa el servidor SSL indicado en Conectar dispositivos de cPanel',
                str_contains($reason, 'timed out'), str_contains($reason, 'refused'), str_contains($reason, 'getaddrinfo') => 'conexion_smtp: revisa MAIL_HOST, MAIL_PORT y la conectividad del hosting',
                default => 'envio_smtp: revisa Rastrear entrega en cPanel',
            };
            Log::error('No se pudo enviar el aviso de contacto', ['contacto_id' => $mensaje->id, 'exception' => get_class($e), 'diagnostico' => $diagnosis]);
        }
        return redirect()->route('contacto.pagina')->with('success', '¡Recibimos tu mensaje! Te responderemos al correo o WhatsApp que registraste.');
    }

    private function guardarYEnviarContacto(Request $request, string $redirectUrl)
    {
        $request->validate([
            'nombre'            => 'required|string|max:100',
            'apellido'          => 'nullable|string|max:100',
            'email'             => 'required|email|max:150',
            'telefono'          => 'nullable|string|max:60',
            'producto_interes'  => 'required|string|max:255',
            'fecha_mensaje'     => 'required|date',
            'mensaje'           => 'nullable|string|max:2000',
            'acepto_privacidad' => 'accepted',
        ], [
            'acepto_privacidad.accepted' => 'Debes aceptar la Política de Privacidad y los Términos.',
        ]);

        $emailDestino = \App\Support\ContactoValento::ventasEmail()
            ?: config('mail.contact_to')
            ?: config('mail.from.address');

        $nombreCompleto = trim($request->nombre . ' ' . ($request->apellido ?? ''));

        $mensaje = WebContactoMensaje::create([
            'nombre'          => $request->nombre,
            'apellido'        => $request->apellido ?? '',
            'email'           => $request->email,
            'asunto'          => $request->producto_interes,
            'producto_interes'=> $request->producto_interes,
            'fecha_mensaje'   => $request->fecha_mensaje,
            'telefono'        => $request->telefono ?? '',
            'mensaje'         => $request->mensaje ?? '',
            'email_enviado'   => 'N',
        ]);

        try {
            Mail::send('email.formContacto', [
                'txt_nombre'   => $nombreCompleto,
                'txt_telefono' => $request->telefono ?? '',
                'txt_email'    => $request->email,
                'txt_asunto'   => $request->producto_interes,
                'txt_mensaje'  => $request->mensaje,
            ], function ($message) use ($request, $nombreCompleto, $emailDestino) {
                $message->from(
                    config('mail.from.address'),
                    \App\Support\EmailTemplate::config()['empresa']
                );
                $message->to($emailDestino);
                $message->subject('Nuevo mensaje — ' . $request->producto_interes);
                $message->replyTo($request->email, $nombreCompleto);
            });

            $mensaje->update(['email_enviado' => 'S']);
        } catch (\Throwable $e) {
            Log::error('Contacto form SMTP: ' . $e->getMessage(), [
                'mailer' => config('mail.default'),
                'host'   => config('mail.mailers.smtp.host'),
            ]);

            return redirect()->to($redirectUrl)
                ->withErrors(['email' => 'El mensaje se guardó, pero no se pudo enviar el correo. Revisa la configuración SMTP o intenta por WhatsApp.'])
                ->withInput();
        }

        return redirect()->to($redirectUrl)->with('success', '¡Mensaje enviado! Te responderemos pronto.');
    }

    private function verifyRecaptcha(Request $request): void
    {
        $googleResponse = Http::asForm()->post('https://www.google.com/recaptcha/api/siteverify', [
            'secret'   => config('services.recaptcha.secret'),
            'response' => $request->input('g-recaptcha-response'),
            'remoteip' => $request->ip(),
        ]);

        $json = $googleResponse->json();
        if (!($json['success'] ?? false) || ($json['score'] ?? 0) < 0.5) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'captcha' => 'No se pudo verificar que eres humano.',
            ]);
        }
    }
}
