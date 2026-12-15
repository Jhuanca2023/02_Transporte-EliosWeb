{{-- Tarjeta de una unidad ($u preparada por ElioUnidades::preparar) --}}
@php($fotos = array_slice($u->imagenes, 0, 6))
<article class="unit-card" data-estado="{{ $u->estado }}">
  <div class="unit-card__media" @if(count($fotos) > 1) data-mini @endif>
    @if($fotos)
    <div class="unit-card__track" data-mini-track>
      @foreach($fotos as $i => $foto)
      <a class="unit-card__slide" href="{{ $u->url }}" tabindex="-1" @if($i > 0) aria-hidden="true" @endif><img src="{{ $foto['src'] }}" alt="{{ $foto['alt'] }}" loading="lazy" decoding="async"></a>
      @endforeach
    </div>
    @else
    <a class="unit-card__slide unit-card__slide--none" href="{{ $u->url }}" tabindex="-1"><i data-lucide="truck" aria-hidden="true"></i><span>Sin fotos por ahora</span></a>
    @endif
    @if(count($fotos) > 1)
    <button class="unit-card__nav unit-card__nav--prev" type="button" data-mini-prev aria-label="Foto anterior de {{ $u->titulo }}"><i data-lucide="chevron-left" aria-hidden="true"></i></button>
    <button class="unit-card__nav unit-card__nav--next" type="button" data-mini-next aria-label="Foto siguiente de {{ $u->titulo }}"><i data-lucide="chevron-right" aria-hidden="true"></i></button>
    <span class="unit-card__dots" aria-hidden="true">@foreach($fotos as $i => $foto)<i @class(['is-on' => $i === 0])></i>@endforeach</span>
    @endif
    <span class="unit-state" data-estado="{{ $u->estado }}">{{ $u->estado_txt }}</span>
    @if($u->es_ejemplo === 'S')<span class="unit-card__demo">Ejemplo</span>@endif
  </div>
  <div class="unit-card__body">
    <p class="unit-card__meta"><span>{{ $u->categoria ?? 'Unidad' }}</span><span class="mono">{{ $u->codigo }}</span></p>
    <h3 class="unit-card__title"><a href="{{ $u->url }}">{{ $u->titulo }}</a></h3>
    <ul class="unit-specs" role="list">
      @if($u->anio)<li><i data-lucide="calendar" aria-hidden="true"></i><span class="visually-hidden">Año: </span>{{ $u->anio }}</li>@endif
      @if($u->km_txt)<li><i data-lucide="gauge" aria-hidden="true"></i><span class="visually-hidden">Kilometraje: </span>{{ $u->km_txt }}</li>@endif
      <li><i data-lucide="badge-check" aria-hidden="true"></i><span class="visually-hidden">Condición: </span>{{ $u->condicion_txt }}</li>
      @if($u->ubicacion)<li><i data-lucide="map-pin" aria-hidden="true"></i><span class="visually-hidden">Ubicación: </span>{{ $u->ubicacion }}</li>@endif
    </ul>
    <p @class(['unit-card__price', 'is-ask' => ! $u->precio_txt])>{{ $u->precio_txt ?? 'Precio a consultar' }}</p>
    <div class="unit-card__actions">
      @if($u->consultable)
      <button class="btn btn--primary btn--sm" type="button" @include('elio.unidades.datos', ['u' => $u])>Solicitar información</button>
      @endif
      <a class="btn btn--outline btn--sm" href="{{ $u->url }}" aria-label="Ver {{ $u->titulo }}">Ver unidad</a>
    </div>
  </div>
</article>
