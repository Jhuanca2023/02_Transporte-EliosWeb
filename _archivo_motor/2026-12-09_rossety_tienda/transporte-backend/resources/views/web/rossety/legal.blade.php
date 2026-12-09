@php
    $rsTitle = $doc['titulo'];
    $rsDescription = $doc['subtitulo'];
@endphp
@include('web.rossety.partials.page_open')

    <section class="rs-pagehero">
        <div class="rs-container">
            <div class="rs-crumbs"><a href="{{ route('home') }}">Inicio</a><span>/</span><span>{{ $doc['titulo'] }}</span></div>
            <h1 class="rs-pagehero__title">{{ $doc['titulo'] }}</h1>
            @if($doc['subtitulo'] !== '')<p class="rs-pagehero__text">{{ $doc['subtitulo'] }}</p>@endif
            @if($doc['actualizado'] !== '')<p class="rs-legal__date"><i class="ph-fill ph-calendar-check"></i> Última actualización: {{ $doc['actualizado'] }}</p>@endif
        </div>
    </section>

    <main class="rs-section rs-legal">
        <div class="rs-container">
            <article class="rs-legal__doc">{!! $doc['contenido'] !!}</article>
        </div>
    </main>

@include('web.rossety.partials.page_close')
