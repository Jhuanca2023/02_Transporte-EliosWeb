<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Detalles Rossety | Detalles y regalos que enamoran</title>
    <meta name="description" content="Detalles Rossety: ramos, peluches, cajas de regalo, accesorios, Hot Wheels y temporada de girasoles. Pide por WhatsApp." />
    @include('web.rossety.partials.brand_head', [
        'ogTitle' => 'Detalles Rossety | Detalles y regalos que enamoran',
        'ogDescription' => 'Detalles Rossety: ramos, peluches, cajas de regalo, accesorios, Hot Wheels y temporada de girasoles. Pide por WhatsApp.',
    ])
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap" />
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css" />
    <link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.0.3/src/regular/style.css" />
    <link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.0.3/src/bold/style.css" />
    <link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.0.3/src/fill/style.css" />
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.css" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/swiper-bundle.min.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/base.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/layout.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/components.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/home.css') }}" />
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


    <main>
        <section class="rs-hero">
            <div class="rs-container rs-hero__grid">
                <div class="rs-hero__main">
                    <div class="swiper js-hero">
                        <div class="swiper-wrapper">
                        <div class="swiper-slide">
                            <div class="rs-hero__item">
                                <div class="rs-hero__text">
                                    <div class="rs-hero__eyebrow">Catálogo 2026</div>
                                    <h2 class="rs-hero__title">Ramos y Detalles<br />Que Enamoran</h2>
                                    <p class="rs-hero__desc">Rosas, tulipanes y peluches<br />con luces, globos y chocolates</p>
                                    <a class="rs-hero__btn" href="/tienda?cat=ramos">Ver ramos</a>
                                </div>
                                <div class="rs-hero__media"><img src="{{ asset('rossety/assets/images/inicio/hero-catalogo-2026.jpg') }}" alt="Ramos y detalles Rossety" /></div>
                            </div>
                        </div>
                        <div class="swiper-slide">
                            <div class="rs-hero__item">
                                <div class="rs-hero__text">
                                    <div class="rs-hero__eyebrow">Temporada girasoles</div>
                                    <h2 class="rs-hero__title">La Temporada De Flores<br />Amarillas Ya Llegó</h2>
                                    <p class="rs-hero__desc">Peluches, cajas y regalos de girasol<br />hechos con amor para ti</p>
                                    <a class="rs-hero__btn" href="/tienda?cat=girasoles">Ver temporada</a>
                                </div>
                                <div class="rs-hero__media"><img src="{{ asset('rossety/assets/images/inicio/hero-girasoles.jpg') }}" alt="Temporada de girasoles" /></div>
                            </div>
                        </div>
                        <div class="swiper-slide">
                            <div class="rs-hero__item">
                                <div class="rs-hero__text">
                                    <div class="rs-hero__eyebrow">Pasión en cada detalle</div>
                                    <h2 class="rs-hero__title">Hot Wheels<br />Y Motos Miniatura</h2>
                                    <p class="rs-hero__desc">Productos 100% originales,<br />ideales para coleccionar</p>
                                    <a class="rs-hero__btn" href="/tienda?cat=hotwheels">Ver colección</a>
                                </div>
                                <div class="rs-hero__media"><img src="{{ asset('rossety/assets/images/inicio/hero-hotwheels.jpg') }}" alt="Hot Wheels y motos miniatura" /></div>
                            </div>
                        </div>
                        </div>
                    </div>
                </div>
                <div class="rs-hero__side swiper js-hero-side">
                  <div class="swiper-wrapper">
                    <a class="rs-hero__card swiper-slide" href="/tienda?tag=destacado">
                        <div class="rs-hero__card-text">
                            <span class="rs-hero__badge">Más pedido</span>
                            <h3 class="rs-hero__card-title">Ramo Rubi<br />30 Rosas</h3>
                            <p class="rs-hero__card-price">Desde <span>S/ 220.00</span></p>
                        </div>
                        <img src="{{ asset('rossety/assets/images/catalogo/ramos/ramo-rubi.jpg') }}" alt="Ramo Rubi" />
                    </a>
                    <a class="rs-hero__card swiper-slide" href="/tienda?cat=cajas">
                        <div class="rs-hero__card-text">
                            <span class="rs-hero__badge">Nuevo</span>
                            <h3 class="rs-hero__card-title">Cajas<br />Temáticas</h3>
                            <p class="rs-hero__card-price">Desde <span>S/ 12.00</span></p>
                        </div>
                        <img src="{{ asset('rossety/assets/images/catalogo/cajas/caja-snopy.jpg') }}" alt="Cajas temáticas" />
                    </a>
                  </div>
                  <div class="swiper-pagination rs-hero__side-dots"></div>
                </div>
            </div>
        </section>

        <section class="rs-strip">
            <div class="rs-container rs-strip__list">
                @foreach($rsCinta as $it)
                <div class="rs-strip__item"><i class="ph {{ $it['icono'] }}"></i>{{ $it['texto'] }}</div>
                @endforeach
            </div>
        </section>

        <section class="rs-section">
            <div class="rs-container">
                <div class="rs-head"><span class="rs-head__eyebrow">Nuestras categorías</span><h2 class="rs-head__title">Encuentra el detalle perfecto</h2><p class="rs-head__text">Ramos, peluches, cajas, accesorios, Hot Wheels y mucho más. Todo lo que necesitas para sorprender.</p></div>
                <div class="rs-cats js-home-cats"></div>
            </div>
        </section>

        @if(($rsMasPedidos['Activo'] ?? 'S') === 'S')
        <section class="rs-section rs-section--cream">
            <div class="rs-container">
                <div class="rs-head"><span class="rs-head__eyebrow">{{ $rsMasPedidos['eyebrow'] }}</span><h2 class="rs-head__title">{{ $rsMasPedidos['titulo'] }}</h2><p class="rs-head__text">{{ $rsMasPedidos['texto'] }}</p></div>
                <div class="rs-slider js-slider-featured">
                <div class="swiper"><div class="swiper-wrapper js-slides-featured"></div></div>
                <div class="swiper-button-prev"></div><div class="swiper-button-next"></div>
                <div class="swiper-pagination"></div>
            </div>
                @if(trim($rsMasPedidos['cta_texto']) !== '')<div class="rs-center"><a class="rs-btn rs-btn--primary" href="{{ url($rsMasPedidos['cta_url']) }}">{{ $rsMasPedidos['cta_texto'] }}</a></div>@endif
            </div>
        </section>
        @endif

        @if(($rsTemporada['Activo'] ?? 'S') === 'S')
        <section class="rs-section rs-sun">
            <div class="rs-container rs-sun__intro">
                <div>
                    <span class="rs-head__eyebrow">{{ $rsTemporada['eyebrow'] }}</span>
                    <h2 class="rs-sun__title">{{ $rsTemporada['titulo'] }}</h2>
                    <p class="rs-sun__text">{{ $rsTemporada['texto'] }}</p>
                    <a class="rs-btn rs-btn--primary" href="{{ url($rsTemporada['cta_url']) }}">{{ $rsTemporada['cta_texto'] }}</a>
                </div>
                <div class="rs-slider rs-sun__slider js-slider-sun">
                    <div class="swiper"><div class="swiper-wrapper js-slides-sun"></div></div>
                    <div class="swiper-button-prev"></div><div class="swiper-button-next"></div>
                    <div class="swiper-pagination"></div>
                </div>
            </div>
        </section>
        @endif

        @foreach($rsCatalog['seccionesGrupos'] ?? [] as $groupSection)
        <section class="rs-section" data-home-section="{{ $groupSection['key'] }}">
            <div class="rs-container">
                <div class="rs-head">
                    <h2 class="rs-head__title">{{ $groupSection['titulo'] }}</h2>
                    @if(trim($groupSection['descripcion']) !== '')<p class="rs-head__text">{{ $groupSection['descripcion'] }}</p>@endif
                </div>
                <div class="rs-slider js-slider-group" data-group-section="{{ $groupSection['key'] }}" aria-label="{{ $groupSection['titulo'] }}">
                    <div class="swiper"><div class="swiper-wrapper js-slides-group"></div></div>
                    <div class="swiper-button-prev"></div><div class="swiper-button-next"></div><div class="swiper-pagination"></div>
                </div>
            </div>
        </section>
        @endforeach

        @if(($rsRamos['Activo'] ?? 'S') === 'S')
        <section class="rs-section">
            <div class="rs-container">
                <div class="rs-head"><span class="rs-head__eyebrow">{{ $rsRamos['eyebrow'] }}</span><h2 class="rs-head__title">{{ $rsRamos['titulo'] }}</h2><p class="rs-head__text">{{ $rsRamos['texto'] }}</p></div>
                <div class="rs-slider js-slider-new">
                <div class="swiper"><div class="swiper-wrapper js-slides-new"></div></div>
                <div class="swiper-button-prev"></div><div class="swiper-button-next"></div>
                <div class="swiper-pagination"></div>
            </div>
                @if(trim($rsRamos['cta_texto']) !== '')<div class="rs-center"><a class="rs-btn rs-btn--ghost" href="{{ url($rsRamos['cta_url']) }}">{{ $rsRamos['cta_texto'] }}</a></div>@endif
            </div>
        </section>
        @endif

        @if($rsCajas['Activo'] === 'S')
        <section class="rs-section rs-section--cream">
            <div class="rs-container rs-wholesale">
                <div>
                    <span class="rs-head__eyebrow">{{ $rsCajas['eyebrow'] }}</span>
                    <h2 class="rs-head__title">{{ $rsCajas['titulo'] }}</h2>
                    <p class="rs-head__text">{{ $rsCajas['texto'] }}</p>
                    @if(count($rsCajas['tabla_precios']))
                    <div class="rs-tiers" role="table" aria-label="Precios de cajas">
                        <div class="rs-tiers__row rs-tiers__row--head" role="row"><span role="columnheader">Caja</span><span role="columnheader">Unidad</span><span role="columnheader">Por cantidad</span></div>
                        @foreach($rsCajas['tabla_precios'] as $fila)
                        <div class="rs-tiers__row" role="row"><span role="cell">{{ $fila['nombre'] }}</span><span role="cell" class="rs-tiers__price">{{ $fila['unidad'] }}</span><span role="cell">{{ $fila['cantidad'] }}</span></div>
                        @endforeach
                    </div>
                    @endif
                    @if(trim($rsCajas['cta_texto']) !== '')<p class="rs-center"><a class="rs-btn rs-btn--primary" href="{{ url($rsCajas['cta_url']) }}">{{ $rsCajas['cta_texto'] }}</a></p>@endif
                </div>
                <div class="rs-slider rs-boxes js-slider-boxes">
                    <div class="swiper"><div class="swiper-wrapper js-slides-boxes"></div></div>
                    <div class="swiper-button-prev"></div><div class="swiper-button-next"></div>
                    <div class="swiper-pagination"></div>
                </div>
            </div>
        </section>

        @endif
        @if(($rsHotWheels['Activo'] ?? 'S') === 'S')
        <section class="rs-section rs-race">
            <div class="rs-container">
                <div class="rs-head rs-head--light"><span class="rs-head__eyebrow">{{ $rsHotWheels['eyebrow'] }}</span><h2 class="rs-head__title">{{ $rsHotWheels['titulo'] }}</h2><p class="rs-head__text">{{ $rsHotWheels['texto'] }}</p></div>
                <div class="rs-slider js-slider-hw">
                <div class="swiper"><div class="swiper-wrapper js-slides-hw"></div></div>
                <div class="swiper-button-prev"></div><div class="swiper-button-next"></div>
                <div class="swiper-pagination"></div>
            </div>
                @if(trim($rsHotWheels['cta_texto']) !== '')<div class="rs-center"><a class="rs-btn rs-btn--gold" href="{{ url($rsHotWheels['cta_url']) }}">{{ $rsHotWheels['cta_texto'] }}</a></div>@endif
            </div>
        </section>
        @endif

        <section class="rs-section">
            <div class="rs-container">
                <div class="rs-head"><span class="rs-head__eyebrow">Por qué elegirnos</span><h2 class="rs-head__title">Hechos con amor, entregados con cariño</h2></div>
                <div class="rs-why">
                    <div class="rs-why__item"><div class="rs-why__icon"><i class="ph ph-gift"></i></div><h3 class="rs-why__title">Detalles únicos</h3><p class="rs-why__text">Cada arreglo es diseñado a tu medida.</p></div>
                    <div class="rs-why__item"><div class="rs-why__icon"><i class="ph ph-paw-print"></i></div><h3 class="rs-why__title">Peluches de calidad</h3><p class="rs-why__text">Suaves, duraderos y de personajes favoritos.</p></div>
                    <div class="rs-why__item"><div class="rs-why__icon"><i class="ph ph-flower-lotus"></i></div><h3 class="rs-why__title">Arreglos florales</h3><p class="rs-why__text">Rosas, tulipanes, girasoles y lirios.</p></div>
                    <div class="rs-why__item"><div class="rs-why__icon"><i class="ph ph-heart"></i></div><h3 class="rs-why__title">Hechos con amor</h3><p class="rs-why__text">Cuidamos cada detalle y cada lazo.</p></div>
                    <div class="rs-why__item"><div class="rs-why__icon"><i class="ph ph-confetti"></i></div><h3 class="rs-why__title">Para cada ocasión</h3><p class="rs-why__text">Cumpleaños, aniversarios, graduaciones y más.</p></div>
                </div>
            </div>
        </section>


        @if(($rsPagos['cfg']['Activo'] ?? 'S') === 'S')
        <section class="rs-section" id="pagos">
            <div class="rs-container">
                <div class="rs-head"><span class="rs-head__eyebrow">{{ $rsPagos['cfg']['eyebrow'] }}</span><h2 class="rs-head__title">{{ $rsPagos['cfg']['titulo'] }}</h2><p class="rs-head__text">{{ $rsPagos['cfg']['texto'] }}</p></div>
                <div class="rs-pay">
                    @foreach($rsPagos['cuentas'] as $c)
                        <div class="rs-pay__card"><div class="rs-pay__logo rs-pay__logo--{{ $c['marca'] ?? 'otro' }}"@if(($c['marca'] ?? 'otro') === 'otro' && !empty($c['color'])) style="background: {{ $c['color'] }}"@endif>{{ $c['banco'] }}</div><div><p class="rs-pay__label">{{ $c['tipo'] }}</p><p class="rs-pay__number">{{ $c['numero'] }}</p><p class="rs-pay__owner">A nombre de: {{ $c['titular'] }}</p></div></div>
                    @endforeach
                </div>
            </div>
        </section>
        @endif

        @php($rsOp = \App\Support\RossetyTestimonios::seccion())
        @if(count($rsOp['items']))
        <section class="rs-section rs-section--cream">
            <div class="rs-container">
                <div class="rs-head"><span class="rs-head__eyebrow">{{ $rsOp['eyebrow'] }}</span><h2 class="rs-head__title">{{ $rsOp['titulo'] }}</h2></div>
                <div class="rs-quotes-wrap js-quotes-wrap">
                    <div class="swiper rs-quotes js-quotes"><div class="swiper-wrapper">
                        @foreach($rsOp['items'] as $q)
                        @if($q['tipo'] === 'captura' && $q['captura'] !== '')
                        <div class="swiper-slide"><div class="rs-quote rs-quote--shot">
                            @if($q['enlace'] !== '')
                            <a class="rs-shot" href="{{ $q['enlace'] }}" target="_blank" rel="noopener" aria-label="Abrir: {{ $q['nombre'] }}"><img src="{{ $q['captura'] }}" alt="{{ $q['nombre'] }}" loading="lazy" /><span class="rs-shot__tag"><i class="ph-bold ph-arrow-up-right"></i></span></a>
                            @else
                            <button class="rs-shot js-shot" type="button" data-src="{{ $q['captura'] }}" data-alt="{{ $q['nombre'] }}" aria-label="Ampliar: {{ $q['nombre'] }}"><img src="{{ $q['captura'] }}" alt="{{ $q['nombre'] }}" loading="lazy" /><span class="rs-shot__tag"><i class="ph-bold ph-magnifying-glass-plus"></i></span></button>
                            @endif
                        </div></div>
                        @else
                        <div class="swiper-slide"><div class="rs-quote"><div class="rs-quote__stars">{{ str_repeat('★', $q['estrellas']) }}</div><p class="rs-quote__text">"{{ $q['texto'] }}"</p><p class="rs-quote__who">@if($q['avatar'] !== '')<img class="rs-quote__avatar" src="{{ $q['avatar'] }}" alt="{{ $q['nombre'] }}" loading="lazy" />@endif<span>{{ $q['nombre'] }}<small>{{ $q['ciudad'] }}</small></span></p></div></div>
                        @endif
                        @endforeach
                    </div></div>
                    <div class="swiper-pagination rs-quotes__dots"></div>
                </div>
            </div>
        </section>
        @endif

        @php($rsFaq = \App\Support\RossetyFaq::seccion())
        @if(count($rsFaq['items']))
        <section class="rs-section rs-faqs" id="faq">
            <div class="rs-container rs-faqs__grid">
                <div class="rs-faqs__intro">
                    <span class="rs-head__eyebrow">{{ $rsFaq['eyebrow'] }}</span>
                    <h2 class="rs-head__title">{{ $rsFaq['titulo'] }}</h2>
                    <p class="rs-faqs__text">{{ $rsFaq['texto'] }}</p>
                    <div class="rs-faqs__help">
                        <span class="rs-faqs__help-ico"><i class="ph-fill ph-chat-circle-dots"></i></span>
                        <div><strong>¿Aún tienes dudas?</strong><small>Escríbenos y te ayudamos con tu pedido.</small></div>
                        <a class="rs-btn rs-btn--primary" href="https://wa.me/{{ preg_replace('/\D/', '', \App\Support\RossetyCheckout::numeroWhatsapp()) }}" target="_blank" rel="noopener"><i class="ph-bold ph-whatsapp-logo"></i> WhatsApp</a>
                    </div>
                </div>
                <div class="rs-faqs__list">
                    @foreach($rsFaq['items'] as $i => $f)
                    <details class="rs-faqs__item"@if($i === 0) open @endif>
                        <summary>{{ $f['pregunta'] }}</summary>
                        <p>{!! nl2br(e($f['respuesta'])) !!}</p>
                    </details>
                    @endforeach
                </div>
            </div>
        </section>
        @endif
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
    <script src="{{ asset('rossety/assets/js/swiper-bundle.min.js') }}"></script>
    @include('web.rossety.partials.catalog')
    <script src="{{ asset('rossety/assets/js/rossety/core.js') }}?v={{ filemtime(public_path('rossety/assets/js/rossety/core.js')) }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/cms.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/cart.js') }}?v={{ filemtime(public_path('rossety/assets/js/rossety/cart.js')) }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/home.js') }}?v={{ filemtime(public_path('rossety/assets/js/rossety/home.js')) }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/lightbox.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/animations.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/cursor.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/footer.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/loader.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/laravel.js') }}"></script>
</body>
</html>
