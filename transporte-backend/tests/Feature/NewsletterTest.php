<?php

namespace Tests\Feature;

use App\Http\Controllers\Web\CheckoutController;
use App\Mail\NewsletterMail;
use App\Models\User;
use App\Support\NewsletterCoupons;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class NewsletterTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        config(['features.coupons_enabled' => true]);
        // Existing production deliveries are excluded only inside this rolled-back transaction.
        DB::table('rs_newsletter_deliveries')->whereIn('estado', ['pendiente', 'enviando', 'error'])->update(['estado' => 'prueba_excluida']);
        DB::table('rs_newsletter_config')->where('id', 1)->update(['activo' => true, 'porcentaje' => 10, 'vigencia_dias' => 30]);
    }

    private function subscriber(): string
    {
        $email = 'qa-'.uniqid().'@example.test';
        DB::table('web_suscriptores')->insert(['email' => $email, 'unsubscribe_token' => str_repeat('a', 32), 'created_at' => now(), 'updated_at' => now()]);

        return $email;
    }

    private function order(string $email): int
    {
        return DB::table('ope_pedidos')->insertGetId(['codigo_pedido' => 'QA-'.uniqid(), 'direccion_envio_correo' => $email, 'Activo' => 'S', 'estado' => 1, 'created_at' => now(), 'updated_at' => now()]);
    }

    private function invalid(callable $fn): void
    {
        try {
            $fn();
            $this->fail('Se aceptó un cupón inválido');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('cupon', $e->errors());
        }
    }

    public function test_welcome_coupon_is_personal_and_single_use(): void
    {
        $email = $this->subscriber();
        $c = NewsletterCoupons::issue($email);
        $this->assertEquals(10, $c->porcentaje);
        $this->assertSame($c->codigo, NewsletterCoupons::issue($email)->codigo);
        $this->invalid(fn () => NewsletterCoupons::validate('ROSSETY10', $email));
        $this->invalid(fn () => NewsletterCoupons::validate($c->codigo, 'another@example.test'));
        NewsletterCoupons::reserve($c->codigo, $email, 'token-a');
        $this->invalid(fn () => NewsletterCoupons::reserve($c->codigo, $email, 'token-b'));
        $id = $this->order($email);
        $this->assertSame(10.0, NewsletterCoupons::redeem($c->codigo, $email, 'token-a', $id, 100));
        $this->invalid(fn () => NewsletterCoupons::validate($c->codigo, $email));
    }

    public function test_previous_orders_expiry_and_unsubscribe_prevent_welcome_discount(): void
    {
        $email = $this->subscriber();
        $c = NewsletterCoupons::issue($email);
        $id = $this->order($email);
        $this->invalid(fn () => NewsletterCoupons::validate($c->codigo, $email));
        $this->assertNull(NewsletterCoupons::issue($this->existingCustomer()));
        DB::table('ope_pedidos')->where('id_pedido', $id)->delete();
        DB::table('rs_newsletter_coupons')->where('id', $c->id)->update(['vence_at' => now()->subDay()]);
        $this->invalid(fn () => NewsletterCoupons::validate($c->codigo, $email));
        DB::table('rs_newsletter_coupons')->where('id', $c->id)->update(['vence_at' => now()->addDay()]);
        DB::table('web_suscriptores')->where('email', $email)->delete();
        $this->invalid(fn () => NewsletterCoupons::validate($c->codigo, $email));
    }

    private function existingCustomer(): string
    {
        $e = $this->subscriber();
        $this->order($e);

        return $e;
    }

    public function test_subscribe_sends_actual_coupon_in_rossety_email(): void
    {
        Mail::fake();
        $e = 'qa-welcome-'.uniqid().'@example.test';
        $this->postJson('/subscribe', ['email' => $e])->assertOk()->assertJson(['success' => true, 'confirmation_sent' => true]);
        Mail::assertSent(NewsletterMail::class, function ($m) use ($e) {
            $this->assertNotNull($m->datos['cupon']);
            $html = $m->render();
            $this->assertStringContainsString($m->datos['cupon']->codigo, $html);
            $this->assertStringNotContainsString('Valento', $html);

            return $m->hasTo($e);
        });
    }

    public function test_campaign_delivers_once_and_skips_unsubscribed(): void
    {
        Mail::fake();
        $e = $this->subscriber();
        $id = DB::table('rs_newsletter_campaigns')->insertGetId(['tipo' => 'codigo', 'asunto' => 'Prueba', 'contenido' => 'Novedades Rossety', 'porcentaje' => 15, 'vigencia_dias' => 7, 'estado' => 'enviando', 'created_at' => now(), 'updated_at' => now()]);
        foreach ([$e, 'baja@example.test'] as $to) {
            DB::table('rs_newsletter_deliveries')->insert(['campaign_id' => $id, 'email' => $to, 'estado' => 'pendiente', 'created_at' => now(), 'updated_at' => now()]);
        }Artisan::call('newsletter:enviar');
        Artisan::call('newsletter:enviar');
        Mail::assertSent(NewsletterMail::class, 1);
        $this->assertEquals('enviado', DB::table('rs_newsletter_deliveries')->where('email', $e)->value('estado'));
        $this->assertEquals('baja', DB::table('rs_newsletter_deliveries')->where('email', 'baja@example.test')->value('estado'));
        $this->assertEquals(15, DB::table('rs_newsletter_coupons')->where('email', $e)->value('porcentaje'));
    }

    public function test_public_validation_requires_matching_subscription(): void
    {
        $e = $this->subscriber();
        $c = NewsletterCoupons::issue($e);
        $this->postJson('/rossety/cupon/validar', ['codigo' => $c->codigo, 'email' => $e])->assertOk()->assertJson(['porcentaje' => 10]);
        $this->postJson('/rossety/cupon/validar', ['codigo' => $c->codigo, 'email' => 'other@example.test'])->assertUnprocessable();
        $this->getJson('/api/newsletter')->assertUnauthorized();
    }

    public function test_order_stores_coupon_and_net_total_atomically(): void
    {
        $e = $this->subscriber();
        $c = NewsletterCoupons::issue($e);
        NewsletterCoupons::reserve($c->codigo, $e, 'order-token');
        session(['rs_validated_checkout' => ['txt_email' => $e, 'rs_coupon' => $c->codigo, 'rs_coupon_token' => 'order-token', 'rs_subtotal' => 100, 'rs_shipping' => 5, 'rs_discount' => 10]]);
        $request = Request::create('/rossety/pedido', 'POST', ['txt_nombre' => 'QA', 'txt_apellido' => 'Rossety', 'txt_email' => $e, 'txt_direccion' => 'Prueba', 'txt_telefono' => '999999999', 'txt_dni' => '12345678', 'txt_listar_departamentos' => 'Lima', 'txt_listar_provincias' => 'Lima', 'txt_listar_distritos' => 'Lima', 'radio_metodo_pago' => 0, 'radio_tipo_pago' => 'whatsapp', 'check_terminos' => 1]);
        $request->attributes->set('rs_checkout', true);
        $method = new \ReflectionMethod(CheckoutController::class, 'crearPedido');
        $id = $method->invoke(app(CheckoutController::class), $request, ['codigo_pedido' => 'QA-'.uniqid(), 'codigo_boleta_o_factura' => 'QA-'.uniqid()], null, false, 'whatsapp');
        $row = DB::table('ope_pedidos')->where('id_pedido', $id)->first();
        $this->assertEquals(10, $row->rs_descuento);
        $this->assertEquals(95, $row->rs_total);
        $this->assertSame($c->codigo, $row->rs_cupon);
        $this->assertEquals($id, DB::table('rs_newsletter_coupons')->where('id', $c->id)->value('pedido_id'));
    }

    public function test_admin_can_configure_and_prepare_campaign_without_sending(): void
    {
        Mail::fake();
        $uid = DB::table('seguridad_perfil_users as u')->join('seguridad_roles_perfil as r', 'r.id_perfil', '=', 'u.id_perfil')->join('seguridad_roles_menu as p', 'p.id_roles', '=', 'r.id_roles')->join('sistema_menu as m', 'm.id_menu', '=', 'p.id_menu')->where('m.url', '/suscripciones/index')->value('u.id_usuario');
        $this->actingAs(User::findOrFail($uid), 'api');
        $this->getJson('/api/newsletter')->assertOk()->assertJsonStructure(['config', 'suscriptores', 'campaigns']);
        $this->putJson('/api/newsletter/config', ['activo' => true, 'porcentaje' => 12, 'vigencia_dias' => 7, 'titulo' => 'Obtén {porcentaje}%', 'subtitulo' => 'Novedades Rossety'])->assertOk();
        $e = $this->subscriber();
        $this->assertEquals(12, NewsletterCoupons::issue($e)->porcentaje);
        $this->getJson('/api/newsletter/subscribers?q='.urlencode($e))->assertOk()->assertJsonPath('data.0.email', $e)->assertJsonPath('data.0.cupon.porcentaje', 12);
        $r = $this->postJson('/api/newsletter/campaigns', ['publicar' => false, 'tipo' => 'novedad', 'asunto' => 'Prueba campaña', 'contenido' => 'Nuevo catálogo', 'vigencia_dias' => 7])->assertOk();
        $id = $r->json('id');
        $this->assertEquals('borrador', DB::table('rs_newsletter_campaigns')->where('id', $id)->value('estado'));
        $this->postJson('/api/newsletter/campaigns/'.$id.'/send')->assertOk();
        $this->postJson('/api/newsletter/campaigns/'.$id.'/send')->assertStatus(409);
        $this->assertGreaterThan(0, DB::table('rs_newsletter_deliveries')->where('campaign_id', $id)->count());
        Mail::assertNothingSent();
    }

    public function test_failed_campaign_delivery_is_recorded_without_automatic_duplicates(): void
    {
        $e = $this->subscriber();
        $id = DB::table('rs_newsletter_campaigns')->insertGetId(['tipo' => 'novedad', 'asunto' => 'Prueba', 'contenido' => 'Novedades', 'vigencia_dias' => 7, 'estado' => 'enviando', 'created_at' => now(), 'updated_at' => now()]);
        DB::table('rs_newsletter_deliveries')->insert(['campaign_id' => $id, 'email' => $e, 'estado' => 'pendiente', 'created_at' => now(), 'updated_at' => now()]);
        Mail::shouldReceive('to')->once()->andThrow(new \RuntimeException('SMTP de prueba no disponible'));
        Artisan::call('newsletter:enviar');
        Artisan::call('newsletter:enviar');
        $d = DB::table('rs_newsletter_deliveries')->where('campaign_id', $id)->first();
        $this->assertSame('error', $d->estado);
        $this->assertStringContainsString('SMTP de prueba', $d->error);
    }

    public function test_publishing_automatically_queues_and_delivers_to_subscribers(): void
    {
        Mail::fake();
        $uid = DB::table('seguridad_perfil_users as u')->join('seguridad_roles_perfil as r', 'r.id_perfil', '=', 'u.id_perfil')->join('seguridad_roles_menu as p', 'p.id_roles', '=', 'r.id_roles')->join('sistema_menu as m', 'm.id_menu', '=', 'p.id_menu')->where('m.url', '/suscripciones/index')->value('u.id_usuario');
        $this->actingAs(User::findOrFail($uid), 'api');
        $e = $this->subscriber();
        $campaign = ['tipo' => 'codigo', 'asunto' => 'Nueva promoción', 'contenido' => 'Código personal de descuento', 'porcentaje' => 15, 'vigencia_dias' => 7];
        $r = $this->postJson('/api/newsletter/campaigns', $campaign)->assertOk()->assertJson(['publicada' => true]);
        $id = $r->json('id');
        $this->assertSame('enviando', DB::table('rs_newsletter_campaigns')->where('id', $id)->value('estado'));
        $this->assertEquals(DB::table('web_suscriptores')->count(), DB::table('rs_newsletter_deliveries')->where('campaign_id', $id)->count());
        $this->assertSame('pendiente', DB::table('rs_newsletter_deliveries')->where('campaign_id', $id)->where('email', $e)->value('estado'));
        $this->postJson('/api/newsletter/campaigns', ['id' => $id] + $campaign)->assertStatus(409);
        DB::table('rs_newsletter_deliveries')->where('campaign_id', $id)->where('email', '!=', $e)->delete();
        Artisan::call('newsletter:enviar');
        Artisan::call('newsletter:enviar');
        Mail::assertSent(NewsletterMail::class, 1);
        Mail::assertSent(NewsletterMail::class, fn ($mail) => $mail->hasTo($e) && $mail->datos['cupon']->porcentaje == 15);
        $this->assertSame('finalizada', DB::table('rs_newsletter_campaigns')->where('id', $id)->value('estado'));
    }

    public function test_rate_limit_retries_stop_after_three_attempts(): void
    {
        $e = $this->subscriber();
        $id = DB::table('rs_newsletter_campaigns')->insertGetId(['tipo' => 'novedad', 'asunto' => 'Prueba', 'contenido' => 'Novedades', 'vigencia_dias' => 7, 'estado' => 'enviando', 'created_at' => now(), 'updated_at' => now()]);
        DB::table('rs_newsletter_deliveries')->insert(['campaign_id' => $id, 'email' => $e, 'estado' => 'error', 'error' => '550 Too many emails per second', 'intentos' => 2, 'reintentar_at' => now()->subMinute(), 'created_at' => now(), 'updated_at' => now()]);
        Mail::shouldReceive('to')->once()->andThrow(new \RuntimeException('550 Too many emails per second'));
        Artisan::call('newsletter:enviar');
        Artisan::call('newsletter:enviar');
        $d = DB::table('rs_newsletter_deliveries')->where('campaign_id', $id)->first();
        $this->assertSame('error', $d->estado);
        $this->assertEquals(3, $d->intentos);
        $this->assertNull($d->reintentar_at);
    }

    public function test_deleting_campaign_cancels_pending_but_preserves_issued_coupons(): void
    {
        Mail::fake();
        $uid = DB::table('seguridad_perfil_users as u')->join('seguridad_roles_perfil as r', 'r.id_perfil', '=', 'u.id_perfil')->join('seguridad_roles_menu as p', 'p.id_roles', '=', 'r.id_roles')->join('sistema_menu as m', 'm.id_menu', '=', 'p.id_menu')->where('m.url', '/suscripciones/index')->value('u.id_usuario');
        $this->actingAs(User::findOrFail($uid), 'api');
        $id = DB::table('rs_newsletter_campaigns')->insertGetId(['tipo' => 'codigo', 'asunto' => 'Eliminar prueba', 'contenido' => 'Prueba reversible', 'porcentaje' => 15, 'vigencia_dias' => 7, 'estado' => 'enviando', 'created_at' => now(), 'updated_at' => now()]);
        $campaign = DB::table('rs_newsletter_campaigns')->find($id);
        $e = $this->subscriber();
        $coupon = NewsletterCoupons::issue($e, $campaign);
        $buyer = $this->subscriber();
        $used = NewsletterCoupons::issue($buyer, $campaign);
        NewsletterCoupons::reserve($used->codigo, $buyer, 'used-token');
        $order = $this->order($buyer);
        NewsletterCoupons::redeem($used->codigo, $buyer, 'used-token', $order, 100);
        foreach (['pendiente', 'error', 'enviado'] as $state) {
            DB::table('rs_newsletter_deliveries')->insert(['campaign_id' => $id, 'email' => $state.'-'.uniqid().'@example.test', 'estado' => $state, 'created_at' => now(), 'updated_at' => now()]);
        }
        $this->deleteJson('/api/newsletter/campaigns/'.$id)->assertOk();
        $this->assertSame('eliminada', DB::table('rs_newsletter_campaigns')->where('id', $id)->value('estado'));
        $this->assertEquals(2, DB::table('rs_newsletter_deliveries')->where('campaign_id', $id)->where('estado', 'cancelado')->count());
        $this->assertEquals(1, DB::table('rs_newsletter_deliveries')->where('campaign_id', $id)->where('estado', 'enviado')->count());
        $this->assertEquals(15, NewsletterCoupons::validate($coupon->codigo, $e)->porcentaje);
        $this->assertEquals($order, DB::table('rs_newsletter_coupons')->where('id', $used->id)->value('pedido_id'));
        $ids = collect($this->getJson('/api/newsletter')->assertOk()->json('campaigns'))->pluck('id')->all();
        $this->assertNotContains($id, $ids);
        $this->postJson('/api/newsletter/campaigns/'.$id.'/retry')->assertNotFound();
        $this->deleteJson('/api/newsletter/campaigns/'.$id)->assertNotFound();
        Artisan::call('newsletter:enviar');
        Mail::assertNothingSent();
    }

    public function test_worker_skips_deleted_publications_even_with_pending_delivery(): void
    {
        Mail::fake();
        $e = $this->subscriber();
        $id = DB::table('rs_newsletter_campaigns')->insertGetId(['tipo' => 'novedad', 'asunto' => 'Eliminada', 'contenido' => 'Prueba', 'vigencia_dias' => 7, 'estado' => 'eliminada', 'created_at' => now(), 'updated_at' => now()]);
        DB::table('rs_newsletter_deliveries')->insert(['campaign_id' => $id, 'email' => $e, 'estado' => 'pendiente', 'created_at' => now(), 'updated_at' => now()]);
        Artisan::call('newsletter:enviar');
        Mail::assertNothingSent();
        $this->assertSame('cancelado', DB::table('rs_newsletter_deliveries')->where('campaign_id',$id)->value('estado'));
        $this->deleteJson('/api/newsletter/campaigns/'.$id)->assertUnauthorized();
    }
}
