-- -------------------------------------------------------------------------------------
-- Cambio de producción: Dirección -> Departamento
-- Para solicitudes de venta de unidades
--
-- Ejecutar este archivo en la base de datos de producción.
-- Solo modifica la columna si:
--   1) existe la tabla web_contacto_mensaje;
--   2) todavía no existe departamento;
--   3) si existe direccion, la renombra; si no existe, crea departamento.
--
-- No elimina datos ni modifica otras columnas.
-- -------------------------------------------------------------------------------------

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.TABLES
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'web_contacto_mensaje') = 1
  AND
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'web_contacto_mensaje' AND COLUMN_NAME = 'departamento') = 0,
  IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'web_contacto_mensaje' AND COLUMN_NAME = 'direccion') = 1,
    'ALTER TABLE `web_contacto_mensaje` CHANGE COLUMN `direccion` `departamento` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL',
    'ALTER TABLE `web_contacto_mensaje` ADD COLUMN `departamento` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER `ruc`'
  ),
  'DO 0'
);

PREPARE st FROM @sql;
EXECUTE st;
DEALLOCATE PREPARE st;

-- Verificación: debe mostrar una fila con departamento y ninguna con direccion.
SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'web_contacto_mensaje'
  AND COLUMN_NAME IN ('direccion', 'departamento')
ORDER BY COLUMN_NAME;
