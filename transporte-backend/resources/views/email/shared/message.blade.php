@php
 /* Plantilla de correo — Transportes Elio
    Cabecera azul con logo, banner opcional, tarjeta destacada, dos datos clave,
    botón y pie oscuro. Tablas e estilos en línea para Gmail, Outlook y móviles. */
 $cfg=$emailConfig??\App\Support\EmailTemplate::config();
 $kind=$emailType??'contacto';$d=$datos??[];
 $vars=['nombre'=>$nombre??$txt_nombre??'','asunto'=>$txt_asunto??$txt_puesto??'','puesto'=>$txt_puesto??'','codigo'=>'','estado'=>'','contenido'=>''];
 $copy=$cfg['templates'][$kind]??\App\Support\EmailTemplate::todas()[$kind];
 $heading=\App\Support\EmailTemplate::text($copy['titulo'],$vars);$intro=\App\Support\EmailTemplate::text($copy['intro']??'',$vars);
 $preview=(bool)($emailPreview??false);
 $logoPath=\App\Support\EmailTemplate::logoParaCabecera($cfg);
 $logo=\App\Support\EmailTemplate::image($logoPath,$message??null,$preview);
 $banner=!empty($cfg['banner_activo'])?\App\Support\EmailTemplate::image($cfg['banner_path'],$message??null,$preview):null;
 $acento=$cfg['acento'];$verde=$cfg['detalle']??'#4fae1f';$suave='#eef5fb';$borde='#d9e4ee';$gris='#5d7183';
 $fecha=now('America/Lima')->format('d/m/Y H:i');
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
 /* Tarjeta destacada y datos clave según el tipo de correo */
 $destacado=match($kind){
   'contacto'=>!empty($unidad)?['Unidad consultada',$unidad['titulo']]:['Asunto',$txt_asunto??''],
   'postulacion'=>['Puesto',$txt_puesto??''],
   'recuperacion'=>['Cuenta',$email??''],
   'verificacion'=>['Cuenta',$email??($nombre??'')],
   default=>[null,null],
 };
 $tipo=$copy['nombre']??ucfirst($kind);
 $filas=match($kind){
   'contacto'=>[['Nombre',$txt_nombre??''],['Empresa',$txt_empresa??''],['RUC / DNI',$txt_ruc??''],['Departamento',$txt_departamento??''],['Servicio',$txt_servicio??''],['Correo',$txt_email??''],['Teléfono',$txt_telefono??'']],
   'postulacion'=>[['Nombre',$txt_nombre??''],['DNI',$txt_dni??''],['Correo',$txt_email??''],['Teléfono',$txt_telefono??''],['Ciudad',$txt_ciudad??''],['Licencia',$txt_licencia??''],['Experiencia',$txt_experiencia??''],['CV adjunto',$txt_cv??'']],
   default=>[],
 };
 $filas=array_values(array_filter($filas,fn($f)=>trim((string)$f[1])!==''));
 $enlaces=[['Servicios','/servicios'],['Nosotros','/nosotros'],['Contacto','/contacto']];
 if(config('elio.bolsa_activa'))$enlaces[]=['Trabaja con nosotros','/bolsa-trabajo'];
 $font='Arial,Helvetica,sans-serif';
@endphp
<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light only"><title>{{ $heading }}</title>
<style>body{margin:0;padding:0;-webkit-text-size-adjust:100%}table{border-collapse:collapse}img{border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic}a{color:{{ $acento }}}
@media(max-width:600px){.e-pad{padding:28px 22px!important}.e-head{padding:20px 22px!important}.e-h1{font-size:24px!important}.e-tile{display:block!important;width:100%!important;padding:0 0 10px!important}.e-foot{padding:28px 22px!important}.e-col{display:block!important;width:100%!important;padding:0 0 10px!important}.e-btn a{display:block!important}}</style></head>
<body style="margin:0;padding:0;background:{{ $cfg['fondo'] }};font-family:{{ $font }};color:{{ $cfg['texto'] }}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">{{ $intro }}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{{ $cfg['fondo'] }}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="{{ $cfg['ancho'] }}" cellpadding="0" cellspacing="0" style="width:100%;max-width:{{ $cfg['ancho'] }}px;background:#ffffff;border-radius:{{ $cfg['radio'] }}px;overflow:hidden;border:1px solid {{ $borde }}">

