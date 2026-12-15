<?php

namespace App\Support;

use App\Mail\ContactMessageMail;
use App\Models\WebContactoMensaje;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Aviso por correo al equipo comercial (MAIL_CONTACT_TO o el correo del CMS).
 * Si el correo falla, el mensaje igual queda guardado y visible en el panel.
 */
class AvisoContacto
{
    public static function enviar(int $id): void
    {
        $destino = EmailTemplate::correoContacto();
        if ($destino === '') {
            Log::warning('Contacto web: no hay correo de destino configurado (MAIL_CONTACT_TO).', ['id' => $id]);

            return;
        }
        try {
            Mail::to($destino)->send(new ContactMessageMail(WebContactoMensaje::findOrFail($id)));
            DB::table('web_contacto_mensaje')->where('id', $id)->update(['email_enviado' => 'S']);
        } catch (\Throwable $e) {
            Log::error('Contacto web: no se pudo enviar el correo.', ['id' => $id, 'error' => $e->getMessage()]);
        }
    }
}
