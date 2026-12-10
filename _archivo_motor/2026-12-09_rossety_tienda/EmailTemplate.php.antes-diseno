<?php

namespace App\Support;

use Illuminate\Mail\Message;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Plantillas de correo de Transportes Elio (diseño editable desde el admin).
 * Las plantillas de tienda (pedidos, reclamos, suscripciones, campañas) se retiraron;
 * ver _archivo_motor/2026-12-09_rossety_tienda.
 */
class EmailTemplate
{
    public static function catalog(): array
    {
        return [
            'contacto' => ['nombre' => 'Mensaje de contacto', 'titulo' => 'Nueva solicitud desde la web', 'intro' => '{{nombre}} escribió desde la web sobre: {{asunto}}.', 'boton' => 'Responder por correo'],
            'postulacion' => ['nombre' => 'Postulación laboral', 'titulo' => 'Nueva postulación recibida', 'intro' => '{{nombre}} envió una postulación para {{puesto}}.', 'boton' => 'Revisar postulaciones'],
            'recuperacion' => ['nombre' => 'Recuperar contraseña', 'titulo' => 'Recupera el acceso a tu cuenta', 'intro' => 'Recibimos una solicitud para cambiar la contraseña de tu cuenta del panel. Usa el botón para crear una nueva.', 'boton' => 'Crear nueva contraseña'],
            'verificacion' => ['nombre' => 'Verificación de cuenta', 'titulo' => 'Confirma tu correo', 'intro' => 'Hola {{nombre}}, confirma tu correo para activar tu acceso al panel.', 'boton' => 'Confirmar mi correo'],
        ];
    }

    public static function defaults(): array
    {
        return [
            'empresa' => 'Transportes Elio',
            'logo_path' => 'assets/images/brand/elio-logo-oficial-color.png',
            'banner_path' => null,
            'logo_width' => 170,
            'alineacion' => 'left',
            'ancho' => 640,
            'radio' => 10,
            'fondo' => '#f2f5f8',
            'cabecera' => '#ffffff',
            'pie' => '#0b3b5c',
            'acento' => '#0062a0',
            'texto' => '#1d2a36',
            'texto_pie' => '#ffffff',
            'boton' => '#0062a0',
            'texto_boton' => '#ffffff',
            'banner_activo' => false,
            'banner_titulo' => '',
            'banner_texto' => '',
            'direccion' => '',
            'telefono' => '',
            'correo' => self::correoContacto(),
            'despedida' => 'Atentamente, el equipo de Transportes Elio.',
            'nota' => 'Este correo se generó automáticamente desde el sitio web de Transportes Elio.',
            'templates' => self::catalog(),
        ];
    }

    public static function config(): array
    {
        $defaults = self::defaults();
        if (! Schema::hasTable('rs_email_templates')) {
            return $defaults;
        }
        $raw = DB::table('rs_email_templates')->where('id', 1)->value('config');
        $saved = json_decode((string) $raw, true);

        $config = array_replace_recursive($defaults, is_array($saved) ? $saved : []);
        // Solo las plantillas que existen hoy
        $config['templates'] = array_intersect_key($config['templates'] ?? [], self::catalog()) + self::catalog();
        // La configuración que dejó la tienda puede existir antes de ejecutar
        // la migración de marca. No mostrar logo, nombre o contacto anteriores.
        if (preg_match('/rossety|valento/i', (string) ($config['empresa'] ?? ''))) {
            $config['empresa'] = $defaults['empresa'];
            $config['logo_path'] = $defaults['logo_path'];
            $config['banner_path'] = null;
            $config['direccion'] = '';
            $config['telefono'] = '';
            $config['correo'] = self::correoContacto();
        }
        if (preg_match('/rossety|valento/i', (string) ($config['logo_path'] ?? ''))) {
            $config['logo_path'] = $defaults['logo_path'];
        }
        if (preg_match('/rossety|valento/i', (string) ($config['banner_path'] ?? ''))) {
            $config['banner_path'] = null;
        }
        if (trim((string) ($config['correo'] ?? '')) === '') {
            $config['correo'] = self::correoContacto();
        }

        return $config;
    }

    /** Correo comercial: primero web_empresa (CMS), luego MAIL_CONTACT_TO del servidor. */
    public static function correoContacto(): string
    {
        try {
            if (Schema::hasTable('web_empresa')) {
                $correo = trim((string) DB::table('web_empresa')->value('correo_comercial'));
                if ($correo !== '') {
                    return $correo;
                }
            }
        } catch (\Throwable $e) {
            // sin BD disponible: se usa la configuración
        }

        $cfg = config('mail.contact_to');
        $first = is_array($cfg) ? ($cfg[0] ?? '') : trim(explode(',', (string) $cfg)[0]);

        return filter_var($first, FILTER_VALIDATE_EMAIL) ? $first : '';
    }

    public static function text(string $text, array $vars): string
    {
        return preg_replace_callback('/\{\{([a-z_]+)\}\}/', fn ($m) => (string) ($vars[$m[1]] ?? ''), $text);
    }

    public static function image(?string $path, $message = null, bool $preview = false): ?string
    {
        if (! $path) {
            return null;
        }
        if (preg_match('#^https?://#i', $path)) {
            return $path;
        }
        $file = public_path(ltrim($path, '/'));
        $root = realpath(public_path());
        $real = realpath($file);
        if (! $real || ! str_starts_with(str_replace('\\', '/', $real), str_replace('\\', '/', $root).'/')) {
            return null;
        }
        if (! $preview && $message instanceof Message) {
            return $message->embed($real);
        }

        return asset(ltrim($path, '/'));
    }

    /** Datos de ejemplo para la vista previa del admin (no se envía nada). */
    public static function example(string $type): array
    {
        $base = ['emailPreview' => true];

        return match ($type) {
            'recuperacion', 'verificacion' => $base + ['token' => 'token-de-ejemplo', 'nombre' => 'Usuario de ejemplo', 'email' => 'usuario@example.test'],
            'postulacion' => $base + ['txt_nombre' => 'Postulante de ejemplo', 'txt_email' => 'postulante@example.test', 'txt_telefono' => '900 000 000', 'txt_puesto' => 'Conductor de cisterna', 'txt_dni' => '00000000', 'txt_ciudad' => 'Arequipa', 'txt_licencia' => 'A-IIIc', 'txt_experiencia' => '5 años', 'txt_cv' => 'cv-ejemplo.pdf', 'txt_mensaje' => 'Mensaje de ejemplo para la vista previa.'],
            default => $base + ['txt_nombre' => 'Contacto de ejemplo', 'txt_email' => 'cliente@example.test', 'txt_telefono' => '900 000 000', 'txt_asunto' => 'Cotización de transporte de carga', 'txt_mensaje' => 'Mensaje de ejemplo para la vista previa.'],
        };
    }
}
