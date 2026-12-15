-- =====================================================================================
--  VENTA DE UNIDADES — script para producción (equivale a la migración
--  database/migrations/2026_12_14_000000_venta_de_unidades.php)
--
--  Cómo ejecutarlo en phpMyAdmin:
--    1. Haga una copia de la base (pestaña Exportar) antes de empezar.
--    2. Elija la base del sitio a la izquierda → pestaña SQL → pegue TODO este archivo
--       (o use Importar con este archivo) → Continuar.
--    3. Al final verá una tabla "Resumen" con lo que quedó creado.
--
--  Es repetible: cada paso revisa antes de crear o insertar. Si lo ejecuta dos veces
--  no duplica nada. El menú del sitio solo se reordena la primera vez (cuando la página
--  «Venta de unidades» todavía no existía).
--
--  Compatible con MySQL 5.7+ / 8 y MariaDB 10.2+.
-- =====================================================================================

SET NAMES utf8mb4;

-- Estado previo: ¿es la primera vez? (decide si se reordena el menú guardado del sitio)
SET @venta_es_nueva  := (SELECT COUNT(*) = 0 FROM `web_pagina` WHERE `slug` = 'venta-unidades');
SET @venta_hay_pagin := (SELECT COUNT(*) > 0 FROM `web_pagina`);


