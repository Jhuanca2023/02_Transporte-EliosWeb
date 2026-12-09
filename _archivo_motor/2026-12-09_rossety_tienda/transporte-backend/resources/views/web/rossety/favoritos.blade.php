<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mis favoritos | Detalles Rossety</title>
    <meta name="description" content="Tus detalles favoritos de Detalles Rossety, guardados para cuando quieras pedirlos." />
    @include('web.rossety.partials.brand_head', [
        'ogTitle' => 'Mis favoritos | Detalles Rossety',
        'ogDescription' => 'Tus detalles favoritos de Detalles Rossety, guardados para cuando quieras pedirlos.',
    ])
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap" />
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css" />
    <link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.0.3/src/regular/style.css" />
    <link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.0.3/src/bold/style.css" />
    <link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.0.3/src/fill/style.css" />
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.css" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/base.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/layout.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/pagehero.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/components.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/cart-page.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/favoritos.css') }}?v={{ @filemtime(public_path('rossety/assets/css/rossety/favoritos.css')) }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/cursor.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/loader.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/cart.css') }}" />
</head>
<body>
    <div class="rs-loader" role="status" aria-live="polite" aria-label="Cargando Detalles Rossety">
        <span class="rs-loader__panel rs-loader__panel--l"></span>
        <span class="rs-loader__panel rs-loader__panel--r"></span>
        <span class="rs-loader__bg"></span>
        <div class="js-loader-hearts"></div>
        <div class="rs-loader__box">
            <div class="rs-loader__logo-wrap"><span class="rs-loader__ring"></span><img class="rs-loader__logo" src="{{ $rsLogo }}" alt="Detalles Rossety" /></div>
            <h2 class="rs-loader__title">Detalles Rossety</h2>
            <p class="rs-loader__msg js-loader-msg">Preparando tus detalles...</p>
            <div class="rs-loader__bar"><span class="rs-loader__fill"></span><span class="rs-loader__runner"><i class="ph-fill ph-gift"></i></span></div>
            <p class="rs-loader__count js-loader-count">0%</p>
        </div>
    </div>

    @include('web.rossety.partials.header')


    <section class="rs-pagehero">
        <div class="rs-container">
            <div class="rs-crumbs"><a href="{{ route('home') }}">Inicio</a><span>/</span><span>Favoritos</span></div>
            <h1 class="rs-pagehero__title">Mis favoritos</h1>
            <p class="rs-pagehero__text">Los detalles que te enamoraron, guardados para cuando quieras pedirlos.</p>
        </div>
    </section>
    <main class="rs-section">
        <div class="rs-container js-fav-page">
            <div class="rs-favpage__bar js-fav-bar rs-hidden">
                <p class="rs-favpage__count"><i class="ph-fill ph-heart"></i><span class="js-fav-total">0</span> productos guardados</p>
                <a class="rs-btn rs-btn--ghost rs-btn--sm" href="{{ route('tienda') }}"><i class="ph-bold ph-arrow-left"></i>Seguir viendo la tienda</a>
            </div>
            <div class="rs-grid js-fav-grid"></div>
            <div class="rs-cartpage__empty js-fav-empty rs-hidden">
                <i class="ph ph-heart"></i>
                <h3>Aún no tienes favoritos</h3>
                <p>Toca el corazón de un producto para guardarlo aquí y pedirlo cuando quieras.</p>
                <a class="rs-btn rs-btn--primary" href="{{ route('tienda') }}">Ir a la tienda</a>
            </div>
        </div>
    </main>

    @if($rsNewsletter->activo)
<section class="rs-news">
        <div class="rs-container rs-news__inner">
            <div class="rs-news__text">
                <h2 class="rs-news__title"><i class="ph-fill ph-heart"></i>{{ str_replace('{porcentaje}', $rsNewsletter->porcentaje, $rsNewsletter->titulo) }}</h2>
                <p class="rs-news__desc">{{ $rsNewsletter->subtitulo }}</p>
                @if(\App\Support\NewsletterCoupons::enabled())<p class="rs-news__desc" style="font-size:12px">Beneficio de bienvenida para tu primera compra. Código personal de un uso, válido por {{ $rsNewsletter->vigencia_dias }} días. No incluye envío.</p>@endif
            </div>
            <form class="rs-news__form js-newsletter">
                <input class="rs-news__input" type="email" name="correo" placeholder="Ingresa tu correo electrónico" aria-label="Correo electrónico" required />
                <button class="rs-news__btn" type="submit">Suscribirme</button>
            </form>
        </div>
    </section>
@endif

    @include('web.rossety.partials.footer')
    @include('web.rossety.partials.whatsapp')
    <button class="rs-top-btn js-top" type="button" aria-label="Subir"><i class="ph-bold ph-caret-up"></i></button>

    <script src="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.js"></script>
    @include('web.rossety.partials.catalog')
    <script src="{{ asset('rossety/assets/js/rossety/core.js') }}?v={{ filemtime(public_path('rossety/assets/js/rossety/core.js')) }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/cms.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/cart.js') }}?v={{ filemtime(public_path('rossety/assets/js/rossety/cart.js')) }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/favoritos.js') }}?v={{ @filemtime(public_path('rossety/assets/js/rossety/favoritos.js')) }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/animations.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/cursor.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/footer.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/loader.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/laravel.js') }}"></script>
</body>
</html>
