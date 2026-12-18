<?php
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
?>
<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light only"><title><?php echo e($heading); ?></title>
<style>body{margin:0;padding:0;-webkit-text-size-adjust:100%}table{border-collapse:collapse}img{border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic}a{color:<?php echo e($acento); ?>}
@media(max-width:600px){.e-pad{padding:28px 22px!important}.e-head{padding:20px 22px!important}.e-h1{font-size:24px!important}.e-tile{display:block!important;width:100%!important;padding:0 0 10px!important}.e-foot{padding:28px 22px!important}.e-col{display:block!important;width:100%!important;padding:0 0 10px!important}.e-btn a{display:block!important}}</style></head>
<body style="margin:0;padding:0;background:<?php echo e($cfg['fondo']); ?>;font-family:<?php echo e($font); ?>;color:<?php echo e($cfg['texto']); ?>">
<div style="display:none;max-height:0;overflow:hidden;opacity:0"><?php echo e($intro); ?></div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:<?php echo e($cfg['fondo']); ?>"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="<?php echo e($cfg['ancho']); ?>" cellpadding="0" cellspacing="0" style="width:100%;max-width:<?php echo e($cfg['ancho']); ?>px;background:#ffffff;border-radius:<?php echo e($cfg['radio']); ?>px;overflow:hidden;border:1px solid <?php echo e($borde); ?>">


<tr><td class="e-head" style="padding:22px 36px;background:<?php echo e($cfg['cabecera']); ?>;border-bottom:4px solid <?php echo e($verde); ?>">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td align="<?php echo e($cfg['alineacion']==='center'?'center':'left'); ?>" valign="middle"><?php if($logo): ?><img data-email-logo src="<?php echo e($logo); ?>" alt="<?php echo e($cfg['empresa']); ?>" width="<?php echo e($cfg['logo_width']); ?>" style="display:block;width:<?php echo e($cfg['logo_width']); ?>px;max-width:100%;height:auto;<?php echo e($cfg['alineacion']==='center'?'margin:0 auto':''); ?>"><?php else: ?><strong style="font-size:22px;color:#ffffff;font-family:<?php echo e($font); ?>"><?php echo e($cfg['empresa']); ?></strong><?php endif; ?></td>
<?php if($cfg['alineacion']!=='center'): ?><td align="right" valign="middle" style="font-family:<?php echo e($font); ?>;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:<?php echo e(\App\Support\EmailTemplate::esClaro($cfg['cabecera'])?$gris:'#d6e6f3'); ?>;font-weight:bold"><?php echo e($tipo); ?></td><?php endif; ?>
</tr></table></td></tr>


<?php if(!empty($cfg['banner_activo']) && ($banner || trim((string)$cfg['banner_titulo'])!=='')): ?>
<tr><td data-email-banner style="padding:0;background:#ffffff">
<?php if($banner): ?><img src="<?php echo e($banner); ?>" width="<?php echo e($cfg['ancho']); ?>" alt="<?php echo e($cfg['banner_titulo'] ?: $cfg['empresa']); ?>" style="display:block;width:100%;max-width:<?php echo e($cfg['ancho']); ?>px;height:auto"><?php endif; ?>
<?php if(trim((string)$cfg['banner_titulo'])!==''): ?><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td class="e-pad" style="padding:22px 36px;background:<?php echo e($suave); ?>;border-bottom:1px solid <?php echo e($borde); ?>"><p style="margin:0;font-family:<?php echo e($font); ?>;font-size:20px;line-height:1.25;font-weight:bold;color:<?php echo e($acento); ?>"><?php echo e($cfg['banner_titulo']); ?></p><?php if(trim((string)$cfg['banner_texto'])!==''): ?><p style="margin:6px 0 0;font-size:14px;line-height:1.6;color:<?php echo e($gris); ?>"><?php echo e($cfg['banner_texto']); ?></p><?php endif; ?></td></tr></table><?php endif; ?>
</td></tr>
<?php endif; ?>


