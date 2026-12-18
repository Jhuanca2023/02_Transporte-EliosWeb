<?php

namespace App\Mail;

use App\Models\WebContactoMensaje;
use App\Support\EmailTemplate;
use Illuminate\Mail\Mailable;
use Illuminate\Support\Facades\DB;

class ContactMessageMail extends Mailable
{
    public function __construct(public WebContactoMensaje $contacto) {}

    public function build(): self
    {
        // Consulta de una unidad en venta: el correo identifica la unidad (código, nombre, modelo y enlace)
        $unidad = null;
        if ($this->contacto->unidad_codigo) {
            $u = DB::table('web_unidad')->where('id_unidad', $this->contacto->id_unidad)->first();
            $unidad = [
                'codigo' => $this->contacto->unidad_codigo,
                'titulo' => $this->contacto->unidad_titulo,
                'modelo' => $u ? trim(implode(' ', array_filter([$u->marca, $u->modelo, $u->anio]))) : '',
                'url' => $this->contacto->unidad_url,
            ];
        }
        $servicio = $unidad ? null : $this->contacto->tipo_servicio;

        $this->from(config('mail.from.address'), EmailTemplate::config()['empresa'])
            ->subject('Nueva solicitud web — '.trim($this->contacto->asunto.($servicio ? ' · '.$servicio : '')))
            ->view('email.formContacto', [
                'txt_nombre' => $this->contacto->nombre,
                'txt_email' => $this->contacto->email,
                'txt_telefono' => $this->contacto->telefono,
                'txt_asunto' => $this->contacto->asunto,
                'txt_empresa' => $this->contacto->empresa,
                'txt_servicio' => $this->contacto->tipo_servicio,
                'txt_ruc' => $this->contacto->ruc,
                'txt_departamento' => $this->contacto->departamento,
                'unidad' => $unidad,
                'txt_mensaje' => $this->contacto->mensaje,
            ]);
        if (filter_var($this->contacto->email, FILTER_VALIDATE_EMAIL)) {
            $this->replyTo($this->contacto->email, $this->contacto->nombre);
        }

        return $this;
    }
}
