<?php
namespace App\Mail;
use Illuminate\Mail\Mailable;
class OrderStatusMail extends Mailable {
    public function __construct(public array $pedido, public string $estado) {}
    public function build() {
        return $this->from(config('mail.from.address'), \App\Support\EmailTemplate::config()['empresa'])
            ->subject('Tu pedido '.$this->pedido['codigo'].' — '.$this->estado)
            ->view('email.estado_pedido');
    }
}