{{-- Cabecera con el logo --}}
<tr><td class="e-head" style="padding:22px 36px;background:{{ $cfg['cabecera'] }};border-bottom:4px solid {{ $verde }}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td align="{{ $cfg['alineacion']==='center'?'center':'left' }}" valign="middle">@if($logo)<img data-email-logo src="{{ $logo }}" alt="{{ $cfg['empresa'] }}" width="{{ $cfg['logo_width'] }}" style="display:block;width:{{ $cfg['logo_width'] }}px;max-width:100%;height:auto;{{ $cfg['alineacion']==='center'?'margin:0 auto':'' }}">@else<strong style="font-size:22px;color:#ffffff;font-family:{{ $font }}">{{ $cfg['empresa'] }}</strong>@endif</td>
@if($cfg['alineacion']!=='center')<td align="right" valign="middle" style="font-family:{{ $font }};font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:{{ \App\Support\EmailTemplate::esClaro($cfg['cabecera'])?$gris:'#d6e6f3' }};font-weight:bold">{{ $tipo }}</td>@endif
</tr></table></td></tr>

{{-- Banner opcional --}}
@if(!empty($cfg['banner_activo']) && ($banner || trim((string)$cfg['banner_titulo'])!==''))
<tr><td data-email-banner style="padding:0;background:#ffffff">
@if($banner)<img src="{{ $banner }}" width="{{ $cfg['ancho'] }}" alt="{{ $cfg['banner_titulo'] ?: $cfg['empresa'] }}" style="display:block;width:100%;max-width:{{ $cfg['ancho'] }}px;height:auto">@endif
@if(trim((string)$cfg['banner_titulo'])!=='')<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td class="e-pad" style="padding:22px 36px;background:{{ $suave }};border-bottom:1px solid {{ $borde }}"><p style="margin:0;font-family:{{ $font }};font-size:20px;line-height:1.25;font-weight:bold;color:{{ $acento }}">{{ $cfg['banner_titulo'] }}</p>@if(trim((string)$cfg['banner_texto'])!=='')<p style="margin:6px 0 0;font-size:14px;line-height:1.6;color:{{ $gris }}">{{ $cfg['banner_texto'] }}</p>@endif</td></tr></table>@endif
</td></tr>
@endif

{{-- Contenido --}}
<tr><td class="e-pad" style="padding:34px 36px 10px">
<p style="margin:0 0 10px;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:bold;color:{{ $verde }}">{{ $tipo }}</p>
<h1 class="e-h1" style="margin:0 0 14px;font-family:{{ $font }};font-size:27px;line-height:1.2;color:{{ $cfg['texto'] }}">{{ $heading }}</h1>
<p style="margin:0 0 22px;font-size:15px;line-height:1.7;color:{{ $cfg['texto'] }};white-space:pre-line">{{ $intro }}</p>

@if($destacado[0] && trim((string)$destacado[1])!=='')
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px"><tr><td style="padding:18px 20px;background:{{ $suave }};border:1px solid {{ $borde }};border-left:4px solid {{ $acento }};border-radius:8px">
<p style="margin:0 0 6px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;font-weight:bold;color:{{ $gris }}">{{ $destacado[0] }}</p>
<p style="margin:0;font-size:20px;line-height:1.35;font-weight:bold;color:{{ $acento }};word-break:break-word">{{ $destacado[1] }}</p>
@if($kind==='contacto' && !empty($unidad))<p style="margin:8px 0 0;font-size:14px;line-height:1.7;color:{{ $cfg['texto'] }}">Código: <strong>{{ $unidad['codigo'] }}</strong>@if($unidad['modelo'])<br>Modelo: {{ $unidad['modelo'] }}@endif @if($unidad['url'])<br><a href="{{ $unidad['url'] }}" style="color:{{ $acento }};font-weight:bold;word-break:break-all">Ver la unidad en la web</a>@endif</p>@endif
</td></tr></table>
@endif

{{-- Dos datos clave --}}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px"><tr>
<td class="e-tile" width="50%" style="padding:0 6px 0 0" valign="top"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:18px 14px;background:{{ $acento }};border-radius:8px">
<p style="margin:0 0 6px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;font-weight:bold;color:#cfe3f3">Tipo</p>
<p style="margin:0;font-size:15px;font-weight:bold;color:#ffffff">{{ $tipo }}</p></td></tr></table></td>
<td class="e-tile" width="50%" style="padding:0 0 0 6px" valign="top"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:18px 14px;background:{{ $acento }};border-radius:8px">
<p style="margin:0 0 6px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;font-weight:bold;color:#cfe3f3">Fecha</p>
<p style="margin:0;font-size:15px;font-weight:bold;color:#ffffff">{{ $fecha }}</p></td></tr></table></td>
</tr></table>