-- -------------------------------------------------------------------------------------
-- 1. Categorías de unidades (+ 4 categorías iniciales con fotos del propio sitio)
-- -------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `web_unidad_categoria` (
  `id_categoria` bigint unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `imagen` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `orden` int unsigned NOT NULL DEFAULT '0',
  `visible` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `Activo` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_categoria`),
  UNIQUE KEY `web_unidad_categoria_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- INSERT IGNORE: si la categoría ya existe (mismo slug), no se toca
INSERT IGNORE INTO `web_unidad_categoria` (`slug`, `nombre`, `imagen`, `orden`, `created_at`, `updated_at`) VALUES
  ('tractocamiones', 'Tractocamiones',    'assets/images/hero/flota-mercedes-actros-elio-sm.webp',           0, NOW(), NOW()),
  ('cisternas',      'Cisternas',         'assets/images/fleet/cisterna-combustible-volvo.webp',             1, NOW(), NOW()),
  ('camiones',       'Camiones de carga', 'assets/images/services/camion-carga-panamericana-peru-sm.webp',   2, NOW(), NOW()),
  ('camionetas',     'Camionetas',        'assets/images/services/conductor-vista-carretera-sm.webp',        3, NOW(), NOW());


-- -------------------------------------------------------------------------------------
-- 2. Unidades en venta
-- -------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `web_unidad` (
  `id_unidad` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_categoria` bigint unsigned DEFAULT NULL,
  `slug` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `codigo` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `titulo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `marca` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `modelo` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `anio` smallint unsigned DEFAULT NULL,
  `kilometraje` int unsigned DEFAULT NULL,
  `condicion` enum('nuevo','seminuevo','usado') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'usado',
  `estado` enum('disponible','reservada','vendida') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'disponible',
  `precio` decimal(12,2) DEFAULT NULL,
  `moneda` enum('USD','PEN') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'USD',
  `ubicacion` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `resumen` varchar(300) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci,
  `caracteristicas` json DEFAULT NULL,
  `imagenes` json DEFAULT NULL,
  `destacado` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'N',
  `es_ejemplo` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'N',
  `visible` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `Activo` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_unidad`),
  UNIQUE KEY `web_unidad_slug_unique` (`slug`),
  KEY `web_unidad_activo_visible_estado_index` (`Activo`,`visible`,`estado`),
  KEY `web_unidad_id_categoria_index` (`id_categoria`),
  KEY `web_unidad_codigo_index` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -------------------------------------------------------------------------------------
-- 3. Mensajes de contacto: RUC, dirección y copia de los datos de la unidad consultada
--    (cada columna se agrega solo si falta)
-- -------------------------------------------------------------------------------------
SET @sql := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'web_contacto_mensaje' AND COLUMN_NAME = 'ruc') = 0,
  'ALTER TABLE `web_contacto_mensaje` ADD COLUMN `ruc` varchar(11) COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER `empresa`', 'DO 0');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;

SET @sql := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'web_contacto_mensaje' AND COLUMN_NAME = 'direccion') = 0,
  'ALTER TABLE `web_contacto_mensaje` ADD COLUMN `direccion` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER `ruc`', 'DO 0');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;

SET @sql := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'web_contacto_mensaje' AND COLUMN_NAME = 'id_unidad') = 0,
  'ALTER TABLE `web_contacto_mensaje` ADD COLUMN `id_unidad` bigint unsigned DEFAULT NULL AFTER `tipo_servicio`, ADD INDEX `web_contacto_mensaje_id_unidad_index` (`id_unidad`)', 'DO 0');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;

SET @sql := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'web_contacto_mensaje' AND COLUMN_NAME = 'unidad_codigo') = 0,
  'ALTER TABLE `web_contacto_mensaje` ADD COLUMN `unidad_codigo` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER `id_unidad`', 'DO 0');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;

SET @sql := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'web_contacto_mensaje' AND COLUMN_NAME = 'unidad_titulo') = 0,
  'ALTER TABLE `web_contacto_mensaje` ADD COLUMN `unidad_titulo` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER `unidad_codigo`', 'DO 0');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;

SET @sql := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'web_contacto_mensaje' AND COLUMN_NAME = 'unidad_url') = 0,
  'ALTER TABLE `web_contacto_mensaje` ADD COLUMN `unidad_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER `unidad_titulo`', 'DO 0');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;


-- -------------------------------------------------------------------------------------
-- 4. Página «Venta de unidades» del sitio (solo si el sitio ya tiene páginas y aún no existe)
-- -------------------------------------------------------------------------------------
INSERT INTO `web_pagina` (`slug`, `nombre`, `ruta`, `en_menu`, `orden_menu`, `titulo_seo`, `descripcion_seo`, `og_imagen`, `Activo`, `created_at`, `updated_at`)
SELECT 'venta-unidades', 'Venta de unidades', '/venta-de-unidades', 1, 3,
       'Venta de unidades | Transportes Elio',
       'Unidades en venta de Transportes Elio: fotos, características y estado de cada una. Solicite información de la unidad que le interesa.',
       NULL, 'S', NOW(), NOW()
FROM DUAL
WHERE @venta_hay_pagin = 1 AND @venta_es_nueva = 1;


-- -------------------------------------------------------------------------------------
-- 5. Panel: menú «Venta de unidades (página)» en Sitio web, módulo «Venta de unidades»
--    con sus 3 opciones, y permisos para los mismos roles que ven «Sitio web → Servicios»
-- -------------------------------------------------------------------------------------
SET @ref_menu   := (SELECT `id_menu`   FROM `sistema_menu` WHERE `url` = '/sitio-web/servicios' ORDER BY `id_menu` LIMIT 1);
SET @ref_modulo := (SELECT `id_modulo` FROM `sistema_menu` WHERE `id_menu` = @ref_menu);

INSERT INTO `sistema_menu` (`id_modulo`, `id_menu_padre`, `nombre`, `url`, `created_at`, `updated_at`, `Activo`, `orden`, `orden_sidebar`, `Icon`)
SELECT @ref_modulo, NULL, 'Venta de unidades (página)', '/sitio-web/venta-unidades', NOW(), NOW(), 'S', 5, NULL, 'storefront'
FROM DUAL
WHERE @ref_menu IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `sistema_menu` WHERE `url` = '/sitio-web/venta-unidades');

INSERT INTO `sistema_modulo` (`nombre`, `url`, `Activo`, `Icon`, `Nivel`, `Orden`, `orden_sidebar`, `expanded`, `created_at`, `updated_at`)
SELECT 'Venta de unidades', NULL, 'S', 'local_shipping', '1', '6', NULL, NULL, NOW(), NOW()
FROM DUAL
WHERE @ref_menu IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `sistema_modulo` WHERE `nombre` = 'Venta de unidades');

SET @venta_modulo := (SELECT `id_modulo` FROM `sistema_modulo` WHERE `nombre` = 'Venta de unidades' ORDER BY `id_modulo` LIMIT 1);

INSERT INTO `sistema_menu` (`id_modulo`, `id_menu_padre`, `nombre`, `url`, `created_at`, `updated_at`, `Activo`, `orden`, `orden_sidebar`, `Icon`)
SELECT @venta_modulo, NULL, 'Unidades', '/unidades/lista', NOW(), NOW(), 'S', 0, NULL, 'local_shipping'
FROM DUAL
WHERE @venta_modulo IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `sistema_menu` WHERE `url` = '/unidades/lista');

