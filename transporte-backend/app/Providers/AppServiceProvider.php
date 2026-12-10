<?php

namespace App\Providers;

use Illuminate\Database\Events\ConnectionEstablished;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\App;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Sanctum está instalado pero no se usa (el panel inicia sesión con JWT):
        // no crear su tabla personal_access_tokens.
        \Laravel\Sanctum\Sanctum::ignoreMigrations();

        if ($publicPath = config('app.public_path')) {
            $this->app->usePublicPath($publicPath);
        }
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->registerMysqlSessionTimezone();

    }

    /**
     * Alinea la sesión MySQL con la zona horaria de la app (p. ej. America/Lima en hosting UTC).
     * Se ejecuta en cada conexión nueva (request, colas, reconexiones).
     */
    private function registerMysqlSessionTimezone(): void
    {
        Event::listen(ConnectionEstablished::class, function (ConnectionEstablished $event): void {
            if ($event->connection->getDriverName() !== 'mysql') {
                return;
            }

            $timezone = config('database.connections.mysql.timezone');
            if (!$timezone) {
                return;
            }

            try {
                $event->connection->statement('SET time_zone = ?', [$timezone]);
            } catch (\Throwable $e) {
                report($e);
            }
        });

        if (config('database.default') === 'mysql') {
            try {
                $timezone = config('database.connections.mysql.timezone');
                if ($timezone) {
                    DB::statement('SET time_zone = ?', [$timezone]);
                }
            } catch (\Throwable $e) {
                report($e);
            }
        }
    }
}