@if($filas)
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border:1px solid {{ $borde }};border-radius:8px;font-size:14px">
@foreach($filas as $i => $f)<tr><td width="36%" style="padding:11px 16px;color:{{ $gris }};font-weight:bold;{{ $i?'border-top:1px solid '.$borde.';':'' }}">{{ $f[0] }}</td><td style="padding:11px 16px;color:{{ $cfg['texto'] }};word-break:break-word;{{ $i?'border-top:1px solid '.$borde.';':'' }}">{{ $f[1] }}</td></tr>@endforeach
</table>
@endif

@if(in_array($kind,['contacto','postulacion'],true) && !empty($txt_mensaje))
<p style="margin:0 0 6px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;font-weight:bold;color:{{ $gris }}">Mensaje</p>
<p style="margin:0 0 22px;font-size:15px;line-height:1.75;white-space:pre-line">{{ $txt_mensaje }}</p>
@endif
@if($kind==='recuperacion')<p style="margin:0 0 18px;font-size:13px;line-height:1.7;color:{{ $gris }}">Si no solicitaste este cambio, puedes ignorar este mensaje. Tu contraseña seguirá igual.</p>@endif

@if($action)
<table role="presentation" class="e-btn" cellpadding="0" cellspacing="0" style="margin:6px 0 24px"><tr><td align="center" style="background:{{ $cfg['boton'] }};border-radius:6px"><a href="{{ $action }}" style="display:inline-block;padding:15px 28px;font-family:{{ $font }};font-size:14px;font-weight:bold;letter-spacing:.3px;color:{{ $cfg['texto_boton'] }};text-decoration:none">{{ $copy['boton'] }} &rarr;</a></td></tr></table>
@endif
@if($fallback)<p style="margin:0 0 20px;font-size:12px;line-height:1.7;color:{{ $gris }}">Si el botón no abre, copia este enlace en tu navegador:<br><a href="{{ $action }}" style="word-break:break-all;color:{{ $acento }}">{{ $action }}</a></p>@endif
<p style="margin:0 0 30px;font-size:14px;line-height:1.6">{{ $cfg['despedida'] }}</p>
</td></tr>

{{-- Pie --}}
<tr><td class="e-foot" style="padding:30px 36px;background:{{ $cfg['pie'] }};color:{{ $cfg['texto_pie'] }}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:13px"><tr>
@foreach($enlaces as $l)<td class="e-col" style="padding:0 12px 0 0" valign="top"><a href="{{ url($l[1]) }}" style="color:{{ $cfg['texto_pie'] }};text-decoration:none;font-weight:bold">{{ $l[0] }}</a></td>@endforeach
</tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px"><tr><td style="border-top:3px solid {{ $verde }};width:36px;font-size:0;line-height:0">&nbsp;</td><td></td></tr></table>
<p style="margin:14px 0 6px;font-size:16px;font-weight:bold;color:{{ $cfg['texto_pie'] }}">{{ $cfg['empresa'] }}</p>
@if(trim((string)$cfg['direccion'].$cfg['correo'].$cfg['telefono'])!=='')<p style="margin:0;font-size:12px;line-height:1.8;color:{{ $cfg['texto_pie'] }};opacity:.85">@if($cfg['direccion']){{ $cfg['direccion'] }}<br>@endif{{ $cfg['correo'] }}{{ $cfg['correo'] && $cfg['telefono'] ? ' · ' : '' }}{{ $cfg['telefono'] }}</p>@endif
<p style="margin:20px 0 0;padding-top:16px;border-top:1px solid rgba(255,255,255,.18);font-size:11px;line-height:1.9"><a href="{{ url('/') }}" style="color:{{ $cfg['texto_pie'] }};text-decoration:none">{{ preg_replace('#^https?://#', '', url('/')) }}</a>@if($baja) &nbsp;·&nbsp; <a href="{{ $baja }}" style="color:{{ $cfg['texto_pie'] }}">Cancelar suscripción</a>@endif</p>
<p style="margin:10px 0 0;font-size:10px;line-height:1.6;color:{{ $cfg['texto_pie'] }};opacity:.7">{{ $cfg['nota'] }}</p>
</td></tr>
</table></td></tr></table></body></html>
