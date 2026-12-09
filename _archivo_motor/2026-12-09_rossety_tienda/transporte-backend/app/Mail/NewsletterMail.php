<?php

namespace App\Mail;

use App\Support\RossetyCatalog;
use Illuminate\Mail\Mailable;

class NewsletterMail extends Mailable
{
    public function __construct(public array $datos) {}

    public function build()
    {
        return $this->from(config('mail.from.address'), \App\Support\EmailTemplate::config()['empresa'])->subject($this->datos['asunto'])->view('email.newsletter_rossety');
    }
}
