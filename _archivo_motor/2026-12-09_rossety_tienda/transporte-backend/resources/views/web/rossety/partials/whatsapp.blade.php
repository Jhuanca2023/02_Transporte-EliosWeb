@php($wa = \App\Support\RossetyWhatsapp::config())
@if($wa['Activo'] === 'S')
    <a class="rs-wa-float js-wa js-wa-float" href="https://wa.me/{{ $wa['wa_numero'] }}?text={{ rawurlencode($wa['wa_mensaje']) }}" data-msg="{{ $wa['wa_mensaje'] }}" data-delay="{{ $wa['wa_delay_segundos'] }}" aria-label="{{ $wa['wa_label'] }}" title="{{ $wa['wa_label'] }}" target="_blank" rel="noopener">
        <span class="rs-wa-float__pulse"></span>
        <span class="rs-wa-float__icon"><i class="fa fa-whatsapp" aria-hidden="true"></i></span>
        @if((int) $wa['wa_badge'] > 0)<span class="rs-wa-float__badge">{{ $wa['wa_badge'] }}</span>@endif
        @if($wa['wa_burbuja_linea1'] || $wa['wa_burbuja_linea2'])
        <span class="rs-wa-float__label"><b>{{ $wa['wa_burbuja_linea1'] }}</b><small>{{ $wa['wa_burbuja_linea2'] }}</small></span>
        @endif
    </a>
@endif