INSERT INTO `sistema_menu` (`id_modulo`, `id_menu_padre`, `nombre`, `url`, `created_at`, `updated_at`, `Activo`, `orden`, `orden_sidebar`, `Icon`)
SELECT @venta_modulo, NULL, 'Categorías', '/unidades/categorias', NOW(), NOW(), 'S', 1, NULL, 'category'
FROM DUAL
WHERE @venta_modulo IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `sistema_menu` WHERE `url` = '/unidades/categorias');

INSERT INTO `sistema_menu` (`id_modulo`, `id_menu_padre`, `nombre`, `url`, `created_at`, `updated_at`, `Activo`, `orden`, `orden_sidebar`, `Icon`)
SELECT @venta_modulo, NULL, 'Solicitudes de información', '/unidades/solicitudes', NOW(), NOW(), 'S', 2, NULL, 'mark_email_unread'
FROM DUAL
WHERE @venta_modulo IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `sistema_menu` WHERE `url` = '/unidades/solicitudes');

-- Permisos de menú (la tabla no tiene clave única: se evita duplicar con NOT EXISTS)
INSERT INTO `seguridad_roles_menu` (`id_roles`, `id_menu`)
SELECT DISTINCT r.`id_roles`, m.`id_menu`
FROM `seguridad_roles_menu` r
JOIN `sistema_menu` m ON m.`url` IN ('/sitio-web/venta-unidades', '/unidades/lista', '/unidades/categorias', '/unidades/solicitudes')
WHERE r.`id_menu` = @ref_menu
  AND NOT EXISTS (SELECT 1 FROM `seguridad_roles_menu` x WHERE x.`id_roles` = r.`id_roles` AND x.`id_menu` = m.`id_menu`);

-- Sin este vínculo el módulo no aparece en el menú lateral de esos roles
INSERT INTO `seguridad_roles_modulo` (`id_roles`, `id_modulo`, `created_at`, `updated_at`)
SELECT DISTINCT r.`id_roles`, @venta_modulo, NOW(), NOW()
FROM `seguridad_roles_menu` r
WHERE r.`id_menu` = @ref_menu AND @venta_modulo IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM `seguridad_roles_modulo` x WHERE x.`id_roles` = r.`id_roles` AND x.`id_modulo` = @venta_modulo);


-- -------------------------------------------------------------------------------------
-- 6. Marca la migración como ejecutada (si algún día se usa «php artisan migrate»,
--    no intentará repetirla)
-- -------------------------------------------------------------------------------------
INSERT INTO `migrations` (`migration`, `batch`)
SELECT x.`migration`, x.`batch`
FROM (SELECT '2026_12_14_000000_venta_de_unidades' AS `migration`, IFNULL(MAX(`batch`), 0) + 1 AS `batch` FROM `migrations`) x
WHERE NOT EXISTS (SELECT 1 FROM `migrations` WHERE `migration` = '2026_12_14_000000_venta_de_unidades');


-- -------------------------------------------------------------------------------------
-- 7. Menú del sitio ya guardado desde el panel (encabezado, menú móvil y pie de página).
--    En la plantilla la opción nueva entra en la posición 3 (antes de Contacto): los
--    elementos desde la posición 3 suben uno y se agrega «Venta de unidades».
--    Solo la primera vez. Usa dos procedimientos temporales que se borran al final.
-- -------------------------------------------------------------------------------------
DROP PROCEDURE IF EXISTS `elio_venta_lista`;
DROP PROCEDURE IF EXISTS `elio_venta_seccion`;

DELIMITER $$

