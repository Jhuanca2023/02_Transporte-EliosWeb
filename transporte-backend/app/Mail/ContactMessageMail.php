<?php

namespace App\Mail;

use App\Models\WebContactoMensaje;
use App\Support\EmailTemplate;
use Illuminate\Mail\Mailable;

class ContactMessageMail extends Mailable
{
    public function __construct(public WebContactoMensaje $contacto) {}

    public function build(): self
    {
        $this->from(config('mail.from.address'), EmailTemplate::config()['empresa'])
            ->subject('Nueva solicitud web — '.trim($this->contacto->asunto.($this->contacto->tipo_servicio ? ' · '.$this->contacto->tipo_servicio : '')))
            ->view('email.formContacto', [
                'txt_nombre' => $this->contacto->nombre,
                'txt_email' => $this->contacto->email,
                'txt_telefono' => $this->contacto->telefono,
                'txt_asunto' => $this->contacto->asunto,
                'txt_empresa' => $this->contacto->empresa,
                'txt_servicio' => $this->contacto->tipo_servicio,
                'txt_mensaje' => $this->contacto->mensaje,
            ]);
        if (filter_var($this->contacto->email, FILTER_VALIDATE_EMAIL)) {
            $this->replyTo($this->contacto->email, $this->contacto->nombre);
        }

        return $this;
    }
}
