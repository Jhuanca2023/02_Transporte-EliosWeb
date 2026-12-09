<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class RossetyProductionCheck extends Command
{
    protected $signature = 'rossety:production-check';
    protected $description = 'Revisa configuración de producción sin mostrar claves ni enviar correos';

    public function handle(): int
    {
        $checks = [
            'APP_ENV=production' => app()->environment('production'),
            'APP_DEBUG=false' => !config('app.debug'),
            'APP_URL=https://rossety.pe' => rtrim((string) config('app.url'), '/') === 'https://rossety.pe',
            'APP_KEY configurada' => filled(config('app.key')),
            'JWT_SECRET configurada' => filled(config('jwt.secret')),
            'Cookies de sesión seguras' => config('session.secure') === true,
            'Base rossetyp_laravel' => config('database.connections.mysql.database') === 'rossetyp_laravel',
            'Usuario y contraseña MySQL configurados' => filled(config('database.connections.mysql.username')) && filled(config('database.connections.mysql.password')),
            'SMTP con credenciales y cifrado' => config('mail.default') === 'smtp' && filled(config('mail.mailers.smtp.username')) && filled(config('mail.mailers.smtp.password')) && in_array(config('mail.mailers.smtp.encryption'), ['ssl', 'tls'], true),
            'Remitente corporativo' => config('mail.from.address') === 'infoventas@rossety.pe' && config('mail.mailers.smtp.username') === 'infoventas@rossety.pe',
            'Avisos a infoventas@rossety.pe' => config('mail.contact_to') === 'infoventas@rossety.pe',
            'CORS solo Rossety' => config('cors.allowed_origins') === ['https://rossety.pe', 'https://www.rossety.pe'] && config('cors.allowed_origins_patterns') === [],
            'Ruta pública real configurada' => !str_contains(public_path(), 'USUARIO_CPANEL') && is_file(public_path('index.php')),
            'Administrador compilado' => is_file(public_path('admin/index.html')),
            'storage y bootstrap/cache escribibles' => is_writable(storage_path()) && is_writable(base_path('bootstrap/cache')),
            // Aún existen llamadas env() fuera de config en autenticación y pasarelas.
            'Configuración sin caché incompatible' => !app()->configurationIsCached(),
        ];
        foreach ($checks as $label => $ok) $this->line(($ok ? '[OK] ' : '[PENDIENTE] ').$label);
        if (in_array(false, $checks, true)) {
            $this->warn('Completa los pendientes en .env y ejecuta php artisan config:clear. No se enviaron correos ni se modificaron datos.');
            return self::FAILURE;
        }
        try {
            DB::connection()->getPdo();
            $this->info('[OK] Conexión MySQL');
        } catch (\Throwable $e) {
            $this->error('[PENDIENTE] No se pudo conectar a MySQL. Revisa usuario, contraseña y permisos en cPanel.');
            return self::FAILURE;
        }
        $this->info('Revisión local del servidor completada. Falta comprobar HTTPS y la entrega real de correos desde la web.');
        return self::SUCCESS;
    }
}