CREATE PROCEDURE `elio_venta_lista`(INOUT p_doc LONGTEXT CHARACTER SET utf8mb4, IN p_lista VARCHAR(20))
proc: BEGIN
  DECLARE v_ruta VARCHAR(40);
  DECLARE v_n INT;
  DECLARE v_i INT DEFAULT 0;
  DECLARE v_tpl INT;
  DECLARE v_lugar INT DEFAULT NULL;

  IF p_doc IS NULL OR JSON_VALID(p_doc) = 0 THEN LEAVE proc; END IF;
  SET v_ruta = CONCAT('$.lists.', p_lista);
  IF IFNULL(JSON_TYPE(JSON_EXTRACT(p_doc, v_ruta)), '') <> 'ARRAY' THEN LEAVE proc; END IF;

  SET v_n = JSON_LENGTH(p_doc, v_ruta);
  WHILE v_i < v_n DO
    SET v_tpl = CAST(IFNULL(JSON_UNQUOTE(JSON_EXTRACT(p_doc, CONCAT(v_ruta, '[', v_i, '].tpl'))), '0') AS SIGNED);
    IF v_tpl >= 3 THEN
      SET p_doc = JSON_SET(p_doc, CONCAT(v_ruta, '[', v_i, '].tpl'), v_tpl + 1);
      IF v_lugar IS NULL THEN SET v_lugar = v_i; END IF;
    END IF;
    SET v_i = v_i + 1;
  END WHILE;

  SET p_doc = JSON_ARRAY_INSERT(p_doc, CONCAT(v_ruta, '[', IFNULL(v_lugar, v_n), ']'),
                                JSON_OBJECT('tpl', 3, 'visible', TRUE, 'fields', JSON_OBJECT()));
END$$

CREATE PROCEDURE `elio_venta_seccion`(IN p_tipo VARCHAR(40), IN p_lista VARCHAR(20))
BEGIN
  DECLARE v_id BIGINT DEFAULT NULL;
  DECLARE v_pub LONGTEXT CHARACTER SET utf8mb4;
  DECLARE v_bor LONGTEXT CHARACTER SET utf8mb4;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_id = NULL;

  SELECT s.`id_seccion`, s.`contenido`, s.`contenido_borrador` INTO v_id, v_pub, v_bor
  FROM `web_seccion` s
  JOIN `web_pagina` p ON p.`id_pagina` = s.`id_pagina`
  WHERE p.`slug` = 'comun' AND s.`tipo` = p_tipo
  ORDER BY s.`id_seccion` LIMIT 1;

  IF v_id IS NOT NULL THEN
    CALL `elio_venta_lista`(v_pub, p_lista);
    CALL `elio_venta_lista`(v_bor, p_lista);
    UPDATE `web_seccion`
       SET `contenido` = v_pub, `contenido_borrador` = v_bor, `updated_at` = NOW()
     WHERE `id_seccion` = v_id
       AND (NOT (`contenido` <=> v_pub) OR NOT (`contenido_borrador` <=> v_bor));
  END IF;
END$$

DELIMITER ;

-- Solo si la página se creó en esta ejecución (repetir el paso duplicaría la opción)
SET @venta_reordenar := (@venta_es_nueva = 1 AND @venta_hay_pagin = 1);

SET @sql := IF(@venta_reordenar, 'CALL `elio_venta_seccion`(''encabezado'', ''lista1'')', 'DO 0');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;
SET @sql := IF(@venta_reordenar, 'CALL `elio_venta_seccion`(''menu-movil'', ''lista1'')', 'DO 0');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;
SET @sql := IF(@venta_reordenar, 'CALL `elio_venta_seccion`(''pie'', ''lista3'')', 'DO 0');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;

DROP PROCEDURE IF EXISTS `elio_venta_lista`;
DROP PROCEDURE IF EXISTS `elio_venta_seccion`;


-- -------------------------------------------------------------------------------------
-- Resumen
-- -------------------------------------------------------------------------------------
SELECT 'Categorías'                          AS `Elemento`, COUNT(*) AS `Cantidad` FROM `web_unidad_categoria` WHERE `Activo` = 'S'
UNION ALL SELECT 'Unidades',                  COUNT(*) FROM `web_unidad` WHERE `Activo` = 'S'
UNION ALL SELECT 'Página venta-unidades',     COUNT(*) FROM `web_pagina` WHERE `slug` = 'venta-unidades'
UNION ALL SELECT 'Columnas nuevas en mensajes', COUNT(*) FROM information_schema.COLUMNS
          WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'web_contacto_mensaje'
            AND COLUMN_NAME IN ('ruc', 'direccion', 'id_unidad', 'unidad_codigo', 'unidad_titulo', 'unidad_url')
UNION ALL SELECT 'Menús del panel',           COUNT(*) FROM `sistema_menu`
          WHERE `url` IN ('/sitio-web/venta-unidades', '/unidades/lista', '/unidades/categorias', '/unidades/solicitudes')
UNION ALL SELECT 'Roles con el módulo',       COUNT(*) FROM `seguridad_roles_modulo` WHERE `id_modulo` = @venta_modulo
UNION ALL SELECT 'Menú del sitio reordenado (1 = sí, en esta ejecución)', IFNULL(@venta_reordenar, 0);
