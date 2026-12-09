<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;

class NewsletterTransport
{
    public static function deliver(callable $send): void
    {
        if (app()->environment('testing')) {
            $send();

            return;
        }
        Cache::lock('rs-newsletter-smtp-lock', 15)->block(10, function () use ($send) {
            $wait = max(0, 1.5 - (microtime(true) - (float) Cache::get('rs-newsletter-last-mail', 0)));
            if ($wait > 0) {
                usleep((int) ($wait * 1000000));
            }
            try {
                $send();
            } finally {
                Cache::put('rs-newsletter-last-mail', microtime(true), 60);
            }
        });
    }
}
