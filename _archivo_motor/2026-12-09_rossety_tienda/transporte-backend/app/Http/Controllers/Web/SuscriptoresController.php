<?php

namespace App\Http\Controllers\Web;

use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Models\WebSuscriptores;
use App\Support\ContactoValento;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str; // Añade esto al inicio del controlador


class SuscriptoresController  extends Controller
{
    public function crear_suscriptores(Request $request)
    {
         // Opción 2: Validar directamente el campo en mayúsculas
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|unique:web_suscriptores,email'
        ], [
            'email.required' => 'El correo electrónico es obligatorio',
            'email.email' => 'Debe ingresar un correo electrónico válido',
            'email.unique' => 'Este correo ya está registrado'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $request->merge(['email' => strtolower(trim($request->email))]);
        if (!\App\Support\NewsletterCoupons::config()->activo) return response()->json(['success'=>false,'message'=>'La suscripción está temporalmente desactivada.'],422);
        // Crear el suscriptor con token
        $token = Str::random(32);
        // Crear el suscriptor
        WebSuscriptores::create([
            'email' => $request->email,
            'unsubscribe_token' => $token
        ]);

        $confirmationSent = false;
        try {
            $this->enviarCorreoGracias($request->email, $token);
            $confirmationSent = true;
        } catch (\Throwable $e) {
            Log::warning('No se pudo enviar la confirmación de suscripción', ['error' => $e->getMessage()]);
        }
        try {
            \App\Support\NewsletterTransport::deliver(function()use($request){Mail::send('email.admin_suscripcion', ['txt_email' => $request->email, 'logo' => asset('imagenes/logo-principal.png')], function ($message) use ($request) {
                $message->from(config('mail.from.address') ?: ContactoValento::ventasEmail(), \App\Support\RossetyCatalog::brandName());
                $message->to(ContactoValento::ventasEmail());
                $message->subject('Nuevo suscriptor de Detalles Rossety');
                $message->replyTo($request->email);
            });});
        } catch (\Throwable $e) {
            Log::warning('No se pudo notificar la suscripción al administrador', ['error' => $e->getMessage()]);
        }
        return response()->json([
            'success' => true,
            'confirmation_sent' => $confirmationSent,
            'message' => $confirmationSent ? '¡Gracias por suscribirte! Revisa tu correo.' : 'Tu suscripción quedó registrada. No pudimos enviar el correo de confirmación en este momento.',
        ]);
    }

    public function reenviarBienvenida($email,$token) { $this->enviarCorreoGracias($email,$token); }

    protected function enviarCorreoGracias($email, $token)
    {
        $unsubscribeLink = url('/unsuscribe?email=' . $email . '&token=' . $token);

        $data = [
            'email' => $email,
            'logo' => asset('imagenes/logo-principal.png'),
            'unsubscribeLink' => $unsubscribeLink
        ];

        $coupon = \App\Support\NewsletterCoupons::issue($email);
        \App\Support\NewsletterTransport::deliver(fn()=>Mail::to($email)->send(new \App\Mail\NewsletterMail([
            'plantilla' => 'suscripcion',
            'asunto' => '¡Bienvenido a Detalles Rossety!',
            'contenido' => !\App\Support\NewsletterCoupons::enabled() ? 'Gracias por suscribirte. Recibirás nuestras novedades y promociones en este correo.' : ($coupon ? 'Gracias por suscribirte. Este es tu código personal para tu primera compra. Recibirás nuestras ofertas y novedades en este correo.' : 'Gracias por suscribirte. Recibirás nuestras ofertas, novedades y códigos especiales en este correo. El beneficio de bienvenida es exclusivo para quienes todavía no han realizado un pedido.'),
            'cupon' => $coupon, 'url' => url('/tienda'), 'baja' => $unsubscribeLink,
        ])));
    }

    //============================= CANCELAR SUSCRIPCION =============================
    //***************************************************************************** */
    public function showUnsubscribeForm(Request $request)
    {
        $email = $request->query('email');
        $token = $request->query('token');

        $subscriber = WebSuscriptores::where('email', $email)
            ->where('unsubscribe_token', $token)
            ->first();

        if (!$subscriber) {
            abort(404, 'Enlace de cancelación no válido');
        }

        return view('unsubscribe.form', compact('email', 'token'));
    }

    public function unsubscribe(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:web_suscriptores,email',
            'token' => 'required'
        ]);


        try {
            $subscriber = WebSuscriptores::where('email', $request->email)
                ->where('unsubscribe_token', $request->token)
                ->firstOrFail();

            $subscriber->delete();

            return view('unsubscribe.confirmation', [
                'success' => true,
                'email' => $request->email
            ]);
        } catch (\Exception $e) {
            return view('unsubscribe.confirmation', [
                'success' => false,
                'message' => 'No se pudo cancelar la suscripción. ' . $e->getMessage()
            ]);
        }
    }
}
