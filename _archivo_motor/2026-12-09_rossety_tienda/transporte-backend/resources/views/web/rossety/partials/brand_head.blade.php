{{-- Favicon RealFavicon + Open Graph. Los crawlers de WhatsApp/Facebook los resuelve SocialSharePreview. --}}
@include('web.partials.favicon')
@include('web.partials.og_meta')
<link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/whatsapp.css') }}?v={{ filemtime(public_path('rossety/assets/css/rossety/whatsapp.css')) }}" />
