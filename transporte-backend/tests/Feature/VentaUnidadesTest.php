<?php

namespace Tests\Feature;

use App\Mail\ContactMessageMail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/**
 * Venta de unidades: instalación, catálogo con filtros y páginas, ficha, solicitud de
 * información por correo y panel. Usa bd_transportes_pruebas (phpunit.xml), nunca la base real.
 */
class VentaUnidadesTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    private const RUC = '20123456786'; // dígito verificador válido

    private function token(): string
    {
        return $this->postJson('/api/login', ['email' => 'admin@ejemplo.com', 'password' => 'ClavePruebas2026'])->assertOk()->json('token');
    }

    private function crear(string $token, array $datos = []): array
    {
        $cat = DB::table('web_unidad_categoria')->where('slug', 'cisternas')->value('id_categoria');

        return $this->withToken($token)->postJson('/api/elio-unidades/guardar', $datos + [
            'id_categoria' => $cat, 'titulo' => 'Cisterna Volvo FH 460', 'marca' => 'Volvo', 'modelo' => 'FH 460', 'anio' => 2020,
            'kilometraje' => 300000, 'precio' => 120000, 'moneda' => 'USD',
            'caracteristicas' => [['nombre' => 'Capacidad', 'valor' => '9,000 galones'], ['nombre' => '', 'valor' => 'GPS satelital']],
            'imagenes' => [['src' => 'assets/images/fleet/cisterna-combustible-volvo.webp', 'alt' => '']],
        ])->assertOk()->json('result');
    }

    private function solicitud(string $slug, array $cambios = []): \Illuminate\Testing\TestResponse
    {
        return $this->postJson('/api/web/unidad-consulta', $cambios + [
            'unidad' => $slug, 'nombre' => 'Cliente de prueba', 'correo' => 'cliente@ejemplo.com', 'correo_confirmacion' => 'cliente@ejemplo.com',
            'telefono' => '999888777', 'telefono_confirmacion' => '999888777',
            'ruc' => self::RUC, 'departamento' => 'Arequipa', 'mensaje' => '¿Tiene mantenimiento al día?', 'acepto' => 1,
        ]);
    }

    public function test_instalacion_nueva_trae_pagina_menu_del_sitio_y_modulo_del_panel(): void
    {
        $this->assertSame(1, DB::table('web_pagina')->where('slug', 'venta-unidades')->count());
        $this->assertSame(4, DB::table('web_unidad_categoria')->where('Activo', 'S')->count());
        $modulo = DB::table('sistema_modulo')->where('nombre', 'Venta de unidades')->value('id_modulo');
        $this->assertNotNull($modulo);
        $this->assertSame(3, DB::table('sistema_menu')->where('id_modulo', $modulo)->count());
        $this->assertTrue(DB::table('seguridad_roles_modulo')->where('id_modulo', $modulo)->exists());

        // La opción aparece en el encabezado de todas las páginas
        foreach (['/', '/contacto', '/venta-de-unidades'] as $url) {
            $this->get($url)->assertOk()->assertSee('href="/venta-de-unidades"', false)->assertSee('Venta de unidades');
        }
    }

    public function test_catalogo_filtra_pagina_y_muestra_la_ficha(): void
    {
        $token = $this->token();
        $u = $this->crear($token);
        $this->crear($token, ['titulo' => 'Tractocamión Actros', 'id_categoria' => DB::table('web_unidad_categoria')->where('slug', 'tractocamiones')->value('id_categoria')]);

        $this->get('/venta-de-unidades')->assertOk()->assertSee('Cisterna Volvo FH 460')->assertSee('Tractocamión Actros')->assertSeeText('2 unidades');
        $this->get('/venta-de-unidades?categoria=cisternas')->assertOk()->assertSee('Cisterna Volvo FH 460')->assertDontSee('Tractocamión Actros');
        $this->get('/venta-de-unidades?q=actros')->assertOk()->assertSee('Tractocamión Actros')->assertDontSee('Cisterna Volvo FH 460');

        // 9 por página
        for ($i = 1; $i <= 9; $i++) {
            $this->crear($token, ['titulo' => "Unidad de lote {$i}"]);
        }
        $this->get('/venta-de-unidades')->assertOk()->assertSeeText('página 1 de 2');
        $this->get('/venta-de-unidades?pagina=2')->assertOk()->assertSeeText('página 2 de 2');

        $this->get("/venta-de-unidades/{$u['slug']}")->assertOk()
            ->assertSee('Cisterna Volvo FH 460')->assertSee('9,000 galones')->assertSee('GPS satelital')
            ->assertSee('Solicitar información')->assertSee('"@type":"Product"', false);
        $this->get('/venta-de-unidades/no-existe')->assertNotFound();

        // Oculta: fuera del catálogo y de la ficha
        $this->withToken($token)->postJson('/api/elio-unidades/cambiar', ['id_unidad' => $u['id_unidad'], 'visible' => 'N'])->assertOk();
        $this->get('/venta-de-unidades?categoria=cisternas')->assertDontSee('Cisterna Volvo FH 460');
        $this->get("/venta-de-unidades/{$u['slug']}")->assertRedirect('/venta-de-unidades');
    }

    public function test_solicitud_de_informacion_guarda_la_unidad_y_avisa_por_correo(): void
    {
        Mail::fake();
        $u = $this->crear($this->token());

        $this->solicitud($u['slug'], ['ruc' => '123'])->assertStatus(422)->assertJsonValidationErrors(['ruc']);
        $this->solicitud($u['slug'], ['correo' => 'no-es-correo', 'correo_confirmacion' => 'otro@ejemplo.com', 'departamento' => ''])->assertStatus(422)
            ->assertJsonValidationErrors(['correo', 'correo_confirmacion', 'departamento']);
        $this->assertSame(0, DB::table('web_contacto_mensaje')->count());

        // El RUC es opcional: sin él también se acepta
        $this->solicitud($u['slug'], ['ruc' => ''])->assertOk();
        $this->assertNull(DB::table('web_contacto_mensaje')->value('ruc'));
        DB::table('web_contacto_mensaje')->delete();

        $this->solicitud($u['slug'])->assertOk();
        $m = DB::table('web_contacto_mensaje')->first();
        $this->assertSame('web-unidades', $m->origen);
        $this->assertSame((int) $u['id_unidad'], (int) $m->id_unidad);
        $this->assertSame($u['codigo'], $m->unidad_codigo);
        $this->assertStringEndsWith("/venta-de-unidades/{$u['slug']}", $m->unidad_url);
        $this->assertSame(self::RUC, $m->ruc);
        $this->assertSame('Arequipa', $m->departamento);
        Mail::assertSent(ContactMessageMail::class, fn ($mail) => str_contains($mail->render(), $u['codigo']) && str_contains($mail->render(), self::RUC));

        // Una unidad vendida ya no recibe solicitudes
        DB::table('web_unidad')->where('id_unidad', $u['id_unidad'])->update(['estado' => 'vendida']);
        $this->solicitud($u['slug'])->assertStatus(422);
        $this->assertSame(1, DB::table('web_contacto_mensaje')->count());
    }

    public function test_solicitud_acepta_dni_de_ocho_digitos(): void
    {
        $u = $this->crear($this->token());

        $this->solicitud($u['slug'], ['ruc' => '12345678'])->assertOk();
        $this->assertSame('12345678', DB::table('web_contacto_mensaje')->value('ruc'));
    }

    public function test_solicitud_acepta_ruc_de_once_digitos_sin_validar_digito_verificador(): void
    {
        $u = $this->crear($this->token());

        $this->solicitud($u['slug'], ['ruc' => '12345678912'])->assertOk();
        $this->assertSame('12345678912', DB::table('web_contacto_mensaje')->value('ruc'));
    }

    public function test_solicitud_exige_confirmar_correo_y_telefono(): void
    {
        $u = $this->crear($this->token());

        $this->solicitud($u['slug'], [
            'correo_confirmacion' => 'otro@ejemplo.com',
            'telefono_confirmacion' => '999888778',
        ])->assertStatus(422)->assertJsonValidationErrors(['correo_confirmacion', 'telefono_confirmacion']);
    }

    public function test_panel_lista_unidades_y_mensajes_con_paginas_y_filtros(): void
    {
        Mail::fake();
        $token = $this->token();
        for ($i = 1; $i <= 5; $i++) {
            $u = $this->crear($token, ['titulo' => "Unidad {$i}", 'estado' => $i === 5 ? 'reservada' : 'disponible']);
        }
        $r = $this->withToken($token)->getJson('/api/elio-unidades?per_page=2&page=3')->assertOk()->json('result');
        $this->assertSame([5, 3, 3, 1], [$r['total'], $r['page'], $r['last_page'], count($r['items'])]);
        $this->assertSame(['todas' => 5, 'disponible' => 4, 'reservada' => 1, 'vendida' => 0], $r['conteo']);

        $this->solicitud($u['slug'])->assertStatus(200);
        $this->postJson('/api/web/cotizacion', [
            'nombre' => 'Cliente de contacto', 'correo' => 'c@ejemplo.com', 'telefono' => '999999999',
            'tipo' => 'Transporte de combustible', 'mensaje' => 'Cotización de prueba para el sistema.', 'acepto' => 1,
        ])->assertSuccessful();

        $todos = $this->withToken($token)->getJson('/api/web_contacto_mensaje/listar?per_page=1')->assertOk()->json('result');
        $this->assertSame([2, 2, 2], [$todos['total'], $todos['last_page'], $todos['nuevos']]);
        $unidades = $this->withToken($token)->getJson('/api/web_contacto_mensaje/listar?origen=web-unidades')->json('result');
        $this->assertSame(1, $unidades['total']);
        $this->assertSame($u['codigo'], $unidades['items'][0]['unidad_codigo']);

        $this->withToken($token)->postJson('/api/web_contacto_mensaje/estado', ['id' => $unidades['items'][0]['id'], 'estado' => 'atendido'])->assertOk();
        $this->assertSame(1, $this->withToken($token)->getJson('/api/web_contacto_mensaje/listar')->json('result.nuevos'));

        // No se puede borrar una categoría con unidades
        $this->withToken($token)->postJson('/api/elio-unidades/categorias/eliminar', ['id_categoria' => $u['id_categoria']])->assertStatus(422);
    }
}
