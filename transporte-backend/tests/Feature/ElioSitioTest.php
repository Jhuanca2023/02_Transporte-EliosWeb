<?php

namespace Tests\Feature;

use App\Mail\ContactMessageMail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/**
 * Instalación desde cero (migración + seeders) y funciones principales
 * del sitio de Transportes Elio. Usa la base bd_transportes_pruebas
 * (phpunit.xml): nunca la base real.
 */
class ElioSitioTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    public function test_paginas_publicas_responden_con_la_marca(): void
    {
        foreach (['/', '/nosotros', '/servicios', '/contacto'] as $url) {
            $this->get($url)->assertOk()->assertSee('Transportes Elio', false);
        }
    }

    public function test_sitemap_y_robots(): void
    {
        $this->get('/sitemap.xml')->assertOk()->assertSee('<urlset', false);
        $this->get('/robots.txt')->assertOk()->assertSee('Disallow: /admin', false);
    }

    public function test_administrador_inicial_puede_entrar_al_panel(): void
    {
        $this->postJson('/api/login', ['email' => 'admin@ejemplo.com', 'password' => 'ClavePruebas2026'])
            ->assertOk()
            ->assertJsonStructure(['token', 'refreshToken', 'user', 'perfil']);
    }

    public function test_formulario_de_cotizacion_guarda_y_avisa_por_correo(): void
    {
        Mail::fake();
        $this->postJson('/api/web/cotizacion', [
            'nombre' => 'Cliente de prueba',
            'correo' => 'cliente@ejemplo.com',
            'telefono' => '999999999',
            'tipo' => 'Transporte de combustible',
            'mensaje' => 'Necesito una cotización de prueba para el sistema.',
            'acepto' => 1,
        ])->assertSuccessful();

        $this->assertSame(1, DB::table('web_contacto_mensaje')->count());
        Mail::assertSent(ContactMessageMail::class);
    }
}
