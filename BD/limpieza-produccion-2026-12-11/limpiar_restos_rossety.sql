-- Transportes Elio: quita 4 restos de la tienda anterior (Rossety).
-- Ninguna página del sitio los usa. Ejecutar en phpMyAdmin → minedukj_bd_transportes → pestaña SQL.
DELETE FROM `administracion_backups` WHERE `id_backup` IN (8, 9) AND `ruta` LIKE '%rossety%';
DELETE FROM `media` WHERE `id` IN (34, 35) AND `file_name` LIKE '%rossety%';
