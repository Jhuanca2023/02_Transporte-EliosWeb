<?php

namespace App\Console\Commands;

use App\Mail\NewsletterMail;
use App\Support\NewsletterCoupons;
use App\Support\NewsletterTransport;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class NewsletterSend extends Command
{
    protected $signature = 'newsletter:enviar {--limit=50} {--watch}';

    protected $description = 'Enviar campañas activadas de Rossety, con registro por destinatario';

    public function handle()
    {
        if ($this->option('watch')) {
            while (true) {
                Artisan::call('newsletter:enviar', ['--limit' => $this->option('limit')]);
                sleep(10);
            }
        }
        DB::table('rs_newsletter_deliveries')->where('estado', 'error')->where('error', 'like', '%Too many emails per second%')->where('intentos', '<', 3)->where(function ($q) {
            $q->whereNull('reintentar_at')->orWhere('reintentar_at', '<=', now());
        })->update(['estado' => 'pendiente', 'reintentar_at' => null, 'updated_at' => now()]);
        $limit = min(200, max(1, (int) $this->option('limit')));
        $sent = 0;
        foreach (DB::table('rs_newsletter_deliveries')->where('estado', 'pendiente')
            ->when(!NewsletterCoupons::enabled(), fn($q)=>$q->whereIn('campaign_id', DB::table('rs_newsletter_campaigns')->select('id')->where('tipo','!=','codigo')->whereNull('porcentaje')))
            ->orderBy('id')->limit($limit)->get() as $d) {
            $claimed = DB::transaction(function () use ($d) {
                $campaign = DB::table('rs_newsletter_campaigns')->where('id', $d->campaign_id)->lockForUpdate()->first();
                if (! $campaign || $campaign->estado === 'eliminada') {
                    DB::table('rs_newsletter_deliveries')->where('id', $d->id)->where('estado', 'pendiente')->update(['estado' => 'cancelado', 'updated_at' => now()]);

                    return false;
                }

                if (!NewsletterCoupons::enabled() && ($campaign->tipo === 'codigo' || $campaign->porcentaje)) return false;
                return DB::table('rs_newsletter_deliveries')->where('id', $d->id)->where('estado', 'pendiente')->update(['estado' => 'enviando', 'intentos' => DB::raw('intentos + 1'), 'updated_at' => now()]) === 1;
            });
            if (! $claimed) {
                continue;
            }
            $s = DB::table('web_suscriptores')->whereRaw('LOWER(email) = ?', [$d->email])->first();
            if (! $s) {
                DB::table('rs_newsletter_deliveries')->where('id', $d->id)->update(['estado' => 'baja', 'updated_at' => now()]);

                continue;
            }
            try {
                $c = DB::table('rs_newsletter_campaigns')->find($d->campaign_id);
                $coupon = NewsletterCoupons::issue($d->email, $c);
                NewsletterTransport::deliver(fn () => Mail::to($d->email)->send(new NewsletterMail(['asunto' => $c->asunto, 'contenido' => $c->contenido, 'url' => $c->url, 'cupon' => $coupon, 'baja' => url('/unsuscribe').'?'.http_build_query(['email' => $s->email, 'token' => $s->unsubscribe_token])])));
                DB::table('rs_newsletter_deliveries')->where('id', $d->id)->update(['estado' => 'enviado', 'enviado_at' => now(), 'error' => null, 'updated_at' => now()]);
                $sent++;
            } catch (\Throwable $e) {
                DB::table('rs_newsletter_deliveries')->where('id', $d->id)->update(['estado' => 'error', 'error' => mb_substr($e->getMessage(), 0, 1000), 'reintentar_at' => str_contains($e->getMessage(), 'Too many emails per second') && $d->intentos + 1 < 3 ? now()->addMinute() : null, 'updated_at' => now()]);
            }
        }
        foreach (DB::table('rs_newsletter_campaigns')->where('estado', 'enviando')->get() as $c) {
            if (! DB::table('rs_newsletter_deliveries')->where('campaign_id', $c->id)->whereIn('estado', ['pendiente', 'enviando'])->exists()) {
                DB::table('rs_newsletter_campaigns')->where('id', $c->id)->update(['estado' => 'finalizada', 'updated_at' => now()]);
            }
        }
        $this->info('Correos enviados: '.$sent);

        return 0;
    }
}
