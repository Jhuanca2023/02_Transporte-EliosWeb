{{-- Favicons Detalles Rossety — public/favicon (RealFavicon). --}}
@php
    $favV = is_file(public_path('favicon/favicon.ico'))
        ? (int) filemtime(public_path('favicon/favicon.ico'))
        : time();
    $faviconSvg = Helpers::siteFaviconUrl('favicon/favicon.svg') . '?v=' . $favV;
    $faviconIco = Helpers::siteFaviconUrl('favicon/favicon.ico') . '?v=' . $favV;
    $favicon16 = Helpers::siteFaviconUrl('favicon/favicon-16x16.png') . '?v=' . $favV;
    $favicon32 = Helpers::siteFaviconUrl('favicon/favicon-32x32.png') . '?v=' . $favV;
    $favicon96 = Helpers::siteFaviconUrl('favicon/favicon-96x96.png') . '?v=' . $favV;
    $appleTouch = Helpers::siteFaviconUrl('favicon/apple-touch-icon.png') . '?v=' . $favV;
@endphp
<link rel="icon" href="{{ $faviconSvg }}" type="image/svg+xml">
<link rel="icon" href="{{ $faviconIco }}" sizes="any">
<link rel="shortcut icon" href="{{ $faviconIco }}">
<link rel="icon" href="{{ $favicon16 }}" sizes="16x16" type="image/png">
<link rel="icon" href="{{ $favicon32 }}" sizes="32x32" type="image/png">
<link rel="icon" href="{{ $favicon96 }}" sizes="96x96" type="image/png">
<link rel="apple-touch-icon" sizes="180x180" href="{{ $appleTouch }}">
<link rel="manifest" href="/favicon/site.webmanifest?v={{ $favV }}">
<meta name="apple-mobile-web-app-title" content="Rossety">
<meta name="application-name" content="Detalles Rossety">
<meta name="theme-color" content="#d62839">
<meta name="msapplication-TileImage" content="{{ $appleTouch }}">
<meta name="msapplication-TileColor" content="#ffffff">
