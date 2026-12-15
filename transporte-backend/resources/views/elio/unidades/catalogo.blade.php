@use('App\Support\ElioUnidades')
@php
    $hayFiltros = $f['q'] !== '' || $f['categoria'] !== '' || $f['estado'] !== '' || $f['condicion'] !== '';
    $total = $unidades->total();
    $actual = $unidades->currentPage();
    $ultima = $unidades->lastPage();
    // 1 … 4 5 6 … 12
    $paginas = collect(range(1, $ultima))->filter(fn ($p) => $p === 1 || $p === $ultima || abs($p - $actual) <= 1)->values();
@endphp
<form class="units-filter" action="{{ ElioUnidades::RUTA }}#catalogo" method="get" role="search" aria-label="Filtrar unidades" data-unidades-filtro>
  <div class="field units-filter__q">
    <label for="uf-q">Buscar</label>
    <input id="uf-q" name="q" type="search" value="{{ $f['q'] }}" maxlength="80" placeholder="Marca, modelo o código" autocomplete="off" enterkeyhint="search">
  </div>
  <div class="field">
    <label for="uf-cat">Categoría</label>
    <select id="uf-cat" name="categoria">
      <option value="">Todas</option>
      @foreach($categorias as $c)<option value="{{ $c->slug }}" @selected($f['categoria'] === $c->slug)>{{ $c->nombre }}</option>@endforeach
    </select>
  </div>
  <div class="field">
    <label for="uf-estado">Estado</label>
    <select id="uf-estado" name="estado">
      <option value="">Todos</option>
      @foreach(ElioUnidades::ESTADOS as $k => $v)<option value="{{ $k }}" @selected($f['estado'] === $k)>{{ $v }}</option>@endforeach
    </select>
  </div>
  <div class="field">
    <label for="uf-cond">Condición</label>
    <select id="uf-cond" name="condicion">
      <option value="">Todas</option>
      @foreach(ElioUnidades::CONDICIONES as $k => $v)<option value="{{ $k }}" @selected($f['condicion'] === $k)>{{ $v }}</option>@endforeach
    </select>
  </div>
  <div class="field">
    <label for="uf-orden">Ordenar por</label>
    <select id="uf-orden" name="orden">
      @foreach(ElioUnidades::ORDENES as $k => $v)<option value="{{ $k }}" @selected($f['orden'] === $k)>{{ $v }}</option>@endforeach
    </select>
  </div>
  <noscript><button class="btn btn--primary btn--sm" type="submit">Filtrar</button></noscript>
</form>

<div class="units-list" data-unidades-lista>
  <div class="units-list__bar">
    <p class="units-list__count" role="status">@if($total === 0)Sin resultados @else<strong>{{ $total }}</strong> {{ $total === 1 ? 'unidad' : 'unidades' }}@if($ultima > 1) · página {{ $actual }} de {{ $ultima }}@endif @endif</p>
    @if($hayFiltros)<a class="units-list__clear" href="{{ ElioUnidades::RUTA }}#catalogo" data-unidades-link><i data-lucide="x" aria-hidden="true"></i>Quitar filtros</a>@endif
  </div>

  @if($total === 0)
  <div class="units-empty">
    <span class="icon-box"><i data-lucide="{{ $hayFiltros ? 'search-x' : 'truck' }}" aria-hidden="true"></i></span>
    @if($hayFiltros)
    <h3>No hay unidades con esos filtros</h3>
    <p class="units-empty__text">Pruebe con otra categoría o quite los filtros para ver todas las unidades.</p>
    <a class="btn btn--primary" href="{{ ElioUnidades::RUTA }}#catalogo" data-unidades-link>Ver todas las unidades</a>
    @else
    <h3>Por ahora no hay unidades publicadas</h3>
    <p class="units-empty__text">Escríbanos qué unidad necesita y le avisaremos cuando tengamos una disponible.</p>
    <a class="btn btn--primary" href="/contacto?tipo=otro#cotizar">Escribirnos <i data-lucide="arrow-up-right" aria-hidden="true"></i></a>
    @endif
  </div>
  @else
  <ul class="unit-grid" role="list">
    @foreach($unidades as $u)
    <li style="--i:{{ $loop->index }}">@include('elio.unidades.tarjeta', ['u' => $u])</li>
    @endforeach
  </ul>
  @endif

  @if($ultima > 1)
  <nav class="units-pages" aria-label="Páginas del catálogo">
    @if($actual > 1)<a class="units-pages__btn" href="{{ ElioUnidades::enlace($f, ['pagina' => $actual - 1]) }}" rel="prev" aria-label="Página anterior" data-unidades-link><i data-lucide="arrow-left" aria-hidden="true"></i></a>@endif
    <ol role="list">
      @foreach($paginas as $i => $p)
      @if($i > 0 && $p - $paginas[$i - 1] > 1)<li aria-hidden="true">…</li>@endif
      <li><a class="units-pages__n" href="{{ ElioUnidades::enlace($f, ['pagina' => $p]) }}" aria-label="Página {{ $p }}" @if($p === $actual) aria-current="page" @endif data-unidades-link>{{ $p }}</a></li>
      @endforeach
    </ol>
    @if($actual < $ultima)<a class="units-pages__btn" href="{{ ElioUnidades::enlace($f, ['pagina' => $actual + 1]) }}" rel="next" aria-label="Página siguiente" data-unidades-link><i data-lucide="arrow-right" aria-hidden="true"></i></a>@endif
  </nav>
  @endif
</div>
