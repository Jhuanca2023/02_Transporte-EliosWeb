@use('App\Support\ElioUnidades')
@php
    $n = count($u->imagenes);
    $datos = array_filter([
        'Marca' => $u->marca, 'Modelo' => $u->modelo, 'Año' => $u->anio, 'Kilometraje' => $u->km_txt,
        'Condición' => $u->condicion_txt, 'Ubicación' => $u->ubicacion,
    ], fn ($v) => $v !== null && $v !== '');
@endphp
<!-- ============ UNIDAD ============ -->
<section class="unit" aria-labelledby="unit-title">
  <div class="container">
    <nav class="breadcrumb mono" aria-label="Ruta de navegación"><ol><li><a href="/">Inicio</a></li><li><a href="{{ ElioUnidades::RUTA }}">Venta de unidades</a></li>@if($u->categoria)<li><a href="{{ ElioUnidades::RUTA }}?categoria={{ $u->categoria_slug }}#catalogo">{{ $u->categoria }}</a></li>@endif</ol></nav>

    <div class="unit__grid">
      <div class="unit-gallery carousel" @if($n) data-carousel data-unidad-galeria @endif>
        @if($n)
        <div class="unit-gallery__stage">
          <div class="carousel__viewport" data-carousel-viewport tabindex="0" role="region" aria-label="Fotos de {{ $u->titulo }}">
            <ul class="carousel__track" role="list" data-lightbox>
              @foreach($u->imagenes as $i => $foto)
              <li class="carousel__slide" role="group"><a href="{{ $foto['src'] }}" data-lightbox-item data-caption="{{ $foto['alt'] }}" aria-label="Ampliar foto {{ $i + 1 }}"><img src="{{ $foto['src'] }}" alt="{{ $foto['alt'] }}" @if($i === 0) fetchpriority="high" @else loading="lazy" @endif decoding="async"></a></li>
              @endforeach
            </ul>
          </div>
          <span class="unit-state" data-estado="{{ $u->estado }}">{{ $u->estado_txt }}</span>
          @if($n > 1)
          <button class="unit-gallery__btn unit-gallery__btn--prev" type="button" data-carousel-prev aria-label="Foto anterior"><i data-lucide="arrow-left" aria-hidden="true"></i></button>
          <button class="unit-gallery__btn unit-gallery__btn--next" type="button" data-carousel-next aria-label="Foto siguiente"><i data-lucide="arrow-right" aria-hidden="true"></i></button>
          <span class="unit-gallery__count mono" data-carousel-count>01 / {{ str_pad((string) $n, 2, '0', STR_PAD_LEFT) }}</span>
          @endif
        </div>
        @if($n > 1)
        <ul class="unit-thumbs" role="list" data-thumbs>
          @foreach($u->imagenes as $i => $foto)
          <li><button type="button" aria-label="Ver foto {{ $i + 1 }}" @if($i === 0) aria-current="true" @endif><img src="{{ $foto['src'] }}" alt="" loading="lazy" decoding="async"></button></li>
          @endforeach
        </ul>
        @endif
        @else
        <div class="unit-gallery__stage unit-gallery__stage--none"><i data-lucide="image" aria-hidden="true"></i><p>Aún no hay fotos de esta unidad.</p><span class="unit-state" data-estado="{{ $u->estado }}">{{ $u->estado_txt }}</span></div>
        @endif
      </div>

      <aside class="unit-panel">
        <p class="unit-card__meta"><span>{{ $u->categoria ?? 'Unidad' }}</span><span class="mono">{{ $u->codigo }}</span></p>
        <h1 class="unit-panel__title" id="unit-title">{{ $u->titulo }}</h1>
        @if($u->es_ejemplo === 'S')<p class="unit-panel__demo">Unidad de ejemplo: no está a la venta.</p>@endif
        @if($u->resumen)<p class="unit-panel__lead">{{ $u->resumen }}</p>@endif
        <p @class(['unit-panel__price', 'is-ask' => ! $u->precio_txt])>{{ $u->precio_txt ?? 'Precio a consultar' }}</p>
        <dl class="unit-data">
          @foreach($datos as $k => $v)<div><dt>{{ $k }}</dt><dd>{{ $v }}</dd></div>@endforeach
        </dl>
        @if($u->consultable)
        <button class="btn btn--primary btn--lg" type="button" @include('elio.unidades.datos', ['u' => $u])>Solicitar información <i data-lucide="send" aria-hidden="true"></i></button>
        @if($u->estado === 'reservada')<p class="unit-panel__note">Esta unidad está reservada. Puede dejarnos su consulta por si vuelve a estar disponible.</p>@endif
        @else
        <p class="unit-panel__note">Esta unidad ya fue vendida.</p>
        <a class="btn btn--primary btn--lg" href="{{ ElioUnidades::RUTA }}?estado=disponible#catalogo">Ver unidades disponibles <i data-lucide="arrow-up-right" aria-hidden="true"></i></a>
        @endif
      </aside>
    </div>
  </div>
</section>

@if($u->caracteristicas || $u->descripcion)
<!-- ============ CARACTERÍSTICAS ============ -->
<section class="section section--soft unit-detail" aria-labelledby="unit-detail-title">
  <div @class(['container', 'unit-detail__grid' => $u->caracteristicas && $u->descripcion])>
    @if($u->caracteristicas)
    <div>
      <h2 class="unit-detail__title" id="unit-detail-title">Características</h2>
      <dl class="unit-features">
        @foreach($u->caracteristicas as $c)
        <div>@if(trim($c['nombre'] ?? '') !== '')<dt>{{ $c['nombre'] }}</dt><dd>{{ $c['valor'] }}</dd>@else<dt class="unit-features__check"><i data-lucide="check" aria-hidden="true"></i>{{ $c['valor'] }}</dt><dd class="visually-hidden">Sí</dd>@endif</div>
        @endforeach
      </dl>
    </div>
    @endif
    @if($u->descripcion)
    <div>
      <h2 class="unit-detail__title" @if(! $u->caracteristicas) id="unit-detail-title" @endif>Descripción</h2>
      <p class="unit-detail__text">{{ $u->descripcion }}</p>
    </div>
    @endif
  </div>
</section>
@endif

@if($similares->isNotEmpty())
<!-- ============ OTRAS UNIDADES ============ -->
<section class="section unit-more" aria-labelledby="unit-more-title">
  <div class="container">
    <div class="unit-more__head">
      <h2 id="unit-more-title">Otras unidades en venta</h2>
      <a class="link-arrow" href="{{ ElioUnidades::RUTA }}#catalogo">Ver todas <i data-lucide="arrow-right" aria-hidden="true"></i></a>
    </div>
    <ul class="unit-grid" role="list">
      @foreach($similares as $s)<li>@include('elio.unidades.tarjeta', ['u' => $s])</li>@endforeach
    </ul>
  </div>
</section>
@endif

@if($u->consultable)
<div class="unit-bar" data-unidad-barra aria-hidden="true">
  <p><strong>{{ $u->titulo }}</strong><span>{{ $u->precio_txt ?? 'Precio a consultar' }}</span></p>
  <button class="btn btn--primary btn--sm" type="button" tabindex="-1" @include('elio.unidades.datos', ['u' => $u])>Solicitar información</button>
</div>
@endif
