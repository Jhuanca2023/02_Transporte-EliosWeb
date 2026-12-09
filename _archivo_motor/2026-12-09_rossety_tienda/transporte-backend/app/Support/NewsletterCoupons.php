<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class NewsletterCoupons
{
    public static function enabled(): bool
    {
        return (bool) config('features.coupons_enabled', false);
    }

    public static function config(): object
    {
        $config = DB::table('rs_newsletter_config')->where('id', 1)->first();
        $config->coupons_enabled = self::enabled();
        if (!self::enabled()) {
            if (preg_match('/porcentaje|descuento|cup[oó]n/iu', $config->titulo)) $config->titulo = 'Novedades de Detalles Rossety';
            if (preg_match('/descuento|cup[oó]n|c[oó]digo/iu', $config->subtitulo)) $config->subtitulo = 'Recibe nuestras novedades y conoce los detalles que tenemos para ti.';
        }
        return $config;
    }

    public static function issue(string $email, ?object $campaign = null): ?object
    {
        if (!self::enabled()) return null;
        $email = strtolower(trim($email));
        $cfg = self::config();
        $pct = $campaign ? $campaign->porcentaje : ($cfg->activo ? $cfg->porcentaje : null);
        if (! $pct) {
            return null;
        }

        return DB::transaction(function () use ($email, $campaign, $cfg, $pct) {
            $s = DB::table('web_suscriptores')->whereRaw('LOWER(email) = ?', [$email])->lockForUpdate()->first();
            if (! $s) {
                return null;
            }
            $q = DB::table('rs_newsletter_coupons')->where('email', $email)->where('campaign_id', $campaign?->id);
            if ($c = $q->first()) {
                return $c;
            }
            if (! $campaign && self::hasOrders($email)) {
                return null;
            }
            $id = DB::table('rs_newsletter_coupons')->insertGetId(['codigo' => 'RS-'.strtoupper(Str::random(16)), 'email' => $email, 'campaign_id' => $campaign?->id, 'porcentaje' => $pct, 'primera_compra' => ! $campaign, 'vence_at' => now()->addDays($campaign?->vigencia_dias ?? $cfg->vigencia_dias), 'created_at' => now(), 'updated_at' => now()]);

            return DB::table('rs_newsletter_coupons')->find($id);
        });
    }

    private static function hasOrders(string $email, ?int $except = null): bool
    {
        return DB::table('ope_pedidos')->whereRaw('LOWER(direccion_envio_correo) = ?', [$email])->when($except, fn ($q) => $q->where('id_pedido', '!=', $except))->when(DB::transactionLevel() > 0, fn ($q) => $q->lockForUpdate())->first(['id_pedido']) !== null;
    }

    public static function validate(string $code, string $email, ?string $reservation = null, ?int $except = null): object
    {
        if (!self::enabled()) throw ValidationException::withMessages(['cupon' => 'Los cupones están temporalmente desactivados.']);
        $email = strtolower(trim($email));
        $code = strtoupper(trim($code));
        $c = DB::table('rs_newsletter_coupons')->where('codigo', $code)->when(DB::transactionLevel() > 0, fn ($q) => $q->lockForUpdate())->first();
        $msg = null;
        if (! $c || $c->email !== $email) {
            $msg = 'El cupón no es válido para este correo. Usa el correo con el que te suscribiste.';
        } elseif (! DB::table('web_suscriptores')->whereRaw('LOWER(email) = ?', [$email])->exists()) {
            $msg = 'Necesitas una suscripción activa para usar este cupón.';
        } elseif ($c->pedido_id) {
            $msg = 'Este cupón ya fue utilizado.';
        } elseif (now()->greaterThan($c->vence_at)) {
            $msg = 'Este cupón ha vencido.';
        } elseif ($c->primera_compra && self::hasOrders($email, $except)) {
            $msg = 'El cupón de bienvenida es exclusivo para tu primera compra.';
        } elseif ($c->reserva && now()->lessThan($c->reserva_hasta) && $c->reserva !== $reservation) {
            $msg = 'Este cupón está en otro proceso de compra. Espera a que finalice.';
        }
        if ($msg) {
            throw ValidationException::withMessages(['cupon' => $msg]);
        }

        return $c;
    }

    public static function reserve(string $code, string $email, string $token): object
    {
        return DB::transaction(function () use ($code, $email, $token) {
            DB::table('web_suscriptores')->whereRaw('LOWER(email) = ?', [strtolower(trim($email))])->lockForUpdate()->first();
            DB::table('rs_newsletter_coupons')->where('codigo', strtoupper(trim($code)))->lockForUpdate()->first();
            $c = self::validate($code, $email, $token);
            DB::table('rs_newsletter_coupons')->where('id', $c->id)->update(['reserva' => $token, 'reserva_hasta' => now()->addMinutes(30)]);

            return $c;
        });
    }

    public static function redeem(string $code, string $email, string $token, int $pedido, float $subtotal): float
    {
        DB::table('web_suscriptores')->whereRaw('LOWER(email) = ?', [strtolower(trim($email))])->lockForUpdate()->first();
        DB::table('rs_newsletter_coupons')->where('codigo', strtoupper(trim($code)))->lockForUpdate()->first();
        $c = self::validate($code, $email, $token, $pedido);
        if ($c->reserva !== $token) {
            throw ValidationException::withMessages(['cupon' => 'La reserva del cupón no es válida.']);
        }
        DB::table('rs_newsletter_coupons')->where('id', $c->id)->update(['pedido_id' => $pedido, 'reserva' => null, 'reserva_hasta' => null, 'updated_at' => now()]);

        return round($subtotal * $c->porcentaje / 100, 2);
    }
}