<tr><td class="e-pad" style="padding:34px 36px 10px">
<p style="margin:0 0 10px;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:bold;color:<?php echo e($verde); ?>"><?php echo e($tipo); ?></p>
<h1 class="e-h1" style="margin:0 0 14px;font-family:<?php echo e($font); ?>;font-size:27px;line-height:1.2;color:<?php echo e($cfg['texto']); ?>"><?php echo e($heading); ?></h1>
<p style="margin:0 0 22px;font-size:15px;line-height:1.7;color:<?php echo e($cfg['texto']); ?>;white-space:pre-line"><?php echo e($intro); ?></p>

<?php if($destacado[0] && trim((string)$destacado[1])!==''): ?>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px"><tr><td style="padding:18px 20px;background:<?php echo e($suave); ?>;border:1px solid <?php echo e($borde); ?>;border-left:4px solid <?php echo e($acento); ?>;border-radius:8px">
<p style="margin:0 0 6px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;font-weight:bold;color:<?php echo e($gris); ?>"><?php echo e($destacado[0]); ?></p>
<p style="margin:0;font-size:20px;line-height:1.35;font-weight:bold;color:<?php echo e($acento); ?>;word-break:break-word"><?php echo e($destacado[1]); ?></p>
<?php if($kind==='contacto' && !empty($unidad)): ?><p style="margin:8px 0 0;font-size:14px;line-height:1.7;color:<?php echo e($cfg['texto']); ?>">Código: <strong><?php echo e($unidad['codigo']); ?></strong><?php if($unidad['modelo']): ?><br>Modelo: <?php echo e($unidad['modelo']); ?><?php endif; ?> <?php if($unidad['url']): ?><br><a href="<?php echo e($unidad['url']); ?>" style="color:<?php echo e($acento); ?>;font-weight:bold;word-break:break-all">Ver la unidad en la web</a><?php endif; ?></p><?php endif; ?>
</td></tr></table>
<?php endif; ?>


<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px"><tr>
<td class="e-tile" width="50%" style="padding:0 6px 0 0" valign="top"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:18px 14px;background:<?php echo e($acento); ?>;border-radius:8px">
<p style="margin:0 0 6px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;font-weight:bold;color:#cfe3f3">Tipo</p>
<p style="margin:0;font-size:15px;font-weight:bold;color:#ffffff"><?php echo e($tipo); ?></p></td></tr></table></td>
<td class="e-tile" width="50%" style="padding:0 0 0 6px" valign="top"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:18px 14px;background:<?php echo e($acento); ?>;border-radius:8px">
<p style="margin:0 0 6px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;font-weight:bold;color:#cfe3f3">Fecha</p>
<p style="margin:0;font-size:15px;font-weight:bold;color:#ffffff"><?php echo e($fecha); ?></p></td></tr></table></td>
</tr></table>

<?php if($filas): ?>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border:1px solid <?php echo e($borde); ?>;border-radius:8px;font-size:14px">
<?php $__currentLoopData = $filas; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $i => $f): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?><tr><td width="36%" style="padding:11px 16px;color:<?php echo e($gris); ?>;font-weight:bold;<?php echo e($i?'border-top:1px solid '.$borde.';':''); ?>"><?php echo e($f[0]); ?></td><td style="padding:11px 16px;color:<?php echo e($cfg['texto']); ?>;word-break:break-word;<?php echo e($i?'border-top:1px solid '.$borde.';':''); ?>"><?php echo e($f[1]); ?></td></tr><?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
</table>
<?php endif; ?>

<?php if(in_array($kind,['contacto','postulacion'],true) && !empty($txt_mensaje)): ?>
<p style="margin:0 0 6px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;font-weight:bold;color:<?php echo e($gris); ?>">Mensaje</p>
<p style="margin:0 0 22px;font-size:15px;line-height:1.75;white-space:pre-line"><?php echo e($txt_mensaje); ?></p>
<?php endif; ?>
<?php if($kind==='recuperacion'): ?><p style="margin:0 0 18px;font-size:13px;line-height:1.7;color:<?php echo e($gris); ?>">Si no solicitaste este cambio, puedes ignorar este mensaje. Tu contraseña seguirá igual.</p><?php endif; ?>

