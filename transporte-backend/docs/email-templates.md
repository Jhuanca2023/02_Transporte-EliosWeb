# Plantillas de correo Rossety

Módulo administrativo: `/admin/plantillas-correo/index`, en Tienda Virtual.

## Alcance

Todos los correos activos usan `email/shared/message.blade.php`: confirmación y actualización de pedidos, pedidos para administración, verificación, recuperación de contraseña, confirmación y estado de reclamos, reclamos para administración, contacto, suscripción, aviso de nuevos suscriptores y campañas.

Colores, logo, banner, formato y pie se comparten. Cada tipo tiene su propio título, introducción y texto del botón. Los productos, importes, datos del cliente, estado, cupón y enlaces de seguridad siguen siendo generados por su flujo original.

El editor permite previsualizar todos los tipos con datos de ejemplo y simular escritorio o celular. Las modificaciones solo se aplican a envíos nuevos después de Guardar diseño. El selector de plantilla modifica qué contenido se edita; no envía correos ni cambia destinatarios.

## Imágenes

Logo: PNG/JPG hasta 2 MB. Banner: PNG/JPG hasta 5 MB; tamaño recomendado 1280 × 480 px. Se conservan los formatos originales para clientes de correo que no admiten WebP o SVG. Las imágenes locales se incluyen mediante adjuntos inline CID. La vista previa usa sus URLs públicas. Los archivos anteriores se conservan para no romper imágenes de mensajes ya enviados.

Mientras no hay imagen de banner, aparece el título y texto del banner con los colores de marca. Es posible ocultar el banner o quitar su imagen.

## Seguridad y pruebas

API protegida por JWT y permisos del menú Plantillas de correo. Valida colores hexadecimales, límites de texto, formatos y tamaño de imágenes. Los textos se escapan; los enlaces de verificación y recuperación no pueden sustituirse desde el editor. Las imágenes locales solo pueden resolverse dentro de public.

`php vendor/phpunit/phpunit/phpunit tests/Feature/EmailTemplateTest.php tests/Feature/NewsletterTest.php`

Pruebas con datos revertidos y transporte simulado: identidad común, todos los tipos, totales, enlaces, adjuntos CID, configuración, imágenes y bloqueo de texto ejecutable. No envían correos a clientes reales.
