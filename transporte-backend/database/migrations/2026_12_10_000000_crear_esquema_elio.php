<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Esquema completo de Transportes Elio (sitio web + panel administrativo).
 *
 * Reemplaza a las migraciones antiguas: crea las tablas que usa el proyecto
 * y los procedimientos de seguridad (perfiles y roles). En una base que ya
 * tiene las tablas no cambia nada (CREATE TABLE IF NOT EXISTS).
 * Los datos base (menús, roles, páginas y secciones) se cargan con:
 *   php artisan db:seed
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::statement('SET FOREIGN_KEY_CHECKS=0');
        foreach (self::TABLAS as $sql) {
            DB::statement($sql);
        }
        DB::statement('SET FOREIGN_KEY_CHECKS=1');

        foreach (self::PROCEDIMIENTOS as $nombre => $sql) {
            DB::unprepared("DROP PROCEDURE IF EXISTS `$nombre`");
            DB::unprepared($sql);
        }
    }

    public function down(): void
    {
        foreach (array_keys(self::PROCEDIMIENTOS) as $nombre) {
            DB::unprepared("DROP PROCEDURE IF EXISTS `$nombre`");
        }
        Schema::disableForeignKeyConstraints();
        foreach (array_reverse(array_keys(self::TABLAS)) as $tabla) {
            Schema::dropIfExists($tabla);
        }
        Schema::enableForeignKeyConstraints();
    }
    private const TABLAS = array (
  'administracion_backups' => 'CREATE TABLE IF NOT EXISTS `administracion_backups` (
  `id_backup` int unsigned NOT NULL AUTO_INCREMENT,
  `nombre_archivo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `ruta` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `tamaño` bigint unsigned DEFAULT NULL,
  `tipo` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT \'database\',
  `id_usuario` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_backup`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC',
  'administracion_entidad_etiqueta' => 'CREATE TABLE IF NOT EXISTS `administracion_entidad_etiqueta` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_etiqueta` bigint unsigned NOT NULL,
  `id_menu` bigint unsigned DEFAULT NULL,
  `id_modulo` bigint unsigned DEFAULT NULL,
  `id_roles` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'administracion_etiquetas' => 'CREATE TABLE IF NOT EXISTS `administracion_etiquetas` (
  `id_etiqueta` bigint unsigned NOT NULL,
  `nombre` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'#6366f1\',
  `id_roles` bigint unsigned DEFAULT NULL COMMENT \'NULL = recomendada global; valor = etiqueta del rol\',
  `es_recomendada` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'N\',
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'cms_media_holders' => 'CREATE TABLE IF NOT EXISTS `cms_media_holders` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `origen` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'failed_jobs' => 'CREATE TABLE IF NOT EXISTS `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'media' => 'CREATE TABLE IF NOT EXISTS `media` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `model_type` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `model_id` bigint unsigned NOT NULL,
  `uuid` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `collection_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `mime_type` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `disk` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `conversions_disk` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `size` bigint unsigned NOT NULL,
  `manipulations` json NOT NULL,
  `custom_properties` json NOT NULL,
  `generated_conversions` json NOT NULL,
  `responsive_images` json NOT NULL,
  `order_column` int unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `media_uuid_unique` (`uuid`) USING BTREE,
  KEY `media_model_type_model_id_index` (`model_type`,`model_id`) USING BTREE,
  KEY `media_order_column_index` (`order_column`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'menu_historial_sessiones' => 'CREATE TABLE IF NOT EXISTS `menu_historial_sessiones` (
  `id_historial` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_usuario` bigint unsigned NOT NULL,
  `path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `titulo` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `icon` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `visitas` int unsigned NOT NULL DEFAULT \'0\',
  `ultima_visita` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_historial`) USING BTREE,
  UNIQUE KEY `uq_menu_hist_sess_usuario_path` (`id_usuario`,`path`) USING BTREE,
  KEY `idx_menu_hist_sess_ranking` (`id_usuario`,`visitas`,`ultima_visita`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'password_reset_tokens' => 'CREATE TABLE IF NOT EXISTS `password_reset_tokens` (
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'password_resets' => 'CREATE TABLE IF NOT EXISTS `password_resets` (
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  KEY `password_resets_email_index` (`email`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'refresh_tokens' => 'CREATE TABLE IF NOT EXISTS `refresh_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `token` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `refresh_tokens_token_unique` (`token`) USING BTREE,
  KEY `refresh_tokens_user_id_foreign` (`user_id`) USING BTREE,
  KEY `refresh_tokens_expires_at_index` (`expires_at`) USING BTREE,
  CONSTRAINT `refresh_tokens_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'rs_email_templates' => 'CREATE TABLE IF NOT EXISTS `rs_email_templates` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `config` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',
  'seguridad_auth_2fa_challenge' => 'CREATE TABLE IF NOT EXISTS `seguridad_auth_2fa_challenge` (
  `id_seguridad_auth_2fa_challenge` bigint unsigned NOT NULL AUTO_INCREMENT,
  `challenge_token` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` varchar(24) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'verify\',
  `id_usuario` bigint unsigned NOT NULL,
  `remember` tinyint(1) NOT NULL DEFAULT \'1\',
  `ip` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `expires_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_auth_2fa_challenge`) USING BTREE,
  UNIQUE KEY `seguridad_auth_2fa_challenge_challenge_token_unique` (`challenge_token`) USING BTREE,
  KEY `seguridad_auth_2fa_challenge_id_usuario_expires_at_index` (`id_usuario`,`expires_at`) USING BTREE,
  CONSTRAINT `seguridad_auth_2fa_challenge_id_usuario_foreign` FOREIGN KEY (`id_usuario`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'seguridad_auth_login_log' => 'CREATE TABLE IF NOT EXISTS `seguridad_auth_login_log` (
  `id_seguridad_auth_login_log` bigint unsigned NOT NULL AUTO_INCREMENT,
  `proveedor` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_usuario` bigint unsigned DEFAULT NULL,
  `email` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ip` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `exito` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'N\',
  `mensaje` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_seguridad_auth_login_log`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'seguridad_auth_oauth_sesion' => 'CREATE TABLE IF NOT EXISTS `seguridad_auth_oauth_sesion` (
  `id_seguridad_auth_oauth_sesion` bigint unsigned NOT NULL AUTO_INCREMENT,
  `state` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `code_verifier` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `proveedor` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `exchange_code` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_usuario` bigint unsigned DEFAULT NULL,
  `ip` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `expires_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_auth_oauth_sesion`) USING BTREE,
  UNIQUE KEY `seguridad_auth_oauth_sesion_state_unique` (`state`) USING BTREE,
  UNIQUE KEY `seguridad_auth_oauth_sesion_exchange_code_unique` (`exchange_code`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'seguridad_auth_proveedor' => 'CREATE TABLE IF NOT EXISTS `seguridad_auth_proveedor` (
  `id_seguridad_auth_proveedor` bigint unsigned NOT NULL AUTO_INCREMENT,
  `codigo` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logo_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_habilitado` tinyint(1) NOT NULL DEFAULT \'0\',
  `is_predeterminado` tinyint(1) NOT NULL DEFAULT \'0\',
  `orden` smallint unsigned NOT NULL DEFAULT \'0\',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_auth_proveedor`) USING BTREE,
  UNIQUE KEY `seguridad_auth_proveedor_codigo_unique` (`codigo`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'seguridad_auth_proveedor_config' => 'CREATE TABLE IF NOT EXISTS `seguridad_auth_proveedor_config` (
  `id_seguridad_auth_proveedor_config` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_seguridad_auth_proveedor` bigint unsigned NOT NULL,
  `clave` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `valor` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `etiqueta` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `es_secreto` tinyint(1) NOT NULL DEFAULT \'0\',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_auth_proveedor_config`) USING BTREE,
  UNIQUE KEY `uq_auth_prov_config_clave` (`id_seguridad_auth_proveedor`,`clave`) USING BTREE,
  CONSTRAINT `fk_auth_prov_config_prov` FOREIGN KEY (`id_seguridad_auth_proveedor`) REFERENCES `seguridad_auth_proveedor` (`id_seguridad_auth_proveedor`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'seguridad_menu_objetos_roles' => 'CREATE TABLE IF NOT EXISTS `seguridad_menu_objetos_roles` (
  `id_roles` int NOT NULL,
  `id_menu_objetos` int NOT NULL,
  PRIMARY KEY (`id_roles`,`id_menu_objetos`) USING BTREE,
  KEY `fk_smor_roles` (`id_roles`) USING BTREE,
  KEY `fk_smor_menu_objetos` (`id_menu_objetos`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC',
  'seguridad_modulo_objetos_roles' => 'CREATE TABLE IF NOT EXISTS `seguridad_modulo_objetos_roles` (
  `id_roles` int NOT NULL,
  `id_modulo_objetos` int unsigned NOT NULL,
  PRIMARY KEY (`id_roles`,`id_modulo_objetos`) USING BTREE,
  KEY `fk_smor_roles` (`id_roles`) USING BTREE,
  KEY `fk_smor_modulo_objetos` (`id_modulo_objetos`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC',
  'seguridad_perfil' => 'CREATE TABLE IF NOT EXISTS `seguridad_perfil` (
  `id_perfil` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT \'S\' COMMENT \'Estado del usuario: S = Activo, N = Inactivo\',
  PRIMARY KEY (`id_perfil`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC',
  'seguridad_perfil_users' => 'CREATE TABLE IF NOT EXISTS `seguridad_perfil_users` (
  `id_perfil_users` int NOT NULL AUTO_INCREMENT,
  `id_usuario` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `id_perfil` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_perfil_users`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC',
  'seguridad_roles' => 'CREATE TABLE IF NOT EXISTS `seguridad_roles` (
  `id_roles` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT \'S\' COMMENT \'Estado del usuario: S = Activo, N = Inactivo\',
  `requiere_2fa` tinyint(1) NOT NULL DEFAULT \'0\',
  PRIMARY KEY (`id_roles`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC',
  'seguridad_roles_menu' => 'CREATE TABLE IF NOT EXISTS `seguridad_roles_menu` (
  `id_roles` int DEFAULT NULL,
  `id_menu` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC',
  'seguridad_roles_modulo' => 'CREATE TABLE IF NOT EXISTS `seguridad_roles_modulo` (
  `id_roles` int unsigned NOT NULL,
  `id_modulo` int unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'seguridad_roles_modulo_inactivo' => 'CREATE TABLE IF NOT EXISTS `seguridad_roles_modulo_inactivo` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_roles` bigint unsigned NOT NULL,
  `id_modulo` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `rol_modulo_inactivo_uq` (`id_roles`,`id_modulo`) USING BTREE,
  KEY `seguridad_roles_modulo_inactivo_id_roles_index` (`id_roles`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'seguridad_roles_perfil' => 'CREATE TABLE IF NOT EXISTS `seguridad_roles_perfil` (
  `id_roles_perfil` int NOT NULL AUTO_INCREMENT,
  `id_perfil` int DEFAULT NULL,
  `id_roles` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_roles_perfil`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC',
  'seguridad_roles_sidebar_orden' => 'CREATE TABLE IF NOT EXISTS `seguridad_roles_sidebar_orden` (
  `id_seguridad_roles_sidebar_orden` int unsigned NOT NULL AUTO_INCREMENT,
  `id_roles` int NOT NULL,
  `tipo` char(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_menu` int unsigned DEFAULT NULL,
  `id_modulo` int unsigned DEFAULT NULL,
  `orden` int unsigned NOT NULL DEFAULT \'0\',
  `nombre_sidebar` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `icon_sidebar` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_roles_sidebar_orden`) USING BTREE,
  KEY `idx_roles_sidebar_orden` (`id_roles`,`orden`) USING BTREE,
  KEY `idx_roles_sidebar_menu` (`id_roles`,`tipo`,`id_menu`) USING BTREE,
  KEY `idx_roles_sidebar_modulo` (`id_roles`,`tipo`,`id_modulo`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'seguridad_usuario_2fa' => 'CREATE TABLE IF NOT EXISTS `seguridad_usuario_2fa` (
  `id_seguridad_usuario_2fa` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_usuario` bigint unsigned NOT NULL,
  `secret_cifrado` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `is_habilitado` tinyint(1) NOT NULL DEFAULT \'0\',
  `habilitado_at` timestamp NULL DEFAULT NULL,
  `recovery_codes_hash` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_usuario_2fa`) USING BTREE,
  UNIQUE KEY `seguridad_usuario_2fa_id_usuario_unique` (`id_usuario`) USING BTREE,
  CONSTRAINT `seguridad_usuario_2fa_id_usuario_foreign` FOREIGN KEY (`id_usuario`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'seguridad_usuario_2fa_dispositivo_confiable' => 'CREATE TABLE IF NOT EXISTS `seguridad_usuario_2fa_dispositivo_confiable` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_usuario` bigint unsigned NOT NULL,
  `token_hash` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `ip` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `usr_2fa_disp_conf_user_token_idx` (`id_usuario`,`token_hash`) USING BTREE,
  KEY `usr_2fa_disp_conf_exp_idx` (`expires_at`) USING BTREE,
  CONSTRAINT `seguridad_usuario_2fa_dispositivo_confiable_id_usuario_foreign` FOREIGN KEY (`id_usuario`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'seguridad_usuario_auth_config' => 'CREATE TABLE IF NOT EXISTS `seguridad_usuario_auth_config` (
  `id_seguridad_usuario_auth_config` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_usuario` bigint unsigned NOT NULL,
  `permitir_local` tinyint(1) NOT NULL DEFAULT \'1\',
  `permitir_google` tinyint(1) NOT NULL DEFAULT \'1\',
  `permitir_microsoft` tinyint(1) NOT NULL DEFAULT \'1\',
  `requiere_2fa` tinyint(1) NOT NULL DEFAULT \'0\',
  `permite_2fa_voluntario` tinyint(1) NOT NULL DEFAULT \'1\',
  `metodo_predeterminado` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_usuario_auth_config`) USING BTREE,
  UNIQUE KEY `seguridad_usuario_auth_config_id_usuario_unique` (`id_usuario`) USING BTREE,
  CONSTRAINT `seguridad_usuario_auth_config_id_usuario_foreign` FOREIGN KEY (`id_usuario`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'seguridad_usuario_menu_favorito' => 'CREATE TABLE IF NOT EXISTS `seguridad_usuario_menu_favorito` (
  `id_favorito` int unsigned NOT NULL AUTO_INCREMENT,
  `id_usuario` bigint unsigned NOT NULL,
  `id_roles` int unsigned NOT NULL DEFAULT \'0\',
  `path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_menu` int unsigned DEFAULT NULL,
  `id_modulo` int unsigned DEFAULT NULL,
  `nombre` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `orden` int unsigned NOT NULL DEFAULT \'0\',
  `visitas` int unsigned NOT NULL DEFAULT \'0\',
  `ultima_visita` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_favorito`) USING BTREE,
  UNIQUE KEY `uq_usuario_rol_menu_favorito_path` (`id_usuario`,`id_roles`,`path`) USING BTREE,
  KEY `idx_favorito_usuario_visita` (`id_usuario`,`ultima_visita`) USING BTREE,
  KEY `idx_favorito_usuario_rol` (`id_usuario`,`id_roles`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'seguridad_usuario_oauth' => 'CREATE TABLE IF NOT EXISTS `seguridad_usuario_oauth` (
  `id_seguridad_usuario_oauth` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_usuario` bigint unsigned NOT NULL,
  `proveedor` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `provider_user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_usuario_oauth`) USING BTREE,
  UNIQUE KEY `uq_usuario_oauth_prov` (`proveedor`,`provider_user_id`) USING BTREE,
  KEY `seguridad_usuario_oauth_id_usuario_foreign` (`id_usuario`) USING BTREE,
  CONSTRAINT `seguridad_usuario_oauth_id_usuario_foreign` FOREIGN KEY (`id_usuario`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'sistema_menu' => 'CREATE TABLE IF NOT EXISTS `sistema_menu` (
  `id_menu` int NOT NULL AUTO_INCREMENT,
  `id_modulo` int DEFAULT NULL,
  `id_menu_padre` bigint unsigned DEFAULT NULL,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT \'S\' COMMENT \'Estado del usuario: S = Activo, N = Inactivo\',
  `orden` int unsigned NOT NULL DEFAULT \'0\',
  `orden_sidebar` int unsigned DEFAULT NULL,
  `Icon` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  PRIMARY KEY (`id_menu`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC',
  'sistema_menu_objetos' => 'CREATE TABLE IF NOT EXISTS `sistema_menu_objetos` (
  `id_menu_objetos` int NOT NULL AUTO_INCREMENT,
  `id_menu` int DEFAULT NULL,
  `id_objetos` int DEFAULT NULL,
  `selected` bit(1) DEFAULT NULL,
  `orden` int DEFAULT NULL,
  `estado` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT \'S\' COMMENT \'Estado del usuario: S = Activo, N = Inactivo\',
  PRIMARY KEY (`id_menu_objetos`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC',
  'sistema_modulo' => 'CREATE TABLE IF NOT EXISTS `sistema_modulo` (
  `id_modulo` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT \'S\' COMMENT \'Estado del usuario: S = Activo, N = Inactivo\',
  `Icon` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Nivel` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Orden` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `orden_sidebar` int unsigned DEFAULT NULL,
  `expanded` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_modulo`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC',
  'sistema_modulo_objetos' => 'CREATE TABLE IF NOT EXISTS `sistema_modulo_objetos` (
  `id_modulo_objetos` int unsigned NOT NULL AUTO_INCREMENT,
  `id_modulo` int unsigned NOT NULL,
  `id_objetos` int unsigned NOT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `orden` int NOT NULL DEFAULT \'0\',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_modulo_objetos`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'sistema_objetos' => 'CREATE TABLE IF NOT EXISTS `sistema_objetos` (
  `id_objetos` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_objetos`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC',
  'users' => 'CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_owner` int DEFAULT NULL COMMENT \'Autor quien creo el usuario: d_usuario\',
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `remember_token` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT \'S\' COMMENT \'Estado del usuario: S = Activo, N = Inactivo\',
  `es_administrador_principal` tinyint(1) NOT NULL DEFAULT \'0\',
  `avatar` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `google_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `microsoft_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `two_factor_recovery_codes` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `two_factor_secret` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `profile_photo_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_email_verified` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `users_email_unique` (`email`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'users_verify' => 'CREATE TABLE IF NOT EXISTS `users_verify` (
  `user_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `token` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`user_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'web_contacto_mensaje' => 'CREATE TABLE IF NOT EXISTS `web_contacto_mensaje` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `apellido` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `asunto` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `producto_interes` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_mensaje` date DEFAULT NULL,
  `telefono` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mensaje` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `email_enviado` enum(\'S\',\'N\') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'N\',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `empresa` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tipo_servicio` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `acepto_privacidad` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'N\',
  `origen` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado` enum(\'nuevo\',\'atendido\',\'descartado\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'nuevo\',
  `nota_interna` text COLLATE utf8mb4_unicode_ci,
  `ip` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC',
  'web_convocatoria' => 'CREATE TABLE IF NOT EXISTS `web_convocatoria` (
  `id_convocatoria` bigint unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `titulo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `area` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ciudad` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `modalidad` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `publicado` date DEFAULT NULL,
  `cierre` date DEFAULT NULL,
  `resumen` varchar(400) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `requisitos` json DEFAULT NULL,
  `es_ejemplo` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'N\',
  `orden` int unsigned NOT NULL DEFAULT \'0\',
  `visible` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `Activo` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_convocatoria`),
  UNIQUE KEY `web_convocatoria_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',
  'web_empresa' => 'CREATE TABLE IF NOT EXISTS `web_empresa` (
  `id_empresa` bigint unsigned NOT NULL AUTO_INCREMENT,
  `razon_social` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nombre_comercial` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ruc` varchar(11) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `lema` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logo` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logo_footer` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `favicon` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `correo_comercial` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `correo_rrhh` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `correo_sgi` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `telefono_principal` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `whatsapp` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `whatsapp_mensaje` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `whatsapp_burbuja_titulo` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `whatsapp_burbuja_texto` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `whatsapp_visible` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `horario` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `es_demo` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_empresa`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',
  'web_empresa_red' => 'CREATE TABLE IF NOT EXISTS `web_empresa_red` (
  `id_red` bigint unsigned NOT NULL AUTO_INCREMENT,
  `red` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `orden` int unsigned NOT NULL DEFAULT \'0\',
  `visible` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `Activo` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_red`),
  UNIQUE KEY `web_empresa_red_red_unique` (`red`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',
  'web_empresa_sede' => 'CREATE TABLE IF NOT EXISTS `web_empresa_sede` (
  `id_sede` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` enum(\'oficina\',\'planta\',\'otro\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'oficina\',
  `direccion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ciudad` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `telefono` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `correo` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `horario` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `imagen` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `lat` decimal(10,7) DEFAULT NULL,
  `lng` decimal(10,7) DEFAULT NULL,
  `mapa_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `orden` int unsigned NOT NULL DEFAULT \'0\',
  `visible` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `es_demo` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `Activo` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_sede`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',
  'web_pagina' => 'CREATE TABLE IF NOT EXISTS `web_pagina` (
  `id_pagina` bigint unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ruta` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `en_menu` tinyint(1) NOT NULL DEFAULT \'1\',
  `orden_menu` int unsigned NOT NULL DEFAULT \'0\',
  `titulo_seo` varchar(160) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `descripcion_seo` varchar(320) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `og_imagen` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Activo` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_pagina`),
  UNIQUE KEY `web_pagina_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',
  'web_postulacion' => 'CREATE TABLE IF NOT EXISTS `web_postulacion` (
  `id_postulacion` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_convocatoria` bigint unsigned DEFAULT NULL,
  `puesto` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nombre` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dni` varchar(12) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `correo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ciudad` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `licencia` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `experiencia` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mensaje` text COLLATE utf8mb4_unicode_ci,
  `cv_ruta` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cv_nombre_original` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cv_tamano` int unsigned DEFAULT NULL,
  `acepto_privacidad` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'N\',
  `estado` enum(\'nuevo\',\'revisado\',\'entrevista\',\'descartado\',\'contratado\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'nuevo\',
  `nota_interna` text COLLATE utf8mb4_unicode_ci,
  `email_enviado` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'N\',
  `ip` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_postulacion`),
  KEY `web_postulacion_id_convocatoria_foreign` (`id_convocatoria`),
  KEY `web_postulacion_estado_created_at_index` (`estado`,`created_at`),
  CONSTRAINT `web_postulacion_id_convocatoria_foreign` FOREIGN KEY (`id_convocatoria`) REFERENCES `web_convocatoria` (`id_convocatoria`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',
  'web_seccion' => 'CREATE TABLE IF NOT EXISTS `web_seccion` (
  `id_seccion` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_pagina` bigint unsigned NOT NULL,
  `tipo` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ancla` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nombre_admin` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `orden` int unsigned NOT NULL DEFAULT \'0\',
  `visible` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `contenido` json DEFAULT NULL,
  `contenido_borrador` json DEFAULT NULL,
  `publicado_at` timestamp NULL DEFAULT NULL,
  `Activo` enum(\'S\',\'N\') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'S\',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seccion`),
  KEY `web_seccion_listado_idx` (`id_pagina`,`Activo`,`visible`,`orden`),
  CONSTRAINT `web_seccion_id_pagina_foreign` FOREIGN KEY (`id_pagina`) REFERENCES `web_pagina` (`id_pagina`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',
);

    private const PROCEDIMIENTOS = array (
  'USP_ADMINISTRACION_PERFIL_LISTAR' => 'CREATE PROCEDURE `USP_ADMINISTRACION_PERFIL_LISTAR`(IN `id_usuario_` INT)
BEGIN
			
			
			
	WITH perfil as (
	
				SELECT
				 
						SPU.id_usuario
						,U.name AS nombre_usuario
						,U.email
						,SP.nombre AS nombre_perfil
						,SP.id_perfil
						,SRP.id_roles
						,SM.id_menu
						,SM.IdObjeto AS id_objetos
					 
					 
					FROM users U 
						INNER JOIN seguridad_perfil_users SPU ON U.id=SPU.id_usuario
						INNER JOIN seguridad_perfil SP ON SPU.id_perfil=SP.id_perfil
						INNER JOIN seguridad_roles_perfil SRP ON SPU.id_perfil=SRP.id_perfil

						INNER JOIN seguridad_roles_menu SRM ON SRP.id_roles=SRM.id_roles
						INNER JOIN datatreeview SM ON SRM.id_menu=SM.IdMenu

			WHERE SPU.id_usuario=id_usuario_ AND SM.IdObjeto!=\'\'
					ORDER BY SP.id_perfil ASC
					),
		resultado AS (
	SELECT
			`id_usuario`
			, `nombre_usuario`
			, `email`
			, `nombre_perfil`
			, `id_perfil`
			, `id_roles`
			,CONCAT(\'|\',id_menu,\'_\',GROUP_CONCAT(DISTINCT  id_objetos  ORDER BY id_objetos ASC SEPARATOR \',\'),\'|\') AS permisos
			
			
			
	FROM perfil  
		GROUP BY 
		`id_usuario`
		, `nombre_usuario`
		, `email`
		, `nombre_perfil`
		, `id_perfil`
		, `id_roles`
  ,id_menu
 )
 SELECT
			`id_usuario`
			, `nombre_usuario`
			, `email`
			, `nombre_perfil`
			, `id_perfil`
			, `id_roles`
 
			,GROUP_CONCAT(DISTINCT  permisos  ORDER BY permisos ASC SEPARATOR \'-\') AS menu_objetos
 
 FROM resultado
 
 GROUP BY 
		`id_usuario`
		, `nombre_usuario`
		, `email`
		, `nombre_perfil`
		, `id_perfil`
		, `id_roles`;
				
END',
  'USP_ADMINISTRACION_PERFIL_LISTAR_LOGIN' => 'CREATE PROCEDURE `USP_ADMINISTRACION_PERFIL_LISTAR_LOGIN`(IN `p_id_usuario` INT, IN `p_id_perfil` INT, IN `p_id_roles` INT)
BEGIN
  SELECT
    SPU.id_usuario,
    U.name AS nombre_usuario,
    U.email,
    SP.nombre AS nombre_perfil,
    SP.id_perfil,
    SRP.id_roles,
    (
      SELECT GROUP_CONCAT(DISTINCT CONCAT(\'|\', SRM.id_menu, \'_\', objs.objeto_list) ORDER BY SRM.id_menu SEPARATOR \'-\')
      FROM (
        SELECT SRM2.id_menu,
               GROUP_CONCAT(DISTINCT SMO.id_objetos ORDER BY SMO.id_objetos SEPARATOR \',\') AS objeto_list
        FROM seguridad_roles_perfil SRP2
        INNER JOIN seguridad_roles_menu SRM2 ON SRP2.id_roles = SRM2.id_roles
        INNER JOIN sistema_menu_objetos SMO ON SMO.id_menu = SRM2.id_menu AND (SMO.Activo = \'S\' OR SMO.Activo IS NULL)
        WHERE SRP2.id_perfil = SP.id_perfil
          AND SRP2.id_roles = SRP.id_roles
        GROUP BY SRM2.id_menu
      ) objs
      INNER JOIN seguridad_roles_menu SRM ON SRM.id_menu = objs.id_menu AND SRM.id_roles = SRP.id_roles
    ) AS menu_objetos
  FROM users U
  INNER JOIN seguridad_perfil_users SPU ON U.id = SPU.id_usuario
  INNER JOIN seguridad_perfil SP ON SPU.id_perfil = SP.id_perfil
  LEFT JOIN seguridad_roles_perfil SRP ON SP.id_perfil = SRP.id_perfil
  WHERE SPU.id_usuario = p_id_usuario
    AND (p_id_perfil IS NULL OR SP.id_perfil = p_id_perfil)
    AND (p_id_roles IS NULL OR SRP.id_roles = p_id_roles)
  ORDER BY SP.id_perfil ASC, SRP.id_roles ASC;
END',
  'USP_SEGURIDAD_PERFIL_ASIGNAR' => 'CREATE PROCEDURE `USP_SEGURIDAD_PERFIL_ASIGNAR`(IN `id_usuario_` INT, IN `cadena_id_perfil` TEXT)
BEGIN

 DECLARE count INT Default 0 ;
 DECLARE valor1_ VARCHAR(255);
 
			
 read_loop: LOOP
         SET count	 = count+1;
         SET valor1_ = SPLIT_STR(cadena_id_perfil,"|",count);
				 
         IF valor1_ =\'\' THEN
            LEAVE read_loop;
         END IF;

				 INSERT INTO `seguridad_perfil_users` (`id_usuario`, `id_perfil`, `created_at`) VALUES (id_usuario_,valor1_,NOW());
			 
 END LOOP read_loop;
 
						
END',
  'USP_SEGURIDAD_PERFIL_ELIMINAR_MULTIPLE' => 'CREATE PROCEDURE `USP_SEGURIDAD_PERFIL_ELIMINAR_MULTIPLE`(IN `cadena_id_perfil` TEXT)
BEGIN

 DECLARE count INT Default 0 ;
 DECLARE valor1_ VARCHAR(255);
 
			
 read_loop: LOOP
         SET count	 = count+1;
         SET valor1_ = SPLIT_STR(cadena_id_perfil,"|",count);
				 
         IF valor1_ =\'\' THEN
            LEAVE read_loop;
         END IF;

				 DELETE FROM `seguridad_perfil_users` WHERE id_perfil_users = valor1_;
			 
 END LOOP read_loop;
 
						
END',
  'USP_SEGURIDAD_PERFIL_LISTAR' => 'CREATE PROCEDURE `USP_SEGURIDAD_PERFIL_LISTAR`()
BEGIN
		 
		SELECT 
				ROW_NUMBER() OVER (ORDER BY DM.id_perfil) AS RowIndex
				,DM.id_perfil
				,DM.nombre
				,DM.created_at
				,DM.Activo
		FROM seguridad_perfil DM;
						
END',
  'USP_SEGURIDAD_PERFIL_OBTENER_CHECK' => 'CREATE PROCEDURE `USP_SEGURIDAD_PERFIL_OBTENER_CHECK`(IN `id_usuario_` INT)
BEGIN
		 
		SELECT 
				ROW_NUMBER() OVER (ORDER BY DM.id_perfil) AS RowIndex
				,DM.id_perfil
				,DM.nombre
				,DM.created_at
				,DM.Activo
		FROM seguridad_perfil DM WHERE DM.id_perfil NOT IN ( SELECT  SP.id_perfil FROM seguridad_perfil SP INNER JOIN seguridad_perfil_users SPU ON SP.id_perfil=SPU.id_perfil	WHERE  SPU.id_usuario = id_usuario_);
						
END',
  'USP_SEGURIDAD_PERFIL_OBTENER_ELIMINAR' => 'CREATE PROCEDURE `USP_SEGURIDAD_PERFIL_OBTENER_ELIMINAR`(IN `id_perfil_users_` INT)
BEGIN
		 
		DELETE FROM seguridad_perfil_users WHERE  id_perfil_users = id_perfil_users_;
						
END',
  'USP_SEGURIDAD_PERFIL_OBTENER_LISTA' => 'CREATE PROCEDURE `USP_SEGURIDAD_PERFIL_OBTENER_LISTA`(IN `p_id_usuario` INT)
BEGIN
  SELECT
    SP.id_perfil,
    SP.nombre
  FROM seguridad_perfil_users SPU
  INNER JOIN seguridad_perfil SP ON SPU.id_perfil = SP.id_perfil
  WHERE SPU.id_usuario = p_id_usuario
  ORDER BY SP.nombre ASC;
END',
  'USP_SEGURIDAD_ROLES_ASIGNAR' => 'CREATE PROCEDURE `USP_SEGURIDAD_ROLES_ASIGNAR`(IN `id_perfil_` INT, IN `cadena_id_roles` TEXT)
BEGIN

 DECLARE count INT Default 0 ;
 DECLARE valor1_ VARCHAR(255);
 
			
 read_loop: LOOP
         SET count	 = count+1;
         SET valor1_ = SPLIT_STR(cadena_id_roles,"|",count);
				 
         IF valor1_ =\'\' THEN
            LEAVE read_loop;
         END IF;

				 INSERT INTO `seguridad_roles_perfil` (`id_perfil`, `id_roles`, `created_at`) VALUES (id_perfil_,valor1_,NOW());
			 
 END LOOP read_loop;
 
						
END',
  'USP_SEGURIDAD_ROLES_ASIGNAR_PERMISOS' => 'CREATE PROCEDURE `USP_SEGURIDAD_ROLES_ASIGNAR_PERMISOS`(IN `id_roles_` INT, IN `cadena_id_menu` LONGTEXT)
BEGIN





 DECLARE count INT Default 0 ;
 DECLARE valor1_ VARCHAR(255);
 
 SET SESSION sql_mode = \'NO_ENGINE_SUBSTITUTION\';
 
 DELETE FROM seguridad_roles_menu WHERE id_roles=id_roles_;
 
 read_loop: LOOP
         SET count	 = count+1;
         SET valor1_ = SPLIT_STR(cadena_id_menu,"|",count);
				 
         IF valor1_ =\'\' THEN
            LEAVE read_loop;
         END IF;

				 INSERT INTO `seguridad_roles_menu`(`id_roles`, `id_menu`) VALUES (id_roles_,valor1_);
			 
 END LOOP read_loop;
 
						
END',
  'USP_SEGURIDAD_ROLES_ELIMINAR_MULTIPLE' => 'CREATE PROCEDURE `USP_SEGURIDAD_ROLES_ELIMINAR_MULTIPLE`(IN `cadena_id_roles_perfil` TEXT)
BEGIN

 DECLARE count INT Default 0 ;
 DECLARE valor1_ VARCHAR(255);
 
			
 read_loop: LOOP
         SET count	 = count+1;
         SET valor1_ = SPLIT_STR(cadena_id_roles_perfil,"|",count);
				 
         IF valor1_ =\'\' THEN
            LEAVE read_loop;
         END IF;

				 DELETE FROM `seguridad_roles_perfil` WHERE id_roles_perfil = valor1_;
			 
 END LOOP read_loop;
 
						
END',
  'USP_SEGURIDAD_ROLES_OBTENER_CHECK' => 'CREATE PROCEDURE `USP_SEGURIDAD_ROLES_OBTENER_CHECK`(IN `id_perfil_` INT)
BEGIN
		 
		SELECT 
				ROW_NUMBER() OVER (ORDER BY DM.id_roles) AS RowIndex
				,DM.id_roles
				,DM.nombre
				,DM.created_at
				,DM.Activo
		FROM seguridad_roles DM WHERE DM.id_roles NOT IN ( SELECT  SP.id_roles FROM seguridad_roles_perfil	SP WHERE  SP.id_perfil = id_perfil_);
						
END',
  'USP_SEGURIDAD_ROLES_OBTENER_ELIMINAR' => 'CREATE PROCEDURE `USP_SEGURIDAD_ROLES_OBTENER_ELIMINAR`(IN `id_roles_perfil_` INT)
BEGIN
		 
		DELETE FROM seguridad_roles_perfil WHERE  id_roles_perfil = id_roles_perfil_;
						
END',
  'USP_SEGURIDAD_ROLES_OBTENER_LISTA' => 'CREATE PROCEDURE `USP_SEGURIDAD_ROLES_OBTENER_LISTA`(IN `id_perfil_` INT)
BEGIN
	SELECT
			ROW_NUMBER() OVER (ORDER BY SP.id_roles ) AS RowIndex
		, SP.id_roles
		, SPU.id_roles_perfil
		, SP.nombre
		, SP.created_at
		, SP.Activo

		FROM
		seguridad_roles SP 
		INNER JOIN seguridad_roles_perfil SPU ON SP.id_roles=SPU.id_roles	
		WHERE  SPU.id_perfil = id_perfil_; 
						
END',
);
};
