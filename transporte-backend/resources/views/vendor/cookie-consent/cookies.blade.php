@php
 $cookieManager = app(\Whitecube\LaravelCookieConsent\CookiesManager::class);
 $cookieNotice = $cookieManager->shouldDisplayNotice();
@endphp
<link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/cookies.css') }}?v={{ filemtime(public_path('rossety/assets/css/rossety/cookies.css')) }}">
<aside id="cookies-policy" class="rs-cookies" aria-label="Preferencias de cookies" @if(!$cookieNotice) hidden @endif>
 <div class="rs-cookies__inner">
  <div id="cookies-main-view" class="rs-cookies__main">
   <span class="rs-cookies__icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M21.6 11.3a4.3 4.3 0 0 1-3.9-4.2 4.3 4.3 0 0 1-4-4.1c-.4 0-.8-.1-1.2-.1a9.5 9.5 0 1 0 9.5 9.5c0-.4 0-.8-.1-1.1zM8.5 8.2a1.3 1.3 0 1 1 0 2.600 1.3 1.3 0 0 1 0-2.600zm-1 6.800a1.300 1.300 0 1 1 0 2.600 1.300 1.300 0 0 1 0-2.600zm5.400 3.100a1.300 1.300 0 1 1 0-2.600 1.300 1.300 0 0 1 0 2.600zm2.600-4.500a1.100 1.100 0 1 1 0-2.200 1.100 1.100 0 0 1 0 2.200z"/></svg>
   </span>
   <div class="rs-cookies__info">
    <h2>Política general sobre cookies</h2>
    <p>Usamos cookies necesarias para que puedas navegar, iniciar sesión y comprar. Tú decides si permites las cookies opcionales para mejorar tu experiencia. <a href="{{ url('/politica-privacidad') }}">Conoce nuestra política</a>.</p>
   </div>
   <div class="rs-cookies__actions">
    <button type="button" data-consent-url="{{ route('cookieconsent.accept.all') }}" class="rs-cookie-primary">Aceptar todas</button>
    <button type="button" data-consent-url="{{ route('cookieconsent.accept.essentials') }}" class="rs-cookie-secondary">Solo necesarias</button>
    <button type="button" class="rs-cookie-link" id="cookies-show-config">Configurar cookies</button>
   </div>
  </div>
  <div id="cookies-config-view" class="rs-cookies__config" hidden>
   <div class="rs-cookies__config-head">
    <button type="button" class="rs-cookie-back" id="cookies-back-main" aria-label="Volver">
     <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
    </button>
    <h2>Configura tus cookies</h2>
    <p>Las necesarias siempre están activas. Puedes cambiar tu elección cuando quieras.</p>
   </div>
   <form action="{{ route('cookieconsent.accept.configuration') }}" method="post" id="rs-cookie-form">
    @csrf
    <div class="rs-cookies__categories">
     @foreach($cookies->getCategories() as $category)
      @php($essential = $category->key() === 'essentials')
      <label class="rs-cookie-category">
       <span><strong>{{ $essential ? 'Necesarias' : ($category->key() === 'analytics' ? 'Análisis' : 'Opcionales') }}</strong><small>{{ $essential ? 'Mantienen tu sesión, el carrito y la seguridad del sitio.' : 'Nos ayudan a conocer el uso de la tienda para mejorar tu experiencia.' }}</small></span>
       <input type="checkbox" name="categories[]" value="{{ $category->key() }}" @checked($essential || collect($category->getCookies())->every(fn($cookie) => $cookieManager->hasConsentFor($cookie->name))) @disabled($essential) aria-label="{{ $essential ? 'Cookies necesarias, siempre activas' : 'Permitir cookies '.$category->key() }}">
      </label>
     @endforeach
    </div>
    <button type="submit" class="rs-cookie-primary">Guardar preferencias</button>
   </form>
  </div>
  <p id="rs-cookie-error" role="alert" hidden></p>
 </div>
</aside>
<script src="{{ asset('rossety/assets/js/rossety/cookies.js') }}?v={{ filemtime(public_path('rossety/assets/js/rossety/cookies.js')) }}" defer></script>
