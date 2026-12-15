-- Transportes Elio: botón flotante de WhatsApp directo (equivale a la migración 2026_12_11_120000_whatsapp_directo).
-- Ejecutar en phpMyAdmin → minedukj_bd_transportes → pestaña SQL. Se puede ejecutar más de una vez sin duplicar nada.

-- 1. Fila de datos de la empresa con el mensaje inicial (solo si la tabla está vacía)
INSERT INTO `web_empresa` (`nombre_comercial`, `whatsapp_mensaje`, `whatsapp_visible`, `es_demo`, `created_at`, `updated_at`)
SELECT 'Transportes Elio', 'Hola, quisiera cotizar un servicio de transporte.', 'S', 'S', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `web_empresa`);

-- 2. Si la fila ya existía sin mensaje, se le pone el mensaje inicial
UPDATE `web_empresa`
SET `whatsapp_mensaje` = 'Hola, quisiera cotizar un servicio de transporte.', `updated_at` = NOW()
WHERE `whatsapp_mensaje` IS NULL OR `whatsapp_mensaje` = '';

-- 3. Registrar la migración para que "php artisan migrate" no la vuelva a ejecutar
INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_12_11_120000_whatsapp_directo', t.siguiente FROM (SELECT COALESCE(MAX(`batch`), 0) + 1 AS siguiente FROM `migrations`) AS t
WHERE NOT EXISTS (SELECT 1 FROM `migrations` WHERE `migration` = '2026_12_11_120000_whatsapp_directo');

-- 4. (Opcional) Número de WhatsApp: también se puede escribir en el panel → Sitio web → Botón de WhatsApp.
--    Quite los dos guiones del inicio y ponga el número con 51 delante, solo dígitos. Ejemplo: 51987654321
-- UPDATE `web_empresa` SET `whatsapp` = '51XXXXXXXXX', `updated_at` = NOW();
