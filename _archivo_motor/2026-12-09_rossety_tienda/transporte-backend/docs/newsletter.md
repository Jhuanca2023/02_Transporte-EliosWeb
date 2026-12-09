# Suscripciones y campañas Rossety

Administrador: `/admin/suscripciones/index`, dentro de Tienda Virtual.

- La configuración controla la suscripción, el porcentaje de bienvenida, su vigencia y el texto de la web. `{porcentaje}` se reemplaza con el porcentaje configurado.
- La bienvenida entrega un código aleatorio personal. Es exclusivo del correo suscrito, de un solo uso y de la primera compra. El porcentaje se aplica a productos; no incluye envío. Los códigos emitidos conservan sus condiciones al cambiar la configuración.
- La validación ocurre en `/rossety/cupon/validar` y nuevamente en el servidor al comprar. El uso y el total se guardan en la transacción del pedido, para pagos manuales y en línea. Crear un pedido consume el código; no se reactiva automáticamente al cancelar ese pedido.
- Reenviar bienvenida permite entregar el mismo código a suscriptores anteriores. Un cliente con pedidos anteriores recibe la bienvenida sin descuento de primera compra.
- Guardar y publicar prepara automáticamente el correo para todos los suscriptores actuales, sin un segundo paso de envío. Guardar borrador conserva el contenido sin comunicarlo. Oferta y Novedad pueden enviarse sin código; Código especial exige porcentaje. Cada destinatario recibe un código distinto de un uso. Esos códigos no exigen primera compra.
- El comando omite las bajas y registra enviado/error/baja por destinatario. Reintentar fallidos conserva los códigos. Las campañas enviadas no se pueden modificar.

## Envío por lotes

Laravel tiene registrado `newsletter:enviar` cada minuto, con exclusión de ejecución simultánea. En producción se debe ejecutar el scheduler habitual de Laravel (`php artisan schedule:run` cada minuto) o mantener `php artisan schedule:work` con un supervisor.

Para desarrollo local también está disponible `php artisan newsletter:enviar --watch`, que procesa hasta 50 pendientes cada 10 segundos. Para un solo lote: `php artisan newsletter:enviar --limit=50`.

La bienvenida se envía al suscribirse; las campañas se procesan por lotes. El transporte SMTP depende de `.env`. Mailtrap Sandbox captura los correos para pruebas, sin entregarlos a las bandejas reales. Para producción, configurar un transporte real.

## Verificación

`php vendor/phpunit/phpunit/phpunit tests/Feature/NewsletterTest.php`

Las pruebas usan correo simulado y transacciones revertidas. No ejecutar con campañas reales pendientes mientras se prueba el comando por lotes. Las pruebas no hacen cobros en pasarelas.

## Interfaz y recuperación de envío

El panel tiene tres áreas: Promociones (publicar y consultar envíos), Bienvenida (beneficio de primera compra) y Suscriptores (buscar personas y consultar códigos). La vista previa acompaña la edición. Los estados se actualizan automáticamente cada 10 segundos mientras hay trabajo pendiente; esa actualización no reemplaza cambios sin guardar en la bienvenida.

Los correos de suscripción y campañas comparten un límite de ritmo de 1,5 segundos entre envíos, para evitar el error de Mailtrap `550 Too many emails per second`. Ese error temporal se reintenta después de un minuto, con un máximo de tres intentos. Otros errores quedan visibles para revisión y reintento manual. No se repiten los envíos ya aceptados por el servidor de correo.

La lista de suscriptores pagina de 20 en 20 y permite buscar por correo. No muestra enlaces privados de baja.

## Eliminar publicaciones

En Promociones, cada publicación tiene Eliminar y el editor permite Eliminar borrador. El diálogo explica que los envíos pendientes se cancelan. La API conserva el registro con estado `eliminada`, lo oculta del listado y cancela entregas pendientes o fallidas. Los cupones ya entregados conservan sus condiciones y los pedidos mantienen su historial. Los correos enviados o en proceso no pueden retirarse. La eliminación exige los permisos del módulo y una publicación eliminada no puede reactivarse con Reintentar.