<?php if($action): ?>
<table role="presentation" class="e-btn" cellpadding="0" cellspacing="0" style="margin:6px 0 24px"><tr><td align="center" style="background:<?php echo e($cfg['boton']); ?>;border-radius:6px"><a href="<?php echo e($action); ?>" style="display:inline-block;padding:15px 28px;font-family:<?php echo e($font); ?>;font-size:14px;font-weight:bold;letter-spacing:.3px;color:<?php echo e($cfg['texto_boton']); ?>;text-decoration:none"><?php echo e($copy['boton']); ?> &rarr;</a></td></tr></table>
<?php endif; ?>
<?php if($fallback): ?><p style="margin:0 0 20px;font-size:12px;line-height:1.7;color:<?php echo e($gris); ?>">Si el botón no abre, copia este enlace en tu navegador:<br><a href="<?php echo e($action); ?>" style="word-break:break-all;color:<?php echo e($acento); ?>"><?php echo e($action); ?></a></p><?php endif; ?>
<p style="margin:0 0 30px;font-size:14px;line-height:1.6"><?php echo e($cfg['despedida']); ?></p>
</td></tr>


<tr><td class="e-foot" style="padding:30px 36px;background:<?php echo e($cfg['pie']); ?>;color:<?php echo e($cfg['texto_pie']); ?>">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:13px"><tr>
<?php $__currentLoopData = $enlaces; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $l): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?><td class="e-col" style="padding:0 12px 0 0" valign="top"><a href="<?php echo e(url($l[1])); ?>" style="color:<?php echo e($cfg['texto_pie']); ?>;text-decoration:none;font-weight:bold"><?php echo e($l[0]); ?></a></td><?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
</tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px"><tr><td style="border-top:3px solid <?php echo e($verde); ?>;width:36px;font-size:0;line-height:0">&nbsp;</td><td></td></tr></table>
<p style="margin:14px 0 6px;font-size:16px;font-weight:bold;color:<?php echo e($cfg['texto_pie']); ?>"><?php echo e($cfg['empresa']); ?></p>
<?php if(trim((string)$cfg['direccion'].$cfg['correo'].$cfg['telefono'])!==''): ?><p style="margin:0;font-size:12px;line-height:1.8;color:<?php echo e($cfg['texto_pie']); ?>;opacity:.85"><?php if($cfg['direccion']): ?><?php echo e($cfg['direccion']); ?><br><?php endif; ?><?php echo e($cfg['correo']); ?><?php echo e($cfg['correo'] && $cfg['telefono'] ? ' · ' : ''); ?><?php echo e($cfg['telefono']); ?></p><?php endif; ?>
<p style="margin:20px 0 0;padding-top:16px;border-top:1px solid rgba(255,255,255,.18);font-size:11px;line-height:1.9"><a href="<?php echo e(url('/')); ?>" style="color:<?php echo e($cfg['texto_pie']); ?>;text-decoration:none"><?php echo e(preg_replace('#^https?://#', '', url('/'))); ?></a><?php if($baja): ?> &nbsp;·&nbsp; <a href="<?php echo e($baja); ?>" style="color:<?php echo e($cfg['texto_pie']); ?>">Cancelar suscripción</a><?php endif; ?></p>
<p style="margin:10px 0 0;font-size:10px;line-height:1.6;color:<?php echo e($cfg['texto_pie']); ?>;opacity:.7"><?php echo e($cfg['nota']); ?></p>
</td></tr>
</table></td></tr></table></body></html>
<?php /**PATH D:\JOSE\PROYECTOS\02_Transporte-EliosWeb\transportes-elio\transporte-backend\resources\views/email/shared/message.blade.php ENDPATH**/ ?>