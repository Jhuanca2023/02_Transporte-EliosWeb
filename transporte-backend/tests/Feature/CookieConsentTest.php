<?php
namespace Tests\Feature;
use Tests\TestCase;
use Whitecube\LaravelCookieConsent\CookiesRegistrar;
class CookieConsentTest extends TestCase
{
 public function test_choices_set_real_consent_cookie(): void
 {
  foreach (['accept-all', 'accept-essentials', 'configure'] as $action) {
   $response = $this->postJson('/cookie-consent/'.$action, ['categories'=>['essentials']]);
   $response->assertOk()->assertJson(['status'=>'ok'])->assertCookie(config('cookieconsent.cookie.name'));
   $cookie = collect($response->headers->getCookies())->first(fn($cookie) => $cookie->getName() === config('cookieconsent.cookie.name'));
   $request = \Illuminate\Http\Request::create('/', 'GET', [], [config('cookieconsent.cookie.name') => $response->getCookie(config('cookieconsent.cookie.name'))->getValue()]);
   $manager = new \Whitecube\LaravelCookieConsent\CookiesManager(app(CookiesRegistrar::class), $request);
   $this->assertFalse($manager->shouldDisplayNotice());
   $this->assertTrue($manager->hasConsentFor(config('session.cookie')));
  }
 }
 public function test_notice_can_reopen_and_preserves_spanish_characters(): void
 {
  $html = view('vendor.cookie-consent.cookies', ['cookies'=>app(CookiesRegistrar::class)])->render();
  $this->assertStringContainsString('Configurar preferencias', $html);
  $this->assertStringContainsString('Solo necesarias', $html);
  $this->assertStringContainsString('sesión', $html);
  $this->assertStringNotContainsString('class="rs-cookie-reopen"', $html);
  $this->assertStringNotContainsString('valento_cookie_consent_accepted', $html);
 }
}
