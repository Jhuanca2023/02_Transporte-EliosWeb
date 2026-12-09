<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\WebWhatsappConfig;
use App\Support\RossetyCatalog;
use App\Support\RossetyCheckout;
use App\Support\RossetyWhatsapp;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class RossetyWhatsappTest extends TestCase
{
    use DatabaseTransactions;

    public function test_admin_configuration_reaches_rossety_pages_and_checkout(): void
    {
        $this->actingAs(User::firstOrFail(), 'api');
        $data = array_replace(RossetyWhatsapp::defaults(), [
            'wa_numero' => '+51 911 111 111', 'wa_mensaje' => 'Hola Rossety, busco un regalo.',
            'wa_burbuja_linea1' => 'Un detalle para ti', 'wa_burbuja_linea2' => 'Conversemos',
            'wa_delay_segundos' => 0, 'wa_badge' => '3',
        ]);
        $this->postJson('/api/web_whatsapp_config/actualizar', $data)->assertOk()
            ->assertJsonPath('result.wa_numero', '51911111111');
        $this->getJson('/api/web_whatsapp_config/obtener')->assertOk()
            ->assertJsonPath('result.wa_burbuja_linea1', 'Un detalle para ti');

        foreach (['/', '/tienda', '/producto', '/nosotros', '/contacto', '/favoritos', '/carrito'] as $url) {
            $this->get($url)->assertOk()->assertSee('Un detalle para ti')->assertSee('Conversemos')
                ->assertSee('data-delay="0.0"', false)->assertSee('https://wa.me/51911111111', false);
        }
        $this->get('/producto')->assertSee('Pedir por WhatsApp')->assertDontSee('class="rs-wa-card"', false);
        $this->assertSame('51911111111', RossetyCheckout::numeroWhatsapp());
        $this->assertSame('51911111111', RossetyCatalog::payload()['negocio']['whatsapp']);
    }

    public function test_hiding_float_keeps_existing_product_button_without_advisory_card(): void
    {
        $config = WebWhatsappConfig::findOrFail(1);
        $config->update(['Activo' => 'N', 'card_activo' => 'S']);
        $this->get('/producto')->assertOk()->assertDontSee('class="rs-wa-float js-wa js-wa-float"', false)
            ->assertDontSee('class="rs-wa-card"', false)->assertSee('Pedir por WhatsApp');
        $config->update(['Activo' => 'S', 'card_activo' => 'N']);
        $this->get('/producto')->assertOk()->assertSee('class="rs-wa-float js-wa js-wa-float"', false)
            ->assertDontSee('class="rs-wa-card"', false);
    }

    public function test_configuration_validates_number_delay_and_visibility(): void
    {
        $this->actingAs(User::firstOrFail(), 'api');
        $this->postJson('/api/web_whatsapp_config/actualizar', [
            'wa_numero' => 'numero-invalido', 'wa_delay_segundos' => -1, 'Activo' => 'X',
        ])->assertUnprocessable()->assertJsonValidationErrors(['wa_numero', 'wa_delay_segundos', 'Activo']);
    }

    public function test_migration_replaces_legacy_copy_and_preserves_custom_content(): void
    {
        $config = WebWhatsappConfig::findOrFail(1);
        $config->update(['wa_mensaje' => 'Hola Valento', 'wa_numero' => '51964381275',
            'card_nombre' => 'Valento', 'card_texto' => 'Nuestro texto personalizado', 'wa_badge' => '1']);
        $migration = require database_path('migrations/2026_10_15_000002_adapt_whatsapp_config_to_rossety.php');
        $migration->up();
        $config->refresh();
        $this->assertArrayNotHasKey('card_nombre', RossetyWhatsapp::config());
        $this->assertSame(RossetyWhatsapp::defaults()['wa_numero'], $config->wa_numero);
        $this->assertSame('Nuestro texto personalizado', $config->card_texto);
        $this->assertSame('0', $config->wa_badge);
        $before = $config->toArray();
        $migration->up();
        $this->assertSame($before, $config->fresh()->toArray());
    }
}
