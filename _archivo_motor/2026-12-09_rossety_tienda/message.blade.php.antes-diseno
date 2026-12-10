@php
 $cfg=$emailConfig??\App\Support\EmailTemplate::config();
 $kind=$emailType??'contacto';$d=$datos??[];
 $vars=['nombre'=>$nombre??$txt_nombre??'','asunto'=>$txt_asunto??$txt_puesto??'','puesto'=>$txt_puesto??'','codigo'=>'','estado'=>'','contenido'=>''];
 $copy=$cfg['templates'][$kind]??\App\Support\EmailTemplate::catalog()[$kind];
 $heading=\App\Support\EmailTemplate::text($copy['titulo'],$vars);$intro=\App\Support\EmailTemplate::text($copy['intro']??'',$vars);
 $preview=(bool)($emailPreview??false);$logo=\App\Support\EmailTemplate::image($cfg['logo_path'],$message??null,$preview);$banner=$cfg['banner_activo']?\App\Support\EmailTemplate::image($cfg['banner_path'],$message??null,$preview):null;
 $action=null;$fallback=false;
 if($kind==='verificacion'){$action=\Illuminate\Support\Facades\Route::has('user.verify')?route('user.verify',$token??''):null;$fallback=(bool)$action;}
 elseif($kind==='recuperacion'){$action=\Illuminate\Support\Facades\Route::has('reset.password.get')?route('reset.password.get',$token??''):null;$fallback=(bool)$action;}
elseif($kind==='contacto'){
   $phone=preg_replace('/\D/','',(string)($txt_telefono??''));
   if(strlen($phone)===9)$phone='51'.$phone;
   $action=filter_var($txt_email??'',FILTER_VALIDATE_EMAIL)?'mailto:'.$txt_email.'?subject='.rawurlencode('Re: '.($txt_asunto??'')):($phone?'https://wa.me/'.$phone:url('/admin/contacto-mensajes/index'));
   if(!filter_var($txt_email??'',FILTER_VALIDATE_EMAIL))$copy['boton']=$phone?'Responder por WhatsApp':'Ver mensaje';
 }
 elseif($kind==='postulacion'){$action=url('/admin/bolsa/postulaciones');}
 else $action=$d['url']??null;
 $baja=$d['baja']??$unsubscribeLink??null;
