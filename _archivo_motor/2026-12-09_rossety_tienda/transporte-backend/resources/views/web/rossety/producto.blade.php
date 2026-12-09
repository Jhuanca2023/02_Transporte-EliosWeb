<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Detalle del producto | Detalles Rossety</title>
    <meta name="description" content="Conoce el detalle, precio y contenido de este producto de Detalles Rossety." />
    @include('web.rossety.partials.brand_head', [
        'ogTitle' => 'Detalle del producto | Detalles Rossety',
        'ogDescription' => 'Conoce el detalle, precio y contenido de este producto de Detalles Rossety.',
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
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/product.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/gallery.css') }}?v={{ @filemtime(public_path('rossety/assets/css/rossety/gallery.css')) }}" />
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


    <section class="rs-pagehero rs-pagehero--slim">
        <div class="rs-container">
            <div class="rs-crumbs"><a href="{{ route('home') }}">Inicio</a><span>/</span><a href="{{ route('tienda') }}">Tienda</a><span>/</span><a class="js-crumb-cat" href="{{ route('tienda') }}">Categoría</a><span>/</span><span class="js-crumb-name">Producto</span></div>
        </div>
    </section>
    <main class="rs-section">
        <div class="rs-container js-product">
            <div class="rs-product js-view">
                <div class="rs-gallery js-gallery">
                    <div class="rs-product__media rs-gallery__stage js-g-stage">
                        <span class="rs-badge js-p-badge"></span>
                        <img class="js-p-img" src="{{ asset('rossety/assets/images/catalogo/placeholder.svg') }}" alt="" draggable="false" />
                        <button class="rs-gallery__expand js-g-expand" type="button" aria-label="Ver imagen ampliada"><i class="ph-bold ph-arrows-out-simple"></i></button>
                        <span class="rs-gallery__hint">Pasa el cursor para acercar · clic para ampliar</span>
                    </div>
                    <div class="rs-gallery__strip">
                        <button class="rs-gallery__nav js-g-prev" type="button" aria-label="Imagen anterior"><i class="ph-bold ph-caret-left"></i></button>
                        <div class="rs-gallery__thumbs js-g-thumbs" role="tablist" aria-label="Imágenes del producto"></div>
                        <button class="rs-gallery__nav js-g-next" type="button" aria-label="Imagen siguiente"><i class="ph-bold ph-caret-right"></i></button>
                    </div>
                </div>
                <div class="rs-product__side">
                <div class="rs-product__info rs-card-box">
                    <span class="rs-product__cat js-p-cat"></span>
                    <h1 class="rs-product__name js-p-name"></h1>
                    <p class="rs-product__model js-p-model"></p>
                    <div class="rs-product__price js-p-price"></div>
                    <div class="rs-product__short js-p-short"></div>
                    <div class="rs-product__buy js-p-buybox">
                        <div class="rs-qty rs-qty--lg"><button class="rs-qty__btn js-qty-dec" type="button" aria-label="Quitar uno">&minus;</button><span class="rs-qty__val js-qty-val">1</span><button class="rs-qty__btn js-qty-inc" type="button" aria-label="Agregar uno">+</button></div>
                        <button class="rs-btn rs-btn--primary js-p-add" type="button"><i class="ph-bold ph-handbag"></i> Añadir al carrito</button>
                        <button class="rs-btn rs-btn--ghost js-p-buy" type="button">Comprar ahora</button>
                    </div>
                    <div class="rs-product__consult js-p-consult rs-hidden">
                        <p>Este producto se cotiza según tu pedido. Escríbenos y te enviamos el precio.</p>
                    </div>
                    <a class="rs-btn rs-btn--wa rs-product__wa js-p-wa" href="#"><i class="ph-fill ph-whatsapp-logo"></i>Pedir por WhatsApp</a>
                </div>
                <div class="rs-card-box rs-product__perkscard">
                    <ul class="rs-product__perks">
                        <li><i class="ph-fill ph-heart"></i>Hecho a mano con amor</li>
                        <li><i class="ph-fill ph-gift"></i>Empaque especial para regalo</li>
                        <li><i class="ph-fill ph-truck"></i>Entrega coordinada por WhatsApp</li>
                    </ul>
                </div>
                </div>
                <div class="rs-tabs rs-card-box">
                    <div class="rs-tabs__nav">
                        <button class="rs-tabs__btn rs-tabs__btn--active js-tab" type="button" data-tab="desc">Descripción</button>
                    </div>
                    <div class="rs-tabs__panel rs-tabs__panel--active js-panel" data-panel="desc"><div class="js-p-desc"></div></div>
                </div>
            </div>
            <div class="rs-cartpage__empty js-missing rs-hidden">
                <i class="ph ph-magnifying-glass"></i>
                <h3>No encontramos este producto</h3>
                <p>Puede que ya no esté disponible. Mira el resto de nuestros detalles en la tienda.</p>
                <a class="rs-btn rs-btn--primary" href="{{ route('tienda') }}">Ir a la tienda</a>
            </div>
        </div>
    </main>
    <section class="rs-section rs-section--cream rs-related">
        <div class="rs-container">
            <h2 class="rs-related__title">También te puede gustar</h2>
            <div class="rs-grid js-related"></div>
        </div>
    </section>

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
    <script src="{{ asset('rossety/assets/js/rossety/product.js') }}?v={{ @filemtime(public_path('rossety/assets/js/rossety/product.js')) }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/animations.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/cursor.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/footer.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/loader.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/laravel.js') }}"></script>
</body>
</html>
