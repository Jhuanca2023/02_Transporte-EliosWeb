<?php

namespace App\Support;

use App\Models\WebHeader;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;

/**
 * Proceso de compra Perfil ▸ Entrega ▸ Pago. Lee la configuración que se edita en el admin (tablas web_checkout_*)
 * y recalcula en el servidor el envío, la fecha y el método de pago: el navegador nunca decide el costo.
 */
class RossetyCheckout
{
    public static function listo(): bool
    {
        return Schema::hasTable('web_checkout_config') && Schema::hasTable('web_checkout_opcion')
            && Schema::hasTable('web_checkout_metodo') && Schema::hasTable('web_checkout_ocasion');
    }

    public static function config(): array
    {
        $def = ['dias_minimos' => 1, 'dias_visibles' => 14, 'entrega_domingos' => 'S', 'dedicatoria_max' => 240, 'dedicatoria_activa' => 'S'];
        if (! Schema::hasTable('web_checkout_config')) {
            return $def;
        }
        $r = DB::table('web_checkout_config')->where('id', 1)->first();

        return $r ? array_merge($def, array_filter((array) $r, fn ($v) => $v !== null)) : $def;
    }

    /** WhatsApp de ventas configurado en el módulo WhatsApp de Rossety. */
    public static function numeroWhatsapp(): string
    {
        $n = RossetyWhatsapp::config()['wa_numero'];

        return $n !== '' ? $n : '51989914154';
    }
    public static function pasarelaActiva(): string
    {
        // Pasarelas retiradas (sitio institucional): no hay cobro en línea.
        return 'whatsapp';
    }

    /** Pasarelas con cobro en línea ya conectadas a este proceso de compra. */
    public const PASARELAS_EN_LINEA = ['izipay'];

    public static function pagoEnLinea(): bool
    {
        return in_array(self::pasarelaActiva(), self::PASARELAS_EN_LINEA, true);
    }

    /**
     * Métodos visibles según la pasarela activa:
     * - «whatsapp» solo cuando la pasarela activa es WhatsApp (el pedido se coordina por chat);
     * - los marcados «solo pasarela» (tarjetas, Pago Efectivo) solo cuando hay una pasarela con cobro en línea;
     * - Yape y transferencia (manuales) se muestran siempre que estén activos.
     */
    public static function metodos(bool $soloVisibles = true): array
    {
        if (! Schema::hasTable('web_checkout_metodo')) {
            return [];
        }
        $q = DB::table('web_checkout_metodo')->orderBy('orden')->orderBy('id');
        if ($soloVisibles) {
            $q->where('Activo', 'S');
        }
        $rows = $q->get()->map(fn ($m) => (array) $m)->all();
        if ($soloVisibles) {
            $linea = self::pagoEnLinea();
            $wa = self::pasarelaActiva() === 'whatsapp';
            $rows = array_values(array_filter($rows, function ($m) use ($linea, $wa) {
                if ($m['codigo'] === 'whatsapp') {
                    return $wa;
                }

                return $m['solo_pasarela'] !== 'S' || $linea;
            }));
        }

        return $rows;
    }

    /** ¿Este método se cobra en la pasarela (ventana de pago) en vez de coordinarse por WhatsApp? */
    public static function esEnLinea(array $metodo): bool
    {
        return ($metodo['solo_pasarela'] ?? 'N') === 'S' && self::pagoEnLinea();
    }

    public static function opciones(bool $soloActivas = true): array
    {
        if (! Schema::hasTable('web_checkout_opcion')) {
            return [];
        }
        $q = DB::table('web_checkout_opcion')->orderBy('orden')->orderBy('id');
        if ($soloActivas) {
            $q->where('Activo', 'S');
        }
        $franjas = DB::table('web_checkout_franja')->orderBy('orden')->orderBy('id')->get()->groupBy('id_opcion');

        return $q->get()->map(function ($o) use ($franjas, $soloActivas) {
            $o = (array) $o;
            $f = $franjas->get($o['id'], collect());
            $o['franjas'] = $f->when($soloActivas, fn ($c) => $c->where('Activo', 'S'))->map(fn ($x) => (array) $x)->values()->all();

            return $o;
        })->all();
    }

    public static function ocasiones(bool $soloActivas = true): array
    {
        if (! Schema::hasTable('web_checkout_ocasion')) {
            return [];
        }
        $q = DB::table('web_checkout_ocasion')->orderBy('orden')->orderBy('id');
        if ($soloActivas) {
            $q->where('Activo', 'S');
        }
        $sug = DB::table('web_checkout_sugerencia')->orderBy('orden')->orderBy('id')->get()->groupBy('id_ocasion');

        return $q->get()->map(function ($o) use ($sug, $soloActivas) {
            $o = (array) $o;
            $s = $sug->get($o['id'], collect());
            $o['sugerencias'] = $s->when($soloActivas, fn ($c) => $c->where('Activo', 'S'))->map(fn ($x) => (array) $x)->values()->all();

            return $o;
        })->all();
    }

    /** Datos de la sede (recojo) y distritos con delivery propio. */
    public static function sede(): array
    {
        $header = Schema::hasTable('web_header') ? WebHeader::query()->where('id_header', 1)->first() : null;
        $e = RossetyCatalog::envioWeb($header);

        return ['nombre' => $e['sede'], 'direccion' => $e['direccion'], 'horario' => $e['horario'], 'distritos' => $e['distritos'], 'nacional' => $e['nacional']];
    }

