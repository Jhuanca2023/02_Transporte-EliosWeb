@use('App\Support\ElioUnidades')
@if($categorias->isEmpty())
<p class="units-empty__text">Muy pronto publicaremos las categorías.</p>
@else
<ul class="unit-cats" role="list" data-unidades-cats>
@foreach($categorias as $c)
  <li>
    <a class="unit-cat" href="{{ ElioUnidades::enlace($f, ['categoria' => $c->slug, 'pagina' => 1]) }}" data-cat="{{ $c->slug }}" @if($f['categoria'] === $c->slug) aria-current="true" @endif>
      <span class="unit-cat__media">@if($c->imagen)<img src="{{ $c->imagen }}" alt="" loading="lazy" decoding="async">@else<i data-lucide="truck" aria-hidden="true"></i>@endif</span>
      <span class="unit-cat__body">
        <strong class="unit-cat__name">{{ $c->nombre }}</strong>
        <span class="unit-cat__count">{{ $c->unidades === 1 ? '1 unidad' : $c->unidades . ' unidades' }}</span>
        @if($c->descripcion)<span class="unit-cat__desc">{{ $c->descripcion }}</span>@endif
      </span>
      <span class="unit-cat__go" aria-hidden="true"><i data-lucide="arrow-down-right"></i></span>
    </a>
  </li>
@endforeach
</ul>
@endif