@endphp
<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{{ $heading }}</title><style>body{margin:0;padding:0}table{border-collapse:collapse}img{border:0;outline:none;text-decoration:none}a{color:{{ $cfg['acento'] }}}@media(max-width:600px){.email-pad{padding:24px 20px!important}.email-heading{font-size:26px!important}.email-table td,.email-table th{padding:10px 8px!important}.email-footer{padding:26px 20px!important}}</style></head>
<body style="margin:0;background:{{ $cfg['fondo'] }};font-family:Arial,Helvetica,sans-serif;color:{{ $cfg['texto'] }}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="{{ $cfg['ancho'] }}" cellpadding="0" cellspacing="0" style="width:100%;max-width:{{ $cfg['ancho'] }}px;background:#ffffff;border-radius:{{ $cfg['radio'] }}px;overflow:hidden">
<tr><td align="{{ $cfg['alineacion'] }}" style="padding:24px;background:{{ $cfg['cabecera'] }};border-top:4px solid {{ $cfg['acento'] }}">@if($logo)<img data-email-logo src="{{ $logo }}" alt="{{ $cfg['empresa'] }}" width="{{ $cfg['logo_width'] }}" style="display:block;width:{{ $cfg['logo_width'] }}px;max-width:100%;height:auto">@else<strong style="font-size:22px;color:{{ $cfg['acento'] }}">{{ $cfg['empresa'] }}</strong>@endif</td></tr>
@if($cfg['banner_activo'])<tr><td data-email-banner style="background:{{ $cfg['cabecera'] }}">@if($banner)<img src="{{ $banner }}" width="{{ $cfg['ancho'] }}" alt="{{ $cfg['banner_titulo'] }}" style="display:block;width:100%;height:auto">@else<table role="presentation" width="100%"><tr><td class="email-pad" style="padding:24px 36px 30px;border-top:1px solid #e0e4df"><p style="margin:0;font-family:Georgia,serif;font-size:30px;line-height:1.15;color:{{ $cfg['acento'] }}">{{ $cfg['banner_titulo'] }}</p><p style="margin:10px 0 0;font-size:14px;line-height:1.6;color:{{ $cfg['texto'] }}">{{ $cfg['banner_texto'] }}</p></td></tr></table>@endif</td></tr>@endif
<tr><td class="email-pad" style="padding:36px">
<h1 class="email-heading" style="margin:0 0 16px;font-size:29px;line-height:1.2;letter-spacing:-.5px;color:{{ $cfg['texto'] }}">{{ $heading }}</h1>
<p style="margin:0 0 24px;font-size:15px;line-height:1.75;white-space:pre-line">{{ $intro }}</p>
@if($kind==='contacto')<table role="presentation" width="100%" style="background:#fafafa;font-size:14px;line-height:1.8"><tr><td style="padding:20px"><strong>{{ $txt_nombre??'' }}</strong><br>{{ $txt_email??'' }}<br>{{ $txt_telefono??'' }}<br>Asunto: {{ $txt_asunto??'' }}</td></tr></table><p style="margin:24px 0;white-space:pre-line;line-height:1.8">{{ $txt_mensaje??'' }}</p>
@elseif($kind==='postulacion')<table role="presentation" width="100%" style="background:#fafafa;font-size:14px;line-height:1.8"><tr><td style="padding:20px"><strong>{{ $txt_nombre??'' }}</strong><br>DNI: {{ $txt_dni??'' }}<br>Correo: {{ $txt_email??'' }}<br>Teléfono: {{ $txt_telefono??'' }}<br>Ciudad: {{ $txt_ciudad??'' }}<br>Puesto: {{ $txt_puesto??'' }}<br>Licencia: {{ $txt_licencia??'—' }}<br>Experiencia: {{ $txt_experiencia??'' }}<br>CV recibido: {{ $txt_cv??'' }}</td></tr></table>@if(!empty($txt_mensaje))<p style="margin:24px 0;white-space:pre-line;line-height:1.8">{{ $txt_mensaje }}</p>@endif
@elseif($kind==='recuperacion')<p style="padding:16px;background:{{ $cfg['cabecera'] }};font-size:14px">Cuenta: {{ $email??'' }}</p><p style="font-size:13px;line-height:1.7">Si no solicitaste este cambio, puedes ignorar este mensaje. Tu contraseña permanecerá igual.</p>
@endif
@if($action)<table role="presentation" style="margin:30px auto"><tr><td align="center" style="background:{{ $cfg['boton'] }};border-radius:6px"><a href="{{ $action }}" style="display:inline-block;padding:15px 26px;font-size:14px;font-weight:bold;color:{{ $cfg['texto_boton'] }};text-decoration:none">{{ $copy['boton'] }}</a></td></tr></table>@endif
@if($fallback)<p style="font-size:12px;line-height:1.7">Si el botón no abre, copia este enlace en tu navegador:<br><a href="{{ $action }}" style="word-break:break-all;color:{{ $cfg['acento'] }}">{{ $action }}</a></p>@endif
<p style="margin:24px 0 0;font-size:14px;line-height:1.6">{{ $cfg['despedida'] }}</p>
</td></tr>
<tr><td class="email-footer" style="padding:30px 36px;background:{{ $cfg['pie'] }};color:{{ $cfg['texto_pie'] }}">
<table role="presentation" width="100%" style="font-size:12px"><tr><td width="33%"><a href="{{ url('/servicios') }}" style="color:{{ $cfg['texto_pie'] }};text-decoration:none;font-weight:bold">Servicios</a></td><td width="33%"><a href="{{ url('/nosotros') }}" style="color:{{ $cfg['texto_pie'] }};text-decoration:none;font-weight:bold">Nosotros</a></td><td><a href="{{ url('/contacto') }}" style="color:{{ $cfg['texto_pie'] }};text-decoration:none;font-weight:bold">Contáctanos</a></td></tr></table>
<p style="margin:24px 0 6px;font-size:16px;font-weight:bold">{{ $cfg['empresa'] }}</p><p style="font-size:12px;line-height:1.8;margin:0">{{ $cfg['direccion'] }}<br>{{ $cfg['correo'] }} {{ $cfg['telefono']? ' · '.$cfg['telefono']:'' }}</p>
<p style="border-top:1px solid {{ $cfg['texto_pie'] }};padding-top:16px;margin:22px 0 0;font-size:11px;line-height:1.9"><a href="{{ url('/') }}" style="color:{{ $cfg['texto_pie'] }}">{{ preg_replace('#^https?://#', '', url('/')) }}</a>@if($baja)<br><a href="{{ $baja }}" style="color:{{ $cfg['texto_pie'] }}">Cancelar suscripción</a>@endif</p><p style="font-size:10px;line-height:1.6;margin:14px 0 0">{{ $cfg['nota'] }}</p>
</td></tr></table></td></tr></table></body></html>