    /** Datos de cobro (Yape / BCP) del módulo «Cuentas BCP y Yape», para las instrucciones de pago. */
    public static function cuentas(): array
    {
        $out = ['yape_numero' => '', 'yape_titular' => '', 'bcp_numero' => '', 'bcp_titular' => ''];
        if (! Schema::hasTable('web_cuenta_pago')) {
            return $out;
        }
        foreach (DB::table('web_cuenta_pago')->where('Activo', 'S')->orderBy('orden')->get() as $c) {
            $marca = strtolower((string) ($c->marca ?? ''));
            if ($marca === 'yape' && $out['yape_numero'] === '') {
                $out['yape_numero'] = (string) $c->numero;
                $out['yape_titular'] = (string) $c->titular;
            }
            if ($marca === 'bcp' && $out['bcp_numero'] === '') {
                $out['bcp_numero'] = (string) $c->numero;
                $out['bcp_titular'] = (string) $c->titular;
            }
        }

        return $out;
    }

    public static function datosPublicos(): array
    {
        return [
            'cfg' => self::config(),
            'pasarela' => self::pasarelaActiva(),
            'pagoEnLinea' => self::pagoEnLinea(),
            'metodos' => array_map(fn ($m) => $m + ['en_linea' => self::esEnLinea($m)], self::metodos()),
            'opciones' => self::opciones(),
            'ocasiones' => self::ocasiones(),
            'sede' => self::sede(),
            'cuentas' => self::cuentas(),
        ];
    }

    /**
     * Valida y calcula la entrega elegida (modalidad, fecha, horario, costo). Lanza ValidationException si algo no cuadra.
     *
     * @param  array<string, mixed>  $entrega  modo, opcion_id, fecha (Y-m-d), franja_id
     * @param  array<string, mixed>  $envio    departamento, provincia, distrito
     * @return array<string, mixed>
     */
    public static function calcularEntrega(array $entrega, array $envio, float $subtotal): array
    {
        $fallo = fn (string $msg) => throw ValidationException::withMessages(['entrega' => [$msg]]);

        $modo = $entrega['modo'] ?? 'domicilio';
        $opcion = collect(self::opciones())->firstWhere('id', (int) ($entrega['opcion_id'] ?? 0));
        if (! $opcion || $opcion['tipo'] !== $modo) {
            $fallo('Elige una opción de entrega disponible.');
        }

        // Capturar una dirección es una solicitud; la asesora confirma cobertura por WhatsApp.
        $zona = $opcion['zona'];

        $cfg = self::config();
        $fecha = null;
        if (! empty($entrega['fecha'])) {
            try {
                $fecha = Carbon::createFromFormat('Y-m-d', (string) $entrega['fecha'])->startOfDay();
            } catch (\Throwable $e) {
                $fallo('La fecha de entrega no es válida.');
            }
            $hoy = Carbon::today();
            $min = $hoy->copy()->addDays((int) $cfg['dias_minimos']);
            $max = $min->copy()->addDays(max(0, (int) $cfg['dias_visibles'] - 1));
            if ($fecha->lt($min) || $fecha->gt($max)) {
                $fallo('Elige una fecha de entrega dentro de los días disponibles.');
            }
            if ($cfg['entrega_domingos'] !== 'S' && $fecha->isSunday()) {
                $fallo('No hacemos entregas los domingos. Elige otro día.');
            }
        } else {
            $fallo('Elige la fecha de entrega.');
        }

        $franja = null;
        if ($opcion['franjas']) {
            $franja = collect($opcion['franjas'])->firstWhere('id', (int) ($entrega['franja_id'] ?? 0));
            if (! $franja) {
                $fallo('Elige un horario de entrega.');
            }
        }

        $costo = (float) $opcion['costo'];
        if ($opcion['gratis_desde'] !== null && $subtotal >= (float) $opcion['gratis_desde']) {
            $costo = 0.0;
        }

        return [
            'modo' => $modo,
            'opcion' => $opcion['nombre'],
            'zona' => $zona,
            'costo' => round($costo, 2),
            'por_coordinar' => $costo <= 0 && trim((string) $opcion['nota_costo']) !== '',
            'nota_costo' => (string) ($opcion['nota_costo'] ?? ''),
            'fecha' => $fecha->toDateString(),
            'fecha_texto' => $fecha->locale('es')->translatedFormat('l d \d\e F \d\e Y'),
            'franja' => $franja['etiqueta'] ?? null,
        ];
    }

    /** Método de pago elegido: debe estar visible ahora (activo y, si exige pasarela, con pasarela activa). */
    public static function metodoElegido(string $codigo): array
    {
        $m = collect(self::metodos())->firstWhere('codigo', $codigo);
        if (! $m) {
            throw ValidationException::withMessages(['pago' => ['Elige un método de pago disponible.']]);
        }

        return $m;
    }

    /** Dedicatoria: texto plano limitado al máximo configurado. */
    public static function dedicatoria(?string $texto): string
    {
        $max = (int) self::config()['dedicatoria_max'];

        return mb_substr(trim(strip_tags((string) $texto)), 0, $max);
    }
}
