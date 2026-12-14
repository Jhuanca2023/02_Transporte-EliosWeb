-- La base de datos debe crearse desde el panel de hosting.
-- Seleccione la base creada antes de importar este archivo.

SET @OLD_FOREIGN_KEY_CHECKS = @@FOREIGN_KEY_CHECKS;
SET @OLD_SQL_MODE = @@SQL_MODE;
SET @OLD_UNIQUE_CHECKS = @@UNIQUE_CHECKS;
SET @OLD_CHARACTER_SET_CLIENT = @@CHARACTER_SET_CLIENT;
SET @OLD_CHARACTER_SET_RESULTS = @@CHARACTER_SET_RESULTS;
SET @OLD_COLLATION_CONNECTION = @@COLLATION_CONNECTION;
SET @OLD_SQL_NOTES = @@SQL_NOTES;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `administracion_backups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `administracion_backups` (
  `id_backup` int unsigned NOT NULL AUTO_INCREMENT,
  `nombre_archivo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `ruta` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `tamaño` bigint unsigned DEFAULT NULL,
  `tipo` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'database',
  `id_usuario` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_backup`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `administracion_backups`
--

LOCK TABLES `administracion_backups` WRITE;
/*!40000 ALTER TABLE `administracion_backups` DISABLE KEYS */;
INSERT INTO `administracion_backups` VALUES (8,'backup_2026_10_14_19_28_21.sql','D:\\LucdeSof\\56-rossety-v02\\rossety-backend\\storage\\app/backup/backup_2026_10_14_19_28_21.sql',951701,'database',NULL,'2026-10-15 00:28:24','2026-10-15 00:28:24'),(9,'backup_2026_10_14_19_29_18.sql','D:\\LucdeSof\\56-rossety-v02\\rossety-backend\\storage\\app/backup/backup_2026_10_14_19_29_18.sql',951905,'database',95,'2026-10-15 00:29:20','2026-10-15 00:29:20');
/*!40000 ALTER TABLE `administracion_backups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `administracion_entidad_etiqueta`
--

DROP TABLE IF EXISTS `administracion_entidad_etiqueta`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `administracion_entidad_etiqueta` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_etiqueta` bigint unsigned NOT NULL,
  `id_menu` bigint unsigned DEFAULT NULL,
  `id_modulo` bigint unsigned DEFAULT NULL,
  `id_roles` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=415 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `administracion_entidad_etiqueta`
--

LOCK TABLES `administracion_entidad_etiqueta` WRITE;
/*!40000 ALTER TABLE `administracion_entidad_etiqueta` DISABLE KEYS */;
INSERT INTO `administracion_entidad_etiqueta` VALUES (3,1,15,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(7,16,21,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(11,7,22,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(12,9,56,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(13,20,56,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(15,18,57,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(16,7,59,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(17,1,60,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(18,16,60,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(19,7,60,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(20,47,66,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(26,1,70,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(28,18,70,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(29,1,71,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(38,29,80,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(39,5,80,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(48,7,89,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(49,9,89,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(51,15,90,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(53,18,92,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(54,15,92,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(56,14,93,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(58,12,94,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(63,52,96,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(65,13,97,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(66,43,97,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(67,40,98,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(71,52,99,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(74,6,100,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(75,20,101,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(77,7,101,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(81,5,103,NULL,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(85,18,NULL,5,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(86,12,NULL,5,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(95,43,NULL,17,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(125,47,NULL,37,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(135,9,NULL,42,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(137,13,NULL,42,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(139,20,NULL,44,1,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(143,29,15,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(146,1,20,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(147,20,21,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(148,47,21,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(150,12,22,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(151,52,22,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(155,17,57,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(156,9,57,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(159,7,60,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(160,5,66,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(161,29,66,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(163,19,68,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(164,13,68,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(170,1,71,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(171,20,71,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(176,19,77,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(187,29,87,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(194,15,92,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(198,9,95,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(200,43,96,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(201,15,96,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(202,13,96,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(203,6,97,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(204,5,98,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(205,19,99,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(206,43,99,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(207,19,100,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(208,49,100,NULL,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(216,50,NULL,4,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(217,18,NULL,4,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(223,50,NULL,9,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(229,52,NULL,17,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(266,15,NULL,39,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(268,50,NULL,39,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(272,9,NULL,41,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(276,47,NULL,44,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(279,29,NULL,45,7,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(281,16,15,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(282,29,15,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(286,20,21,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(291,14,57,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(292,13,59,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(293,47,59,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(294,13,60,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(295,5,60,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(297,13,66,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(298,17,68,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(299,40,69,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(300,7,69,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(301,29,69,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(302,49,70,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(306,7,77,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(308,7,78,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(309,49,78,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(310,52,79,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(312,5,79,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(313,13,80,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(316,15,87,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(318,13,87,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(323,16,90,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(324,40,91,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(325,29,91,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(334,6,96,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(339,7,99,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(340,40,99,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(342,6,100,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(343,20,101,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(345,17,101,NULL,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(352,13,NULL,5,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(385,40,NULL,36,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(386,6,NULL,37,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(392,16,NULL,39,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(393,7,NULL,39,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(398,18,NULL,41,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(400,49,NULL,41,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(401,15,NULL,42,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(409,18,NULL,45,22,'2026-05-22 22:46:30','2026-05-22 22:46:30'),(412,14,NULL,46,1,'2026-05-31 15:49:51','2026-05-31 15:49:51'),(413,6,NULL,87,1,'2026-06-09 07:21:01','2026-06-09 07:21:01');
/*!40000 ALTER TABLE `administracion_entidad_etiqueta` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `administracion_etiquetas`
--

DROP TABLE IF EXISTS `administracion_etiquetas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `administracion_etiquetas` (
  `id_etiqueta` bigint unsigned NOT NULL,
  `nombre` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#6366f1',
  `id_roles` bigint unsigned DEFAULT NULL COMMENT 'NULL = recomendada global; valor = etiqueta del rol',
  `es_recomendada` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'N',
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `administracion_etiquetas`
--

LOCK TABLES `administracion_etiquetas` WRITE;
/*!40000 ALTER TABLE `administracion_etiquetas` DISABLE KEYS */;
INSERT INTO `administracion_etiquetas` VALUES (1,'Página web','pagina-web','#2563eb',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(5,'Cotizador','cotizador','#f15a24',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(6,'CMS','cms','#0891b2',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(7,'SEO','seo','#059669',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(9,'Servicios','servicios','#0d9488',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(12,'Contacto','contacto','#0284c7',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(13,'Nosotros','nosotros','#4338ca',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(14,'Clientes','clientes','#16a34a',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(15,'Administración','administracion','#1e40af',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(16,'Seguridad','seguridad','#b91c1c',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(17,'Menús','menus','#6d28d9',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(18,'Roles','roles','#7e22ce',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(19,'Reportes','reportes','#0369a1',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(20,'Estadísticas','estadisticas','#0f766e',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(29,'Formularios','formularios','#64748b',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(40,'Contenido','contenido','#78716c',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(43,'Navegación','navegacion','#3b82f6',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(45,'Sitio público','sitio-publico','#10b981',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(47,'Configuración','configuracion','#57534e',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(49,'Activo','activo','#15803d',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(50,'Inactivo','inactivo','#94a3b8',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(52,'WhatsApp','whatsapp','#25d366',NULL,'S','S','2026-05-22 22:46:29','2026-05-22 22:46:29'),(53,'Sitio web','sitio-web','#0062a0',NULL,'S','S','2026-12-10 22:21:58','2026-12-10 22:21:58'),(54,'Bolsa de trabajo','bolsa-trabajo','#4fae1f',NULL,'S','S','2026-12-10 22:21:58','2026-12-10 22:21:58');
/*!40000 ALTER TABLE `administracion_etiquetas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cms_media_holders`
--

DROP TABLE IF EXISTS `cms_media_holders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cms_media_holders` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `origen` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=252 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cms_media_holders`
--

LOCK TABLES `cms_media_holders` WRITE;
/*!40000 ALTER TABLE `cms_media_holders` DISABLE KEYS */;
INSERT INTO `cms_media_holders` VALUES (1,'producto_principal','2026-10-11 18:59:20','2026-10-11 18:59:20'),(2,'producto_principal','2026-10-11 19:05:54','2026-10-11 19:05:54'),(3,'producto_principal_fotos','2026-10-11 19:16:47','2026-10-11 19:16:47'),(4,'producto_principal','2026-10-11 19:17:01','2026-10-11 19:17:01'),(5,'producto_principal','2026-10-11 19:18:11','2026-10-11 19:18:11'),(6,'producto_principal','2026-10-11 19:19:10','2026-10-11 19:19:10'),(7,'producto_principal','2026-10-11 19:20:15','2026-10-11 19:20:15'),(8,'producto_principal','2026-10-11 19:24:12','2026-10-11 19:24:12'),(9,'producto_principal','2026-10-11 19:26:16','2026-10-11 19:26:16'),(10,'producto_principal','2026-10-11 19:27:24','2026-10-11 19:27:24'),(11,'producto_principal','2026-10-11 19:28:27','2026-10-11 19:28:27'),(12,'producto_principal','2026-10-11 19:29:38','2026-10-11 19:29:38'),(13,'producto_principal_fotos','2026-10-11 19:51:28','2026-10-11 19:51:28'),(14,'producto_principal_fotos','2026-10-11 19:51:33','2026-10-11 19:51:33'),(15,'producto_principal_fotos','2026-10-11 19:52:13','2026-10-11 19:52:13'),(16,'producto_principal_fotos','2026-10-11 19:52:19','2026-10-11 19:52:19'),(17,'nosotros_historia','2026-10-11 20:02:53','2026-10-11 20:02:53'),(18,'nosotros_historia','2026-10-11 20:05:03','2026-10-11 20:05:03'),(19,'footer','2026-10-11 20:06:41','2026-10-11 20:06:41'),(20,'nosotros_historia','2026-10-11 20:07:12','2026-10-11 20:07:12'),(21,'nosotros_historia','2026-10-11 20:14:16','2026-10-11 20:14:16'),(22,'producto_principal','2026-10-11 20:50:23','2026-10-11 20:50:23'),(23,'producto_principal','2026-10-11 20:53:26','2026-10-11 20:53:26'),(24,'producto_principal','2026-10-11 21:06:54','2026-10-11 21:06:54'),(25,'producto_principal','2026-10-11 22:12:31','2026-10-11 22:12:31'),(26,'producto_principal','2026-10-11 22:14:05','2026-10-11 22:14:05'),(27,'producto_principal','2026-10-11 22:19:42','2026-10-11 22:19:42'),(28,'producto_principal','2026-10-11 22:24:50','2026-10-11 22:24:50'),(29,'producto_principal','2026-10-11 22:36:46','2026-10-11 22:36:46'),(30,'producto_principal','2026-10-11 22:40:48','2026-10-11 22:40:48'),(31,'hero','2026-10-11 22:57:08','2026-10-11 22:57:08'),(32,'hero','2026-10-11 22:57:27','2026-10-11 22:57:27'),(33,'hero','2026-10-11 22:57:44','2026-10-11 22:57:44'),(34,'hero','2026-10-11 23:03:09','2026-10-11 23:03:09'),(35,'hero','2026-10-11 23:04:24','2026-10-11 23:04:24'),(36,'categorias','2026-10-11 23:20:01','2026-10-11 23:20:01'),(37,'categorias','2026-10-11 23:21:48','2026-10-11 23:21:48'),(38,'categorias','2026-10-11 23:22:14','2026-10-11 23:22:14'),(39,'categorias','2026-10-11 23:22:40','2026-10-11 23:22:40'),(40,'categorias','2026-10-11 23:29:30','2026-10-11 23:29:30'),(41,'categorias','2026-10-11 23:33:10','2026-10-11 23:33:10'),(42,'testimonios/capturas','2026-10-12 04:01:48','2026-10-12 04:01:48'),(43,'hero','2026-10-12 14:53:04','2026-10-12 14:53:04'),(44,'nosotros_historia','2026-10-12 15:01:51','2026-10-12 15:01:51'),(45,'producto_principal_fotos','2026-10-12 15:12:36','2026-10-12 15:12:36'),(46,'producto_principal','2026-10-12 15:13:02','2026-10-12 15:13:02'),(47,'categorias','2026-10-12 15:53:51','2026-10-12 15:53:51'),(48,'footer','2026-10-12 17:43:04','2026-10-12 17:43:04'),(49,'producto_principal','2026-10-12 19:53:05','2026-10-12 19:53:05'),(50,'producto_principal','2026-10-12 22:21:22','2026-10-12 22:21:22'),(51,'producto_principal','2026-10-12 22:22:00','2026-10-12 22:22:00'),(52,'producto_principal','2026-10-12 22:22:45','2026-10-12 22:22:45'),(53,'producto_principal','2026-10-12 22:23:36','2026-10-12 22:23:36'),(54,'producto_principal','2026-10-12 22:24:16','2026-10-12 22:24:16'),(55,'producto_principal','2026-10-12 22:27:34','2026-10-12 22:27:34'),(56,'producto_principal','2026-10-12 22:28:09','2026-10-12 22:28:09'),(57,'producto_principal','2026-10-12 22:28:45','2026-10-12 22:28:45'),(58,'producto_principal','2026-10-12 22:29:47','2026-10-12 22:29:47'),(59,'producto_principal','2026-10-12 22:30:06','2026-10-12 22:30:06'),(60,'producto_principal','2026-10-12 22:30:35','2026-10-12 22:30:35'),(61,'producto_principal','2026-10-12 22:31:13','2026-10-12 22:31:13'),(62,'producto_principal','2026-10-12 22:31:27','2026-10-12 22:31:27'),(63,'producto_principal','2026-10-12 22:31:42','2026-10-12 22:31:42'),(64,'producto_principal','2026-10-12 22:31:50','2026-10-12 22:31:50'),(65,'producto_principal','2026-10-12 22:32:49','2026-10-12 22:32:49'),(66,'producto_principal','2026-10-12 22:33:02','2026-10-12 22:33:02'),(67,'producto_principal','2026-10-12 22:33:18','2026-10-12 22:33:18'),(68,'producto_principal','2026-10-12 22:33:28','2026-10-12 22:33:28'),(69,'producto_principal','2026-10-12 22:33:59','2026-10-12 22:33:59'),(70,'producto_principal','2026-10-12 22:34:08','2026-10-12 22:34:08'),(71,'producto_principal','2026-10-12 22:35:06','2026-10-12 22:35:06'),(72,'producto_principal','2026-10-12 22:35:24','2026-10-12 22:35:24'),(73,'producto_principal','2026-10-12 22:36:17','2026-10-12 22:36:17'),(74,'producto_principal','2026-10-12 22:36:26','2026-10-12 22:36:26'),(75,'producto_principal','2026-10-12 22:36:51','2026-10-12 22:36:51'),(76,'producto_principal','2026-10-12 22:36:58','2026-10-12 22:36:58'),(77,'producto_principal','2026-10-12 22:37:28','2026-10-12 22:37:28'),(78,'producto_principal','2026-10-12 22:40:19','2026-10-12 22:40:19'),(79,'producto_principal','2026-10-12 22:40:54','2026-10-12 22:40:54'),(80,'producto_principal','2026-10-12 22:51:23','2026-10-12 22:51:23'),(81,'producto_principal','2026-10-12 22:51:52','2026-10-12 22:51:52'),(82,'producto_principal','2026-10-12 22:52:19','2026-10-12 22:52:19'),(83,'producto_principal','2026-10-12 22:52:58','2026-10-12 22:52:58'),(84,'producto_principal','2026-10-12 22:53:42','2026-10-12 22:53:42'),(85,'producto_principal','2026-10-12 22:54:18','2026-10-12 22:54:18'),(86,'producto_principal','2026-10-12 22:54:47','2026-10-12 22:54:47'),(87,'producto_principal','2026-10-12 22:56:42','2026-10-12 22:56:42'),(88,'producto_principal','2026-10-12 23:04:31','2026-10-12 23:04:31'),(89,'producto_principal','2026-10-12 23:05:41','2026-10-12 23:05:41'),(90,'producto_principal','2026-10-12 23:06:08','2026-10-12 23:06:08'),(91,'producto_principal','2026-10-12 23:07:14','2026-10-12 23:07:14'),(92,'producto_principal','2026-10-12 23:07:44','2026-10-12 23:07:44'),(93,'producto_principal','2026-10-12 23:08:20','2026-10-12 23:08:20'),(94,'producto_principal','2026-10-12 23:08:42','2026-10-12 23:08:42'),(95,'producto_principal','2026-10-12 23:09:27','2026-10-12 23:09:27'),(96,'producto_principal','2026-10-12 23:09:49','2026-10-12 23:09:49'),(97,'producto_principal','2026-10-12 23:10:08','2026-10-12 23:10:08'),(98,'producto_principal','2026-10-12 23:11:05','2026-10-12 23:11:05'),(99,'producto_principal','2026-10-12 23:11:52','2026-10-12 23:11:52'),(100,'producto_principal','2026-10-12 23:12:08','2026-10-12 23:12:08'),(101,'producto_principal','2026-10-12 23:13:06','2026-10-12 23:13:06'),(102,'producto_principal','2026-10-12 23:13:32','2026-10-12 23:13:32'),(103,'producto_principal','2026-10-12 23:13:52','2026-10-12 23:13:52'),(104,'producto_principal','2026-10-12 23:14:12','2026-10-12 23:14:12'),(105,'producto_principal','2026-10-12 23:14:44','2026-10-12 23:14:44'),(106,'producto_principal','2026-10-12 23:16:48','2026-10-12 23:16:48'),(107,'producto_principal','2026-10-12 23:17:51','2026-10-12 23:17:51'),(108,'producto_principal','2026-10-12 23:18:43','2026-10-12 23:18:43'),(109,'producto_principal','2026-10-12 23:19:34','2026-10-12 23:19:34'),(110,'producto_principal','2026-10-12 23:20:07','2026-10-12 23:20:07'),(111,'producto_principal','2026-10-12 23:20:34','2026-10-12 23:20:34'),(112,'producto_principal','2026-10-12 23:21:45','2026-10-12 23:21:45'),(113,'producto_principal','2026-10-13 15:45:59','2026-10-13 15:45:59'),(123,'producto_principal_fotos','2026-10-14 00:07:51','2026-10-14 00:07:51'),(124,'producto_principal_fotos','2026-10-14 00:07:54','2026-10-14 00:07:54'),(125,'producto_principal_fotos','2026-10-14 00:07:55','2026-10-14 00:07:55'),(126,'producto_principal_fotos','2026-10-14 00:07:56','2026-10-14 00:07:56'),(127,'producto_principal_fotos','2026-10-14 00:07:57','2026-10-14 00:07:57'),(128,'hero','2026-10-14 00:56:23','2026-10-14 00:56:23'),(129,'hero','2026-10-14 01:07:56','2026-10-14 01:07:56'),(130,'hero','2026-10-14 01:07:57','2026-10-14 01:07:57'),(131,'hero','2026-10-14 01:07:58','2026-10-14 01:07:58'),(132,'categorias','2026-10-14 01:13:42','2026-10-14 01:13:42'),(133,'categorias','2026-10-14 01:13:59','2026-10-14 01:13:59'),(134,'categorias','2026-10-14 01:14:18','2026-10-14 01:14:18'),(135,'categorias','2026-10-14 01:14:30','2026-10-14 01:14:30'),(136,'categorias','2026-10-14 01:14:47','2026-10-14 01:14:47'),(137,'categorias','2026-10-14 01:22:38','2026-10-14 01:22:38'),(138,'categorias','2026-10-14 01:23:20','2026-10-14 01:23:20'),(139,'categorias','2026-10-14 01:24:34','2026-10-14 01:24:34'),(140,'categorias','2026-10-14 01:25:23','2026-10-14 01:25:23'),(141,'hero','2026-10-14 01:28:48','2026-10-14 01:28:48'),(142,'categorias','2026-10-14 01:29:37','2026-10-14 01:29:37'),(143,'producto_principal_fotos','2026-10-14 01:44:20','2026-10-14 01:44:20'),(144,'producto_principal','2026-10-14 01:44:23','2026-10-14 01:44:23'),(145,'producto_principal','2026-10-14 02:14:39','2026-10-14 02:14:39'),(146,'producto_principal','2026-10-14 02:14:52','2026-10-14 02:14:52'),(147,'producto_principal','2026-10-14 02:15:02','2026-10-14 02:15:02'),(148,'producto_principal','2026-10-14 14:44:30','2026-10-14 14:44:30'),(149,'producto_principal','2026-10-14 14:44:44','2026-10-14 14:44:44'),(150,'producto_principal','2026-10-14 14:51:46','2026-10-14 14:51:46'),(151,'producto_principal','2026-10-14 14:55:41','2026-10-14 14:55:41'),(152,'producto_principal','2026-10-14 14:58:50','2026-10-14 14:58:50'),(153,'producto_principal','2026-10-14 14:59:42','2026-10-14 14:59:42'),(154,'producto_principal','2026-10-14 15:04:00','2026-10-14 15:04:00'),(155,'producto_principal','2026-10-14 15:09:00','2026-10-14 15:09:00'),(156,'producto_principal','2026-10-14 15:09:31','2026-10-14 15:09:31'),(157,'producto_principal','2026-10-14 15:10:40','2026-10-14 15:10:40'),(158,'producto_principal','2026-10-14 15:17:28','2026-10-14 15:17:28'),(159,'hero','2026-10-14 15:26:54','2026-10-14 15:26:54'),(160,'hero','2026-10-14 15:26:55','2026-10-14 15:26:55'),(161,'hero','2026-10-14 15:28:23','2026-10-14 15:28:23'),(162,'hero','2026-10-14 15:38:28','2026-10-14 15:38:28'),(163,'hero','2026-10-14 15:38:31','2026-10-14 15:38:31'),(164,'hero','2026-10-14 15:39:02','2026-10-14 15:39:02'),(165,'hero','2026-10-14 15:43:09','2026-10-14 15:43:09'),(166,'hero','2026-10-14 15:46:56','2026-10-14 15:46:56'),(167,'hero','2026-10-14 15:48:35','2026-10-14 15:48:35'),(168,'hero','2026-10-14 15:51:13','2026-10-14 15:51:13'),(169,'hero','2026-10-14 15:53:43','2026-10-14 15:53:43'),(170,'hero','2026-10-14 15:58:16','2026-10-14 15:58:16'),(171,'hero','2026-10-14 16:06:16','2026-10-14 16:06:16'),(172,'hero','2026-10-14 16:09:56','2026-10-14 16:09:56'),(173,'hero','2026-10-14 16:46:01','2026-10-14 16:46:01'),(174,'hero','2026-10-14 16:46:37','2026-10-14 16:46:37'),(175,'hero','2026-10-14 16:48:11','2026-10-14 16:48:11'),(176,'hero','2026-10-14 16:50:03','2026-10-14 16:50:03'),(177,'hero','2026-10-14 16:52:29','2026-10-14 16:52:29'),(178,'nosotros_historia','2026-10-14 16:57:32','2026-10-14 16:57:32'),(179,'producto_principal','2026-10-14 17:57:16','2026-10-14 17:57:16'),(180,'producto_principal','2026-10-14 21:21:33','2026-10-14 21:21:33'),(181,'producto_principal','2026-10-14 21:22:16','2026-10-14 21:22:16'),(182,'producto_principal','2026-10-14 21:24:37','2026-10-14 21:24:37'),(183,'producto_principal','2026-10-14 21:25:09','2026-10-14 21:25:09'),(184,'producto_principal','2026-10-14 21:25:50','2026-10-14 21:25:50'),(185,'producto_principal','2026-10-14 21:26:11','2026-10-14 21:26:11'),(186,'producto_principal','2026-10-14 21:26:34','2026-10-14 21:26:34'),(187,'producto_principal','2026-10-14 21:26:53','2026-10-14 21:26:53'),(188,'producto_principal','2026-10-14 22:09:30','2026-10-14 22:09:30'),(189,'producto_principal','2026-10-14 22:10:47','2026-10-14 22:10:47'),(190,'producto_principal','2026-10-14 22:16:07','2026-10-14 22:16:07'),(191,'producto_principal','2026-10-14 22:24:22','2026-10-14 22:24:22'),(192,'producto_principal','2026-10-14 22:26:01','2026-10-14 22:26:01'),(193,'producto_principal','2026-10-14 22:26:42','2026-10-14 22:26:42'),(194,'producto_principal','2026-10-14 22:30:44','2026-10-14 22:30:44'),(195,'producto_principal','2026-10-14 22:32:24','2026-10-14 22:32:24'),(196,'producto_principal','2026-10-14 22:34:20','2026-10-14 22:34:20'),(197,'producto_principal','2026-10-14 22:35:13','2026-10-14 22:35:13'),(198,'producto_principal','2026-10-14 22:36:45','2026-10-14 22:36:45'),(199,'producto_principal','2026-10-14 22:37:43','2026-10-14 22:37:43'),(200,'producto_principal','2026-10-14 22:45:21','2026-10-14 22:45:21'),(201,'producto_principal','2026-10-14 22:46:57','2026-10-14 22:46:57'),(202,'producto_principal','2026-10-14 22:48:26','2026-10-14 22:48:26'),(203,'producto_principal','2026-10-14 22:49:25','2026-10-14 22:49:25'),(204,'producto_principal','2026-10-14 22:50:03','2026-10-14 22:50:03'),(205,'producto_principal','2026-10-14 22:51:48','2026-10-14 22:51:48'),(206,'producto_principal','2026-10-14 22:52:34','2026-10-14 22:52:34'),(207,'producto_principal','2026-10-14 22:53:14','2026-10-14 22:53:14'),(208,'producto_principal','2026-10-14 22:53:42','2026-10-14 22:53:42'),(209,'producto_principal','2026-10-14 22:55:07','2026-10-14 22:55:07'),(210,'producto_principal','2026-10-14 22:55:45','2026-10-14 22:55:45'),(211,'producto_principal','2026-10-14 23:01:37','2026-10-14 23:01:37'),(212,'producto_principal','2026-10-14 23:05:37','2026-10-14 23:05:37'),(213,'producto_principal','2026-10-14 23:08:21','2026-10-14 23:08:21'),(214,'producto_principal','2026-10-14 23:11:00','2026-10-14 23:11:00'),(215,'producto_principal','2026-10-14 23:14:16','2026-10-14 23:14:16'),(216,'producto_principal','2026-10-14 23:14:41','2026-10-14 23:14:41'),(217,'producto_principal','2026-10-14 23:43:52','2026-10-14 23:43:52'),(218,'producto_principal','2026-10-14 23:44:20','2026-10-14 23:44:20'),(219,'producto_principal','2026-10-14 23:45:35','2026-10-14 23:45:35'),(220,'producto_principal','2026-10-14 23:45:56','2026-10-14 23:45:56'),(221,'producto_principal','2026-10-14 23:46:06','2026-10-14 23:46:06'),(222,'producto_principal','2026-10-14 23:46:23','2026-10-14 23:46:23'),(223,'producto_principal','2026-10-14 23:48:33','2026-10-14 23:48:33'),(224,'producto_principal','2026-10-14 23:48:55','2026-10-14 23:48:55'),(225,'producto_principal','2026-10-14 23:50:21','2026-10-14 23:50:21'),(226,'producto_principal','2026-10-14 23:51:10','2026-10-14 23:51:10'),(227,'producto_principal','2026-10-14 23:51:38','2026-10-14 23:51:38'),(228,'producto_principal','2026-10-14 23:51:58','2026-10-14 23:51:58'),(229,'producto_principal','2026-10-14 23:52:33','2026-10-14 23:52:33'),(230,'producto_principal','2026-10-14 23:54:18','2026-10-14 23:54:18'),(231,'producto_principal','2026-10-14 23:55:21','2026-10-14 23:55:21'),(232,'producto_principal','2026-10-14 23:55:45','2026-10-14 23:55:45'),(233,'producto_principal','2026-10-14 23:58:00','2026-10-14 23:58:00'),(234,'producto_principal','2026-10-14 23:58:37','2026-10-14 23:58:37'),(235,'producto_principal','2026-10-14 23:59:08','2026-10-14 23:59:08'),(236,'producto_principal','2026-10-15 00:00:39','2026-10-15 00:00:39'),(237,'producto_principal','2026-10-15 00:01:29','2026-10-15 00:01:29'),(238,'producto_principal','2026-10-15 00:02:17','2026-10-15 00:02:17'),(239,'producto_principal','2026-10-15 00:05:22','2026-10-15 00:05:22'),(240,'producto_principal','2026-10-15 00:07:20','2026-10-15 00:07:20'),(241,'producto_principal','2026-10-15 00:10:12','2026-10-15 00:10:12'),(242,'producto_principal','2026-10-15 00:11:20','2026-10-15 00:11:20'),(243,'producto_principal','2026-10-15 00:12:48','2026-10-15 00:12:48'),(244,'producto_principal','2026-10-15 00:14:12','2026-10-15 00:14:12'),(245,'producto_principal','2026-10-15 00:15:19','2026-10-15 00:15:19'),(246,'producto_principal','2026-10-15 00:17:49','2026-10-15 00:17:49'),(247,'producto_principal','2026-10-15 00:19:49','2026-10-15 00:19:49'),(248,'producto_principal','2026-10-15 00:20:44','2026-10-15 00:20:44'),(249,'producto_principal','2026-10-15 00:21:35','2026-10-15 00:21:35'),(250,'footer/pagos','2026-10-15 00:37:41','2026-10-15 00:37:41'),(251,'footer/pagos','2026-10-15 00:37:42','2026-10-15 00:37:42');
/*!40000 ALTER TABLE `cms_media_holders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `media`
--

DROP TABLE IF EXISTS `media`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `media` (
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
) ENGINE=InnoDB AUTO_INCREMENT=252 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `media`
--

LOCK TABLES `media` WRITE;
/*!40000 ALTER TABLE `media` DISABLE KEYS */;
INSERT INTO `media` VALUES (3,'App\\Models\\CmsMediaHolder',3,'3c0352d4-f6ee-463d-bcad-4610026061a4','file','03-RAMO + CARTERA','03-ramo-cartera-nwqfjzcz.jpg','image/jpeg','media','media',112759,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 19:16:48','2026-10-11 19:16:49'),(22,'App\\Models\\CmsMediaHolder',22,'61e6a05d-ab6c-4b26-9b68-bd165e7fdf48','file','01-home-Snopy Abeja','01-home-snopy-abeja-dvjlz7fx.jpg','image/jpeg','media','media',28026,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 20:50:23','2026-10-11 20:50:23'),(23,'App\\Models\\CmsMediaHolder',23,'dde559a7-5028-454a-8466-21d9f90bf18e','file','02-home-Snopy Abeja','02-home-snopy-abeja-i6sxls7i.jpg','image/jpeg','media','media',35178,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 20:53:26','2026-10-11 20:53:27'),(24,'App\\Models\\CmsMediaHolder',24,'bbc3d7d1-1230-4aca-bc51-53ab60fb15a6','file','02-home-Snopy Abeja','02-home-snopy-abeja-gt6mfzir.jpg','image/jpeg','media','media',35178,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 21:06:54','2026-10-11 21:06:55'),(25,'App\\Models\\CmsMediaHolder',25,'cc0dea18-37ba-4a31-b8ae-4b5751c3a9ed','file','libro-reclamaciones','libro-reclamaciones-lctfrwca.png','image/png','media','media',14993,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 22:12:32','2026-10-11 22:12:35'),(27,'App\\Models\\CmsMediaHolder',27,'857e1121-3d04-43b0-a44f-76d112cde7ca','file','03-home-Abeja Girasol','03-home-abeja-girasol-q6zh3wq7.jpg','image/jpeg','media','media',39963,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 22:19:42','2026-10-11 22:19:43'),(28,'App\\Models\\CmsMediaHolder',28,'75e74fa9-4816-4dee-99fe-d487f0a7f027','file','04-home-POOH ABEJA','04-home-pooh-abeja-eniskvxk.jpg','image/jpeg','media','media',55715,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 22:24:50','2026-10-11 22:24:50'),(29,'App\\Models\\CmsMediaHolder',29,'55dfeed7-cdae-40bf-8720-0886ca1ef30a','file','05-home-LEONCITO FLOR','05-home-leoncito-flor-2agyv8rt.jpg','image/jpeg','media','media',46817,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 22:36:46','2026-10-11 22:36:47'),(30,'App\\Models\\CmsMediaHolder',30,'8f893933-0649-4460-a828-8541766db840','file','06-home-POLLITO','06-home-pollito-p7kradlh.jpg','image/jpeg','media','media',20553,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 22:40:48','2026-10-11 22:40:48'),(31,'App\\Models\\CmsMediaHolder',31,'2bdf7522-b801-4638-b42b-64773f549baf','file','ro-01','ro-01-qkrn4e2b.png','image/png','media','media',7453004,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 22:57:12','2026-10-11 22:57:14'),(32,'App\\Models\\CmsMediaHolder',32,'903453f6-3bd4-4efe-afb3-6b7396f714af','file','ro-02','ro-02-zjftd3yk.png','image/png','media','media',7340968,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 22:57:30','2026-10-11 22:57:32'),(33,'App\\Models\\CmsMediaHolder',33,'060b5e8e-2153-4cf7-936d-46d035083c76','file','ro-03','ro-03-eepbuzwn.png','image/png','media','media',7263193,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 22:57:49','2026-10-11 22:57:51'),(34,'App\\Models\\CmsMediaHolder',34,'75befc55-3d0f-4428-aa59-44196868691d','file','detalles_rossety_caja_tematica','detalles-rossety-caja-tematica-hblzm5tw.jpg','image/jpeg','media','media',3742781,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 23:03:09','2026-10-11 23:03:11'),(35,'App\\Models\\CmsMediaHolder',35,'caa0dbb0-b86a-46d9-856c-97dee1ee3304','file','detalles_rossety_ramo_rubi_30_rosas','detalles-rossety-ramo-rubi-30-rosas-rbbb3wfe.jpg','image/jpeg','media','media',3427958,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-11 23:04:24','2026-10-11 23:04:27'),(43,'App\\Models\\CmsMediaHolder',43,'29e513d4-9296-44b5-8e93-db519a6e1335','file','Captura de pantalla 2026-10-12 095233','captura-de-pantalla-2026-10-12-095233-7ohymrkj.png','image/png','media','media',578841,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 14:53:05','2026-10-12 14:53:07'),(46,'App\\Models\\CmsMediaHolder',46,'2bb5efcc-71a0-436c-9c85-b604044c8b3d','file','Captura de pantalla 2026-10-12 095233','captura-de-pantalla-2026-10-12-095233-tw5j1fhc.png','image/png','media','media',578841,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 15:13:02','2026-10-12 15:13:02'),(47,'App\\Models\\CmsMediaHolder',47,'7bd81a87-34aa-4acd-9138-f428a1224b8c','file','Captura de pantalla 2026-10-12 095233','captura-de-pantalla-2026-10-12-095233-kcthiaxy.png','image/png','media','media',578841,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 15:53:51','2026-10-12 15:53:52'),(48,'App\\Models\\CmsMediaHolder',48,'3e55151b-fdf0-4305-8af2-2ac767e515bf','file','logo-principal','logo-principal-idwpqc9f.svg','image/svg+xml','media','media',2120246,'[]','[]','[]','[]',1,'2026-10-12 17:43:04','2026-10-12 17:43:04'),(50,'App\\Models\\CmsMediaHolder',50,'309b73a7-bde4-4f60-b278-86b495a9ba7f','file','006','006-7o8o36hf.jpg','image/jpeg','media','media',102994,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:21:23','2026-10-12 22:21:29'),(51,'App\\Models\\CmsMediaHolder',51,'f13d1277-7508-4c65-8f0e-82e0693f6c45','file','025','025-t7mwl6sz.jpg','image/jpeg','media','media',87479,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:22:00','2026-10-12 22:22:01'),(52,'App\\Models\\CmsMediaHolder',52,'14759a21-797d-4773-82aa-70100e4aa5b7','file','022','022-skxfmxas.jpg','image/jpeg','media','media',102898,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:22:45','2026-10-12 22:22:46'),(53,'App\\Models\\CmsMediaHolder',53,'20fe315f-9ebd-4a82-b0c9-d855b422ae8f','file','028','028-e7h5sqw8.jpg','image/jpeg','media','media',114092,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:23:36','2026-10-12 22:23:37'),(54,'App\\Models\\CmsMediaHolder',54,'d6bbd85a-b81f-4c74-b68e-52367bf01b03','file','028','028-ozbaifog.jpg','image/jpeg','media','media',114092,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:24:16','2026-10-12 22:24:16'),(55,'App\\Models\\CmsMediaHolder',55,'2db9dd08-9037-4823-b672-49f7d98d84ab','file','028','028-0zwbx89q.jpg','image/jpeg','media','media',114092,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:27:34','2026-10-12 22:27:34'),(56,'App\\Models\\CmsMediaHolder',56,'87496bf4-b18f-4671-9933-622faf8eec18','file','028','028-ywjdduid.jpg','image/jpeg','media','media',114092,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:28:09','2026-10-12 22:28:10'),(57,'App\\Models\\CmsMediaHolder',57,'2ff548c6-4c72-4ea8-b1c2-1165e782a5fe','file','028','028-ubzazgr8.jpg','image/jpeg','media','media',114092,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:28:45','2026-10-12 22:28:45'),(58,'App\\Models\\CmsMediaHolder',58,'ec9c48f6-b687-4364-a9a7-73a91b39fe67','file','030','030-afwudhzq.jpg','image/jpeg','media','media',262528,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:29:47','2026-10-12 22:29:48'),(60,'App\\Models\\CmsMediaHolder',60,'a3b88fca-e9d0-4696-8985-c2e53b044d02','file','034','034-rheaddph.jpg','image/jpeg','media','media',103788,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:30:35','2026-10-12 22:30:36'),(61,'App\\Models\\CmsMediaHolder',61,'35dc3b83-8cd8-4229-a631-c2516b6e9d92','file','009','009-z55qawtd.jpg','image/jpeg','media','media',168663,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:31:13','2026-10-12 22:31:14'),(62,'App\\Models\\CmsMediaHolder',62,'3b0b5db2-478c-45b1-98e0-c6a9ea46a90f','file','009','009-tybbpzzp.jpg','image/jpeg','media','media',168663,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:31:27','2026-10-12 22:31:28'),(63,'App\\Models\\CmsMediaHolder',63,'3e857045-7408-4307-bbf5-83a626453738','file','009','009-zermu0gs.jpg','image/jpeg','media','media',168663,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:31:42','2026-10-12 22:31:43'),(64,'App\\Models\\CmsMediaHolder',64,'11b6d971-296f-4cab-b3e1-7953f4e2b5a2','file','009','009-h1ikjsc5.jpg','image/jpeg','media','media',168663,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:31:51','2026-10-12 22:31:51'),(66,'App\\Models\\CmsMediaHolder',66,'5f2db71b-6b95-405e-860a-e81e7abd2644','file','015','015-vmintr9y.jpg','image/jpeg','media','media',156432,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:33:03','2026-10-12 22:33:03'),(67,'App\\Models\\CmsMediaHolder',67,'cfe38433-b101-4c73-9802-82a044510f8e','file','015','015-5hdn3iio.jpg','image/jpeg','media','media',156432,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:33:18','2026-10-12 22:33:19'),(68,'App\\Models\\CmsMediaHolder',68,'aad31efe-d635-4422-9090-e1862af15255','file','015','015-qlnmw3v3.jpg','image/jpeg','media','media',156432,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:33:28','2026-10-12 22:33:28'),(69,'App\\Models\\CmsMediaHolder',69,'efcd14db-7a93-45d6-92bf-8294ee4c9067','file','012','012-rd78tzzm.jpg','image/jpeg','media','media',138498,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:33:59','2026-10-12 22:33:59'),(70,'App\\Models\\CmsMediaHolder',70,'3f2f9405-d954-47f0-830d-2498cc1850f5','file','012','012-2vfj7jca.jpg','image/jpeg','media','media',138498,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:34:08','2026-10-12 22:34:08'),(71,'App\\Models\\CmsMediaHolder',71,'6ae3c435-5a73-4ff5-960b-958c96f0d59b','file','004','004-qzwzxc9m.jpg','image/jpeg','media','media',152253,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:35:06','2026-10-12 22:35:06'),(72,'App\\Models\\CmsMediaHolder',72,'8fbe9ac5-f6a4-4e4b-b7af-0dc2a0424aac','file','004','004-a9zzpyyb.jpg','image/jpeg','media','media',152253,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:35:25','2026-10-12 22:35:25'),(73,'App\\Models\\CmsMediaHolder',73,'b449f1cd-05bb-400f-a0fd-e2d0be29bcac','file','011','011-xevjxxri.jpg','image/jpeg','media','media',96237,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:36:17','2026-10-12 22:36:18'),(74,'App\\Models\\CmsMediaHolder',74,'076890ac-2174-4fcf-9343-82c914f5af54','file','011','011-nodcfcag.jpg','image/jpeg','media','media',96237,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:36:26','2026-10-12 22:36:27'),(75,'App\\Models\\CmsMediaHolder',75,'ccbe0ebf-dd47-4ede-b346-35780d84e8ea','file','010','010-azeuwlpv.jpg','image/jpeg','media','media',108923,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:36:51','2026-10-12 22:36:52'),(76,'App\\Models\\CmsMediaHolder',76,'bcb3c87a-d4aa-4c7e-956b-8da7a6c7769c','file','010','010-hraecjcf.jpg','image/jpeg','media','media',108923,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:36:58','2026-10-12 22:36:59'),(77,'App\\Models\\CmsMediaHolder',77,'e0dbfb99-2c4d-4594-962a-0ec79979a248','file','005','005-highjupl.jpg','image/jpeg','media','media',145922,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:37:28','2026-10-12 22:37:29'),(78,'App\\Models\\CmsMediaHolder',78,'5fcc28b7-1820-4912-9bef-89934dbd83aa','file','112','112-cyuldumi.jpg','image/jpeg','media','media',67150,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:40:19','2026-10-12 22:40:20'),(79,'App\\Models\\CmsMediaHolder',79,'a2814d46-be52-45a7-997f-0dee84ed8966','file','111','111-xuu5nb7r.jpg','image/jpeg','media','media',101175,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:40:54','2026-10-12 22:40:54'),(82,'App\\Models\\CmsMediaHolder',82,'6e344d76-a19e-463f-9366-040fc4b16ddf','file','116','116-ic6jvpd0.jpg','image/jpeg','media','media',155232,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:52:19','2026-10-12 22:52:20'),(83,'App\\Models\\CmsMediaHolder',83,'16e359eb-392a-4d4e-b42c-6268737a3ca3','file','115','115-atcm3wzl.jpg','image/jpeg','media','media',151264,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:52:58','2026-10-12 22:52:59'),(84,'App\\Models\\CmsMediaHolder',84,'ecb506a0-9559-4514-acb0-96f4f2e719f5','file','013','013-xregsyjq.jpg','image/jpeg','media','media',64384,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:53:42','2026-10-12 22:53:42'),(85,'App\\Models\\CmsMediaHolder',85,'be4a0c7c-9a67-4ff1-a071-2446f372708e','file','079','079-gwnwvy5r.jpg','image/jpeg','media','media',96636,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:54:18','2026-10-12 22:54:18'),(86,'App\\Models\\CmsMediaHolder',86,'ae26c3c2-1c65-4266-8454-f023ce831d24','file','082','082-mm4hvbaj.jpg','image/jpeg','media','media',76536,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:54:47','2026-10-12 22:54:48'),(87,'App\\Models\\CmsMediaHolder',87,'1196b2ee-2576-4564-96f8-cc7da1783776','file','016','016-0ta6o1gg.jpg','image/jpeg','media','media',92040,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 22:56:42','2026-10-12 22:56:43'),(88,'App\\Models\\CmsMediaHolder',88,'9b65b5f7-5432-4c74-8a82-ff0cd52dc01d','file','078','078-niroatws.jpg','image/jpeg','media','media',98557,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:04:31','2026-10-12 23:04:31'),(89,'App\\Models\\CmsMediaHolder',89,'3e292177-711a-47b9-9268-7bbd40a1e293','file','118','118-ezips6bo.jpg','image/jpeg','media','media',182191,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:05:41','2026-10-12 23:05:42'),(90,'App\\Models\\CmsMediaHolder',90,'cfa2836e-7964-46c3-9e29-402167106368','file','074','074-pfyci7gj.jpg','image/jpeg','media','media',97440,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:06:08','2026-10-12 23:06:08'),(91,'App\\Models\\CmsMediaHolder',91,'0b2b9d69-c9d8-4b52-b8b0-ae0fd0459627','file','075','075-fjfvurw8.jpg','image/jpeg','media','media',108423,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:07:14','2026-10-12 23:07:15'),(93,'App\\Models\\CmsMediaHolder',93,'efef09fa-1786-419a-9d83-c2a168d7b23a','file','072','072-jdrdhn5n.jpg','image/jpeg','media','media',54289,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:08:20','2026-10-12 23:08:20'),(94,'App\\Models\\CmsMediaHolder',94,'a26dbbca-3d7c-4911-9bc9-f74cf860ea5d','file','080','080-nyixldpn.jpg','image/jpeg','media','media',97353,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:08:42','2026-10-12 23:08:43'),(95,'App\\Models\\CmsMediaHolder',95,'fcf0c522-7f9f-44ef-99ea-7cb89e6e840d','file','115','115-0x6oordp.jpg','image/jpeg','media','media',151264,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:09:27','2026-10-12 23:09:27'),(96,'App\\Models\\CmsMediaHolder',96,'247301af-5ebf-4498-90d9-22a0495027d9','file','018','018-kmaga7s6.jpg','image/jpeg','media','media',108403,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:09:49','2026-10-12 23:09:49'),(97,'App\\Models\\CmsMediaHolder',97,'473d4dfb-5a92-4e39-b2fd-847174ad8130','file','019','019-4nbnwag8.jpg','image/jpeg','media','media',86449,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:10:08','2026-10-12 23:10:08'),(98,'App\\Models\\CmsMediaHolder',98,'2ae4b782-2f0f-4888-ac4e-caf5fabb04a2','file','021','021-xpi7qdvo.jpg','image/jpeg','media','media',62285,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:11:05','2026-10-12 23:11:06'),(99,'App\\Models\\CmsMediaHolder',99,'5e2ec8ea-3693-43c1-ba0a-755a8306730b','file','073','073-mehxksg5.jpg','image/jpeg','media','media',95691,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:11:52','2026-10-12 23:11:53'),(100,'App\\Models\\CmsMediaHolder',100,'7d136d4b-2ead-4aa0-962e-5deeab750b46','file','024','024-3cpmebkq.jpg','image/jpeg','media','media',84719,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:12:08','2026-10-12 23:12:09'),(102,'App\\Models\\CmsMediaHolder',102,'e9083bdf-b486-456f-a7e5-534ce540bb78','file','027','027-c0wyslii.jpg','image/jpeg','media','media',67160,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:13:32','2026-10-12 23:13:33'),(103,'App\\Models\\CmsMediaHolder',103,'aa3e8a41-bf25-4496-ac68-a96b56d45b85','file','050','050-yeqck3dn.jpg','image/jpeg','media','media',63673,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:13:53','2026-10-12 23:13:53'),(104,'App\\Models\\CmsMediaHolder',104,'942a6cd5-8425-41aa-b8b1-9aa0d5dfc3fd','file','051','051-bie5hvsi.jpg','image/jpeg','media','media',58343,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:14:12','2026-10-12 23:14:12'),(105,'App\\Models\\CmsMediaHolder',105,'5a167c7b-0456-47ab-8fc3-a1d8a6f27ee9','file','044','044-bch28lkt.jpg','image/jpeg','media','media',43759,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:14:44','2026-10-12 23:14:45'),(106,'App\\Models\\CmsMediaHolder',106,'fcbb612a-f627-4b97-80db-4b611f8def30','file','126','126-fmnlwgyj.png','image/png','media','media',462428,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:16:48','2026-10-12 23:16:49'),(107,'App\\Models\\CmsMediaHolder',107,'c153ea71-2922-4fcd-b4c5-b2faff4c67d4','file','127','127-fgh3qitw.png','image/png','media','media',397654,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:17:51','2026-10-12 23:17:52'),(108,'App\\Models\\CmsMediaHolder',108,'8c9bd2b7-cc3c-4d07-96bd-3d592a422351','file','099','099-l8zexjbu.jpg','image/jpeg','media','media',75445,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:18:43','2026-10-12 23:18:44'),(109,'App\\Models\\CmsMediaHolder',109,'e10d2443-adc0-409d-b44f-a1376aadc322','file','097','097-7c86e2ic.jpg','image/jpeg','media','media',83203,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:19:34','2026-10-12 23:19:34'),(110,'App\\Models\\CmsMediaHolder',110,'9c3186b3-ea50-4470-a1a2-ba46287e27ea','file','104','104-fc8rqjef.jpg','image/jpeg','media','media',59447,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:20:07','2026-10-12 23:20:08'),(111,'App\\Models\\CmsMediaHolder',111,'51018634-99e0-4a36-bdfc-2b2fb5bddb5c','file','101','101-kivv4itv.jpg','image/jpeg','media','media',108614,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:20:34','2026-10-12 23:20:35'),(112,'App\\Models\\CmsMediaHolder',112,'ac91de40-900a-47f5-b3b9-e4a564397e95','file','128','128-i3sczb5n.png','image/png','media','media',102502,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-12 23:21:45','2026-10-12 23:21:46'),(113,'App\\Models\\CmsMediaHolder',113,'bb673365-9320-4e01-8799-a70875bab7d0','file','Captura de pantalla 2026-10-13 101755','captura-de-pantalla-2026-10-13-101755-n0ro0hgl.png','image/png','media','media',70901,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-13 15:45:59','2026-10-13 15:46:00'),(123,'App\\Models\\CmsMediaHolder',123,'4494c547-2d44-44af-a53c-5eac4e961d24','file','128','128-qqjguhqz.png','image/png','media','media',102502,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 00:07:52','2026-10-14 00:07:53'),(124,'App\\Models\\CmsMediaHolder',124,'48126c70-910f-4e6a-a35d-a8696006fa49','file','128','128-wk1uri9m.png','image/png','media','media',102502,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 00:07:54','2026-10-14 00:07:54'),(125,'App\\Models\\CmsMediaHolder',125,'7ca11493-a4ed-4c5f-9b83-6df37b2d6804','file','128','128-siiukcxj.png','image/png','media','media',102502,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 00:07:55','2026-10-14 00:07:55'),(126,'App\\Models\\CmsMediaHolder',126,'fda8f9cd-e657-48bd-ab1a-73bc0cf8cfa5','file','128','128-winq7ifg.png','image/png','media','media',102502,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 00:07:56','2026-10-14 00:07:57'),(127,'App\\Models\\CmsMediaHolder',127,'3ec1fd4d-0187-41f3-aa77-4aab06bf423b','file','128','128-jntwxcur.png','image/png','media','media',102502,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 00:07:57','2026-10-14 00:07:58'),(128,'App\\Models\\CmsMediaHolder',128,'37696413-36a8-4f11-8cfb-dfb9855c863d','file','216','216-7ldc3wab.jpg','image/jpeg','media','media',2760144,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 00:56:23','2026-10-14 00:56:24'),(129,'App\\Models\\CmsMediaHolder',129,'123f77c8-6e03-4525-bb02-cd7f3a9af75f','file','48-portada-temporada-de-flores-amarillas','48-portada-temporada-de-flores-amarillas-kdtfmp1q.webp','image/webp','media','media',153430,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 01:07:56','2026-10-14 01:07:57'),(130,'App\\Models\\CmsMediaHolder',130,'345e8193-3264-4665-9d91-c2c1ebdeb0c1','file','41-portada-hot-wheels-y-motos','41-portada-hot-wheels-y-motos-eurhcusr.webp','image/webp','media','media',172102,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 01:07:57','2026-10-14 01:07:58'),(131,'App\\Models\\CmsMediaHolder',131,'254d254a-a7bb-4a61-9662-afa3470fb25e','file','35-portada-catalogo-de-accesorios','35-portada-catalogo-de-accesorios-cettbvhb.webp','image/webp','media','media',94340,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 01:07:58','2026-10-14 01:07:59'),(132,'App\\Models\\CmsMediaHolder',132,'72fcbe63-2054-43b9-9e2e-3ed24d16eb35','file','27-portada-catalogo-de-cajas','27-portada-catalogo-de-cajas-s5ckshvk.webp','image/webp','media','media',90066,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 01:13:42','2026-10-14 01:13:42'),(133,'App\\Models\\CmsMediaHolder',133,'4b598b70-bb9b-4572-a7e2-428ab34b8c84','file','10-portada-catalogo-de-peluches','10-portada-catalogo-de-peluches-tongoydc.webp','image/webp','media','media',115282,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 01:13:59','2026-10-14 01:13:59'),(134,'App\\Models\\CmsMediaHolder',134,'aba6db57-f259-48ee-b242-5209f54e26ef','file','01-portada-catalogo-2026','01-portada-catalogo-2026-mubnhhgh.webp','image/webp','media','media',98290,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 01:14:18','2026-10-14 01:14:18'),(135,'App\\Models\\CmsMediaHolder',135,'20193f67-3d1c-460d-9197-d9a8c031cdb8','file','35-portada-catalogo-de-accesorios','35-portada-catalogo-de-accesorios-eagmgavt.webp','image/webp','media','media',94340,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 01:14:30','2026-10-14 01:14:31'),(137,'App\\Models\\CmsMediaHolder',137,'c1056dbb-3419-4fd5-93dc-8ccca2c76a04','file','031','031-lbx94k14.jpg','image/jpeg','media','media',106261,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 01:22:38','2026-10-14 01:22:38'),(138,'App\\Models\\CmsMediaHolder',138,'ea0c862d-497f-4bf9-9ee5-49fa165f071b','file','214','214-wchbqiek.png','image/png','media','media',444441,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 01:23:20','2026-10-14 01:23:20'),(141,'App\\Models\\CmsMediaHolder',141,'2faa6d4b-043e-4c25-bfff-170ce22e2812','file','012','012-w9mlk4ix.jpg','image/jpeg','media','media',138498,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 01:28:48','2026-10-14 01:28:49'),(142,'App\\Models\\CmsMediaHolder',142,'e8171460-53fb-4689-9e4d-142467b85d72','file','41-portada-hot-wheels-y-motos','41-portada-hot-wheels-y-motos-er0dbjwe.webp','image/webp','media','media',172102,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 01:29:37','2026-10-14 01:29:38'),(143,'App\\Models\\CmsMediaHolder',143,'18f097cd-4fae-49ee-a9d7-7c800fd732c6','file','nosotros','nosotros-xzuiqgb7.png','image/png','media','media',265493,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 01:44:20','2026-10-14 01:44:21'),(144,'App\\Models\\CmsMediaHolder',144,'37fcd0df-189f-44ff-9313-63e83e684118','file','nosotros3','nosotros3-6hemykxr.png','image/png','media','media',639594,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 01:44:23','2026-10-14 01:44:25'),(145,'App\\Models\\CmsMediaHolder',145,'f35b4ed0-c47b-4c05-b8df-c976ccf3dccf','file','033','033-ds2gzyk1.jpg','image/jpeg','media','media',146436,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 02:14:39','2026-10-14 02:14:39'),(146,'App\\Models\\CmsMediaHolder',146,'562a3bde-41ea-4cc5-8ed2-7ad6d3f5c220','file','033','033-2gdjlosj.jpg','image/jpeg','media','media',146436,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 02:14:52','2026-10-14 02:14:53'),(147,'App\\Models\\CmsMediaHolder',147,'7d185609-0c29-4da3-9459-b799d91738cf','file','033','033-c2twir7s.jpg','image/jpeg','media','media',146436,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 02:15:02','2026-10-14 02:15:02'),(148,'App\\Models\\CmsMediaHolder',148,'1f0c36e3-1e28-4d30-b712-fe9c36779dd1','file','216','216-44sysazj.png','image/png','media','media',299031,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 14:44:30','2026-10-14 14:44:31'),(149,'App\\Models\\CmsMediaHolder',149,'3277b164-b6c6-4be2-8560-8faf12e3e99e','file','058','058-x0wmojgf.jpg','image/jpeg','media','media',132592,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 14:44:44','2026-10-14 14:44:44'),(150,'App\\Models\\CmsMediaHolder',150,'c8fde143-cc37-421d-a9c1-3a57f2efddd4','file','217','217-dzuxqtmz.png','image/png','media','media',285004,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 14:51:46','2026-10-14 14:51:47'),(151,'App\\Models\\CmsMediaHolder',151,'60910755-90b5-46c6-be3c-632de95c907d','file','218','218-qzb8gisn.png','image/png','media','media',346350,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 14:55:41','2026-10-14 14:55:41'),(152,'App\\Models\\CmsMediaHolder',152,'5d49f6a6-29fc-4859-8145-4c94b1358100','file','107','107-5tfezwj8.jpg','image/jpeg','media','media',81094,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 14:58:50','2026-10-14 14:58:51'),(153,'App\\Models\\CmsMediaHolder',153,'2d1e8f70-15ab-4e71-82fa-af4d4ad5b74c','file','195','195-opbwoszt.png','image/png','media','media',302695,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 14:59:43','2026-10-14 14:59:43'),(154,'App\\Models\\CmsMediaHolder',154,'b9ad1ed2-82f5-485d-987f-c3b524db7444','file','219','219-mcolj1gh.png','image/png','media','media',80766,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:04:00','2026-10-14 15:04:00'),(155,'App\\Models\\CmsMediaHolder',155,'cce6f6d0-2dcd-46d9-8ff6-c22a928150bb','file','137','137-xpe8tvql.png','image/png','media','media',202379,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:09:00','2026-10-14 15:09:00'),(156,'App\\Models\\CmsMediaHolder',156,'3af33444-0b4e-4e0e-8a60-0946a739c883','file','026','026-yt9lssrh.jpg','image/jpeg','media','media',75837,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:09:31','2026-10-14 15:09:32'),(157,'App\\Models\\CmsMediaHolder',157,'4a7487f7-d342-44c8-8bd3-a54a5aae8166','file','135','135-rkyzwaft.png','image/png','media','media',218229,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:10:40','2026-10-14 15:10:41'),(158,'App\\Models\\CmsMediaHolder',158,'8e103ff8-5bcf-465b-b63f-4dee96528772','file','001','001-oclwoobt.jpg','image/jpeg','media','media',184523,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:17:28','2026-10-14 15:17:29'),(159,'App\\Models\\CmsMediaHolder',159,'df05925e-5738-49b3-bfd7-d505666844a1','file','029','029-9gyu39xt.jpg','image/jpeg','media','media',106530,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:26:54','2026-10-14 15:26:55'),(160,'App\\Models\\CmsMediaHolder',160,'451a2d7d-8354-47f7-a3fa-d7d364b82863','file','088','088-llp5aj8n.jpg','image/jpeg','media','media',111444,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:26:55','2026-10-14 15:26:56'),(161,'App\\Models\\CmsMediaHolder',161,'7de496cb-1f94-46b3-9a02-a970dedbe20a','file','Captura de pantalla 2026-10-14 102758','captura-de-pantalla-2026-10-14-102758-hvs5xjph.png','image/png','media','media',578595,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:28:24','2026-10-14 15:28:24'),(162,'App\\Models\\CmsMediaHolder',162,'2712516b-6763-4506-ac41-3e352ccc118a','file','Captura de pantalla 2026-10-14 103737','captura-de-pantalla-2026-10-14-103737-hpfizhgv.png','image/png','media','media',441892,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:38:29','2026-10-14 15:38:30'),(163,'App\\Models\\CmsMediaHolder',163,'62dcf956-051d-48b5-b30d-72f7a1191db8','file','Captura de pantalla 2026-10-14 103112','captura-de-pantalla-2026-10-14-103112-06hivv6j.png','image/png','media','media',388935,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:38:32','2026-10-14 15:38:32'),(164,'App\\Models\\CmsMediaHolder',164,'b9eab529-d762-4508-9d00-b41f32e9ca86','file','Captura de pantalla 2026-10-12 095233','captura-de-pantalla-2026-10-12-095233-2llvqn0t.png','image/png','media','media',578841,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:39:02','2026-10-14 15:39:02'),(165,'App\\Models\\CmsMediaHolder',165,'246591cb-172f-4db5-bc97-cc069f9a54e2','file','Captura de pantalla 2026-10-14 104251','captura-de-pantalla-2026-10-14-104251-ezty1l3r.png','image/png','media','media',363942,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:43:09','2026-10-14 15:43:09'),(166,'App\\Models\\CmsMediaHolder',166,'dc7fa4d9-5daa-4f0f-a201-fc1653694ec2','file','Captura de pantalla 2026-10-14 104640','captura-de-pantalla-2026-10-14-104640-lrfmydup.png','image/png','media','media',230071,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:46:56','2026-10-14 15:46:56'),(167,'App\\Models\\CmsMediaHolder',167,'380953b0-9195-4a6e-aed9-c9fd70122b9a','file','Captura de pantalla 2026-10-14 104805','captura-de-pantalla-2026-10-14-104805-qitphdqi.png','image/png','media','media',262034,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:48:36','2026-10-14 15:48:36'),(168,'App\\Models\\CmsMediaHolder',168,'6fea568a-24d2-4382-b581-7b1532e09cac','file','Captura de pantalla 2026-10-14 105040','captura-de-pantalla-2026-10-14-105040-hgojwrni.png','image/png','media','media',421529,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:51:13','2026-10-14 15:51:13'),(169,'App\\Models\\CmsMediaHolder',169,'0f99f226-b584-464f-94b3-7a8d7d46a268','file','Captura de pantalla 2026-10-14 105332','captura-de-pantalla-2026-10-14-105332-s7zaxvqm.png','image/png','media','media',559530,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:53:43','2026-10-14 15:53:43'),(170,'App\\Models\\CmsMediaHolder',170,'fa410c67-d7e5-409a-abd6-53934ef27a97','file','Captura de pantalla 2026-10-14 105751','captura-de-pantalla-2026-10-14-105751-ydkyaddx.png','image/png','media','media',252544,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 15:58:16','2026-10-14 15:58:16'),(171,'App\\Models\\CmsMediaHolder',171,'af0ab319-2c0e-4e81-a616-a16530e5ba26','file','Captura de pantalla 2026-10-14 110605','captura-de-pantalla-2026-10-14-110605-lebntr2b.png','image/png','media','media',471444,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 16:06:16','2026-10-14 16:06:17'),(172,'App\\Models\\CmsMediaHolder',172,'b9bc4b47-f536-4864-9af7-34770164893a','file','Captura de pantalla 2026-10-14 110943','captura-de-pantalla-2026-10-14-110943-qwotuw4h.png','image/png','media','media',530833,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 16:09:56','2026-10-14 16:09:57'),(173,'App\\Models\\CmsMediaHolder',173,'81f3af53-95b6-4d84-a49a-f2ea4473d4df','file','Captura de pantalla 2026-10-14 114545','captura-de-pantalla-2026-10-14-114545-fsxjeitv.png','image/png','media','media',313817,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 16:46:01','2026-10-14 16:46:02'),(174,'App\\Models\\CmsMediaHolder',174,'1fa12a50-7c60-400f-a817-c4d0974a474f','file','Captura de pantalla 2026-10-14 114625','captura-de-pantalla-2026-10-14-114625-qt17li0e.png','image/png','media','media',451599,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 16:46:37','2026-10-14 16:46:38'),(175,'App\\Models\\CmsMediaHolder',175,'a7f443ac-7221-487b-814a-23f84527f9c3','file','Captura de pantalla 2026-10-14 114758','captura-de-pantalla-2026-10-14-114758-ik9arhsk.png','image/png','media','media',298719,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 16:48:11','2026-10-14 16:48:11'),(176,'App\\Models\\CmsMediaHolder',176,'e6a9f429-901e-4ffa-8756-0e5b41361625','file','Captura de pantalla 2026-10-14 114947','captura-de-pantalla-2026-10-14-114947-hlyknawv.png','image/png','media','media',182573,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 16:50:03','2026-10-14 16:50:03'),(177,'App\\Models\\CmsMediaHolder',177,'1c8351e2-164f-40cb-96a1-a6ab87b14338','file','Captura de pantalla 2026-10-14 115214','captura-de-pantalla-2026-10-14-115214-l1sclqlf.png','image/png','media','media',374912,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 16:52:29','2026-10-14 16:52:29'),(178,'App\\Models\\CmsMediaHolder',178,'c8a49129-b709-4f3e-9aba-8a717c3018c9','file','Gemini_Generated_Image_v8q7psv8q7psv8q7','gemini-generated-image-v8q7psv8q7psv8q7-t6atzjaq.jpg','image/jpeg','media','media',3032668,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 16:57:32','2026-10-14 16:57:33'),(179,'App\\Models\\CmsMediaHolder',179,'99426119-5d2f-4eae-b781-6c81fae77186','file','Captura de pantalla 2026-10-14 114758','captura-de-pantalla-2026-10-14-114758-0eei4v1k.png','image/png','media','media',298719,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 17:57:16','2026-10-14 17:57:16'),(180,'App\\Models\\CmsMediaHolder',180,'13316849-d84b-4e3c-a490-da0f26f3f0fc','file','109','109-zntrxka3.jpg','image/jpeg','media','media',129613,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 21:21:33','2026-10-14 21:21:35'),(181,'App\\Models\\CmsMediaHolder',181,'09d9fa43-ae63-46e4-a627-299cb470ea1f','file','082','082-fvnkrm4e.jpg','image/jpeg','media','media',76536,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 21:22:17','2026-10-14 21:22:17'),(182,'App\\Models\\CmsMediaHolder',182,'2759b209-b93b-4c0c-af8b-050e18a6d5e6','file','220','220-spqim8ix.png','image/png','media','media',294978,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 21:24:37','2026-10-14 21:24:37'),(183,'App\\Models\\CmsMediaHolder',183,'c951e9da-33e3-42b9-8159-542a3890a8f1','file','024','024-lzjt6yfy.jpg','image/jpeg','media','media',84719,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 21:25:09','2026-10-14 21:25:09'),(184,'App\\Models\\CmsMediaHolder',184,'3c4146f8-f18d-4650-b6af-31fcdb10a0b9','file','077','077-ckkqzhm7.jpg','image/jpeg','media','media',102183,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 21:25:50','2026-10-14 21:25:51'),(185,'App\\Models\\CmsMediaHolder',185,'93446a94-3304-420e-84a2-af1ddcfa670c','file','027','027-s7t63o6h.jpg','image/jpeg','media','media',67160,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 21:26:11','2026-10-14 21:26:12'),(186,'App\\Models\\CmsMediaHolder',186,'59b4cb71-66f8-489d-af0b-86bf4ee3c743','file','050','050-uqxirb4g.jpg','image/jpeg','media','media',63673,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 21:26:34','2026-10-14 21:26:35'),(187,'App\\Models\\CmsMediaHolder',187,'1d62c202-de1c-4782-a4d1-69c527e3151e','file','051','051-gtpxlu5l.jpg','image/jpeg','media','media',58343,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 21:26:53','2026-10-14 21:26:54'),(190,'App\\Models\\CmsMediaHolder',190,'6947edcf-5860-4030-b293-b144ef1935d1','file','074','074-prpgxoyz.jpg','image/jpeg','media','media',97440,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:16:07','2026-10-14 22:16:08'),(191,'App\\Models\\CmsMediaHolder',191,'c8e7dc20-2f63-47e0-8257-9af62f520cd6','file','075','075-fbgoyvwb.jpg','image/jpeg','media','media',108423,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:24:22','2026-10-14 22:24:23'),(195,'App\\Models\\CmsMediaHolder',195,'0306ec54-d37f-4dd4-9dfd-3b617c55fcd3','file','116','116-ds7nxrvp.jpg','image/jpeg','media','media',155232,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:32:25','2026-10-14 22:32:26'),(196,'App\\Models\\CmsMediaHolder',196,'b5526245-419a-4a9f-8f45-b165134bb5d1','file','115','115-heiufmwh.jpg','image/jpeg','media','media',151264,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:34:20','2026-10-14 22:34:21'),(197,'App\\Models\\CmsMediaHolder',197,'4e7a16d3-2a05-4b89-b526-0b1dee54c714','file','018','018-vtdezeuy.jpg','image/jpeg','media','media',108403,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:35:14','2026-10-14 22:35:17'),(198,'App\\Models\\CmsMediaHolder',198,'0e3d6b24-d7e4-4e64-8126-e62a96efd1f0','file','019','019-fcdizmmj.jpg','image/jpeg','media','media',86449,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:36:45','2026-10-14 22:36:46'),(199,'App\\Models\\CmsMediaHolder',199,'86424ab3-8d79-47c8-ac15-b56df45fce11','file','021','021-qvflxpud.jpg','image/jpeg','media','media',62285,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:37:43','2026-10-14 22:37:44'),(200,'App\\Models\\CmsMediaHolder',200,'0b95aa94-b517-4b54-b833-3aae2c560a88','file','073','073-fovt7wvn.jpg','image/jpeg','media','media',95691,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:45:21','2026-10-14 22:45:22'),(201,'App\\Models\\CmsMediaHolder',201,'e2add2a4-7335-4543-ab42-b371c954146f','file','044','044-fktqs3tz.jpg','image/jpeg','media','media',43759,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:46:57','2026-10-14 22:46:58'),(202,'App\\Models\\CmsMediaHolder',202,'e9b29034-d9c3-482d-a590-f2407e74165e','file','126','126-srr94x1n.png','image/png','media','media',462428,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:48:27','2026-10-14 22:48:27'),(203,'App\\Models\\CmsMediaHolder',203,'9f96f727-3dd4-41f2-8ebd-99110760a1d1','file','127','127-kfwpqbuk.png','image/png','media','media',397654,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:49:25','2026-10-14 22:49:26'),(204,'App\\Models\\CmsMediaHolder',204,'c91621e0-a322-4666-8364-6eff4ee84812','file','099','099-s2ebdysd.jpg','image/jpeg','media','media',75445,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:50:03','2026-10-14 22:50:04'),(205,'App\\Models\\CmsMediaHolder',205,'16ba0141-c080-4294-9f99-00cdba315336','file','097','097-pnbblotb.jpg','image/jpeg','media','media',83203,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:51:48','2026-10-14 22:51:49'),(206,'App\\Models\\CmsMediaHolder',206,'b042d23f-8843-428f-aa8b-94d1f43084ae','file','104','104-gmmtamol.jpg','image/jpeg','media','media',59447,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:52:34','2026-10-14 22:52:35'),(207,'App\\Models\\CmsMediaHolder',207,'26ec1db3-0805-460d-bbff-0761cd26abd7','file','101','101-lfhkahdf.jpg','image/jpeg','media','media',108614,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:53:14','2026-10-14 22:53:15'),(208,'App\\Models\\CmsMediaHolder',208,'c2bc3457-ca5a-422c-8675-9e93de9882b7','file','098','098-ijpluvaa.jpg','image/jpeg','media','media',81053,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:53:42','2026-10-14 22:53:43'),(209,'App\\Models\\CmsMediaHolder',209,'22a1e21e-3eab-41cb-aaa7-cc976b40b01c','file','107','107-jtdy3yfi.jpg','image/jpeg','media','media',81094,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:55:07','2026-10-14 22:55:08'),(210,'App\\Models\\CmsMediaHolder',210,'920c29a9-ff1d-42c4-be21-099003078260','file','058','058-lb7oivao.jpg','image/jpeg','media','media',132592,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 22:55:46','2026-10-14 22:55:46'),(211,'App\\Models\\CmsMediaHolder',211,'3b748f8e-aa4a-499a-b323-e9cedb16a7d6','file','060','060-0yuazd0t.jpg','image/jpeg','media','media',74682,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:01:37','2026-10-14 23:01:38'),(212,'App\\Models\\CmsMediaHolder',212,'68710fe5-dc97-4a77-8838-a43dd947f3b4','file','223','223-pl9jsm32.png','image/png','media','media',153717,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:05:37','2026-10-14 23:05:38'),(213,'App\\Models\\CmsMediaHolder',213,'2d01bbbb-8541-41ae-92c8-6a62fb44b610','file','224','224-atnnmxpf.png','image/png','media','media',160187,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:08:21','2026-10-14 23:08:21'),(214,'App\\Models\\CmsMediaHolder',214,'76cceebe-406e-4fef-80da-5cacb39b4557','file','225','225-g3ryobua.png','image/png','media','media',88753,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:11:00','2026-10-14 23:11:01'),(215,'App\\Models\\CmsMediaHolder',215,'f19a79d7-70bc-4e88-b663-24fe88366873','file','226','226-11a6nstc.png','image/png','media','media',156634,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:14:16','2026-10-14 23:14:16'),(216,'App\\Models\\CmsMediaHolder',216,'d0d34c06-64ee-4ee9-82b5-971d5ad0403a','file','218','218-5rvuatxf.png','image/png','media','media',346350,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:14:41','2026-10-14 23:14:42'),(217,'App\\Models\\CmsMediaHolder',217,'aa976aca-ffc5-4b6e-94e3-2789abf24dcc','file','227','227-zq1plcom.png','image/png','media','media',413739,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:43:53','2026-10-14 23:43:54'),(218,'App\\Models\\CmsMediaHolder',218,'c9311b3d-dba8-48b6-8c11-9fcb8398a93e','file','031','031-9qc5phs5.jpg','image/jpeg','media','media',106261,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:44:20','2026-10-14 23:44:21'),(219,'App\\Models\\CmsMediaHolder',219,'3771bdbd-a917-42fb-8feb-c3403a75c190','file','228','228-9leez6f0.png','image/png','media','media',480147,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:45:35','2026-10-14 23:45:35'),(220,'App\\Models\\CmsMediaHolder',220,'13097eca-1525-4378-a17b-b62817970a90','file','020','020-r2dp3xg3.jpg','image/jpeg','media','media',254359,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:45:56','2026-10-14 23:45:57'),(221,'App\\Models\\CmsMediaHolder',221,'9c5d9859-2cce-44cd-8c33-85bacf5ecace','file','020','020-xzwj4aq8.jpg','image/jpeg','media','media',254359,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:46:06','2026-10-14 23:46:07'),(222,'App\\Models\\CmsMediaHolder',222,'892ba685-fc62-4f4b-9e50-e8d8e5eb81c4','file','001','001-ikpnqya6.jpg','image/jpeg','media','media',184523,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:46:23','2026-10-14 23:46:24'),(223,'App\\Models\\CmsMediaHolder',223,'bba7b874-ec8a-456f-b628-c4e7f9fd9030','file','030','030-tywd13nh.jpg','image/jpeg','media','media',262528,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:48:33','2026-10-14 23:48:34'),(224,'App\\Models\\CmsMediaHolder',224,'c856212f-f5c2-497f-bd6e-f0621030fb8d','file','036','036-dtkliyri.jpg','image/jpeg','media','media',134457,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:48:55','2026-10-14 23:48:56'),(225,'App\\Models\\CmsMediaHolder',225,'d44b11bb-ecaf-4294-8186-997389a60432','file','229','229-xyuyi3qc.png','image/png','media','media',221819,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:50:21','2026-10-14 23:50:21'),(226,'App\\Models\\CmsMediaHolder',226,'ca1d120a-ccb9-4e19-932e-3f47bf1f735c','file','003','003-pitjbcwc.jpg','image/jpeg','media','media',130997,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:51:10','2026-10-14 23:51:10'),(227,'App\\Models\\CmsMediaHolder',227,'35986724-7f99-48dd-91f1-1e59db7fd85a','file','032','032-qybhe0hk.jpg','image/jpeg','media','media',189903,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:51:38','2026-10-14 23:51:38'),(228,'App\\Models\\CmsMediaHolder',228,'50dc9f17-cf88-437d-bc6e-e3379a93c7cf','file','008','008-betdzzjh.jpg','image/jpeg','media','media',106641,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:51:58','2026-10-14 23:51:58'),(229,'App\\Models\\CmsMediaHolder',229,'7adb637a-0e17-4555-9c58-1a7f9f6f8119','file','029','029-50mzsoco.jpg','image/jpeg','media','media',106530,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:52:33','2026-10-14 23:52:33'),(230,'App\\Models\\CmsMediaHolder',230,'f2ee4703-e926-4b72-8dad-58a3dbb404f1','file','033','033-g5qmefbn.jpg','image/jpeg','media','media',146436,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:54:18','2026-10-14 23:54:19'),(231,'App\\Models\\CmsMediaHolder',231,'6b8c2ba8-86f1-44f4-aa42-7b71cfa7fdbe','file','113','113-jj9h0jtg.jpg','image/jpeg','media','media',139976,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:55:21','2026-10-14 23:55:21'),(232,'App\\Models\\CmsMediaHolder',232,'8c079b9f-d031-4f5a-83d3-532a1bae224b','file','100','100-usmwlkfi.jpg','image/jpeg','media','media',52189,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:55:45','2026-10-14 23:55:46'),(233,'App\\Models\\CmsMediaHolder',233,'61f96c75-65bf-492e-9fbe-365276f6de7d','file','013','013-zf5zlmnl.jpg','image/jpeg','media','media',64384,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:58:00','2026-10-14 23:58:01'),(234,'App\\Models\\CmsMediaHolder',234,'604ab6e3-5ad2-4036-8d5c-40a0d913e958','file','079','079-b6uw4whk.jpg','image/jpeg','media','media',96636,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:58:37','2026-10-14 23:58:37'),(235,'App\\Models\\CmsMediaHolder',235,'0fb9676a-ddd8-4a58-93ab-6d9afa7b1e6f','file','078','078-fqwy7m0a.jpg','image/jpeg','media','media',98557,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-14 23:59:08','2026-10-14 23:59:09'),(236,'App\\Models\\CmsMediaHolder',236,'a240f2c1-56c9-4344-9fd0-763941e4e409','file','118','118-xhkz41b6.jpg','image/jpeg','media','media',182191,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:00:39','2026-10-15 00:00:40'),(237,'App\\Models\\CmsMediaHolder',237,'6e417a8e-f7c2-4f94-b504-6eda21515695','file','072','072-hncyqjun.jpg','image/jpeg','media','media',54289,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:01:29','2026-10-15 00:01:29'),(238,'App\\Models\\CmsMediaHolder',238,'d203473b-4a4e-49eb-a063-8886539d26e3','file','080','080-jzd6xwgc.jpg','image/jpeg','media','media',97353,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:02:17','2026-10-15 00:02:18'),(239,'App\\Models\\CmsMediaHolder',239,'cfbb2df1-4d2a-4d4d-a00f-8182c88de828','file','230','230-2g0dnenp.png','image/png','media','media',209014,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:05:22','2026-10-15 00:05:22'),(240,'App\\Models\\CmsMediaHolder',240,'a98e88c4-60c3-4541-91c8-596e236dc865','file','231','231-ek7hvzpl.png','image/png','media','media',229335,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:07:20','2026-10-15 00:07:20'),(241,'App\\Models\\CmsMediaHolder',241,'d5d18cc8-cd71-4830-b053-b5cdc12d4218','file','232','232-wana4hnp.png','image/png','media','media',188160,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:10:12','2026-10-15 00:10:13'),(242,'App\\Models\\CmsMediaHolder',242,'60d4c19f-a73d-43ed-b573-a3cf02b72650','file','233','233-10ksvqln.png','image/png','media','media',135152,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:11:20','2026-10-15 00:11:20'),(243,'App\\Models\\CmsMediaHolder',243,'675739bf-9b80-4fd2-9e09-1112df6486ba','file','234','234-bctyp9bk.png','image/png','media','media',204592,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:12:49','2026-10-15 00:12:49'),(244,'App\\Models\\CmsMediaHolder',244,'5c703506-6053-4df4-9772-05efe675bb97','file','235','235-0wrqi5ih.png','image/png','media','media',169644,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:14:12','2026-10-15 00:14:12'),(245,'App\\Models\\CmsMediaHolder',245,'178fe371-265b-4cf1-b645-42837c555521','file','236','236-l94fy0ev.png','image/png','media','media',151185,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:15:19','2026-10-15 00:15:20'),(246,'App\\Models\\CmsMediaHolder',246,'6bf8b464-3820-4493-9e8a-855f30fe4097','file','199','199-4yymehsa.png','image/png','media','media',187702,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:17:49','2026-10-15 00:17:49'),(247,'App\\Models\\CmsMediaHolder',247,'4f86de2c-299e-4810-a4e7-533e4f4a6bd6','file','237','237-4jf7sqww.png','image/png','media','media',218808,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:19:49','2026-10-15 00:19:50'),(248,'App\\Models\\CmsMediaHolder',248,'0380e527-82c2-41e2-b545-4b045326e448','file','040','040-o0ygfan8.jpg','image/jpeg','media','media',43240,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:20:44','2026-10-15 00:20:44'),(249,'App\\Models\\CmsMediaHolder',249,'c2cf6f8e-e1a8-48d2-a4b8-6e8adf802953','file','189','189-7wm5xjdi.png','image/png','media','media',221802,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:21:35','2026-10-15 00:21:36'),(250,'App\\Models\\CmsMediaHolder',250,'2699e430-c09f-49e9-b6f6-dfdbda79b35b','file','Captura de pantalla 2026-10-14 193348','captura-de-pantalla-2026-10-14-193348-imb8qyup.png','image/png','media','media',13822,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:37:41','2026-10-15 00:37:42'),(251,'App\\Models\\CmsMediaHolder',251,'ce219bd5-bf17-492e-af73-80a05eb39e05','file','Captura de pantalla 2026-10-14 193722','captura-de-pantalla-2026-10-14-193722-jevmhqpl.png','image/png','media','media',7430,'[]','[]','{\"optimized\": true}','[]',1,'2026-10-15 00:37:42','2026-10-15 00:37:42');
/*!40000 ALTER TABLE `media` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_historial_sessiones`
--

DROP TABLE IF EXISTS `menu_historial_sessiones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_historial_sessiones` (
  `id_historial` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_usuario` bigint unsigned NOT NULL,
  `path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `titulo` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `icon` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `visitas` int unsigned NOT NULL DEFAULT '0',
  `ultima_visita` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_historial`) USING BTREE,
  UNIQUE KEY `uq_menu_hist_sess_usuario_path` (`id_usuario`,`path`) USING BTREE,
  KEY `idx_menu_hist_sess_ranking` (`id_usuario`,`visitas`,`ultima_visita`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_historial_sessiones`
--

LOCK TABLES `menu_historial_sessiones` WRITE;
/*!40000 ALTER TABLE `menu_historial_sessiones` DISABLE KEYS */;
INSERT INTO `menu_historial_sessiones` VALUES (1,95,'/menu/index','Menú',NULL,4,'2026-09-27 18:10:30','2026-09-27 14:58:16','2026-09-27 18:10:30'),(2,95,'/usuarios/index','Usuarios',NULL,1,'2026-09-27 14:58:23','2026-09-27 14:58:23','2026-09-27 14:58:23'),(3,95,'/popup-promo/index','Publicidad',NULL,6,'2026-09-27 18:11:35','2026-09-27 14:58:40','2026-09-27 18:11:35'),(4,95,'/carrusel/index','Nuestros Clientes',NULL,1,'2026-09-27 14:59:03','2026-09-27 14:59:03','2026-09-27 14:59:03'),(5,95,'/whatsapp/index','Whatsapp',NULL,1,'2026-09-27 15:05:50','2026-09-27 15:05:50','2026-09-27 15:05:50'),(6,95,'/configuracion/favicon','Favicon',NULL,1,'2026-09-27 15:06:07','2026-09-27 15:06:07','2026-09-27 15:06:07'),(7,95,'/metadatospagina/index','Metadatos SEO',NULL,1,'2026-09-27 15:06:24','2026-09-27 15:06:24','2026-09-27 15:06:24'),(8,95,'/contacto-mensajes/index','Mensajes recibidos',NULL,2,'2026-09-28 08:57:43','2026-09-27 15:07:22','2026-09-28 08:57:43'),(9,95,'/pagina-contacto/index','Página contacto',NULL,1,'2026-09-27 15:07:34','2026-09-27 15:07:34','2026-09-27 15:07:34'),(10,95,'/pagina-nosotros/index','Nosotros',NULL,1,'2026-09-27 15:07:43','2026-09-27 15:07:43','2026-09-27 15:07:43'),(11,95,'/header/index','Header',NULL,4,'2026-09-27 18:22:21','2026-09-27 15:08:09','2026-09-27 18:22:21'),(12,95,'/slider/index','Slider home',NULL,1,'2026-09-27 15:08:22','2026-09-27 15:08:22','2026-09-27 15:08:22'),(13,95,'/producto/index','Productos',NULL,10,'2026-09-27 19:40:24','2026-09-27 15:09:12','2026-09-27 19:40:24'),(14,95,'/promo-bloque/index','Bloques',NULL,1,'2026-09-27 15:09:31','2026-09-27 15:09:31','2026-09-27 15:09:31'),(15,95,'/lookbook/index','LookBook',NULL,2,'2026-09-28 08:57:22','2026-09-27 15:10:24','2026-09-28 08:57:22'),(16,95,'/categoria/index','Categorías',NULL,2,'2026-09-27 18:58:32','2026-09-27 15:10:32','2026-09-27 18:58:32'),(17,95,'/pedidos/index','Pedidos',NULL,4,'2026-09-27 18:58:34','2026-09-27 15:10:39','2026-09-27 18:58:34'),(18,95,'/producto/importar','Importar productos',NULL,1,'2026-09-27 15:11:03','2026-09-27 15:11:03','2026-09-27 15:11:03'),(19,95,'/libro_reclamo/index','Libro de reclamos',NULL,4,'2026-09-28 09:05:47','2026-09-27 15:11:14','2026-09-28 09:05:47'),(20,95,'/envios/index','Envíos',NULL,1,'2026-09-27 15:11:30','2026-09-27 15:11:30','2026-09-27 15:11:30'),(21,95,'/configuracion/pasarela','Proveedor',NULL,8,'2026-09-28 08:53:49','2026-09-27 15:11:43','2026-09-28 08:53:49'),(22,95,'/roles/index','Roles',NULL,2,'2026-09-27 17:30:04','2026-09-27 17:27:08','2026-09-27 17:30:04'),(23,95,'/menu/orden','Orden del sidebar',NULL,1,'2026-09-27 18:10:11','2026-09-27 18:10:11','2026-09-27 18:10:11'),(27,95,'/delivery/index','Index',NULL,5,'2026-09-27 20:05:33','2026-09-27 19:40:37','2026-09-27 20:05:33');
/*!40000 ALTER TABLE `menu_historial_sessiones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=312 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (310,'2026_12_10_000000_crear_esquema_elio',1),(311,'2026_12_11_000000_paginas_de_servicio',2);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
INSERT INTO `password_reset_tokens` VALUES ('ghiovani666@gmail.com','$2y$12$jc4dvuPm21Z4geaMqHedReWORhBs38svQmmZfwYXL07l0026UBg22','2025-04-30 10:11:23');
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_resets`
--

DROP TABLE IF EXISTS `password_resets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_resets` (
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  KEY `password_resets_email_index` (`email`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_resets`
--

LOCK TABLES `password_resets` WRITE;
/*!40000 ALTER TABLE `password_resets` DISABLE KEYS */;
INSERT INTO `password_resets` VALUES ('josehuanca612@gmail.com','xtIGCh03YIBmS1UsaWZijc8M503NdcKSXpqCq7wouHmp1S9RlABTIlyUQoG2d9LZ','2026-03-25 12:57:21');
/*!40000 ALTER TABLE `password_resets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `refresh_tokens`
--

DROP TABLE IF EXISTS `refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `refresh_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `token` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `refresh_tokens_token_unique` (`token`) USING BTREE,
  KEY `refresh_tokens_user_id_foreign` (`user_id`) USING BTREE,
  KEY `refresh_tokens_expires_at_index` (`expires_at`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=432 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `refresh_tokens`
--

LOCK TABLES `refresh_tokens` WRITE;
/*!40000 ALTER TABLE `refresh_tokens` DISABLE KEYS */;
INSERT INTO `refresh_tokens` VALUES (6,95,'efd26f41-74c7-4db3-9fb3-ca8ea85ab340','2026-06-19 23:20:08','2026-05-20 23:20:08','2026-05-20 23:20:08'),(14,95,'f76dd7c6-db3e-468e-8573-7de09ac2429e','2026-06-20 02:37:11','2026-05-21 02:37:11','2026-05-21 02:37:11'),(19,95,'2fa2e654-3da5-4c32-b726-1bab401314f8','2027-05-21 15:14:30','2026-05-21 15:14:30','2026-05-21 15:14:30'),(21,95,'9f95fcc5-0d76-41f9-9b04-34bc6f714e11','2027-05-21 15:42:23','2026-05-21 15:42:23','2026-05-21 15:42:23'),(23,95,'d66c8da6-b319-4db9-8f1a-e82f43ea2f9b','2027-05-21 16:48:08','2026-05-21 16:48:08','2026-05-21 16:48:08'),(36,95,'37904744-8754-4683-b0a9-4e8151f7e60b','2027-05-21 17:29:44','2026-05-21 17:29:44','2026-05-21 17:29:44'),(39,95,'033e61eb-53ac-4ec8-879b-3fc5b6efd882','2027-05-21 17:30:02','2026-05-21 17:30:02','2026-05-21 17:30:02'),(45,95,'3771b8dd-d8ea-46e4-a70b-0f6bf4590b2c','2027-05-21 17:43:27','2026-05-21 17:43:27','2026-05-21 17:43:27'),(51,95,'9ea35173-f84e-4a34-a5e2-f57dc4698115','2027-05-21 18:03:58','2026-05-21 18:03:58','2026-05-21 18:03:58'),(54,95,'843764fa-4ea2-48b5-998f-d860f4c354eb','2027-05-21 18:17:39','2026-05-21 18:17:39','2026-05-21 18:17:39'),(64,95,'e069bfba-a02a-40e4-b3a9-ad984170b939','2027-05-21 19:01:44','2026-05-21 19:01:44','2026-05-21 19:01:44'),(77,95,'86b47712-5434-4beb-a6a0-c3168af6791c','2027-05-21 19:22:01','2026-05-21 19:22:01','2026-05-21 19:22:01'),(83,95,'ba36c40a-2451-44e8-862b-b0eaebccb97b','2027-05-21 19:23:31','2026-05-21 19:23:31','2026-05-21 19:23:31'),(86,95,'c253ee3c-5604-4ff7-9ac8-ce85bdc9127d','2027-05-21 19:24:43','2026-05-21 19:24:43','2026-05-21 19:24:43'),(90,95,'4084550f-77d0-4da4-8e1b-a0acccd2641f','2027-05-21 19:47:38','2026-05-21 19:47:38','2026-05-21 19:47:38'),(98,95,'53f8ea85-0aba-47e8-ba6c-8b8970728685','2027-05-21 19:51:39','2026-05-21 19:51:39','2026-05-21 19:51:39'),(103,95,'4a2baefd-7dc7-4a07-9fe3-b22f2f256293','2027-05-21 19:52:45','2026-05-21 19:52:45','2026-05-21 19:52:45'),(114,95,'dda37bac-58ee-42b1-97f8-8147d7614e5f','2027-05-21 20:06:02','2026-05-21 20:06:02','2026-05-21 20:06:02'),(124,95,'86b689de-e6cc-424f-8fce-9206e6241f4f','2027-05-22 20:58:23','2026-05-22 20:58:23','2026-05-22 20:58:23'),(125,95,'a7f8f132-c67b-46ab-a148-543e1cb4e8d3','2027-05-23 00:00:40','2026-05-23 00:00:40','2026-05-23 00:00:40'),(126,95,'79024547-390f-46f2-ad3e-a4426c056397','2027-05-23 00:10:22','2026-05-23 00:10:22','2026-05-23 00:10:22'),(128,95,'a37f4ea0-16cb-44d9-8a08-4fc6f76f15cf','2027-05-23 04:31:43','2026-05-23 04:31:43','2026-05-23 04:31:43'),(132,95,'a69a06e3-0ec8-4ebe-9e70-efd612ab19fc','2027-05-24 19:22:43','2026-05-24 19:22:43','2026-05-24 19:22:43'),(133,95,'2c8f8496-65d9-4da2-a48c-27fa899cf604','2027-05-25 14:59:16','2026-05-25 14:59:16','2026-05-25 14:59:16'),(146,95,'b056653c-b41e-45be-958c-fcbe8f2003fa','2027-05-26 07:16:59','2026-05-26 07:16:59','2026-05-26 07:16:59'),(147,95,'4a1b2caa-5145-4447-a647-b8db81466bcc','2027-05-28 21:37:44','2026-05-28 21:37:44','2026-05-28 21:37:44'),(148,95,'8850e309-49f8-4c6b-be87-b5dc261147ed','2027-05-28 21:59:48','2026-05-28 21:59:48','2026-05-28 21:59:48'),(152,95,'7df97318-a43f-46a8-9e6e-9ef9e228600f','2027-05-28 22:19:06','2026-05-28 22:19:06','2026-05-28 22:19:06'),(153,95,'e85347aa-3152-4a4b-8870-19c74369665f','2027-05-28 22:19:37','2026-05-28 22:19:37','2026-05-28 22:19:37'),(156,95,'d19902d0-bf61-4732-9b5d-9beb3899c32b','2027-05-28 22:25:48','2026-05-28 22:25:48','2026-05-28 22:25:48'),(167,95,'126ec5ce-8ee1-467b-bc41-549d99549d89','2027-05-29 07:31:29','2026-05-29 07:31:29','2026-05-29 07:31:29'),(171,95,'c258d743-e7e6-4c31-aa06-407ed3a1e8a7','2027-05-29 08:38:40','2026-05-29 08:38:40','2026-05-29 08:38:40'),(189,95,'31efb27e-2b30-4065-b750-6158ba4406e5','2027-05-31 20:16:40','2026-05-31 20:16:40','2026-05-31 20:16:40'),(190,95,'d41ff76c-429f-4a84-a424-ec13f263c59a','2027-05-31 21:12:54','2026-05-31 21:12:54','2026-05-31 21:12:54'),(191,95,'7bc30006-1204-4d22-a229-ee75260037e4','2027-05-31 22:04:14','2026-05-31 22:04:14','2026-05-31 22:04:14'),(192,95,'7b01d91d-89fc-46df-88b5-d9a5710ae460','2027-05-31 22:17:16','2026-05-31 22:17:16','2026-05-31 22:17:16'),(194,95,'73e3c6ee-ffbe-4a33-857a-c1a47b8e523f','2027-05-31 23:10:43','2026-05-31 23:10:43','2026-05-31 23:10:43'),(203,95,'0f80ca64-6abb-4ec0-87ca-36bdcd915d85','2027-06-02 04:14:56','2026-06-02 04:14:56','2026-06-02 04:14:56'),(205,95,'4bcf1ec9-5300-4233-beb8-5100676e3811','2027-06-02 05:02:22','2026-06-02 05:02:22','2026-06-02 05:02:22'),(209,95,'90fcbc6e-f940-4404-b84d-b27a1bda039a','2027-06-02 08:56:12','2026-06-02 08:56:12','2026-06-02 08:56:12'),(210,95,'d47d994b-586e-45bb-9dd5-e104a9f6b329','2027-06-02 11:51:45','2026-06-02 11:51:45','2026-06-02 11:51:45'),(212,95,'d30af017-ca33-465e-a2d4-dbfe5cc1a708','2027-06-03 19:34:27','2026-06-03 19:34:27','2026-06-03 19:34:27'),(226,95,'0630f329-4dc8-4e61-a095-1dcfeb82bd3c','2027-06-06 11:56:00','2026-06-06 11:56:00','2026-06-06 11:56:00'),(228,95,'5eebb47a-e8f1-4f37-9257-fbc7fc014c73','2027-06-06 14:56:27','2026-06-06 14:56:27','2026-06-06 14:56:27'),(234,95,'7375abeb-2a75-4d1e-a355-5ff3878b0cff','2027-06-06 21:00:52','2026-06-06 21:00:52','2026-06-06 21:00:52'),(237,95,'66ba6fc3-ba11-4c7d-9e02-97d703cdffb3','2027-06-09 08:50:24','2026-06-09 08:50:24','2026-06-09 08:50:24'),(238,95,'e7cbc4c5-299d-4f8e-ba4b-8f1eef86b671','2027-06-12 21:02:24','2026-06-12 21:02:24','2026-06-12 21:02:24'),(243,95,'94a6d771-c4ec-4b08-827b-04cc28c458d6','2027-06-13 10:29:07','2026-06-13 10:29:07','2026-06-13 10:29:07'),(255,95,'dc4971a2-decc-44fc-8a48-1064392a60e7','2027-06-14 19:38:50','2026-06-14 19:38:50','2026-06-14 19:38:50'),(258,95,'624f64fd-4e15-436b-8fdb-819382789576','2027-06-14 22:54:37','2026-06-14 22:54:37','2026-06-14 22:54:37'),(262,95,'9b56f7ca-3e37-48a6-a39a-587bab20aa8c','2027-06-15 20:55:09','2026-06-15 20:55:09','2026-06-15 20:55:09'),(263,95,'a4993020-de89-42b4-8877-8e36cbc1b7ba','2027-06-17 14:46:20','2026-06-17 14:46:20','2026-06-17 14:46:20'),(264,95,'2a6158d6-4ae7-431e-ad4a-1f18628343f9','2027-06-17 20:59:14','2026-06-17 20:59:14','2026-06-17 20:59:14'),(265,95,'2ef740a2-c5d2-41ed-a527-1dc431d03edb','2027-06-18 15:08:06','2026-06-18 15:08:06','2026-06-18 15:08:06'),(266,95,'159060c4-f790-4eca-a8c8-0b0d6bfacc3e','2027-06-18 20:27:59','2026-06-18 20:27:59','2026-06-18 20:27:59'),(269,95,'d65c63d3-1eeb-40f3-885e-90d7932999c1','2027-06-22 16:43:43','2026-06-22 16:43:43','2026-06-22 16:43:43'),(271,95,'2c0ddd9c-ecb3-4914-91ea-dc78c06d78bf','2027-06-23 15:30:25','2026-06-23 15:30:25','2026-06-23 15:30:25'),(287,95,'54c4b57b-0d57-4144-a531-5b5c97e8658e','2027-07-02 17:17:51','2026-07-02 17:17:51','2026-07-02 17:17:51'),(289,95,'88a9b430-e347-4e23-a373-d07b9bb59a04','2027-07-03 00:29:51','2026-07-03 00:29:51','2026-07-03 00:29:51'),(291,95,'b32dd115-1075-4c83-b7b1-784ee88d228a','2027-07-03 02:23:31','2026-07-03 02:23:31','2026-07-03 02:23:31'),(292,95,'89d8af52-c1cf-4bc6-8956-789627a7c9b0','2027-07-03 02:40:17','2026-07-03 02:40:17','2026-07-03 02:40:17'),(300,95,'671ac08b-9f25-4bb9-85af-3a0b83c1da43','2027-07-05 00:42:44','2026-07-05 00:42:44','2026-07-05 00:42:44'),(301,95,'fae01dde-5975-4587-b5f5-897f6f80b2b6','2027-07-05 01:10:18','2026-07-05 01:10:18','2026-07-05 01:10:18'),(305,95,'3471c0d9-019b-45e3-a166-039658fd68d5','2027-07-06 06:15:36','2026-07-06 06:15:36','2026-07-06 06:15:36'),(306,95,'aa30fc55-b6f1-4b8d-9af5-e38fd205689f','2027-07-08 02:27:06','2026-07-08 02:27:06','2026-07-08 02:27:06'),(313,95,'760201ae-3e95-42ad-87fc-75ceb976bb30','2027-07-08 12:34:49','2026-07-08 12:34:49','2026-07-08 12:34:49'),(316,95,'f26a8b56-b9bb-442b-9164-4f8cff1be6fd','2027-07-08 19:52:49','2026-07-08 19:52:49','2026-07-08 19:52:49'),(317,95,'77601270-82bf-45f4-b5b1-4254b24f5fab','2027-07-08 20:07:04','2026-07-08 20:07:04','2026-07-08 20:07:04'),(318,95,'c3881b1e-cb11-4c52-9a13-8acc9096eab1','2027-07-08 21:04:27','2026-07-08 21:04:27','2026-07-08 21:04:27'),(322,95,'8d01b9a9-38f4-4cf6-827a-eadd4efed9a2','2027-07-10 21:55:40','2026-07-10 21:55:40','2026-07-10 21:55:40'),(337,95,'2c86422b-c26e-45c1-8d8b-dc455804efba','2027-07-15 22:48:41','2026-07-15 22:48:41','2026-07-15 22:48:41'),(346,95,'b20e22d5-2bef-47ce-9ca8-f5d0cdd26d8f','2027-07-18 22:59:16','2026-07-18 22:59:16','2026-07-18 22:59:16'),(347,95,'6d680b59-a04a-4b85-8789-99f2e04195d2','2027-07-19 01:12:09','2026-07-19 01:12:09','2026-07-19 01:12:09'),(351,95,'6827dc1b-660e-42c1-8114-5ed20af1c6a0','2027-07-20 20:46:15','2026-07-20 20:46:15','2026-07-20 20:46:15'),(354,95,'27a634b9-07b8-4c73-a0c5-32ccd0d85974','2027-07-20 21:24:02','2026-07-20 21:24:02','2026-07-20 21:24:02'),(362,95,'d6ae5b96-9a9e-4043-85c3-1c7290ca6707','2027-07-25 12:59:11','2026-07-25 12:59:11','2026-07-25 12:59:11'),(365,95,'a23ff735-dab2-4701-933a-3a968c7b3dea','2027-07-25 23:45:01','2026-07-25 23:45:01','2026-07-25 23:45:01'),(366,95,'8565cea7-10b0-4dd6-b176-4feca2fef741','2027-09-25 14:57:46','2026-09-25 14:57:46','2026-09-25 14:57:46'),(377,95,'a9cec73e-cc18-493a-9814-5c9cf23ff4bc','2027-09-28 08:47:32','2026-09-28 08:47:32','2026-09-28 08:47:32'),(380,95,'eb72311f-6410-449d-ba1a-f9458798b8e1','2027-10-09 17:47:38','2026-10-09 17:47:38','2026-10-09 17:47:38'),(381,95,'3a926ac3-7437-416f-af6c-59b2b3a39754','2027-10-11 18:47:53','2026-10-11 18:47:53','2026-10-11 18:47:53'),(393,95,'bc740a17-7c6f-4447-bccb-87812e3aecb6','2027-10-12 08:54:18','2026-10-12 08:54:18','2026-10-12 08:54:18'),(402,95,'dcca5780-dc18-4f8b-b585-5126cb5686c0','2027-10-13 15:03:12','2026-10-13 15:03:12','2026-10-13 15:03:12'),(403,95,'70d314b8-e14f-4f9f-8c42-e4fec6de3d4f','2027-10-13 15:11:15','2026-10-13 15:11:15','2026-10-13 15:11:15'),(404,95,'8bf9e3b7-9a93-4333-8af5-64467dc2c75d','2027-10-13 23:19:36','2026-10-13 23:19:36','2026-10-13 23:19:36'),(409,95,'9ca51054-8643-4b11-a153-95c0e36e14a7','2027-10-14 14:40:18','2026-10-14 14:40:18','2026-10-14 14:40:18'),(415,95,'18f3a8d3-f403-4ac3-b42a-1a5bdd434121','2027-10-14 21:07:34','2026-10-14 21:07:34','2026-10-14 21:07:34'),(417,95,'a295e3e4-7e99-4faf-b378-2ccbee11a18a','2027-10-14 22:52:59','2026-10-14 22:52:59','2026-10-14 22:52:59'),(420,95,'3f03616e-2aa9-4fb0-8097-1dcb9c8bd738','2027-10-15 21:04:06','2026-10-15 21:04:06','2026-10-15 21:04:06'),(421,95,'a9e45f9a-8b13-4ebe-b694-be010c175c61','2027-10-15 21:04:25','2026-10-15 21:04:25','2026-10-15 21:04:25'),(423,95,'a9d6ad16-8950-4367-9d32-7148320547ce','2027-12-09 20:06:49','2026-12-09 20:06:49','2026-12-09 20:06:49'),(424,95,'768d2ac2-179a-42d1-94fe-8706b43234df','2027-12-09 21:15:36','2026-12-09 21:15:36','2026-12-09 21:15:36'),(425,95,'bfd8e02f-51f2-406c-9e15-1b7ad07fd5d7','2027-12-09 22:18:44','2026-12-09 22:18:44','2026-12-09 22:18:44'),(427,95,'5de3e3bd-8784-4a92-8759-98bc5c30e40c','2027-12-11 19:41:11','2026-12-11 19:41:11','2026-12-11 19:41:11'),(428,95,'a103a550-9ab1-4165-abee-c6aa75e63f5c','2027-12-11 19:41:13','2026-12-11 19:41:13','2026-12-11 19:41:13'),(431,95,'fa2f11dd-02e5-40d5-9aab-6d2f5daab6cf','2027-12-11 19:43:59','2026-12-11 19:43:59','2026-12-11 19:43:59');
/*!40000 ALTER TABLE `refresh_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rs_email_templates`
--

DROP TABLE IF EXISTS `rs_email_templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rs_email_templates` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `config` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rs_email_templates`
--

LOCK TABLES `rs_email_templates` WRITE;
/*!40000 ALTER TABLE `rs_email_templates` DISABLE KEYS */;
INSERT INTO `rs_email_templates` VALUES (1,'{\"empresa\":\"Transportes Elio\",\"logo_width\":150,\"alineacion\":\"left\",\"ancho\":640,\"radio\":10,\"banner_activo\":true,\"banner_titulo\":\"\",\"banner_texto\":\"\",\"direccion\":\"\",\"telefono\":\"\",\"correo\":\"\",\"despedida\":\"Atentamente, el equipo de Transportes Elio.\",\"nota\":\"Este correo fue generado por el sitio web de Transportes Elio.\",\"fondo\":\"#eef2f6\",\"cabecera\":\"#0062a0\",\"pie\":\"#0d2c47\",\"acento\":\"#0062a0\",\"texto\":\"#1d2a36\",\"texto_pie\":\"#ffffff\",\"boton\":\"#0062a0\",\"texto_boton\":\"#ffffff\",\"templates\":{\"pedido\":{\"titulo\":\"¡Gracias por tu compra!\",\"intro\":\"Hola {{nombre}}, recibimos tu pedido y estamos preparando todos sus detalles.\",\"boton\":\"Ver mi pedido\"},\"pedido_admin\":{\"titulo\":\"Nuevo pedido recibido\",\"intro\":\"{{nombre}} realizó el pedido {{codigo}}. Revisa sus productos y datos de entrega.\",\"boton\":\"Revisar pedido\"},\"estado_pedido\":{\"titulo\":\"Novedades de tu pedido\",\"intro\":\"Hola {{nombre}}, tu pedido {{codigo}} ahora está en este estado: {{estado}}.\",\"boton\":\"Seguir mi pedido\"},\"verificacion\":{\"titulo\":\"¡Bienvenido a Transportes Elio!\",\"intro\":\"Hola {{nombre}}, verifica tu correo para completar tu registro y empezar a descubrir nuestros detalles.\",\"boton\":\"Verificar mi correo\"},\"recuperacion\":{\"titulo\":\"Recupera el acceso a tu cuenta\",\"intro\":\"Recibimos una solicitud para cambiar la contraseña de tu cuenta. Usa el botón para crear una nueva.\",\"boton\":\"Crear nueva contraseña\"},\"reclamo\":{\"titulo\":\"Recibimos tu solicitud\",\"intro\":\"Hola {{nombre}}, registramos tu solicitud con el número {{codigo}}. Estos son sus detalles.\",\"boton\":\"Seguir mi solicitud\"},\"nuevo_reclamo\":{\"titulo\":\"Nueva solicitud registrada\",\"intro\":\"Se registró una solicitud de {{nombre}} con el número {{codigo}}.\",\"boton\":\"Revisar solicitudes\"},\"estado_reclamo\":{\"titulo\":\"Actualización de tu solicitud\",\"intro\":\"Hola {{nombre}}, el estado de tu solicitud {{codigo}} se ha actualizado.\",\"boton\":\"Seguir mi solicitud\"},\"contacto\":{\"titulo\":\"Nuevo mensaje de contacto\",\"intro\":\"{{nombre}} escribió desde la web sobre: {{asunto}}.\",\"boton\":\"Responder por correo\"},\"suscripcion\":{\"titulo\":\"¡Gracias por suscribirte!\",\"intro\":\"Ahora recibirás nuestras promociones, novedades y beneficios en tu correo.\",\"boton\":\"Explorar la tienda\"},\"admin_suscripcion\":{\"titulo\":\"Una nueva persona se unió a Transportes Elio\",\"intro\":\"Se registró una nueva suscripción en la web.\",\"boton\":\"Ver suscriptores\"},\"campana\":{\"titulo\":\"{{asunto}}\",\"intro\":\"{{contenido}}\",\"boton\":\"Ver en Transportes Elio\"}},\"logo_path\":\"assets/images/brand/elio-logo-oficial-blanco.png\",\"banner_path\":\"assets/images/email/banner-cisternas-elio.jpg\",\"detalle\":\"#4fae1f\"}','2026-10-12 22:04:55','2026-12-10 22:21:58');
/*!40000 ALTER TABLE `rs_email_templates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_auth_2fa_challenge`
--

DROP TABLE IF EXISTS `seguridad_auth_2fa_challenge`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_auth_2fa_challenge` (
  `id_seguridad_auth_2fa_challenge` bigint unsigned NOT NULL AUTO_INCREMENT,
  `challenge_token` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` varchar(24) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'verify',
  `id_usuario` bigint unsigned NOT NULL,
  `remember` tinyint(1) NOT NULL DEFAULT '1',
  `ip` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `expires_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_auth_2fa_challenge`) USING BTREE,
  UNIQUE KEY `seguridad_auth_2fa_challenge_challenge_token_unique` (`challenge_token`) USING BTREE,
  KEY `seguridad_auth_2fa_challenge_id_usuario_expires_at_index` (`id_usuario`,`expires_at`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_auth_2fa_challenge`
--

LOCK TABLES `seguridad_auth_2fa_challenge` WRITE;
/*!40000 ALTER TABLE `seguridad_auth_2fa_challenge` DISABLE KEYS */;
/*!40000 ALTER TABLE `seguridad_auth_2fa_challenge` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_auth_login_log`
--

DROP TABLE IF EXISTS `seguridad_auth_login_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_auth_login_log` (
  `id_seguridad_auth_login_log` bigint unsigned NOT NULL AUTO_INCREMENT,
  `proveedor` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_usuario` bigint unsigned DEFAULT NULL,
  `email` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ip` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `exito` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'N',
  `mensaje` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_seguridad_auth_login_log`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=206 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_auth_login_log`
--

LOCK TABLES `seguridad_auth_login_log` WRITE;
/*!40000 ALTER TABLE `seguridad_auth_login_log` DISABLE KEYS */;
INSERT INTO `seguridad_auth_login_log` VALUES (1,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-20 22:11:58'),(2,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-20 22:32:04'),(3,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-20 22:38:08'),(4,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-20 22:57:30'),(5,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-20 22:59:41'),(6,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-20 23:20:06'),(7,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 01:20:05'),(8,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 01:28:57'),(9,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 01:29:39'),(10,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 01:33:45'),(11,'2fa_setup',101,'jorgebasicoa@gmail.com','127.0.0.1','S','Enrolamiento obligatorio por rol','2026-05-21 01:39:35'),(12,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 01:47:34'),(13,'2fa',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 01:48:06'),(14,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','N','Este usuario no tiene permitido iniciar sesión con «google».','2026-05-21 02:16:34'),(15,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 02:19:12'),(16,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','N','Este usuario no tiene permitido iniciar sesión con «google».','2026-05-21 02:19:54'),(17,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 02:24:42'),(18,'2fa',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 02:28:23'),(19,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 02:28:56'),(20,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 02:37:09'),(21,'admin_2fa_reset',101,'jorgebasicoa@gmail.com','127.0.0.1','S','Reset 2FA por administrador: ghiovani666@gmail.com','2026-05-21 02:38:43'),(22,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 02:39:55'),(23,'2fa_setup',101,'jorgebasicoa@gmail.com','127.0.0.1','S','Enrolamiento obligatorio por rol','2026-05-21 02:41:45'),(24,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 14:24:55'),(25,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 14:49:19'),(26,'2fa',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 14:50:13'),(27,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 14:51:09'),(28,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 14:56:43'),(29,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 15:14:28'),(30,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 15:41:51'),(31,'2fa_trusted',101,'jorgebasicoa@gmail.com','::1','S','Dispositivo confiable','2026-05-21 15:41:59'),(32,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 15:42:20'),(33,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 16:45:52'),(34,'2fa_trusted',101,'jorgebasicoa@gmail.com','::1','S','Dispositivo confiable','2026-05-21 16:45:54'),(35,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 16:48:06'),(36,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 16:53:04'),(37,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 17:24:49'),(38,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 17:30:45'),(39,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 17:35:13'),(40,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 18:02:26'),(41,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 18:16:24'),(42,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 18:36:40'),(43,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 19:02:24'),(44,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 19:22:27'),(45,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 19:23:59'),(46,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 19:46:09'),(47,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 19:49:26'),(48,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 19:59:11'),(49,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 20:19:13'),(50,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-21 20:59:47'),(51,'2fa_trusted',101,'jorgebasicoa@gmail.com','127.0.0.1','S','Dispositivo confiable','2026-05-21 20:59:50'),(52,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-21 22:58:06'),(53,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-22 00:52:10'),(54,'2fa',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-05-22 00:53:25'),(55,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-23 00:00:37'),(56,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-23 00:10:20'),(57,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-23 02:54:50'),(58,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-24 17:05:04'),(59,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-25 07:46:54'),(60,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-25 12:01:26'),(61,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-25 13:51:04'),(62,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-25 14:00:37'),(63,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-25 14:59:00'),(64,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-25 15:06:58'),(65,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-25 15:18:38'),(66,'google',NULL,NULL,'127.0.0.1','N','State inválido o expirado','2026-05-25 16:45:06'),(67,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-25 16:45:41'),(68,'google',NULL,NULL,'127.0.0.1','N','State inválido o expirado','2026-05-26 04:30:11'),(69,'google',NULL,NULL,'127.0.0.1','N','State inválido o expirado','2026-05-26 04:30:58'),(70,'google',NULL,NULL,'127.0.0.1','N','State inválido o expirado','2026-05-26 04:41:51'),(71,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-26 04:48:13'),(72,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-26 05:17:59'),(73,'google',95,'ghiovani666@gmail.com','179.6.168.39','S',NULL,'2026-05-28 21:37:43'),(74,'google',101,'jorgebasicoa@gmail.com','179.6.168.39','S',NULL,'2026-05-28 21:48:45'),(75,'google',101,'jorgebasicoa@gmail.com','179.6.168.39','S',NULL,'2026-05-28 21:48:56'),(76,'google',101,'jorgebasicoa@gmail.com','179.6.168.39','S',NULL,'2026-05-28 21:49:20'),(77,'google',101,'jorgebasicoa@gmail.com','179.6.168.39','S',NULL,'2026-05-28 21:50:07'),(78,'google',101,'jorgebasicoa@gmail.com','179.6.168.39','S',NULL,'2026-05-28 21:50:27'),(79,'google',101,'jorgebasicoa@gmail.com','179.6.168.39','S',NULL,'2026-05-28 21:51:57'),(80,'google',95,'ghiovani666@gmail.com','179.6.168.39','S',NULL,'2026-05-28 21:59:47'),(81,'google',95,'ghiovani666@gmail.com','179.6.168.39','S',NULL,'2026-05-28 22:16:40'),(82,'google',95,'ghiovani666@gmail.com','179.6.168.39','S',NULL,'2026-05-28 22:18:31'),(83,'google',95,'ghiovani666@gmail.com','179.6.168.39','S',NULL,'2026-05-28 22:18:42'),(84,'google',95,'ghiovani666@gmail.com','179.6.168.39','S',NULL,'2026-05-28 22:19:05'),(85,'google',95,'ghiovani666@gmail.com','179.6.168.39','S',NULL,'2026-05-28 22:19:36'),(86,'google',95,'ghiovani666@gmail.com','179.6.168.39','S',NULL,'2026-05-28 22:20:29'),(87,'google',95,'ghiovani666@gmail.com','179.6.168.39','S',NULL,'2026-05-28 22:21:55'),(88,'google',95,'ghiovani666@gmail.com','179.6.168.39','S',NULL,'2026-05-28 22:25:43'),(89,'google',95,'ghiovani666@gmail.com','179.6.168.39','S',NULL,'2026-05-28 22:28:21'),(90,'google',95,'ghiovani666@gmail.com','132.157.129.213','S',NULL,'2026-05-29 07:49:14'),(91,'google',95,'ghiovani666@gmail.com','132.157.129.213','S',NULL,'2026-05-29 07:53:37'),(92,'google',95,'ghiovani666@gmail.com','132.157.129.213','S',NULL,'2026-05-29 08:52:58'),(93,'google',102,'luciana.valverde.bernable@gmail.com','45.171.166.11','S',NULL,'2026-05-29 20:31:34'),(94,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-31 18:44:11'),(95,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-31 21:12:45'),(96,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-31 22:04:09'),(97,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-31 22:17:11'),(98,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-05-31 22:21:32'),(99,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-01 19:30:25'),(100,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-06-01 19:45:00'),(101,'admin_2fa_reset',101,'jorgebasicoa@gmail.com','127.0.0.1','S','Reset 2FA por administrador: ghiovani666@gmail.com','2026-06-01 19:46:59'),(102,'google',101,'jorgebasicoa@gmail.com','127.0.0.1','S',NULL,'2026-06-01 19:47:20'),(103,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-02 04:15:55'),(104,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-02 05:35:20'),(105,'google',NULL,NULL,'127.0.0.1','N','State inválido o expirado','2026-06-02 05:40:57'),(106,'google',NULL,NULL,'127.0.0.1','N','State inválido o expirado','2026-06-02 05:41:22'),(107,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-02 05:43:19'),(108,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-02 11:48:26'),(109,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-02 11:51:35'),(110,'google',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-03 16:59:34'),(111,'local',NULL,'ghiovani666@gmail.com','127.0.0.1','N','Credenciales incorrectas','2026-06-06 05:00:37'),(112,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-06 05:01:41'),(113,'local',101,'jorgebasicoa@gmail.com','::1','S',NULL,'2026-06-06 05:09:12'),(114,'local',95,'ghiovani666@gmail.com','::1','S',NULL,'2026-06-06 05:26:57'),(115,'local',95,'ghiovani666@gmail.com','::1','S',NULL,'2026-06-06 07:05:27'),(116,'local',95,'ghiovani666@gmail.com','::1','S',NULL,'2026-06-06 14:56:27'),(117,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-06 16:18:31'),(118,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-06 17:14:44'),(119,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-09 06:27:32'),(120,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-12 21:02:24'),(121,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-12 21:02:57'),(122,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-13 17:42:21'),(123,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-14 19:51:34'),(124,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-15 15:20:55'),(125,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-15 16:23:40'),(126,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-15 17:18:23'),(127,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-17 20:59:15'),(128,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-18 15:08:07'),(129,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-18 20:28:00'),(130,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-06-22 14:52:42'),(131,'local',95,'ghiovani666@gmail.com','38.25.30.96','S',NULL,'2026-06-23 19:47:21'),(132,'local',95,'ghiovani666@gmail.com','64.76.68.146','S',NULL,'2026-06-24 01:31:07'),(133,'local',95,'ghiovani666@gmail.com','179.6.168.39','S',NULL,'2026-07-02 22:17:51'),(134,'local',95,'ghiovani666@gmail.com','127.0.0.1','S',NULL,'2026-07-02 22:48:56'),(135,'local',95,'ghiovani666@gmail.com','179.6.168.39','S',NULL,'2026-07-03 07:11:35'),(136,'local',95,'admin@gmail.com','179.6.168.39','S',NULL,'2026-07-03 07:23:31'),(137,'local',95,'admin@gmail.com','179.6.168.39','S',NULL,'2026-07-03 07:40:17'),(138,'local',95,'admin@gmail.com','181.66.207.152','S',NULL,'2026-07-03 07:47:02'),(139,'local',NULL,'ghiovani666@gmail.com','179.6.168.39','N','Credenciales incorrectas','2026-07-03 23:46:19'),(140,'local',95,'admin@gmail.com','179.6.168.39','S',NULL,'2026-07-03 23:46:27'),(141,'local',NULL,'ghiovani666@gmail.com','179.6.168.39','N','Credenciales incorrectas','2026-07-05 06:10:01'),(142,'local',95,'admin@gmail.com','179.6.168.39','S',NULL,'2026-07-05 06:10:18'),(143,'local',95,'admin@gmail.com','179.6.168.39','S',NULL,'2026-07-05 07:08:52'),(144,'local',NULL,'ghiovani666@gmail.com','45.230.196.70','N','Credenciales incorrectas','2026-07-08 02:57:38'),(145,'local',NULL,'ghiovani666@gmail.com','45.230.196.70','N','Credenciales incorrectas','2026-07-08 02:57:46'),(146,'local',NULL,'ghiovani666@gmail.com','45.230.196.70','N','Credenciales incorrectas','2026-07-08 02:58:33'),(147,'local',95,'admin@gmail.com','45.230.196.70','S',NULL,'2026-07-08 02:58:54'),(148,'local',95,'admin@gmail.com','64.76.68.146','S',NULL,'2026-07-08 02:59:33'),(149,'local',NULL,'ghiovani666@gmail.com','179.6.168.39','N','Credenciales incorrectas','2026-07-08 10:18:07'),(150,'local',95,'admin@gmail.com','179.6.168.39','S',NULL,'2026-07-08 10:18:15'),(151,'local',95,'admin@gmail.com','179.6.168.39','S',NULL,'2026-07-08 14:27:05'),(152,'local',95,'admin@gmail.com','179.6.168.39','S',NULL,'2026-07-08 14:44:15'),(153,'local',95,'admin@gmail.com','181.65.0.154','S',NULL,'2026-07-10 19:20:32'),(154,'local',95,'admin@gmail.com','181.65.0.154','S',NULL,'2026-07-10 19:58:22'),(155,'local',NULL,'ghiovani666@gmail.com','179.6.168.39','N','Credenciales incorrectas','2026-07-10 21:55:31'),(156,'local',95,'admin@gmail.com','179.6.168.39','S',NULL,'2026-07-10 21:55:40'),(157,'local',95,'admin@gmail.com','181.66.207.74','S',NULL,'2026-07-11 03:06:26'),(158,'local',95,'admin@gmail.com','179.6.168.39','S',NULL,'2026-07-11 08:19:14'),(159,'local',95,'admin@gmail.com','181.66.207.135','S',NULL,'2026-07-13 21:14:42'),(160,'local',95,'admin@gmail.com','181.66.207.135','S',NULL,'2026-07-14 00:26:01'),(161,'local',95,'admin@gmail.com','181.66.207.135','S',NULL,'2026-07-14 03:41:12'),(162,'local',95,'admin@gmail.com','190.239.72.35','S',NULL,'2026-07-14 05:53:05'),(163,'local',95,'admin@gmail.com','181.66.207.123','S',NULL,'2026-07-14 18:40:53'),(164,'local',95,'admin@gmail.com','181.66.207.123','S',NULL,'2026-07-14 21:54:45'),(165,'local',95,'admin@gmail.com','181.66.207.85','S',NULL,'2026-07-15 01:00:30'),(166,'local',95,'admin@gmail.com','181.65.1.134','S',NULL,'2026-07-15 22:03:59'),(167,'local',95,'admin@gmail.com','179.6.168.39','S',NULL,'2026-07-17 15:13:16'),(168,'local',95,'admin@gmail.com','181.65.104.179','S',NULL,'2026-07-18 03:10:20'),(169,'local',95,'admin@gmail.com','181.65.101.24','S',NULL,'2026-07-18 19:47:12'),(170,'local',95,'admin@gmail.com','181.65.101.24','S',NULL,'2026-07-18 20:02:51'),(171,'local',95,'admin@gmail.com','181.65.101.24','S',NULL,'2026-07-18 20:06:50'),(172,'local',95,'admin@gmail.com','181.65.101.24','S',NULL,'2026-07-18 22:59:16'),(173,'local',NULL,'admin@ejemplo.com','179.6.168.39','N','Credenciales incorrectas','2026-07-20 20:00:47'),(174,'local',95,'admin@gmail.com','179.6.168.39','S',NULL,'2026-07-20 20:00:59'),(175,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-07-20 20:36:06'),(176,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-07-24 22:16:45'),(177,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-07-25 22:15:26'),(178,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-09-25 14:57:47'),(179,'local',NULL,'ghiovani666@gmail.com','127.0.0.1','N','Credenciales incorrectas','2026-09-27 10:08:38'),(180,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-09-27 10:09:10'),(181,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-09-28 08:47:34'),(182,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-10-09 16:28:49'),(183,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-10-09 17:47:38'),(184,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-10-11 18:48:17'),(185,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-10-12 14:47:53'),(186,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-10-13 15:11:15'),(187,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-10-13 23:19:36'),(188,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-10-13 23:55:14'),(189,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-10-14 14:40:46'),(190,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-10-14 22:02:19'),(191,'local',107,'josehuanca612@gmail.com','127.0.0.1','S',NULL,'2026-10-15 04:15:52'),(192,'local',NULL,'admin@gmail.com','127.0.0.1','N','Credenciales incorrectas','2026-10-15 04:16:54'),(193,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-10-15 04:17:05'),(194,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-10-15 21:04:25'),(195,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-12-09 02:38:57'),(196,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-12-09 20:06:50'),(197,'local',NULL,'noexiste@example.test','127.0.0.1','N','Credenciales incorrectas','2026-12-09 21:07:47'),(198,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-12-09 21:15:36'),(199,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-12-09 22:18:44'),(200,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-12-10 21:58:03'),(201,'local',NULL,'nadie@ejemplo.com','127.0.0.1','N','Credenciales incorrectas','2026-12-10 23:27:47'),(202,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-12-11 19:42:13'),(203,'local',107,'josehuanca612@gmail.com','127.0.0.1','S',NULL,'2026-12-11 19:43:40'),(204,'local',95,'admin@gmail.com','127.0.0.1','S',NULL,'2026-12-11 19:43:59'),(205,'local',NULL,'nadie@ejemplo.com','127.0.0.1','N','Credenciales incorrectas','2026-12-11 20:01:10');
/*!40000 ALTER TABLE `seguridad_auth_login_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_auth_oauth_sesion`
--

DROP TABLE IF EXISTS `seguridad_auth_oauth_sesion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_auth_oauth_sesion` (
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
) ENGINE=InnoDB AUTO_INCREMENT=113 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_auth_oauth_sesion`
--

LOCK TABLES `seguridad_auth_oauth_sesion` WRITE;
/*!40000 ALTER TABLE `seguridad_auth_oauth_sesion` DISABLE KEYS */;
INSERT INTO `seguridad_auth_oauth_sesion` VALUES (1,'SnfJcBlXn5NEzyr7zJPzQlxtccF0EPpodXpdHz52','z4Lj0dOkF0Rv6hbgf8xiSQzxsiMfmKpkda0ynEfojUAjXLNUevfhnPf0wVdCWcMz','google','USED:Hm67OI4RTcfCsCkZ3pNOfb3SAzT1opGJRZ4NJBNgMO4I4rpq',95,'127.0.0.1','2026-05-20 22:16:58','2026-05-20 22:11:47','2026-05-20 22:12:01'),(2,'yP2cTjMsF6EccrX0pIWR2onkvLdTLsJlfi45cqvZ','cSFGwnKLYLQNaiPlA8t8HEQv8CivHmbmJILQgKptLFJ6QSl68Q8UpbOW08OS2yg8','google','USED:KsPlpEzOcsNnJG9yzrC2bHqmEe6TFCzqH4cLjtBpwQFR1au2',95,'127.0.0.1','2026-05-20 22:37:04','2026-05-20 22:31:51','2026-05-20 22:32:06'),(3,'4QCZbnSthQxUQctaUeqNvWatwTqh2q1ZfOPNFALc','N4lvw1BQkMA8CQFWcenjjVdcatQCQRcLT3hfYLjfZDByuy9MxWAerc69Bh1k1yqG','google','USED:JhREdRt7GNcmgWDepVEzDfAJ56SUoCttnASWncUL5nPML8no',95,'127.0.0.1','2026-05-20 22:43:08','2026-05-20 22:37:56','2026-05-20 22:38:09'),(4,'ovjMXSuu3o4otOlhHH5Pa3WY1e5cS19nAMAA7UaA','l8SuoTw3cFUMaeOfum3mHQFsA4TNQSJhiKi2YdBw1BkePl8ZhVmKzSbcAS86etST','google','USED:hBAa2Dwr2aOohxzz1EX92YqkckhNiL05K5HadlYDiYmJWcEW',95,'127.0.0.1','2026-05-20 23:02:30','2026-05-20 22:57:21','2026-05-20 22:57:31'),(5,'yob78dWX5V9O5HZWsefTJdlz7RO9fMDsXIwqB0of','eYZf2SSeJHZ3Bpq99Q0WGoJTJiaTJobVXKmJP8kMkfDrvIwrUpxF7etxofOEqoYn','google','USED:g0g32uB3LJfU3TCQmGzrx8jtZMRdjaTHoX1NcZXK3Fkw56BZ',95,'127.0.0.1','2026-05-20 23:04:41','2026-05-20 22:59:34','2026-05-20 22:59:43'),(6,'Ix7SqhZ531PpcCiWy97AavFiO8JBcifMeUfZ3tev','6oigUW9mVRS4u4HPzz7BdGHPvRtsuRWOroMsKVGPxZsKUatjbkwHo0Iqm47jK42O','google','USED:YDdjomDy7cQQ4jjLFxblGP4bJlKzS0aiHzDAGWTW7r0vEf3K',95,'127.0.0.1','2026-05-20 23:25:06','2026-05-20 23:19:59','2026-05-20 23:20:08'),(7,'HAMc8v6gXRlJuuOh9yJeR4YObEn0ZqUGIOGN8GcJ','UmftxaofSILTyDMZqzYvstHwaSIaINnFQRUGfAiXNiQy36osjJh5fTEPZOYSSfP3','google','USED:1gShulZcNphZW5hpRKVAK612gHETeYQ8pgFzbbgZEolhROGt',95,'127.0.0.1','2026-05-21 01:25:05','2026-05-21 01:19:59','2026-05-21 01:20:08'),(8,'INaERCFufq8jlXMkLX8CJSuc01UtLXkZLcHppotx','OX8mIkjrtAYRoIRLKYbO949upODxnauK7x0knyVQW67M2iXd5EzJz5IBiE3yVCFy','google','USED:ajoTk6y3np47mJvVfCN5wTKniZJWrmgZzzpoBVuTyMFqJWHG',101,'127.0.0.1','2026-05-21 01:33:57','2026-05-21 01:28:45','2026-05-21 01:28:59'),(9,'9E1bKZM7CeeozY9FsecFd6DxiidENUFUBm9MeFz4','rOQwmHvWGSo6KtNo44C9uBNWmTXPYnsDIpNZkWx11XisXwdxqX3JsUe2TG11NXOO','google','USED:t331MMNjkuXRm5oWPAreDruEgdh3LpjYiAulFUupPN8ow8zZ',95,'127.0.0.1','2026-05-21 01:34:39','2026-05-21 01:29:28','2026-05-21 01:29:40'),(10,'4LdpbeHIwbv0m6mdTYtZHkdcafnfdUCVSTE4XFBD','jB1M5A2vk1QOcARMYfpu5KKqoiHRpwLp9m7mdoJwKunaPtS8J64rGaOgHyysuumG','google','USED:mlolH5IAAFtsbmuMxIX3HTi6vJCYMnUI6oJrdXi648ILVD8f',101,'127.0.0.1','2026-05-21 01:38:45','2026-05-21 01:33:38','2026-05-21 01:33:47'),(11,'qjs5SL8UrVn5fO8c6pL3h8a7XtVNqnmc5VVV1RVS','ojo5ThxbGJ0PbsKrESl0Py5Q69yNiJ8ZdV35GpTzWNdDVNP7oTZHy4XaMhuvEjz2','google','USED:KfMtRbi7V2g2L9CIrUTi8u57uWvyZxnSzhG6ecVi7829g54M',101,'127.0.0.1','2026-05-21 01:52:34','2026-05-21 01:47:28','2026-05-21 01:47:35'),(12,'5qsb2Cwy8Z1ylhibuFaMvdR4WIXfjVf4Xc2xwaOy','AMGQoVD1FEWN28EqI9F1Oh0051wrhjsjbPO2J8JzAr3PLbKxqnynGoLcwx3hL0fp','google',NULL,NULL,'127.0.0.1','2026-05-21 02:31:24','2026-05-21 02:16:24','2026-05-21 02:16:24'),(13,'iSJ0uNJA0fjekPPXd1RkH0Jh2ym4otbwmFkcVQi6','jIE3V8x8gtvAL6wJhc3Y7e5HaghdjtNvhfc7sBpOTb17LAk9FKhICZE03JqLFISA','google',NULL,NULL,'127.0.0.1','2026-05-21 02:33:40','2026-05-21 02:18:40','2026-05-21 02:18:40'),(14,'IqaSbkHiS7gTlcGAE8MlbSFVEaIOWixswqcbnGBW','TfD9WvIVO6PV9k9AG2bdu53w0rjHKs2DUH4ACxJAfixhTWZu0kQxW7s7G0YoxQGB','google','USED:zX5UUh9nSmDW5OnMbURoFIzyyMSdrbdf65MNpHdsHmCKU4Jk',95,'127.0.0.1','2026-05-21 02:24:12','2026-05-21 02:19:00','2026-05-21 02:19:15'),(15,'gJXYqmFTd0tm5UnvFVkMm3a5Nqurmxkynbnq7Pit','sSqOU9LcmQCjZVu412xwANwMvniei5KZgriUwm6EKg9SGkUWkP2BapHkPhqqvxS5','google',NULL,NULL,'127.0.0.1','2026-05-21 02:34:40','2026-05-21 02:19:40','2026-05-21 02:19:40'),(16,'64KxV3RF9f6ek4bfLjr2FcNFyDzomPfjNxgzhHMX','1MjTCYxGIVQV15HJlCH0kyTeRVuNDf47dV4xu1pwUnhxZibpdHghXOAcD2k3E8Lz','google','USED:w7RBYboUoYZRKCb8PgZG0sX5fKi153WtabmIRsn8yUJt2ehX',101,'127.0.0.1','2026-05-21 02:29:41','2026-05-21 02:24:36','2026-05-21 02:24:43'),(17,'5csBxHGM9snaaXkjVcfQ2dYftvzoZcYa9hteSeuV','AyIqjvM7yxykp7bo5pEGDyp6VV0aCGhbeZaD7mOdUCJlXX15k6FXaKJSWoK5yxEk','google','USED:PLX2MbXfxgZg37EOhfQCFAdLX7B1njLOuR0dpG0Ha2vD9rPg',101,'127.0.0.1','2026-05-21 02:33:56','2026-05-21 02:28:51','2026-05-21 02:28:58'),(18,'JiWhMQNBe3fm6iH6qAq4aH8gYtTCLb6VRkS2O3Ij','RmRrJiyKw8wMBAoCBVY7BPCNkdIfyAWTxAU32d9FgQLcZEYWns1BP9LVJTInD9CY','google','USED:CXm523woBqU7Mw3xMw2bQrO2o3l77xlN8QScXt2lFBdwfQeU',95,'127.0.0.1','2026-05-21 02:42:09','2026-05-21 02:37:03','2026-05-21 02:37:11'),(19,'DxBcLmzFAidafnJIesWGBY8Gz7Bw1iIfvo6h70CB','fU1MYuq6A7UdtVhwXTEhp043Zmm0kORsKEbaQp3oqSLUPDi5OZdFxw13yYCi1iWf','google','USED:WqJPh9lOz8jCS5HMRPscgJ0ocsW3lmYVfJcKOQ6riuBSrlkm',101,'127.0.0.1','2026-05-21 02:44:55','2026-05-21 02:39:31','2026-05-21 02:39:56'),(20,'mliUnoFYgKGD3bSzlNJ014n6UKSapdRWUjsMHS1q','ugTmJVlJniZ5CUdxNsqLLnGYVyCEE5cAxOdEPhbHXhSQHMHDrRJVkL6K63Lubg28','google','USED:uRB24lAN6sKFh2nLKeDCauyDZRT0nHGuwQ1ktmZ0pRpEGoHF',101,'127.0.0.1','2026-05-21 14:29:55','2026-05-21 14:24:38','2026-05-21 14:24:58'),(21,'L9J9IQOxITnYnep7urvBoXW5mBnQsueEJ66Gp9v3','t5RpcQlnnWcDwKg7M3SGdQU0EOuA8YVJFQxlLoC4RUnbbNWVujvDCLYmI7rqxycu','google','USED:RQLrtlD4MMHKUQJBywgSu4WUOQNwPaNbX5dBQdIgYQJBqdlo',101,'127.0.0.1','2026-05-21 14:54:19','2026-05-21 14:49:12','2026-05-21 14:49:21'),(22,'EfOEiWhr5PrOYonHsZcKS0k1d8eh8zlVQHg1zcwb','qgC1sB3LlyaXtjQFOWzDJJW07xYaU1HwVRSsNKgQxxSX0i5vlEoqV4wKkY01JniA','google','USED:7S5svmQ11Nlexx39RYwUdO09zxGkixEyHcQIJXa6hMlBZwmY',95,'127.0.0.1','2026-05-21 14:56:09','2026-05-21 14:50:49','2026-05-21 14:51:12'),(23,'n3xYkov1RIlumzn8LA1y9YpPZ1jxDBUdgssAmfkI','IByQcXoyWV2nhTmFhEvRMHoLzZNFHYL7PBUM1LZZkqt4ymBlqkrUdEV4nqRcCicu','google','USED:EQEZjGAgQqekwVwwrGkEfjn80962jpi6kggOW25R4dMEXEJS',95,'127.0.0.1','2026-05-21 15:01:43','2026-05-21 14:56:28','2026-05-21 14:56:47'),(24,'yKPafMDrBVHRIi3dXClgNlVmjVKM3OTZwb5txOH4','Q4u0Swo4sFZyN7UnDuwsb9j6mybIrBgO5W6xFJY2kbRU48k4XBgShEr57YHmyi6A','google',NULL,NULL,'127.0.0.1','2026-05-21 15:28:58','2026-05-21 15:13:58','2026-05-21 15:13:58'),(25,'3hGspiXNQQzybsLMzqs8fwORXIM7CxjGRZ0xIOtN','qSHYmg0nLNyTXGmV2HDEgaMHGJfnXKuHfKE4q82cgTFE3nN2aTcInOBiK7UOOsPL','google','USED:DTT85vM5LHjKRVFQLBBxuHSsnT9wbGTspwBmFZES5vOKgM2o',95,'127.0.0.1','2026-05-21 15:19:28','2026-05-21 15:14:20','2026-05-21 15:14:30'),(26,'4cxhXMbex3w1zW1YQYLmL98ekjK9LrXSv1PANDTK','gjsf9TCQ6BBZOoS8HCwHanWHjBnGq3mP65dY3x9eodf72G82PJgj8vqLPVVhue6W','google','USED:wiF2klWT7i7fZNEkOuJsRVV4hJeoTnQH4DYYnPDBYv3HaA3M',101,'::1','2026-05-21 15:46:51','2026-05-21 15:41:43','2026-05-21 15:41:59'),(27,'MxJ1sFBIgv8Bk2lTx0mtFD1xNPjCethSCwSqtaxN','S63ojIJJqVlWGbNoxhFuqTAGJaqDqNbirnR1J1UJwDK7sdGGTAuBAfNrY3UZtmf2','google','USED:vDGttz1QJwJApVhZZZJzKYbQJ3tmy80qXYF2H14Oguu5ARWX',95,'::1','2026-05-21 15:47:20','2026-05-21 15:42:13','2026-05-21 15:42:23'),(28,'svjMnF1nCeHTrxJUDHxDmGJDriPhFKPcvzuALHGH','NijBeQ1DBXJTYilBmKqVpcc7bE49JWEDZUIp2q2oByxyp7NAuOXEA4KjwDqFctTh','google','USED:RGuzExdVALMkh3XcDGoyn8mZAzYrruHBglORhCFztu2kcZqK',95,'::1','2026-05-21 16:53:06','2026-05-21 16:43:58','2026-05-21 16:48:08'),(29,'sOOEaEYSa7AioYP5PDBLBPeHo1YHnoZsMYroh0vw','sMiZmGwwxMp8Uz5iKMfYLgvBzxJ3KlafDgEgK091T9B7bq4SZDvnf1yewpOppA0I','google','USED:x4HeS2aKQ2EUWZaebN9EDcptWJ8XKbSxd8Y0bFmCgYToybMd',101,'::1','2026-05-21 16:50:52','2026-05-21 16:44:21','2026-05-21 16:45:54'),(30,'5MTKHfupcOcIWhkSmxikzA8czMrlHlOGdSkfdbAQ','PLQ4N0GoyZPOYE9vnyx8Ms4fK4nuB4ZwSwQnWmoG0PcdILERmDljQFt7ezmZtztY','google','USED:g26w4jAv3kPhp2rfzO39P5r9Ne0x782wFQkD4LksyzX9srwo',95,'::1','2026-05-21 16:58:04','2026-05-21 16:52:44','2026-05-21 16:53:05'),(31,'6Ym43Hs8rZJ5C3vYrsyOSQXUlLE073ZXoDReWPdS','tG4ki9XjySgHrqWXmh5rPvfhlSInWaJGxY3A2b3MF7gVboP67OqWXnEpe3t6Xhmq','google','USED:TptqZNWJzjkLDkvHA40q6vSSmnHGOrKsD0G8NxMTfSaliML2',95,'::1','2026-05-21 17:29:49','2026-05-21 17:24:35','2026-05-21 17:24:51'),(32,'GLt453gSfPK87hDUq8yXIWRvBuILtVfEcE8biMvq','fLwbYV5Z7DOxjiRUjULg9FWT7I62aEFYvvVqx5skUj94WU3FxajRmx2HOC4yLl1Z','google','USED:3nmJI0447kXQCYQnTEEAu1Fg0IK4zezmjphMSH5rMB3re7Rr',95,'::1','2026-05-21 17:35:45','2026-05-21 17:30:26','2026-05-21 17:30:48'),(33,'vFMszaFDyNgP39lVSVR68kZDVnhwhB2WmAmUEBaB','b5PJoR7jTfEmN9B7JlcChC6nUUZl3R8dYtBgSxU78Ew0PolfGPcsU6KLefheSNzK','google','USED:cIRyBbsyNxGjtygMfY7njeYoiW6XsETI8IqxOryg96BLAOaX',95,'::1','2026-05-21 17:40:13','2026-05-21 17:34:56','2026-05-21 17:35:14'),(34,'JKFLtLA5ssQCbZR2JDihcRYedxWOtkzIMH5h9rQf','YnWmp4fx5iFraOz6lqx5cF1cenzT7s7XQjA3IqEkihQJvUplo9sS68YGQs1LioVT','google','USED:iq6HJ1pxXhcVLKx5Edjo4QExP8GWP1lzCsspbJWBMYScTU8x',95,'::1','2026-05-21 18:07:26','2026-05-21 18:02:10','2026-05-21 18:02:31'),(35,'dCj6if9xMzT8yYB0p2YnISCzW3ynY9iOi5IXcrAc','OIN5YBo4Jt5FXgnmb8PzKs0iVT2vASaLNvRXlEiCzi8xjrMLSb0SmNwCzCsFhkzH','google','USED:9n4GA135wi4OACdKh94RO0RuJKVXaDRV9E3TI78DK3ZC1Afx',95,'::1','2026-05-21 18:21:24','2026-05-21 18:16:06','2026-05-21 18:16:28'),(36,'fIofytk6B6bu0CLH00oFaZ0iAMU30RMEkP6wouLS','hacTolDjjtLGmfVRWmlUa1Z0l3pXhbo5gThEA1vDwl66E6rPXeLmW22jr82LLHr7','google',NULL,NULL,'::1','2026-05-21 18:41:37','2026-05-21 18:26:37','2026-05-21 18:26:37'),(37,'mfSK6KkrLh4Mdz8uVMch1bI02YeMyNCEBEQWUsbI','ab7xMeCL0sMMo2dNigL0TsIiYdk7PQ0YqLpFSMq1GqKOU0StnjQjHWAWME1q7WtQ','google','USED:h6dTiET7FeyufcgJnTfBJJtbJlAOx61TgUroFlxluqIOCfzN',95,'::1','2026-05-21 18:41:40','2026-05-21 18:36:23','2026-05-21 18:36:44'),(38,'iXhl8G0oyJEv9iH4Wa8EWYE3XalIVzwaV14HlcT5','mTXZ7yPbqImxj6UkWZfnttMn7JJspnWgG3jKVhinwYvDmdrmja9mygn11RQn357W','google','USED:Timj45kaASzUuncKCOkkdtXaMXJi8eoeJmQWkbefww9f4x66',95,'::1','2026-05-21 19:07:24','2026-05-21 19:02:05','2026-05-21 19:02:27'),(39,'VgzJXPWFd8jHvTMgWZTOrBizbhhYjc1jG1JyMJ73','I0WLNnhkXlwdqyYpHwpyvCjtOGIies6qisi75UEqk0Pvq34g1vazOomNxDuVkErb','google','USED:A3yTdYfEzuLYJJWUuTXGhyXNXkC7GNrQtlZAwG7LA1oFh5be',95,'::1','2026-05-21 19:27:27','2026-05-21 19:22:07','2026-05-21 19:22:29'),(40,'FzwPBgSxdobf9owSiLWjyuWVdk5KSjcINgD4EIMo','iPUbYC89TygyK2sbgNH1ljIcCOdIScJpAYpwwupN13jTWSg6B8hH7P6DVgIdNaTx','google','USED:IGV0lsu09l52t59ZBgIoWqnVpq6i2vWyRb0NOqxu4y3XE8p4',95,'::1','2026-05-21 19:28:59','2026-05-21 19:23:40','2026-05-21 19:24:00'),(41,'AzPKjMrR7QSCElLtDZ6xy3ufWY2eHR8YohqMmoux','H4ZTzM9GDns5vjQujbVECLA5cSvHGwCo7dCsHdgAKwRMRGSznzTQPrvWhu8FdSQP','google','USED:xLbOkZWAYknPVZDe9fvLXyOSHa8Bktmt4bwGeRG9TFww0n5M',95,'::1','2026-05-21 19:51:09','2026-05-21 19:44:40','2026-05-21 19:46:11'),(42,'sowp9XgJIkG28ZzgG5Wb6ufOmwQDL6qJmTpR132B','CHa9Mjth9OsyJRSYPmbn144w0nDH40UWyDWyAcWgA81C95AG0qxhDXhQrC92aqbk','google','USED:bMpNb6crdJHvmLjHKZt6fKwBNaZYtnsUKzPZXzI6YintXGXF',95,'::1','2026-05-21 19:54:26','2026-05-21 19:48:50','2026-05-21 19:49:29'),(43,'IE22xll7Q9ypFsCcgyXEoJEnns1Ez3OuCfdNqTi4','Kz7injCPhC8OLqSpHpkcIkNnCMweOpu493kyJ197GzV9yksJ24dBGEsp3O8CdKdf','google','USED:SkzJo4LR97iTaWZUO45XjZ8OekAzBicNKed3NJQ42bIhFKX2',95,'::1','2026-05-21 20:04:11','2026-05-21 19:58:47','2026-05-21 19:59:14'),(44,'X98ALVHJXavaSKajcF9YAKxFkC9UxCNg4j4Sr1Om','KjVRMVp48lSlr87bs1qmgKfOz05uyyHCCPkrJhrMk8sso1dLeaEFrECxcmU5DA0p','google','USED:z3Aa6lc5peLCimusYaswmXFLJrrMNHtx44pUWIEllKsNoOhy',95,'127.0.0.1','2026-05-21 20:24:13','2026-05-21 20:18:58','2026-05-21 20:19:16'),(45,'UHND0tajPlxEPDSWtwGznGmYoNhTXSjY72djiyjr','Q2aMbPQWhhVqOECvZJwrIarB0XHcsIeNlYanPLtIpvah5CZTpZCszROwLsnKxLxc','google','USED:AgHorkDdC6va0Vix7sjTaJAyHPkEcUZCszWK686qEL34Cco9',101,'127.0.0.1','2026-05-21 21:04:47','2026-05-21 20:59:41','2026-05-21 20:59:50'),(46,'ezaZPelrtyPkIdLw1xO1lvYmW1AoimiIpSOEMDkX','z31ZPCEVejQN3qRFD35CmaaUf72LDc1bLrfysgPqLm8YfsG7OqNBPo4L8BWjb3Vr','google','USED:ErQUkXTY8qz4IaOpNEiqBF97wwKwyb7uAL628g9M3mWbfE5I',95,'127.0.0.1','2026-05-21 23:03:06','2026-05-21 22:57:33','2026-05-21 22:58:09'),(47,'F808QONdfdF59MDof6tSaaay8pqsGgZasbSxkNZg','T9Isbd7A38Er8IqTN6jZQLNGtKxRC3Bfj1KppW8tyydq03i16rojPhOnY9dfwBFb','google','USED:Ej0Cy5r5wJcqR7wn5JzOU5CymWvV7s2kCg00mCngVX1c1Ugt',101,'127.0.0.1','2026-05-22 00:57:10','2026-05-22 00:52:01','2026-05-22 00:52:14'),(48,'4lCpiAtUzYpWnCPSBjtHdagiNrovDRhEi02E4cij','sorzEnX57UvJEgWMvv5QAcqh9BS6rjan2whn0jAiGVrXWNImdEXUIV2pqSedXMTX','google','USED:HiKDeuegO53edbFmsTvxVbzyLJbpMbNowtpry0g34fYRHhyO',95,'127.0.0.1','2026-05-23 00:05:37','2026-05-23 00:00:24','2026-05-23 00:00:39'),(49,'r8cPGIQVHYxx2eN9a2zMWJJC3NWYl73qrkePeCyb','HhZ7wBzZZe7M0rRCx5qAbcbmbpHI1MVdbV6TfOQHwmnKgeYIvAAHsEAPQpn3RF4b','google','USED:cqn9epbkPOFAkjln7dE3hJMzzsAPz7Xh1vjMkAtXNDiwgQZw',95,'127.0.0.1','2026-05-23 00:15:20','2026-05-23 00:09:53','2026-05-23 00:10:22'),(50,'R4g3lmO7BbSWNg9GwvqezBhhCUAg7dYT8YdwdltL','nPFFkieJrpwbjkBUAKgP9xYXUnkVjbee94yrhzxK8SsYbJ3DcePiqwz8PQ0yAPPS','google','USED:eYxJtrMeo8pIlqd626Cyaul8CK4CxfsmpRJCeOTPlRrTG4v8',95,'127.0.0.1','2026-05-23 02:59:50','2026-05-23 02:54:14','2026-05-23 02:54:53'),(51,'FOEsYYvwrwRTzgGfQpcCAmZTea9pqJpjGhNGURks','aWfuh9WKbB1F2D81ojXx7WKiGr8qGf3q10yPatePddp74nHFCpasTyWxevZrogK3','google','USED:PPWqt8d766wrtCX7F9e1cnVJMPwbNZjC2ukylYLUCuB6QKGZ',95,'127.0.0.1','2026-05-24 17:10:04','2026-05-24 17:04:46','2026-05-24 17:05:08'),(52,'5OoNZBehgfO6Qy391JziTnz4JgdUGPZO9aRzgfDH','HhoqB6dwc3xgHxPBOBu4YqfurECBdU9PLOFNzS4a2Nrd6U2eZQBUpSYykcv6mAco','google',NULL,NULL,'::1','2026-05-25 07:53:05','2026-05-25 07:38:05','2026-05-25 07:38:05'),(53,'9JufN782j6JRJyPEhC90bFGKmioVdHhDfxd3wupi','FBtc48o9HBsMHsXB8IpQFYvcY23KHCTQ0ndHfcPHfa3tApUOgcSljN9MPmuwDaPq','google','LCGKZNLmaBYJGw1YrxCuTNQWPza3nt0rfielg345jW1y6cUa',95,'::1','2026-05-25 07:51:54','2026-05-25 07:46:40','2026-05-25 07:46:54'),(54,'uUJLRIPxq846j7yzUPP5TnfzF6AueMenKMcosFUn','tj0B5m4UTVYhZVqqodAUtxtFupgRFYrf9xYlv9vrTb8Zl7vEeWzUahMVUWvNwTAW','google','UChsFxqITfyI5CJ13AK554ncDxGewvmyK9w7VSKBuLezTWwH',95,'::1','2026-05-25 12:06:26','2026-05-25 12:01:09','2026-05-25 12:01:26'),(55,'Dfx0CWPYMa2jRiSFTO5uQgigHD3g3Uc2fEowHe4X','T4iflNml5axaAhtHIQEHglpUR8OzICLwGLFuIZGnwGBZ8V0CGqyaDUB7YPo6SGel','google','LdDnxiYAZPnYIazcXGhpRLgR7FT2lASOK2X66ymJy3RnbsC0',95,'127.0.0.1','2026-05-25 13:56:04','2026-05-25 13:50:45','2026-05-25 13:51:04'),(56,'b3lxirEASu7Wtg8eMQMJPMka7eM0IiT711SExlL9','EDzKEhwcrjFD8LAMhCuYWpRDWJt0rAm0IfbWwh1hM8e8WfyuR27DuIY3YywKBU2w','google','rZAPlgcA5AhnIbjafKe20TYkdWRFb6GYDv7FAa2zyKdPBGCF',95,'127.0.0.1','2026-05-25 14:05:37','2026-05-25 14:00:23','2026-05-25 14:00:37'),(57,'BgSgEUl2OrX2iSuzAZ3w0lTttSO3u60HF7dgAUgC','C3syCNj45AiJ7FdEwBeLx66fWkMcMu0YKH0SlybuvE7pbslyRXpcSB4wFg0hbb8y','google','USED:nWLkmhTUHxoiIebvt1cMjgukd1ekCNzdAnX2k7vou7H3bTO4',95,'127.0.0.1','2026-05-25 15:04:00','2026-05-25 14:58:28','2026-05-25 14:59:09'),(58,'vQOSLSNjHAAdIuVwwWrVuR2Gw9paOD6JqauJ4LKv','zvuLZBFtY2Rjw5y0CBb0EkbPsax70saisiGpXyfQJ65ouVB6OMa35ZJDrEZxJp0A','google','USED:AKk5EJYkQOrLrsw2y3OIsyp7CxjL7Sd4ivybxrhGb9nuxzFe',95,'127.0.0.1','2026-05-25 15:11:58','2026-05-25 15:06:16','2026-05-25 15:07:04'),(59,'hXisr2fHAxpSEOqRaRlyBJWTKp07AYnWTWdnqAfZ','iVDAtxfuxF9TXNfTQR1wpoMAUPMggqg2xuVYZjntOZfQnxhmJUSjYGBz2tU51HTH','google','USED:UQxTlG1EvzFOUN3igh9oSxHOvY3fabmwZPRzhiaBeeC8GmMB',95,'127.0.0.1','2026-05-25 15:23:38','2026-05-25 15:18:16','2026-05-25 15:18:41'),(60,'KnX1409H04ebA3i03ux3XacW5B1hqlkk6UaHtuv8','IY99kCJUHx3Z2sZEYbb4MGKl5G1vylv1j1BhWRlx1jfX3C2xDx5svwrj0zfa6LTL','google',NULL,NULL,'127.0.0.1','2026-05-25 16:37:54','2026-05-25 16:22:54','2026-05-25 16:22:54'),(61,'mpoUOtcuou9LM48og6ha7Vw8e6WDUXZBKIC24xK1','kf34gKdNZL8BgHI7wl7FIfxSJw8iB7XSuYlwYtpT6mlCEZRZL24VgbTQfnRqPB6l','google',NULL,NULL,'127.0.0.1','2026-05-25 16:38:50','2026-05-25 16:23:50','2026-05-25 16:23:50'),(62,'l6auAmfLPW55FLQZiIAETE0B2xwLvrvqpr0odisr','8yoiyClJkrPrE4zMeHvE9Xnxw1GdQ2rYnLAGFPCldrUK9sxQzHsD7FVeeIObKA5Y','google','USED:SlZJ6iDDLeA1Byk1jmLD8XJJNFUKBHHZt5iAFhSoXVJbypvC',95,'127.0.0.1','2026-05-25 16:50:41','2026-05-25 16:45:20','2026-05-25 16:45:43'),(63,'PFQNCmKwekuu3blQuG531ln8QW2z5fGb7Z6Og3HA','ePqCxDnRXqp7FjYPio2rBXHXRqNsIw2hDdN2a612UDAOgSAOhCwfhPw2gN6qlvSY','google','USED:fFcw3yNmxAGAg3inedFdHANy2hOCqb2RiORDiaKdjRZqhhOj',95,'127.0.0.1','2026-05-26 04:53:13','2026-05-26 04:47:53','2026-05-26 04:48:19'),(64,'sJVWY9NaIODZTDBsatf0cjulvK0jmuVmazlyvbk9','kFFn6S2ShIfcRD9n2cwrfrGBcjiBgL9u86iMajKiRZ57mz7AGtzPnA7t8ZTa5jqD','google','USED:YPuQPZJeFP5oWuHxuLSG9bth3iR7nQ63LMdFO1YK8ejPAhxs',95,'127.0.0.1','2026-05-26 05:22:59','2026-05-26 05:17:46','2026-05-26 05:18:02'),(65,'poPR12oozwiKoYEWBjeHHJWfeX9bVHSfr8vBIAV1','GlsUvCtGxtiLkKuT8JSU9VQFSGM0k0zkK9LwcyedKxUGDyo6d7RMhonVT9ZwMtyV','google',NULL,NULL,'179.6.168.39','2026-05-28 12:00:17','2026-05-28 11:45:17','2026-05-28 11:45:17'),(66,'zpu7VAubAHuEmxIv0Rfp2E5VE9MFNvHQt2ptDGyZ','VyookNGzGL8nLqxhLV5nRH4jEqZyrbY9y3V6GcdolFPKkLyxQ0DeW92jMuK8LwsI','google',NULL,NULL,'179.6.168.39','2026-05-28 12:00:29','2026-05-28 11:45:29','2026-05-28 11:45:29'),(67,'n6qT8358xGTV4Wav0ZX67xG4c9K7OMdZUZumsvfm','jZxyCVpEdkQ9mwNMYmkg08u0kArWLIG86pFx46mLOLDUHWDuoOOMaUV08PUFAm18','google',NULL,NULL,'179.6.168.39','2026-05-28 19:00:47','2026-05-28 18:45:47','2026-05-28 18:45:47'),(68,'KqW7Q5f7MCFsgpRkiEGKE8LWea997YHohQNt1qkc','Ko9DQZkhmbk2L4r5wQiVUxVwrp7qnEcbEMRbKF5OARtMwtvVDagzOO6vQEAEOKZ1','google',NULL,NULL,'179.6.168.39','2026-05-28 19:05:34','2026-05-28 18:50:34','2026-05-28 18:50:34'),(69,'cTTNWNzIWCxawB42tl4xSQFFTa8Nx9Ro9EKwqCOZ','F8wMVw6Rnenz9S0GecW46nMrfNK4RxK1CykvkkbjjZG7GYBWVkM4tWxUbVEoANKY','google','USED:ty6QEPG7EP5wRS2fWupgYMELD6qRPSpuIo2GjNAc8W4hHG1y',95,'179.6.168.39','2026-05-28 21:42:43','2026-05-28 21:37:27','2026-05-28 21:37:44'),(70,'lHMA6HtpyKhG5xDmS4KD417BBn2mJWNalm0BSpvs','QtWgEfVjTSgLIFl4QXMBkbrUzN9OUOsNK67z1V64zhMXW2cvdNgeJVrou5wJ71eY','google','USED:TcuhMurw3b2ExNSMDf9kc1gYih2NPaHwRuu05PAnzelNs1E0',101,'179.6.168.39','2026-05-28 21:53:45','2026-05-28 21:48:43','2026-05-28 21:48:46'),(71,'KxTOUEOSvvvXZ2tXV3hyl0fVe8dWPNhiwx547apR','IrKuaehEq8FTBLXFxZxMJUazwePoAg7GVGIep3A8EHakOykMyrTdzqW7Y1ltJc4g','google','USED:x5udlewElcgxyfNOAqMTry4RIdsjmkeWN7izW9k7XsvggdK5',101,'179.6.168.39','2026-05-28 21:53:56','2026-05-28 21:48:55','2026-05-28 21:48:56'),(72,'hJxluh5XboyD2ygKt2xxSi4OAOfbrKdU8mlg4r0n','cptSAAP1CqR839JWhJyRNOOIS7Au9gdY17C04LOe9Y21eOBlaPm5PfhZ3cvMEXx5','google','USED:MHrc4qDBXtAqs4FM0GeZJKFCMp9awSYqat5OyVoFpcCKk1kl',101,'179.6.168.39','2026-05-28 21:54:20','2026-05-28 21:49:19','2026-05-28 21:49:21'),(73,'atj4qjKE973xQnzlkRVxgHNesroTEsexiK46ZPHs','hTkMM3BizKWaH1M0mxQGNzAWvsuBY5t9Pwo2t4OQeEOIleQ2nAuJsfIYJniwbs4G','google',NULL,NULL,'179.6.168.39','2026-05-28 22:04:52','2026-05-28 21:49:52','2026-05-28 21:49:52'),(74,'sPpwXmgED24sebaWo2HoBypuDjiWNJLfdrMIAlWA','oiXtqWWCv0yLrnJnArfvAztLnyczhecCkkl3PkoBf4DyYMmupBSYRkiXTNLyhGpC','google',NULL,NULL,'179.6.168.39','2026-05-28 22:04:58','2026-05-28 21:49:58','2026-05-28 21:49:58'),(75,'S3tunupsQu6lASWr9ykwX6e8tVhSkSgV52rJ8qFv','mzIHu9aRpwpBM3EV3CtCxpoX9MvOdZbizPhR5FyU6zJAcgWnHug314E5rp49s0EO','google','USED:y39lCfyYynKmRSJlDk1eQQGuKIZqhCHxtZeeEKrCSBhf3aUS',101,'179.6.168.39','2026-05-28 21:55:07','2026-05-28 21:50:06','2026-05-28 21:50:07'),(76,'pW04hOGnp3VECdctMZBHhfQ6NRTHhcjTCi66wngj','OJIK9GT2KCim36aSaR1jM668JbpFe2mmAA0qoR8LrEkjqwDEgIHDFJdDCcFo29zL','google','USED:x6LBkaqI7odQxD0QV7sQFjencCjg5He6n2AURgBAu6qigvUe',101,'179.6.168.39','2026-05-28 21:55:27','2026-05-28 21:50:26','2026-05-28 21:50:28'),(77,'lGFHlY5M0IN472NFxlSWO9bWjLu1hzhfoDRjGqaZ','S4LRQrVy5Vc0ztv38i2qymVPtSxcVkQW2VIFb9n5HDqO2iwxhPQFEPtaxTqj3DHA','google','USED:ci71KciVGTIEeBxijJGch2T6tryepDb6c2beChhKZD9iZnEX',101,'179.6.168.39','2026-05-28 21:56:57','2026-05-28 21:51:55','2026-05-28 21:51:57'),(78,'jPt1WS9j74vVrnMvUJFMHL7DNkbv1jRw53f8nbqr','YTAVky5P5QcyTt9o5vjm9Jw8YB1ktO6BdfTL1Wj1tZ1ilIu5gOjzjriAXRCT2qS5','google',NULL,NULL,'179.6.168.39','2026-05-28 22:07:07','2026-05-28 21:52:07','2026-05-28 21:52:07'),(79,'YoIs5spa650ZXx3e2ckCECjyDdn4BCdwqGXuK1Jt','Kxz3mIynRgLV67s59YcLl2MT2TKcX1ghBdN6pzrR9kCQrMdUlXqARBKwBirexDPX','google','USED:YQJBNYoUPTzTeroawzgXN3wAKOvUizPBRnhBhDqHGZsZXrqY',95,'179.6.168.39','2026-05-28 22:04:47','2026-05-28 21:59:34','2026-05-28 21:59:48'),(80,'AhJrWVfUii1KOT1Sg0eMIOrCmcb973eVsrTP7rHm','LsOSKupYrKJD9y0Xe5Cq2DB0xPvk3EJMEapINoFqgaAABuZQlsYwg1sOuqaZ4hSo','google','USED:NJZPjGMyqLO7X7UdC30KKb7v1mzceYYeutlVPT15WWKfnQLh',95,'179.6.168.39','2026-05-28 22:21:40','2026-05-28 22:16:28','2026-05-28 22:16:41'),(81,'nu4wUOpM7QcdB8ogqxvb9JpT9cTYl8UrH0Msmgs6','7iQJHvtbfCJLThjulJqVd96OlZPZtqtBx8IZBcfZEXBlHzcodwrN1MGvVslA2b4k','google','USED:Kt04E0pXiWJPAY1NonygTwErZ8kXgNOfGP4eXP3Yz3xU138z',95,'179.6.168.39','2026-05-28 22:23:31','2026-05-28 22:18:29','2026-05-28 22:18:32'),(82,'UDO2uDwc7BOvfE7VdmE1kAFenhqVHoXMP2vP68cm','Bx3MuY2sXBzLC22i5j35mTwGyKi03vjiqWbYxffNEc7OcyXsAbVIoDh71YF0YmOP','google','USED:fn4UUaqYh1CKHnflqzuo9t0k7pJksnl6ksx4tgpjbSUbGgt9',95,'179.6.168.39','2026-05-28 22:23:42','2026-05-28 22:18:40','2026-05-28 22:18:43'),(83,'chvnqd8gSVFysW84u81hmeRzr9KPmkij8D2cW8AJ','k55Xx4bSRFJZAZQypl79dWkgoRArIQGdQb5JGED34gOoXSN6MBAVl7y8edBCEGlV','google','USED:LxGGCU8GEmVWIsBJHJTGSoD9XGBdOnPx5MdySeShnVGFD1yf',95,'179.6.168.39','2026-05-28 22:24:05','2026-05-28 22:18:55','2026-05-28 22:19:06'),(84,'RpZWojb5VovwAXnyzb60B9ZmEz6IPZpnzH6O2iC2','7rsq4Pn56Dq4awawNVp8IofcmnpXlgzyGTAyvsaDZJhW5jeBIh13B1NmcsKKTzYm','google','USED:XQTBzpGKtlJRn0ffrik6DpVXpfrgdfywNWtkeZM5OJRNOtgM',95,'179.6.168.39','2026-05-28 22:24:36','2026-05-28 22:19:28','2026-05-28 22:19:37'),(85,'KZoYv0Xl0Ih59ldFugDiwKPqWXTiYKPSf3tH2a1H','EAGhXSAoatVtRZXamzpbKG2T1VkeLSl5Lz0DsFehfYKktEm4gAU2e5MgtwOPuuDq','google','USED:dZQbFy6qi4D1X5WSgUxFBYP1d8uyMyFsMSN9yYsd5fjrQGrC',95,'179.6.168.39','2026-05-28 22:25:29','2026-05-28 22:20:16','2026-05-28 22:20:31'),(86,'VBCmKu3e6QHkWduA3zsQLVeu7owDfRk1HdA8Ri6r','DhtV13dYdF36qEBfUQhlX14laSVga9B3Ggwx5Zscbp1JHVP0UQf8TrwgAvkubRnj','google','USED:EcNNwIp7DYli0BtoYNT25TyZozePEJJgeISAglOZqFp2Iu48',95,'179.6.168.39','2026-05-28 22:26:55','2026-05-28 22:21:45','2026-05-28 22:21:57'),(87,'zlRlxjeweHNZRkmGbeDumrXcNm6G5W4smM2fibAG','kE95kLU787uk0hxY72A1CWkavMRpjYnOVqVh8SmNsjoSFbGSZJaXWRH1r73DJN4m','google','USED:qgSIQFlgK07teBUJbCMH20XtshfMKMzLcjzrwWtALb1p3U8L',95,'179.6.168.39','2026-05-28 22:30:43','2026-05-28 22:25:01','2026-05-28 22:25:48'),(88,'ziObbBPIB5ZcF9s8iSMEMTsYsH246XLQy1uhGTxM','T7talW3mKeuSAy7QPvbg1rRFuKFylOGhDp2nDOCpZmC8K7m3FvkpGf8fcvYc7quT','google','USED:SHpb7DMLiQ5tF0E30tREi2CrreArko679dt2ukiJXZV3myQc',95,'179.6.168.39','2026-05-28 22:33:21','2026-05-28 22:28:09','2026-05-28 22:28:23'),(89,'eDXsKxpvecxS9SBvsoxkZJwExTPQL5uzQf3TIBkw','VRaC5kvrdaogYyWe5eVv4Pun3wW1CcaUgRfAm6yWtG9ZfD9D1Y9NxhOGoqKRgtEI','google','USED:lw3TRAbeIvDbOvHSOZ5eg7QnRseXfMGIfVkiRmRDU5jzrd6T',95,'132.157.129.213','2026-05-29 07:54:14','2026-05-29 07:49:05','2026-05-29 07:49:15'),(90,'BoDodCq5Ey7keQ59HwsXwnrNwjVrGBXVAMqzS5tL','FIOyWhiZpIli4rEGpFwW9Mla7lEeVC6ojW1gBnEMYpstAEAj85KjuRZbyyFVLrJL','google',NULL,NULL,'132.157.129.213','2026-05-29 08:06:28','2026-05-29 07:51:28','2026-05-29 07:51:28'),(91,'JK7Zu7Stb3VwPBdF8MU7csRHUNpv3Sm3pKvxZw8P','uHIXm7iifgJzZxtiigBUN9p7Alie5PMKZIqe0EFzd0B4rcLTJkXCCbOd0uMtH59K','google','USED:pYOqpG5Ghe8kYhoFYr6Km7brOBBr7rJnAw1S8xERzccQIGN0',95,'132.157.129.213','2026-05-29 07:58:37','2026-05-29 07:52:23','2026-05-29 07:53:39'),(92,'jR4azz6mMQJwBepWy8uYVnMp6CY5Z7L9Rsb4jU3J','wkggJUJs39wjnbCdlCZoG8UPX6YJRYLS0gYS5TGrjRqC1eedUi3sG7RCuFYZrV5q','google','USED:FJsaSu4i4dVSOP2o0BlXstjKcARyqybG1MDUZr41748NiTqk',95,'132.157.129.213','2026-05-29 08:57:58','2026-05-29 08:52:53','2026-05-29 08:52:59'),(93,'AULYFPL7dOY7rV4nZkYhBVfpP9IQYc4PNXf2e6ys','YE3ppxE3NgIly3ZZqJ7Nequqxu5HkqyvurhBt9sdT5IZ9SaEkN3j9KpvKYYxyzLw','google','USED:1LU9JMRGPG9ESEdydPs7KxrYxIhCS3NKd6ze6rZCzRth8x6F',102,'45.171.166.10','2026-05-29 20:36:34','2026-05-29 20:26:31','2026-05-29 20:31:36'),(94,'D9iHyLW7oHstaLuub5eXWTK2Ge2Mt2wN6QrYWo7j','w3lxJvii7PVq1PK7murCsauxevOGtWsi3Bo5Wz4FMu1aMmnrFLdqkPTbZivyOMzN','google',NULL,NULL,'127.0.0.1','2026-05-31 18:56:13','2026-05-31 18:41:13','2026-05-31 18:41:13'),(95,'MoHJuD3Y8n2qaC2ANYQXxoo18O7vhIs7jM6OJpUm','ZHefOySBKoMmCWKnXZe8DgdTZadHlIGduNjioi3ZolwbdBJNOAbhkA0xiaPbBsAk','google','USED:cY3TLGOR7HIxcegYDoll3uRRbsiWOO9BBQNFSwCuFSLX6wBV',95,'127.0.0.1','2026-05-31 18:49:11','2026-05-31 18:44:07','2026-05-31 18:44:16'),(96,'WlsZcfS1NFgj89TVGMhUyF1x90FsmCR3iGFNvGoS','bB2tgLyIgHZxFnFco1im17ZDXYIoPcSdntxwomCPbgBcar1U39YVovwlo0lrR7Ao','google','USED:3QSjD9AN355JFS4x9qt3h1AiYjmU95ibE2QmJ3ruQrj1Ku81',95,'127.0.0.1','2026-05-31 21:17:45','2026-05-31 21:12:37','2026-05-31 21:12:50'),(97,'S9n133YmFTQRoE146zRyAkkUMafjCfJ6e5qwIzMC','uY9PL5g46E4ZqQavb7fH2brldt6IOoZ3v8JujpeFrZjzLBIGc6qkpq6K7O2u7Dj6','google','USED:wwqIdQZxNaGUIbNzxWmmrKRajd4bsnFxE7HfirMMMb5H8U9w',95,'127.0.0.1','2026-05-31 22:09:09','2026-05-31 22:04:06','2026-05-31 22:04:14'),(98,'DP61JTqqiYQRdm7WYyVXtg7s0hENUpQBZEaleHxF','wAYIbtbVnYCd3XTZXugakpc2JhaLY4hTibK0Rf10Gzv0mz2ZQqpB4Ky6mxwQTlOr','google','USED:A2jjjnzIcVw3qzzJP5rwkNxImj6e8mXqW35PkzOvELGsLQyT',95,'127.0.0.1','2026-05-31 22:22:10','2026-05-31 22:17:04','2026-05-31 22:17:15'),(99,'qVuiCvdiDivN2hdmFXHSX8vADP4Zl9cnJXvXygud','UWHHhXRjCVrhdEYfyeS7xJo7usTZP16Nz0H05d5uSpD1xV1w6iABZ4sp4BC9C7ga','google','USED:Y7DRGaH3gOW0i9AgVTGFP627KowzyI2Afchl2STGjmqM1FEk',95,'127.0.0.1','2026-05-31 22:26:32','2026-05-31 22:21:27','2026-05-31 22:21:41'),(100,'Wg46TRnAYf7JerNWy4moJU7JhJJUAsC2yXfkuGE6','J7zdTvu4pkznRKBmo1L1DGy0pHi3YRh86adkU6vIeVIqQGu7hwXJY1mmBxWLa58i','google','USED:HuccMDL8LjpWmOuDDMASBDUaaLHSdckfuM4uTuEzPZwEIKWf',95,'127.0.0.1','2026-06-01 19:35:25','2026-06-01 19:30:06','2026-06-01 19:30:30'),(101,'E9G4jyW11SeysHChruG8qoqPQvh7IV0NfYxKqvdy','k9H1RHen5wEZmTPaLQb6XeHjib2IOPjjA69Qjl2PeKReqnyX182Z2zE4RdjrSgSk','google','USED:skavSoPb5rzHBWQNH6Wyv1UR3Tcm2CMs8PyckCN6DrCDtJw3',101,'127.0.0.1','2026-06-01 19:50:00','2026-06-01 19:42:54','2026-06-01 19:45:03'),(102,'GzhNI94BwGmSaoDuYh1odbPMsZM4iTjIZiQ2f35P','S38caI3MiQfCZuMN9vy2DSyYy3LPb9DlyIZxIkGkXCZuF2aVoM7H7XOMujs0xoBn','google','USED:fGmosvhwObmCdLW7GxIFlX8kQ2AFdgZyuZUQKV06Cvm3SooV',101,'127.0.0.1','2026-06-01 19:52:20','2026-06-01 19:47:10','2026-06-01 19:47:24'),(103,'q55YBT7JEvFvPKjrhDgoIOJcIgvGDgGYtaBTeEk7','jZyJfR2XdYEKfKZaybXMeetm6KxfGiTpjAYONbbdEymkqWFGMH4FGFQqNNGltIkX','google','USED:48k3E6gn4XyGg9YVcpsxTse7eyOJpi8qbIdDw1pHOverzaKr',95,'127.0.0.1','2026-06-02 04:20:55','2026-06-02 04:15:17','2026-06-02 04:16:01'),(104,'pgTW9JkdLyZiobSmKASj7wc10xJJXZ7P0RAeOwyD','5XGG49BFFHcgAeUXWp6H5k8kt4o8Q9xpk7MggbX4F3bqvyKNt4tLfhA2B2Cb9X0C','google','S9xncGD4T0gi1LHhao2jnswcQJyqh7tfwdKokt2zhdskooj1',95,'127.0.0.1','2026-06-02 05:40:20','2026-06-02 05:35:12','2026-06-02 05:35:20'),(105,'vbLTyI1mXxERRHXtKCMDE5dKQTPwhq6UhmpGp23X','jOOr0k5hsgEpHsul4haDFbCWNNgZ8xgiIa2k4HrLwzjI0JyGRMFl0Sk0Cyh303r1','google',NULL,NULL,'127.0.0.1','2026-06-02 05:56:49','2026-06-02 05:41:49','2026-06-02 05:41:49'),(106,'of6ZemZpM6H2uiRAsC1OE38mtbjlIRTa0ylkdhfk','IRfxvF0ptDxZDg8R42nstp9PBcJ5eWDhmLwcGqBFoXGaCM7RrPMpDZqi4FpkPefT','google',NULL,NULL,'127.0.0.1','2026-06-02 05:57:05','2026-06-02 05:42:05','2026-06-02 05:42:05'),(107,'wAXIKhwkjbsBHugQklNbIc29HErtJwmmW0qStXJD','6p50smi62xHmjMw3MPvNWtRRcuA5EXlkWvCweeinhv3ohV5jvIwMfk2M5u8Ht76r','google',NULL,NULL,'127.0.0.1','2026-06-02 05:57:44','2026-06-02 05:42:44','2026-06-02 05:42:44'),(108,'5gM4rWmiOTWYQKA6zJzcGyuodMIxYooV0MOdFHdc','Swh8vwZ9TP3GaKXNUARk8neA9O76XrVlqjMA2ZbZkUMdDEiTaDOJ16HWQ10MNel8','google',NULL,NULL,'127.0.0.1','2026-06-02 05:57:48','2026-06-02 05:42:48','2026-06-02 05:42:48'),(109,'6XWDDxvPkAXnaOb1GdEG2zzuumOJ7ssrfVC8x4gG','Z6a7qyGLqOqZyH0ueYH6PnZvFE0Lcfyu8ehYWvvb3gozhePe4mU3QNRMIdLPKTF6','google','USED:bFDipTGOKvwjLMO9kWI5zjSkv4jEGFNKKdeRWjB9epQOmXR1',95,'127.0.0.1','2026-06-02 05:48:19','2026-06-02 05:43:10','2026-06-02 05:45:06'),(110,'I0RsqgF7NEa9a9e0q7lLkgbi70aViSzUjxRMmKgR','z9khk8UknpVmBKfvYN6sLF2Z9kdwEkAqkLzOmnR9ZtoM7kAJJ7nrJ5VjWEF05IOm','google','P8qSlz5xvqPm1uDITP8alCWPJ01Tb8Ao1HsDhkIUHEVbcRz6',95,'127.0.0.1','2026-06-02 11:53:26','2026-06-02 11:48:15','2026-06-02 11:48:26'),(111,'sY45mFyUcTFweaADWiDX5KynmPwvWi8ySLz4dg8K','jOnYqiaAz37l6c6fDMXSTdD1WUbJz1yZ4J28rMNoAF3ILBgrcxXAItPGbv74XxS5','google','USED:i8AI0SG5b22CTlkzIcrIslwb3zMdYb3PgfpcOjmNXNo6bOVa',95,'127.0.0.1','2026-06-02 11:56:35','2026-06-02 11:51:25','2026-06-02 11:51:45'),(112,'Xy5VMtFY2mQde8hy47a67MUP8E0OPe6TQu9Irjeq','zijNhthxPUs9JvYSjgOmt0caS6Mk4H9asNYsHZyn3uKoTRQuU2My4yTZPnmiuEWU','google','USED:E5sNFcKJqHTIblq5zly5XeEOUzDGUqAhjV8ksUB20fTXJn67',95,'127.0.0.1','2026-06-03 17:04:34','2026-06-03 16:59:10','2026-06-03 16:59:39');
/*!40000 ALTER TABLE `seguridad_auth_oauth_sesion` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_auth_proveedor`
--

DROP TABLE IF EXISTS `seguridad_auth_proveedor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_auth_proveedor` (
  `id_seguridad_auth_proveedor` bigint unsigned NOT NULL AUTO_INCREMENT,
  `codigo` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logo_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_habilitado` tinyint(1) NOT NULL DEFAULT '0',
  `is_predeterminado` tinyint(1) NOT NULL DEFAULT '0',
  `orden` smallint unsigned NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_auth_proveedor`) USING BTREE,
  UNIQUE KEY `seguridad_auth_proveedor_codigo_unique` (`codigo`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_auth_proveedor`
--

LOCK TABLES `seguridad_auth_proveedor` WRITE;
/*!40000 ALTER TABLE `seguridad_auth_proveedor` DISABLE KEYS */;
INSERT INTO `seguridad_auth_proveedor` VALUES (1,'local','Autenticación local','Correo y contraseña con JWT (Laravel). Método predeterminado.',NULL,1,1,0,'2026-05-20 10:24:42','2026-05-20 16:09:28'),(2,'microsoft','Microsoft (Entra ID)','Inicio de sesión con cuenta Microsoft / Azure AD.',NULL,0,0,1,'2026-05-20 10:24:42','2026-05-20 16:09:28'),(3,'google','Google','Inicio de sesión con cuenta Google (OAuth 2.0).',NULL,0,0,2,'2026-05-20 10:24:42','2026-05-20 16:09:28');
/*!40000 ALTER TABLE `seguridad_auth_proveedor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_auth_proveedor_config`
--

DROP TABLE IF EXISTS `seguridad_auth_proveedor_config`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_auth_proveedor_config` (
  `id_seguridad_auth_proveedor_config` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_seguridad_auth_proveedor` bigint unsigned NOT NULL,
  `clave` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `valor` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `etiqueta` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `es_secreto` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_auth_proveedor_config`) USING BTREE,
  UNIQUE KEY `uq_auth_prov_config_clave` (`id_seguridad_auth_proveedor`,`clave`) USING BTREE,
  CONSTRAINT `fk_auth_prov_config_prov` FOREIGN KEY (`id_seguridad_auth_proveedor`) REFERENCES `seguridad_auth_proveedor` (`id_seguridad_auth_proveedor`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_auth_proveedor_config`
--

LOCK TABLES `seguridad_auth_proveedor_config` WRITE;
/*!40000 ALTER TABLE `seguridad_auth_proveedor_config` DISABLE KEYS */;
INSERT INTO `seguridad_auth_proveedor_config` VALUES (1,2,'CLIENT_ID',NULL,'Application (client) ID',0,'2026-05-20 10:24:42','2026-05-20 10:24:42'),(2,2,'CLIENT_SECRET',NULL,'Client secret',1,'2026-05-20 10:24:42','2026-05-20 10:24:42'),(3,2,'TENANT_ID','common','Tenant ID (common = multi-tenant)',0,'2026-05-20 10:24:42','2026-05-20 10:24:42'),(4,2,'REDIRECT_URI','http://localhost:8000/api/auth/oauth/callback/microsoft','Redirect URI (API callback)',0,'2026-05-20 10:24:42','2026-05-20 18:48:45'),(5,3,'CLIENT_ID','738626213234-areus6ls1n3fro3f6a66btbgidge8hgj.apps.googleusercontent.com','Client ID',0,'2026-05-20 10:24:42','2026-05-20 18:48:26'),(6,3,'CLIENT_SECRET','eyJpdiI6IkNqSXFnY1BJQlVhRVZFemtybk5ORkE9PSIsInZhbHVlIjoidG5lTE9nRTkrTDF4bmVJVGtKVndmdElxOVFLa3NLOGVDSW9oVDdwSUFXZkJBWXpGa3h6L2JVRWV4SGJ0NlJJMyIsIm1hYyI6IjJhYTAxMWQxZThjNmQzYzRmMmJmZjE1YTliYmFmY2QzM2IyMWMyMjhhMjkzNWY5YzQ1MGMxZDhmNmQ4MjQ0NGQiLCJ0YWciOiIifQ==','Client secret',1,'2026-05-20 10:24:42','2026-05-20 18:48:45'),(7,3,'REDIRECT_URI','http://localhost:8000/api/auth/oauth/callback/google','Redirect URI (API callback)',0,'2026-05-20 10:24:42','2026-05-20 18:48:45');
/*!40000 ALTER TABLE `seguridad_auth_proveedor_config` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_menu_objetos_roles`
--

DROP TABLE IF EXISTS `seguridad_menu_objetos_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_menu_objetos_roles` (
  `id_roles` int NOT NULL,
  `id_menu_objetos` int NOT NULL,
  PRIMARY KEY (`id_roles`,`id_menu_objetos`) USING BTREE,
  KEY `fk_smor_roles` (`id_roles`) USING BTREE,
  KEY `fk_smor_menu_objetos` (`id_menu_objetos`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_menu_objetos_roles`
--

LOCK TABLES `seguridad_menu_objetos_roles` WRITE;
/*!40000 ALTER TABLE `seguridad_menu_objetos_roles` DISABLE KEYS */;
INSERT INTO `seguridad_menu_objetos_roles` VALUES (22,255),(22,257),(22,259);
/*!40000 ALTER TABLE `seguridad_menu_objetos_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_modulo_objetos_roles`
--

DROP TABLE IF EXISTS `seguridad_modulo_objetos_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_modulo_objetos_roles` (
  `id_roles` int NOT NULL,
  `id_modulo_objetos` int unsigned NOT NULL,
  PRIMARY KEY (`id_roles`,`id_modulo_objetos`) USING BTREE,
  KEY `fk_smor_roles` (`id_roles`) USING BTREE,
  KEY `fk_smor_modulo_objetos` (`id_modulo_objetos`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_modulo_objetos_roles`
--

LOCK TABLES `seguridad_modulo_objetos_roles` WRITE;
/*!40000 ALTER TABLE `seguridad_modulo_objetos_roles` DISABLE KEYS */;
/*!40000 ALTER TABLE `seguridad_modulo_objetos_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_perfil`
--

DROP TABLE IF EXISTS `seguridad_perfil`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_perfil` (
  `id_perfil` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'S' COMMENT 'Estado del usuario: S = Activo, N = Inactivo',
  PRIMARY KEY (`id_perfil`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_perfil`
--

LOCK TABLES `seguridad_perfil` WRITE;
/*!40000 ALTER TABLE `seguridad_perfil` DISABLE KEYS */;
INSERT INTO `seguridad_perfil` VALUES (1,'ADMINISTRADOR','2025-01-16 16:31:29','2025-02-22 00:11:47','S');
/*!40000 ALTER TABLE `seguridad_perfil` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_perfil_users`
--

DROP TABLE IF EXISTS `seguridad_perfil_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_perfil_users` (
  `id_perfil_users` int NOT NULL AUTO_INCREMENT,
  `id_usuario` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `id_perfil` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_perfil_users`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=73 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_perfil_users`
--

LOCK TABLES `seguridad_perfil_users` WRITE;
/*!40000 ALTER TABLE `seguridad_perfil_users` DISABLE KEYS */;
INSERT INTO `seguridad_perfil_users` VALUES (62,'95','1','2026-05-20 22:06:57'),(70,'101','22','2026-06-06 06:09:58'),(71,'107','24','2026-10-15 04:15:18'),(72,'107','1','2026-12-11 19:42:44');
/*!40000 ALTER TABLE `seguridad_perfil_users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_roles`
--

DROP TABLE IF EXISTS `seguridad_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_roles` (
  `id_roles` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'S' COMMENT 'Estado del usuario: S = Activo, N = Inactivo',
  `requiere_2fa` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id_roles`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_roles`
--

LOCK TABLES `seguridad_roles` WRITE;
/*!40000 ALTER TABLE `seguridad_roles` DISABLE KEYS */;
INSERT INTO `seguridad_roles` VALUES (1,'ACCESO GENERAL','2025-01-15 21:51:11','2025-02-22 00:09:03','S',0);
/*!40000 ALTER TABLE `seguridad_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_roles_menu`
--

DROP TABLE IF EXISTS `seguridad_roles_menu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_roles_menu` (
  `id_roles` int DEFAULT NULL,
  `id_menu` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_roles_menu`
--

LOCK TABLES `seguridad_roles_menu` WRITE;
/*!40000 ALTER TABLE `seguridad_roles_menu` DISABLE KEYS */;
INSERT INTO `seguridad_roles_menu` VALUES (7,86),(7,87),(7,88),(7,89),(7,90),(7,91),(7,93),(7,94),(7,95),(7,96),(7,97),(7,98),(7,99),(7,102),(7,103),(7,104),(7,105),(7,106),(23,106),(7,107),(23,107),(22,152),(22,194),(22,157),(22,156),(22,209),(22,210),(22,211),(22,212),(22,213),(22,214),(22,215),(22,216),(22,217),(22,218),(22,219),(22,220),(22,221),(22,222),(22,223),(22,66),(1,200),(1,199),(1,198),(1,162),(1,161),(1,160),(1,158),(1,159),(1,152),(1,250),(22,250),(24,162),(24,161),(24,160),(24,158),(24,159),(1,252),(1,253),(1,254),(1,255),(1,256),(1,257),(1,258),(24,252),(24,253),(24,254),(24,255),(24,256),(24,257),(24,258),(1,259),(24,259),(1,260),(24,260),(1,261),(24,261),(1,262),(24,262),(1,263),(24,263);
/*!40000 ALTER TABLE `seguridad_roles_menu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_roles_modulo`
--

DROP TABLE IF EXISTS `seguridad_roles_modulo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_roles_modulo` (
  `id_roles` int unsigned NOT NULL,
  `id_modulo` int unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_roles_modulo`
--

LOCK TABLES `seguridad_roles_modulo` WRITE;
/*!40000 ALTER TABLE `seguridad_roles_modulo` DISABLE KEYS */;
INSERT INTO `seguridad_roles_modulo` VALUES (23,46,'2026-05-28 22:04:13','2026-05-28 22:04:13'),(22,66,'2026-06-06 17:00:05','2026-06-06 17:00:05'),(22,76,'2026-06-06 17:00:05','2026-06-06 17:00:05'),(22,85,'2026-06-06 17:00:05','2026-06-06 17:00:05'),(22,81,'2026-06-06 17:00:05','2026-06-06 17:00:05'),(22,84,'2026-06-06 17:00:05','2026-06-06 17:00:05'),(22,68,'2026-06-06 17:00:05','2026-06-06 17:00:05'),(1,78,'2026-10-12 07:22:54','2026-10-12 07:22:54'),(1,69,'2026-10-12 07:22:54','2026-10-12 07:22:54'),(1,66,'2026-10-12 07:22:54','2026-10-12 07:22:54'),(1,85,'2026-10-12 07:22:54','2026-10-12 07:22:54'),(1,96,'2026-10-12 07:22:54','2026-10-12 07:22:54'),(24,69,'2026-10-15 04:15:08','2026-10-15 04:15:08'),(1,97,'2026-12-09 21:33:13','2026-12-09 21:33:13'),(1,98,'2026-12-09 21:33:13','2026-12-09 21:33:13'),(24,97,'2026-12-09 21:33:13','2026-12-09 21:33:13'),(24,98,'2026-12-09 21:33:13','2026-12-09 21:33:13');
/*!40000 ALTER TABLE `seguridad_roles_modulo` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_roles_modulo_inactivo`
--

DROP TABLE IF EXISTS `seguridad_roles_modulo_inactivo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_roles_modulo_inactivo` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_roles` bigint unsigned NOT NULL,
  `id_modulo` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `rol_modulo_inactivo_uq` (`id_roles`,`id_modulo`) USING BTREE,
  KEY `seguridad_roles_modulo_inactivo_id_roles_index` (`id_roles`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_roles_modulo_inactivo`
--

LOCK TABLES `seguridad_roles_modulo_inactivo` WRITE;
/*!40000 ALTER TABLE `seguridad_roles_modulo_inactivo` DISABLE KEYS */;
INSERT INTO `seguridad_roles_modulo_inactivo` VALUES (17,1,44,'2026-06-06 00:55:44','2026-06-06 00:55:44'),(18,1,81,'2026-06-14 23:20:48','2026-06-14 23:20:48'),(19,1,84,'2026-06-14 23:50:00','2026-06-14 23:50:00');
/*!40000 ALTER TABLE `seguridad_roles_modulo_inactivo` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_roles_perfil`
--

DROP TABLE IF EXISTS `seguridad_roles_perfil`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_roles_perfil` (
  `id_roles_perfil` int NOT NULL AUTO_INCREMENT,
  `id_perfil` int DEFAULT NULL,
  `id_roles` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_roles_perfil`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_roles_perfil`
--

LOCK TABLES `seguridad_roles_perfil` WRITE;
/*!40000 ALTER TABLE `seguridad_roles_perfil` DISABLE KEYS */;
INSERT INTO `seguridad_roles_perfil` VALUES (1,1,1,'2026-05-20 22:06:57'),(11,16,6,'2026-02-13 08:42:11'),(12,18,17,'2026-03-06 20:31:17'),(14,20,19,'2026-03-19 16:45:58'),(16,19,19,'2026-03-31 14:51:02'),(17,21,21,'2026-04-13 18:45:13'),(18,2,16,'2026-04-13 19:04:41'),(20,23,23,'2026-05-28 22:05:34'),(21,22,22,'2026-06-06 06:09:40'),(22,24,24,'2026-10-15 04:13:15');
/*!40000 ALTER TABLE `seguridad_roles_perfil` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_roles_sidebar_orden`
--

DROP TABLE IF EXISTS `seguridad_roles_sidebar_orden`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_roles_sidebar_orden` (
  `id_seguridad_roles_sidebar_orden` int unsigned NOT NULL AUTO_INCREMENT,
  `id_roles` int NOT NULL,
  `tipo` char(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_menu` int unsigned DEFAULT NULL,
  `id_modulo` int unsigned DEFAULT NULL,
  `orden` int unsigned NOT NULL DEFAULT '0',
  `nombre_sidebar` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `icon_sidebar` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_roles_sidebar_orden`) USING BTREE,
  KEY `idx_roles_sidebar_orden` (`id_roles`,`orden`) USING BTREE,
  KEY `idx_roles_sidebar_menu` (`id_roles`,`tipo`,`id_menu`) USING BTREE,
  KEY `idx_roles_sidebar_modulo` (`id_roles`,`tipo`,`id_modulo`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=670 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_roles_sidebar_orden`
--

LOCK TABLES `seguridad_roles_sidebar_orden` WRITE;
/*!40000 ALTER TABLE `seguridad_roles_sidebar_orden` DISABLE KEYS */;
INSERT INTO `seguridad_roles_sidebar_orden` VALUES (565,22,'modulo',NULL,68,0,'SEO & Metadatos','manage_search','2026-06-06 15:20:24','2026-06-06 15:20:24'),(566,22,'modulo',NULL,85,1,'Orden del sidebar','dataset','2026-06-06 15:20:24','2026-06-06 15:20:24'),(568,22,'modulo',NULL,76,3,'Masajes & Servicios','spa','2026-06-06 15:20:24','2026-06-06 15:20:24'),(571,22,'modulo',NULL,81,6,'Planes & Precios','price_check','2026-06-06 15:20:24','2026-06-06 15:20:24'),(572,22,'modulo',NULL,66,7,'Contacto','connect_without_contact','2026-06-06 15:20:24','2026-06-06 15:20:24'),(573,22,'modulo',NULL,84,8,'Publicaciones / Blog','article','2026-06-06 15:20:24','2026-06-06 15:20:24'),(638,1,'modulo',NULL,68,12,'SEO & Metadatos','manage_search','2026-07-11 08:34:56','2026-07-11 08:34:56'),(659,1,'modulo',NULL,69,0,'Administración','settings','2026-10-12 10:11:46','2026-10-12 10:11:46'),(660,1,'modulo',NULL,78,1,'Accesos & Seguridad','security','2026-10-12 10:11:46','2026-10-12 10:11:46'),(661,1,'modulo',NULL,85,2,'Orden del sidebar','dataset','2026-10-12 10:11:46','2026-10-12 10:11:46'),(664,1,'modulo',NULL,66,5,'Contacto','connect_without_contact','2026-10-12 10:11:46','2026-10-12 10:11:46'),(668,1,'modulo',NULL,96,9,'SEO & Metadatos','manage_search','2026-10-12 10:11:46','2026-10-12 10:11:46'),(669,1,'menu',161,NULL,13,'Backup DB',NULL,'2026-12-09 22:16:56','2026-12-09 22:17:04');
/*!40000 ALTER TABLE `seguridad_roles_sidebar_orden` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_usuario_2fa`
--

DROP TABLE IF EXISTS `seguridad_usuario_2fa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_usuario_2fa` (
  `id_seguridad_usuario_2fa` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_usuario` bigint unsigned NOT NULL,
  `secret_cifrado` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `is_habilitado` tinyint(1) NOT NULL DEFAULT '0',
  `habilitado_at` timestamp NULL DEFAULT NULL,
  `recovery_codes_hash` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_usuario_2fa`) USING BTREE,
  UNIQUE KEY `seguridad_usuario_2fa_id_usuario_unique` (`id_usuario`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_usuario_2fa`
--

LOCK TABLES `seguridad_usuario_2fa` WRITE;
/*!40000 ALTER TABLE `seguridad_usuario_2fa` DISABLE KEYS */;
INSERT INTO `seguridad_usuario_2fa` VALUES (1,95,'eyJpdiI6Im1qK3cweXh5TGdlK3labmZ5TXlWSWc9PSIsInZhbHVlIjoiQjBOaU5PQmtCa1lLOHAzOEVwcGd5emxlK3BXWTVtd3UyNkFnTmwyM0pPZ1lYbFJ3RHFLYlR4YXFXVjRaUTlvOCIsIm1hYyI6IjMxNDZjZTIzZTc0MmRkY2NkYzk0YjFiZDJkOGFkMTM3Y2NiNjExNDZmMWU1N2VjNmM4YmU2NmUxYmM0ZjI1ZDgiLCJ0YWciOiIifQ==',0,NULL,NULL,'2026-05-20 16:10:58','2026-05-20 16:10:58'),(4,107,'eyJpdiI6InRXcFRlbFJvUEFKbzRPYndEODZRalE9PSIsInZhbHVlIjoiRXkrOFMxZEMyODh1QWVuOGxUYWVGRnQyMm9hOGgvdzViYzhtSzlUZ0tKMEM3YStQcDh2TUx0RGlXQjc0b0owTyIsIm1hYyI6ImNmMGY3MjBiOWQxZDBhMDE5OTMyOTdkMjA5NDhlOGRhNjkzMzk5ZWZhNTkxNWZiMzA2MTU1MGVlZTBhMDhkOGEiLCJ0YWciOiIifQ==',0,NULL,NULL,'2026-10-15 04:16:22','2026-10-15 04:16:22');
/*!40000 ALTER TABLE `seguridad_usuario_2fa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_usuario_2fa_dispositivo_confiable`
--

DROP TABLE IF EXISTS `seguridad_usuario_2fa_dispositivo_confiable`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_usuario_2fa_dispositivo_confiable` (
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
  KEY `usr_2fa_disp_conf_exp_idx` (`expires_at`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_usuario_2fa_dispositivo_confiable`
--

LOCK TABLES `seguridad_usuario_2fa_dispositivo_confiable` WRITE;
/*!40000 ALTER TABLE `seguridad_usuario_2fa_dispositivo_confiable` DISABLE KEYS */;
/*!40000 ALTER TABLE `seguridad_usuario_2fa_dispositivo_confiable` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_usuario_auth_config`
--

DROP TABLE IF EXISTS `seguridad_usuario_auth_config`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_usuario_auth_config` (
  `id_seguridad_usuario_auth_config` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_usuario` bigint unsigned NOT NULL,
  `permitir_local` tinyint(1) NOT NULL DEFAULT '1',
  `permitir_google` tinyint(1) NOT NULL DEFAULT '1',
  `permitir_microsoft` tinyint(1) NOT NULL DEFAULT '1',
  `requiere_2fa` tinyint(1) NOT NULL DEFAULT '0',
  `permite_2fa_voluntario` tinyint(1) NOT NULL DEFAULT '1',
  `metodo_predeterminado` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seguridad_usuario_auth_config`) USING BTREE,
  UNIQUE KEY `seguridad_usuario_auth_config_id_usuario_unique` (`id_usuario`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_usuario_auth_config`
--

LOCK TABLES `seguridad_usuario_auth_config` WRITE;
/*!40000 ALTER TABLE `seguridad_usuario_auth_config` DISABLE KEYS */;
INSERT INTO `seguridad_usuario_auth_config` VALUES (1,95,1,1,1,0,1,'google','2026-05-20 20:49:27','2026-05-20 20:49:27');
/*!40000 ALTER TABLE `seguridad_usuario_auth_config` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_usuario_menu_favorito`
--

DROP TABLE IF EXISTS `seguridad_usuario_menu_favorito`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_usuario_menu_favorito` (
  `id_favorito` int unsigned NOT NULL AUTO_INCREMENT,
  `id_usuario` bigint unsigned NOT NULL,
  `id_roles` int unsigned NOT NULL DEFAULT '0',
  `path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_menu` int unsigned DEFAULT NULL,
  `id_modulo` int unsigned DEFAULT NULL,
  `nombre` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `orden` int unsigned NOT NULL DEFAULT '0',
  `visitas` int unsigned NOT NULL DEFAULT '0',
  `ultima_visita` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_favorito`) USING BTREE,
  UNIQUE KEY `uq_usuario_rol_menu_favorito_path` (`id_usuario`,`id_roles`,`path`) USING BTREE,
  KEY `idx_favorito_usuario_visita` (`id_usuario`,`ultima_visita`) USING BTREE,
  KEY `idx_favorito_usuario_rol` (`id_usuario`,`id_roles`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_usuario_menu_favorito`
--

LOCK TABLES `seguridad_usuario_menu_favorito` WRITE;
/*!40000 ALTER TABLE `seguridad_usuario_menu_favorito` DISABLE KEYS */;
INSERT INTO `seguridad_usuario_menu_favorito` VALUES (2,95,1,'/menu/index',70,NULL,'Menú',NULL,1,645,'2026-06-03 18:14:27','2026-05-22 21:52:47','2026-06-03 18:14:27'),(3,95,1,'/informe-sistema/index',NULL,44,'Informe Sistema','analytics',2,242,'2026-06-03 18:14:57','2026-05-22 21:57:50','2026-06-03 18:14:57'),(4,95,1,'/ejemplares/index',102,NULL,'Ejemplares','collections',3,94,'2026-05-26 07:07:19','2026-05-22 22:25:34','2026-05-26 07:07:19'),(5,95,1,'/cotizacion/index',105,NULL,'Cotizador Web','calculate',4,39134,'2026-06-03 17:11:24','2026-05-22 23:50:43','2026-06-03 17:11:24');
/*!40000 ALTER TABLE `seguridad_usuario_menu_favorito` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguridad_usuario_oauth`
--

DROP TABLE IF EXISTS `seguridad_usuario_oauth`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguridad_usuario_oauth` (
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
  KEY `seguridad_usuario_oauth_id_usuario_foreign` (`id_usuario`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguridad_usuario_oauth`
--

LOCK TABLES `seguridad_usuario_oauth` WRITE;
/*!40000 ALTER TABLE `seguridad_usuario_oauth` DISABLE KEYS */;
INSERT INTO `seguridad_usuario_oauth` VALUES (1,95,'google','118004800935764570309','ghiovani666@gmail.com','https://lh3.googleusercontent.com/a/ACg8ocLIsyXRBga_0KopugMtCUmHaPEWZqdiv1HDNLF13ufw9Lp6J-k=s96-c','2026-05-20 19:13:56','2026-05-20 19:13:56');
/*!40000 ALTER TABLE `seguridad_usuario_oauth` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sistema_menu`
--

DROP TABLE IF EXISTS `sistema_menu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sistema_menu` (
  `id_menu` int NOT NULL AUTO_INCREMENT,
  `id_modulo` int DEFAULT NULL,
  `id_menu_padre` bigint unsigned DEFAULT NULL,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'S' COMMENT 'Estado del usuario: S = Activo, N = Inactivo',
  `orden` int unsigned NOT NULL DEFAULT '0',
  `orden_sidebar` int unsigned DEFAULT NULL,
  `Icon` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  PRIMARY KEY (`id_menu`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=264 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sistema_menu`
--

LOCK TABLES `sistema_menu` WRITE;
/*!40000 ALTER TABLE `sistema_menu` DISABLE KEYS */;
INSERT INTO `sistema_menu` VALUES (20,5,NULL,'Usuarios','/usuarios/index','2025-01-28 10:58:31','2026-06-06 07:56:38','N',1,NULL,NULL),(21,5,NULL,'Perfil','/perfiles/index','2025-01-28 10:58:31','2026-06-06 07:56:38','N',2,NULL,NULL),(22,5,NULL,'Roles','/roles/index','2025-01-28 10:58:31','2026-06-06 07:56:38','N',3,NULL,NULL),(142,71,NULL,'✉️ Mensajes Recibidos','/contacto-mensajes/index','2026-06-06 06:54:18','2026-06-06 07:56:38','S',14,1,'mark_email_unread'),(152,66,NULL,'Mensajes recibidos','/contacto-mensajes/index','2026-06-06 06:54:21','2026-10-12 10:11:46','S',1,NULL,NULL),(158,69,NULL,'Menú','/menu/index','2026-06-06 06:54:21','2026-10-12 10:11:45','S',0,NULL,NULL),(159,69,NULL,'Objetos / Permisos','/objetos/index','2026-06-06 06:54:21','2026-10-12 10:11:46','S',1,NULL,NULL),(160,69,NULL,'Etiquetas de menú','/administracion-etiquetas/index','2026-06-06 06:54:21','2026-10-12 10:11:46','N',2,NULL,NULL),(161,69,NULL,'Backup DB','/backup/index','2026-06-06 06:54:21','2026-12-09 22:17:04','N',3,NULL,NULL),(162,69,NULL,'Acceso Google','/configuracion/auth-proveedor','2026-06-06 06:54:21','2026-10-12 10:11:46','S',4,NULL,NULL),(185,53,NULL,'Mensajes Recibidos','/contacto-mensajes/index','2026-06-06 06:55:32','2026-06-06 07:56:38','S',2,NULL,NULL),(189,52,NULL,'Mensajes','/contacto-mensajes/index','2026-06-06 06:55:32','2026-06-06 07:56:38','S',1,NULL,NULL),(198,78,NULL,'Usuarios','/usuarios/index','2026-06-06 07:47:40','2026-10-12 10:11:46','S',0,NULL,NULL),(199,78,NULL,'Roles','/roles/index','2026-06-06 07:47:40','2026-10-12 10:11:46','S',2,NULL,NULL),(200,78,NULL,'Perfiles','/perfiles/index','2026-06-06 07:47:41','2026-10-12 10:11:46','S',1,NULL,NULL),(201,79,NULL,'Usuarios','/usuarios/index','2026-06-06 07:47:49','2026-06-06 07:56:38','N',1,NULL,NULL),(202,79,NULL,'Roles','/roles/index','2026-06-06 07:47:49','2026-06-06 07:56:38','N',2,NULL,NULL),(203,79,NULL,'Perfil','/perfiles/index','2026-06-06 07:47:49','2026-06-06 07:56:38','N',3,NULL,NULL),(204,79,NULL,'Menú Admin','/menu/index','2026-06-06 07:47:50','2026-06-06 07:56:38','N',4,NULL,NULL),(205,79,NULL,'Ordenar Admin','/menu/orden','2026-06-06 07:47:50','2026-06-06 07:56:38','N',5,NULL,NULL),(250,69,NULL,'Plantillas de correo','/plantillas-correo/index','2026-10-12 22:04:55','2026-12-09 21:33:13','S',100,NULL,'mark_email_read'),(252,97,NULL,'Inicio','/sitio-web/inicio','2026-12-09 21:33:13','2026-12-09 21:33:13','S',0,NULL,'home'),(253,97,NULL,'Nosotros','/sitio-web/nosotros','2026-12-09 21:33:13','2026-12-09 21:33:13','S',1,NULL,'groups'),(254,97,NULL,'Servicios','/sitio-web/servicios','2026-12-09 21:33:13','2026-12-09 21:33:13','S',2,NULL,'local_shipping'),(255,97,NULL,'Contacto','/sitio-web/contacto','2026-12-09 21:33:13','2026-12-09 21:33:13','S',6,NULL,'call'),(256,97,NULL,'Bolsa de trabajo (página)','/sitio-web/bolsa-trabajo','2026-12-09 21:33:13','2026-12-10 21:50:21','N',7,NULL,'badge'),(257,98,NULL,'Convocatorias','/bolsa/convocatorias','2026-12-09 21:33:13','2026-12-10 21:50:21','N',0,NULL,'campaign'),(258,98,NULL,'Postulaciones','/bolsa/postulaciones','2026-12-09 21:33:13','2026-12-10 21:50:21','N',1,NULL,'assignment_ind'),(259,97,NULL,'Encabezado','/sitio-web/encabezado','2026-12-10 21:50:22','2026-12-10 21:50:22','S',8,NULL,'web_asset'),(260,97,NULL,'Pie de página','/sitio-web/pie','2026-12-10 21:50:22','2026-12-10 21:50:22','S',9,NULL,'vertical_align_bottom'),(261,97,NULL,'Servicio · Combustibles','/sitio-web/servicio-combustibles','2026-12-11 18:50:09','2026-12-11 18:50:09','S',3,NULL,'local_gas_station'),(262,97,NULL,'Servicio · Carga general','/sitio-web/servicio-carga','2026-12-11 18:50:09','2026-12-11 18:50:09','S',4,NULL,'inventory_2'),(263,97,NULL,'Servicio · Escolta','/sitio-web/servicio-escolta','2026-12-11 18:50:09','2026-12-11 18:50:09','S',5,NULL,'directions_car');
/*!40000 ALTER TABLE `sistema_menu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sistema_menu_objetos`
--

DROP TABLE IF EXISTS `sistema_menu_objetos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sistema_menu_objetos` (
  `id_menu_objetos` int NOT NULL AUTO_INCREMENT,
  `id_menu` int DEFAULT NULL,
  `id_objetos` int DEFAULT NULL,
  `selected` bit(1) DEFAULT NULL,
  `orden` int DEFAULT NULL,
  `estado` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'S' COMMENT 'Estado del usuario: S = Activo, N = Inactivo',
  PRIMARY KEY (`id_menu_objetos`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=282 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sistema_menu_objetos`
--

LOCK TABLES `sistema_menu_objetos` WRITE;
/*!40000 ALTER TABLE `sistema_menu_objetos` DISABLE KEYS */;
INSERT INTO `sistema_menu_objetos` VALUES (100,21,23,NULL,NULL,NULL,NULL,NULL,'S'),(101,21,24,NULL,NULL,NULL,NULL,NULL,'S'),(102,21,25,NULL,NULL,NULL,NULL,NULL,'S'),(103,21,26,NULL,NULL,NULL,NULL,NULL,'S'),(104,21,27,NULL,NULL,NULL,NULL,NULL,'S'),(105,21,28,NULL,NULL,NULL,NULL,NULL,'S'),(108,21,31,NULL,NULL,NULL,NULL,NULL,'S'),(111,22,23,NULL,NULL,NULL,NULL,NULL,'S'),(112,22,24,NULL,NULL,NULL,NULL,NULL,'S'),(113,22,25,NULL,NULL,NULL,NULL,NULL,'S'),(115,22,27,NULL,NULL,NULL,NULL,NULL,'S'),(116,22,28,NULL,NULL,NULL,NULL,NULL,'S'),(201,20,23,NULL,0,NULL,'2026-02-12 15:06:40','2026-02-12 15:06:40','S'),(202,20,24,NULL,0,NULL,'2026-02-12 15:06:42','2026-02-12 15:06:42','S'),(203,20,25,NULL,0,NULL,'2026-02-12 15:06:45','2026-02-12 15:06:45','S'),(204,20,26,NULL,0,NULL,'2026-02-12 15:06:46','2026-02-12 15:06:46','S'),(205,20,27,NULL,0,NULL,'2026-02-12 15:06:48','2026-02-12 15:06:48','S'),(206,20,28,NULL,0,NULL,'2026-02-12 15:06:50','2026-02-12 15:06:50','S'),(207,20,30,NULL,0,NULL,'2026-02-12 15:06:52','2026-02-12 15:06:52','S'),(261,22,32,NULL,0,NULL,'2026-05-20 22:34:55','2026-05-20 22:34:55','S'),(262,22,34,NULL,0,NULL,'2026-05-20 22:34:56','2026-05-20 22:34:56','S'),(264,22,30,NULL,0,NULL,'2026-05-20 22:35:24','2026-05-20 22:35:24','S'),(265,22,31,NULL,0,NULL,'2026-05-20 22:35:25','2026-05-20 22:35:25','S');
/*!40000 ALTER TABLE `sistema_menu_objetos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sistema_modulo`
--

DROP TABLE IF EXISTS `sistema_modulo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sistema_modulo` (
  `id_modulo` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'S' COMMENT 'Estado del usuario: S = Activo, N = Inactivo',
  `Icon` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Nivel` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Orden` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `orden_sidebar` int unsigned DEFAULT NULL,
  `expanded` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_modulo`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=99 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sistema_modulo`
--

LOCK TABLES `sistema_modulo` WRITE;
/*!40000 ALTER TABLE `sistema_modulo` DISABLE KEYS */;
INSERT INTO `sistema_modulo` VALUES (5,'Accesos',NULL,'N','security',NULL,'70',11,NULL,'2026-06-06 07:48:08','2025-01-16 10:56:25'),(39,'Ordernar Admin','/menu/orden','N','compare_arrows',NULL,'3',NULL,NULL,'2026-06-06 07:49:22','2026-05-21 23:18:00'),(52,'Mensajes de Contactos','/contacto-mensajes/index','N','mark_email_unread',NULL,'60',NULL,NULL,'2026-06-06 07:49:22','2026-06-06 05:39:06'),(53,'Contactos','/pagina-contacto/index','N','connect_without_contact',NULL,'31',NULL,NULL,'2026-06-06 07:49:22','2026-06-06 05:40:59'),(66,'Contacto',NULL,'S','connect_without_contact','1','70',NULL,NULL,'2026-06-06 14:50:22','2026-06-06 06:54:21'),(69,'Administración',NULL,'S','settings','1','100',NULL,NULL,'2026-06-06 14:50:06','2026-06-06 06:54:21'),(71,'? Sitio Web',NULL,'N','language',NULL,'1',NULL,NULL,'2026-06-06 07:49:22','2026-06-06 06:54:26'),(74,'Metadatos','/metadatospagina/index','N',NULL,NULL,NULL,NULL,NULL,'2026-06-06 07:45:58','2026-06-06 07:36:42'),(78,'Accesos & Seguridad',NULL,'S','security','1','110',NULL,NULL,'2026-06-06 14:49:56','2026-06-06 07:47:40'),(79,'Administracion',NULL,'N','manage_accounts',NULL,'1',NULL,NULL,'2026-06-06 07:48:08','2026-06-06 07:47:49'),(85,'Orden del sidebar','/menu/orden','S','dataset',NULL,NULL,NULL,NULL,'2026-06-06 14:52:40','2026-06-06 14:52:40'),(96,'SEO & Metadatos','/metadatospagina/index','S','manage_search',NULL,NULL,NULL,NULL,'2026-09-27 17:29:58','2026-09-27 17:29:58'),(97,'Sitio web',NULL,'S','language','1','5',NULL,NULL,'2026-12-09 21:33:13','2026-12-09 21:33:13'),(98,'Bolsa de trabajo',NULL,'N','work','1','6',NULL,NULL,'2026-12-10 21:50:21','2026-12-09 21:33:13');
/*!40000 ALTER TABLE `sistema_modulo` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sistema_modulo_objetos`
--

DROP TABLE IF EXISTS `sistema_modulo_objetos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sistema_modulo_objetos` (
  `id_modulo_objetos` int unsigned NOT NULL AUTO_INCREMENT,
  `id_modulo` int unsigned NOT NULL,
  `id_objetos` int unsigned NOT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `orden` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_modulo_objetos`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sistema_modulo_objetos`
--

LOCK TABLES `sistema_modulo_objetos` WRITE;
/*!40000 ALTER TABLE `sistema_modulo_objetos` DISABLE KEYS */;
/*!40000 ALTER TABLE `sistema_modulo_objetos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sistema_objetos`
--

DROP TABLE IF EXISTS `sistema_objetos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sistema_objetos` (
  `id_objetos` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_objetos`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sistema_objetos`
--

LOCK TABLES `sistema_objetos` WRITE;
/*!40000 ALTER TABLE `sistema_objetos` DISABLE KEYS */;
INSERT INTO `sistema_objetos` VALUES (23,'EDITAR','2025-01-14 02:04:53','2025-01-14 02:04:53'),(24,'ELIMINAR','2025-01-14 02:04:53','2025-01-14 02:04:53'),(25,'BUSCAR','2025-01-14 02:04:53','2025-01-14 02:04:53'),(26,'EXPORTAR','2025-01-14 02:04:53','2025-01-14 02:04:53'),(27,'ACTUALIZAR','2025-01-14 02:04:53','2025-01-14 02:04:53'),(28,'CREAR','2025-01-14 02:04:53','2025-01-14 02:04:53'),(30,'AGREGAR PERFIL','2025-01-14 02:04:53','2025-01-14 02:04:53'),(31,'AGREGAR ROL','2025-01-14 02:04:53','2025-01-14 02:04:53'),(32,'AGREGAR PERMISO','2025-01-14 02:04:53','2025-01-14 02:04:53'),(34,'VER','2026-03-31 04:49:07','2026-03-31 04:49:07'),(35,'PEDIDO_DETALLE','2026-03-31 05:02:15','2026-03-31 05:02:15'),(36,'PEDIDO_ASIGNAR','2026-03-31 08:03:29','2026-03-31 08:03:29'),(37,'PEDIDO_LISTAR_TODOS','2026-03-31 16:41:41','2026-03-31 16:41:41');
/*!40000 ALTER TABLE `sistema_objetos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_owner` int DEFAULT NULL COMMENT 'Autor quien creo el usuario: d_usuario',
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `remember_token` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `Activo` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'S' COMMENT 'Estado del usuario: S = Activo, N = Inactivo',
  `es_administrador_principal` tinyint(1) NOT NULL DEFAULT '0',
  `avatar` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `google_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `microsoft_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `two_factor_recovery_codes` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `two_factor_secret` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `profile_photo_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_email_verified` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `users_email_unique` (`email`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=109 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (95,'Administrador Principal','admin@gmail.com',NULL,NULL,'$2y$12$bnyztJd0E4tfo03IAgPTDez7mUIH8L0Bekzm9HdFT2U4g6LGAEHTO',NULL,'2026-03-27 12:56:00','2026-07-18 20:07:46','S',1,'avatar/1784387266.jpg','118004800935764570309',NULL,NULL,NULL,NULL,'1'),(107,'Jose Huanca','josehuanca612@gmail.com',NULL,'2026-10-12 16:35:23','$2y$12$yAubAl7mOPvfZLYszzEuSO88aGZn47zJvJPDZ1HFCaxfcRTHRVSby',NULL,'2026-10-12 16:35:23','2026-12-11 19:43:21','S',0,NULL,NULL,NULL,NULL,NULL,NULL,'1');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

-- Restaurar claves foraneas despues de crear e insertar `users`.
ALTER TABLE `refresh_tokens`
  ADD CONSTRAINT `refresh_tokens_user_id_foreign`
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

ALTER TABLE `seguridad_auth_2fa_challenge`
  ADD CONSTRAINT `seguridad_auth_2fa_challenge_id_usuario_foreign`
  FOREIGN KEY (`id_usuario`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

ALTER TABLE `seguridad_usuario_2fa`
  ADD CONSTRAINT `seguridad_usuario_2fa_id_usuario_foreign`
  FOREIGN KEY (`id_usuario`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

ALTER TABLE `seguridad_usuario_2fa_dispositivo_confiable`
  ADD CONSTRAINT `seguridad_usuario_2fa_dispositivo_confiable_id_usuario_foreign`
  FOREIGN KEY (`id_usuario`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

ALTER TABLE `seguridad_usuario_auth_config`
  ADD CONSTRAINT `seguridad_usuario_auth_config_id_usuario_foreign`
  FOREIGN KEY (`id_usuario`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

ALTER TABLE `seguridad_usuario_oauth`
  ADD CONSTRAINT `seguridad_usuario_oauth_id_usuario_foreign`
  FOREIGN KEY (`id_usuario`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

--
-- Table structure for table `users_verify`
--

DROP TABLE IF EXISTS `users_verify`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users_verify` (
  `user_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `token` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`user_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=104 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users_verify`
--

LOCK TABLES `users_verify` WRITE;
/*!40000 ALTER TABLE `users_verify` DISABLE KEYS */;
INSERT INTO `users_verify` VALUES (46,'MWE6YVIAmA3RscMdX9R0nAoOI6XOWLwSTTy7M6skRZB8d6kLPkLyVTO2pkTTT4GQ','2025-08-17 11:20:02','2025-08-17 11:20:02'),(47,'Wog4Pvz3y2YzB68CFja91Bd4OsgGPCq2NB6eq9mCoRw245Wgse4BRaS2wQIq0HpP','2025-08-22 16:35:29','2025-08-22 16:35:29'),(53,'1MEfmwdn05wNqvyp8JXMhF6mKmdOUz1USz6ycsTDdUtp8SnUQisu95lxRVaSAUym','2025-09-29 23:27:36','2025-09-29 23:27:36'),(54,'lR3r4AcbHBgKYt7ybEx61Sa30c6Wwkc5kA8xwBS4kLo6U1qCADZmEEfgWorXthse','2025-10-01 21:56:14','2025-10-01 21:56:14'),(55,'XOZ79lqM5i8RP1AtoMS6uPupJOZBrEYBmS8dq9lMHv3OeeyLXr8OeXnvxcLqG59q','2025-10-02 13:19:56','2025-10-02 13:19:56'),(61,'TNAoATvHT39eiiraer7VgS18p0qUgMiCUWYuNkTyP4cLWHgscGMKhEDaGZIGZobW','2025-11-07 00:05:57','2025-11-07 00:05:57'),(64,'tJuBtGoqlN2cj5NjASROWN1gt0gja9jK5aYds15tJWbWltzW52YYSX81oxaqdLl0','2025-12-04 20:48:06','2025-12-04 20:48:06'),(65,'8fjbVFqP1pfEu5MJ1lizgjq7t63jB4Jq3Y0UnOSd2JqJvbFJZcujIU6P3M1NKeKM','2025-12-09 20:39:18','2025-12-09 20:39:18'),(66,'z7nAVr4xpv0k9gQo2OxOszp9JLQkqL4xcfkLdHTwan453pbGcL1Ems8nXr6srUpH','2025-12-09 22:47:57','2025-12-09 22:47:57'),(72,'EQcnOcG5Y7wInZbUFyPtqf5R1PW3vhU8LOXngBkgqXoR8fmAbLRayXr9HI4n11tt','2025-12-21 01:36:40','2025-12-21 01:36:40'),(74,'ygJIhAvGEkMMbyFhgU0AuiaayuBg9E7KSi3VW59ZKIxoMhc5Ww6Um7iaH66PvfLl','2025-12-28 01:18:10','2025-12-28 01:18:10'),(77,'yclUqroJ0AVDp9qksvWm072z3RH7YdxAPhf271icw5OjoOcq1QpPcg8MJsUUIk4H','2026-01-09 01:18:54','2026-01-09 01:18:54'),(78,'gyilQjUBtpCpgCFHzvEzYb6eTjQDNc7tCuEctCKz5fyaHNZv7g9NFQQHfYwUEHJH','2026-01-14 21:07:01','2026-01-14 21:07:01'),(79,'jLSIx1BMnlmhijnXDyEkCxZ0fPnc7EcwSZu7NbmAHBBrsJKBp6ECZhnIys4FoXOW','2026-01-19 17:57:44','2026-01-19 17:57:44'),(80,'j9MZUpKu3lEm59u2dlGrEHqXaBHSKxF1a3md17VHgvO91LUqwwzWYUYqzWYRN7XI','2026-01-23 23:42:59','2026-01-23 23:42:59'),(81,'2uW3ce0ZhsPPKS7S1YSCr4t2VJdaAcQRsIRlQTxQWL5T2nVfIrapeh9OgXW3Ogpg','2026-01-27 02:30:29','2026-01-27 02:30:29'),(86,'atATcxbGRxzZP27I22biOk4Td8SAAj2jw1okBuOQiGr7livUurhS45COsXt1NYDU','2026-02-10 09:16:35','2026-02-10 09:16:35'),(89,'KbWvaPpdjQmt9vESp9Yk2jhuEvSqGYDYef3SDai2MY11Rsr9bUfKY1gLR7I48cjr','2026-03-15 14:11:15','2026-03-15 14:11:15'),(93,'vvgf1jNp1nIo2YJ0RxeVpCaJ6zeyCyQtQMvZQYARKJrVrkaAknZbkfZkxCh1qOQn','2026-03-24 14:55:47','2026-03-24 14:55:47'),(94,'CkjPaUZ6ZID5tXgT5ileUFmkUM9kSAVbzGhWprzOmOvpvh5sTyLEGpZXYHzsD5hW','2026-03-25 12:55:58','2026-03-25 12:55:58'),(103,'4XbhsD8K0WasRFzPcCUB6mRWyZSeStu6374AurDXSueECKulEDX4abNSfiOV0Mzg','2026-07-03 17:57:41','2026-07-03 17:57:41');
/*!40000 ALTER TABLE `users_verify` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `web_contacto_mensaje`
--

DROP TABLE IF EXISTS `web_contacto_mensaje`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `web_contacto_mensaje` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `apellido` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `asunto` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `producto_interes` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_mensaje` date DEFAULT NULL,
  `telefono` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mensaje` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `email_enviado` enum('S','N') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'N',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `empresa` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tipo_servicio` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `acepto_privacidad` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'N',
  `origen` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado` enum('nuevo','atendido','descartado') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'nuevo',
  `nota_interna` text COLLATE utf8mb4_unicode_ci,
  `ip` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `web_contacto_mensaje`
--

LOCK TABLES `web_contacto_mensaje` WRITE;
/*!40000 ALTER TABLE `web_contacto_mensaje` DISABLE KEYS */;
INSERT INTO `web_contacto_mensaje` VALUES (22,'Jose Huanca',NULL,'josehuanca612@gmail.com','Solicitud de cotización',NULL,'2026-12-10','+51913395342','nececito informacion sobre ello','N','2026-12-10 22:44:16','2026-12-10 22:44:16','TECNOVEDADES','otro','S','web-contacto','nuevo',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36'),(23,'Prueba Sistema',NULL,'prueba@example.test','Solicitud de cotización',NULL,'2026-12-10','900000000','Mensaje de prueba para verificar el aviso por correo.','S','2026-12-10 22:48:34','2026-12-10 22:48:34',NULL,'Transporte de carga en general','S','web-contacto','nuevo',NULL,'127.0.0.1','curl/8.17.0'),(24,'Jose Huanca',NULL,'ahuanca@gmail.com','Solicitud de cotización',NULL,'2026-12-10','+51913395342','porbando mensajeria','S','2026-12-10 23:18:25','2026-12-10 23:18:25','LUCDESOFT','combustibles','S','web-contacto','nuevo',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36');
/*!40000 ALTER TABLE `web_contacto_mensaje` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `web_convocatoria`
--

DROP TABLE IF EXISTS `web_convocatoria`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `web_convocatoria` (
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
  `es_ejemplo` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'N',
  `orden` int unsigned NOT NULL DEFAULT '0',
  `visible` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `Activo` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_convocatoria`),
  UNIQUE KEY `web_convocatoria_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `web_convocatoria`
--

LOCK TABLES `web_convocatoria` WRITE;
/*!40000 ALTER TABLE `web_convocatoria` DISABLE KEYS */;
INSERT INTO `web_convocatoria` VALUES (1,'conductor-cisterna','Conductor de cisterna de combustible','Operaciones','Arequipa','Tiempo completo','2026-12-01',NULL,'Conducción de unidades de transporte de hidrocarburos en rutas de costa y sierra.','[\"Licencia de conducir A-IIIc\", \"Capacitación en materiales peligrosos (Hazmat)\", \"Disponibilidad para viajar\"]','S',0,'S','S','2026-12-09 21:33:13','2026-12-09 21:33:13'),(2,'mecanico-automotriz','Mecánico automotriz de vehículos pesados','Mantenimiento','Arequipa','Tiempo completo','2026-12-01',NULL,'Mantenimiento preventivo y correctivo de tractos y semirremolques en el taller de la planta.','[\"Formación técnica en mecánica automotriz\", \"Experiencia en vehículos pesados\"]','S',1,'S','S','2026-12-09 21:33:13','2026-12-09 21:33:13'),(3,'asistente-hsec','Asistente HSEC','HSEC','Lima','Tiempo completo','2026-12-01',NULL,'Apoyo en la gestión de seguridad, salud ocupacional, medio ambiente y comunidades.','[\"Formación en seguridad industrial o afines\", \"Conocimiento de normas ISO 45001 e ISO 14001\"]','S',2,'S','S','2026-12-09 21:33:13','2026-12-09 21:33:13');
/*!40000 ALTER TABLE `web_convocatoria` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `web_empresa`
--

DROP TABLE IF EXISTS `web_empresa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `web_empresa` (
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
  `whatsapp_visible` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `horario` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `es_demo` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_empresa`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `web_empresa`
--

LOCK TABLES `web_empresa` WRITE;
/*!40000 ALTER TABLE `web_empresa` DISABLE KEYS */;
/*!40000 ALTER TABLE `web_empresa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `web_empresa_red`
--

DROP TABLE IF EXISTS `web_empresa_red`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `web_empresa_red` (
  `id_red` bigint unsigned NOT NULL AUTO_INCREMENT,
  `red` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `orden` int unsigned NOT NULL DEFAULT '0',
  `visible` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `Activo` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_red`),
  UNIQUE KEY `web_empresa_red_red_unique` (`red`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `web_empresa_red`
--

LOCK TABLES `web_empresa_red` WRITE;
/*!40000 ALTER TABLE `web_empresa_red` DISABLE KEYS */;
/*!40000 ALTER TABLE `web_empresa_red` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `web_empresa_sede`
--

DROP TABLE IF EXISTS `web_empresa_sede`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `web_empresa_sede` (
  `id_sede` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` enum('oficina','planta','otro') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'oficina',
  `direccion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ciudad` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `telefono` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `correo` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `horario` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `imagen` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `lat` decimal(10,7) DEFAULT NULL,
  `lng` decimal(10,7) DEFAULT NULL,
  `mapa_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `orden` int unsigned NOT NULL DEFAULT '0',
  `visible` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `es_demo` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `Activo` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_sede`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `web_empresa_sede`
--

LOCK TABLES `web_empresa_sede` WRITE;
/*!40000 ALTER TABLE `web_empresa_sede` DISABLE KEYS */;
/*!40000 ALTER TABLE `web_empresa_sede` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `web_pagina`
--

DROP TABLE IF EXISTS `web_pagina`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `web_pagina` (
  `id_pagina` bigint unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ruta` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `en_menu` tinyint(1) NOT NULL DEFAULT '1',
  `orden_menu` int unsigned NOT NULL DEFAULT '0',
  `titulo_seo` varchar(160) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `descripcion_seo` varchar(320) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `og_imagen` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Activo` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_pagina`),
  UNIQUE KEY `web_pagina_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `web_pagina`
--

LOCK TABLES `web_pagina` WRITE;
/*!40000 ALTER TABLE `web_pagina` DISABLE KEYS */;
INSERT INTO `web_pagina` VALUES (1,'inicio','Inicio','/',1,1,'Transportes Elio S.A.C. | Transporte de combustibles y carga en el Perú','Transportes Elio S.A.C.: transporte terrestre de combustibles líquidos, carga en general y servicio de camioneta de escolta a nivel nacional, desde Lima y Arequipa.',NULL,'S','2026-12-09 20:16:56','2026-12-09 20:16:56'),(2,'nosotros','Nosotros','/nosotros',1,2,'Nosotros | Transportes Elio S.A.C.','Conozca la historia, misión, visión, valores y el Sistema de Gestión Integrado de Transportes Elio S.A.C.',NULL,'S','2026-12-09 20:16:56','2026-12-09 20:16:56'),(3,'servicios','Servicios','/servicios',1,3,'Servicios | Transportes Elio S.A.C.','Transporte de combustibles líquidos, carga en general y camioneta de escolta. Instalaciones, unidades, personal y capacitación de Transportes Elio S.A.C.',NULL,'S','2026-12-09 20:16:56','2026-12-09 20:16:56'),(4,'contacto','Contacto','/contacto',1,4,'Contacto | Transportes Elio S.A.C.','Solicite una cotización de transporte de combustibles, carga en general o camioneta de escolta. Sede principal en Lima y planta en Arequipa.',NULL,'S','2026-12-09 20:16:56','2026-12-09 20:16:56'),(5,'bolsa-trabajo','Bolsa de trabajo','/bolsa-trabajo',0,0,'Bolsa de trabajo | Transportes Elio S.A.C.','Convocatorias laborales de Transportes Elio S.A.C. Revise los puestos disponibles y envíe su CV a través del formulario de postulación.',NULL,'S','2026-12-09 20:16:56','2026-12-09 20:16:56'),(6,'comun','Encabezado y pie','',0,99,NULL,NULL,NULL,'S','2026-12-09 21:33:13','2026-12-09 21:33:13'),(7,'servicio-combustibles','Servicio: Combustibles líquidos','/servicios/transporte-de-combustibles',0,3,'Transporte de combustibles líquidos | Transportes Elio','Transporte terrestre de combustibles líquidos con unidades certificadas por OSINERGMIN, DREM y MTC, conductores con formación Hazmat y monitoreo GPS.',NULL,'S','2026-12-11 18:50:09','2026-12-11 18:50:09'),(8,'servicio-carga','Servicio: Carga en general','/servicios/carga-general',0,3,'Transporte de carga en general | Transportes Elio','Transporte de carga en general por carretera en el Perú, con análisis de riesgos por ruta (IPERC), procedimientos de carga y descarga y monitoreo GPS.',NULL,'S','2026-12-11 18:50:09','2026-12-11 18:50:09'),(9,'servicio-escolta','Servicio: Camioneta de escolta','/servicios/camioneta-de-escolta',0,3,'Camioneta de escolta en carretera | Transportes Elio','Camioneta de escolta para acompañar unidades de transporte en carretera: apoyo a la operación en convoy y a la seguridad vial en todo el recorrido.',NULL,'S','2026-12-11 18:50:09','2026-12-11 18:50:09');
/*!40000 ALTER TABLE `web_pagina` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `web_postulacion`
--

DROP TABLE IF EXISTS `web_postulacion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `web_postulacion` (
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
  `acepto_privacidad` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'N',
  `estado` enum('nuevo','revisado','entrevista','descartado','contratado') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'nuevo',
  `nota_interna` text COLLATE utf8mb4_unicode_ci,
  `email_enviado` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'N',
  `ip` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_postulacion`),
  KEY `web_postulacion_id_convocatoria_foreign` (`id_convocatoria`),
  KEY `web_postulacion_estado_created_at_index` (`estado`,`created_at`),
  CONSTRAINT `web_postulacion_id_convocatoria_foreign` FOREIGN KEY (`id_convocatoria`) REFERENCES `web_convocatoria` (`id_convocatoria`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `web_postulacion`
--

LOCK TABLES `web_postulacion` WRITE;
/*!40000 ALTER TABLE `web_postulacion` DISABLE KEYS */;
/*!40000 ALTER TABLE `web_postulacion` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `web_seccion`
--

DROP TABLE IF EXISTS `web_seccion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `web_seccion` (
  `id_seccion` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_pagina` bigint unsigned NOT NULL,
  `tipo` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ancla` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nombre_admin` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `orden` int unsigned NOT NULL DEFAULT '0',
  `visible` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `contenido` json DEFAULT NULL,
  `contenido_borrador` json DEFAULT NULL,
  `publicado_at` timestamp NULL DEFAULT NULL,
  `Activo` enum('S','N') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'S',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_seccion`),
  KEY `web_seccion_listado_idx` (`id_pagina`,`Activo`,`visible`,`orden`),
  CONSTRAINT `web_seccion_id_pagina_foreign` FOREIGN KEY (`id_pagina`) REFERENCES `web_pagina` (`id_pagina`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `web_seccion`
--

LOCK TABLES `web_seccion` WRITE;
/*!40000 ALTER TABLE `web_seccion` DISABLE KEYS */;
INSERT INTO `web_seccion` VALUES (1,1,'services',NULL,'Servicios',0,'S',NULL,NULL,NULL,'S','2026-12-09 21:44:22','2026-12-10 22:15:49'),(2,1,'clients',NULL,'clients',0,'N',NULL,NULL,NULL,'S','2026-12-09 21:44:22','2026-12-10 22:15:49'),(3,1,'page',NULL,'Banner grande',0,'S',NULL,NULL,NULL,'S','2026-12-09 22:19:20','2026-12-10 22:15:49'),(4,6,'whatsapp',NULL,'Botón de WhatsApp',0,'N',NULL,NULL,NULL,'S','2026-12-09 22:33:39','2026-12-10 22:56:19'),(5,2,'mv',NULL,'Misión y visión',0,'S',NULL,NULL,NULL,'S','2026-12-09 22:34:04','2026-12-09 22:35:37'),(6,3,'units',NULL,'Unidades',0,'S','{\"lists\": {\"lista2\": [{\"tpl\": 0, \"fields\": {}, \"visible\": true}, {\"tpl\": 1, \"fields\": {}, \"visible\": true}, {\"tpl\": 2, \"fields\": {}, \"visible\": true}, {\"tpl\": 3, \"fields\": {}, \"visible\": true}, {\"tpl\": 4, \"fields\": {}, \"visible\": true}]}}','{\"lists\": {\"lista2\": [{\"tpl\": 0, \"fields\": {}, \"visible\": true}, {\"tpl\": 1, \"fields\": {}, \"visible\": true}, {\"tpl\": 2, \"fields\": {}, \"visible\": true}, {\"tpl\": 3, \"fields\": {}, \"visible\": true}, {\"tpl\": 4, \"fields\": {}, \"visible\": true}]}}','2026-12-10 22:54:48','S','2026-12-09 22:46:27','2026-12-10 22:54:48'),(7,6,'pie',NULL,'Pie de página',0,'S','{\"lists\": {\"lista2\": [{\"tpl\": 0, \"fields\": {}, \"visible\": true}, {\"tpl\": 1, \"fields\": {}, \"visible\": true}, {\"tpl\": 1, \"fields\": {\"url1\": \"https://www.instagram.com/\"}, \"visible\": true}], \"lista3\": [{\"tpl\": 0, \"fields\": {\"txt1\": \"Inicio\"}, \"visible\": true}, {\"tpl\": 1, \"fields\": {}, \"visible\": true}, {\"tpl\": 2, \"fields\": {}, \"visible\": true}, {\"tpl\": 3, \"fields\": {}, \"visible\": true}]}}','{\"lists\": {\"lista2\": [{\"tpl\": 0, \"fields\": {}, \"visible\": true}, {\"tpl\": 1, \"fields\": {}, \"visible\": true}, {\"tpl\": 1, \"fields\": {\"url1\": \"https://www.instagram.com/\"}, \"visible\": true}], \"lista3\": [{\"tpl\": 0, \"fields\": {\"txt1\": \"Inicio\"}, \"visible\": true}, {\"tpl\": 1, \"fields\": {}, \"visible\": true}, {\"tpl\": 2, \"fields\": {}, \"visible\": true}, {\"tpl\": 3, \"fields\": {}, \"visible\": true}]}}','2026-12-10 23:04:02','S','2026-12-10 22:47:00','2026-12-10 23:37:53'),(8,4,'channels',NULL,'Canales',0,'S','{\"lists\": {\"lista1\": [{\"tpl\": 0, \"fields\": {\"txt2\": \"99999132431\", \"txt3\": \"Llamadas y WhatsApp\"}, \"visible\": true}, {\"tpl\": 1, \"fields\": {\"txt2\": \"ejemplogmail.com\"}, \"visible\": true}, {\"tpl\": 2, \"fields\": {\"txt2\": \"24/7\", \"txt3\": \"Lun-Dom\"}, \"visible\": true}, {\"tpl\": 3, \"fields\": {}, \"visible\": true}]}}','{\"lists\": {\"lista1\": [{\"tpl\": 0, \"fields\": {\"txt2\": \"99999132431\", \"txt3\": \"Llamadas y WhatsApp\"}, \"visible\": true}, {\"tpl\": 1, \"fields\": {\"txt2\": \"ejemplogmail.com\"}, \"visible\": true}, {\"tpl\": 2, \"fields\": {\"txt2\": \"24/7\", \"txt3\": \"Lun-Dom\"}, \"visible\": true}, {\"tpl\": 3, \"fields\": {}, \"visible\": true}]}}','2026-12-10 23:06:44','S','2026-12-10 22:54:03','2026-12-10 23:06:44'),(9,2,'about-certs',NULL,'Certificados + políticas',0,'S','{\"lists\": {\"lista1\": [{\"tpl\": 0, \"fields\": {}, \"visible\": true}, {\"tpl\": 1, \"fields\": {}, \"visible\": true}, {\"tpl\": 2, \"fields\": {}, \"visible\": true}]}}','{\"lists\": {\"lista1\": [{\"tpl\": 0, \"fields\": {}, \"visible\": true}, {\"tpl\": 1, \"fields\": {}, \"visible\": true}, {\"tpl\": 2, \"fields\": {}, \"visible\": true}]}}','2026-12-10 23:04:02','S','2026-12-10 23:03:58','2026-12-10 23:37:53'),(10,2,'page',NULL,'Banner grande',0,'S','{\"fields\": {\"tit1\": \"Personas que\\n*mueven* energía\"}}','{\"fields\": {\"tit1\": \"Personas que\\n*mueven* energía\"}}','2026-12-10 23:37:27','S','2026-12-10 23:37:15','2026-12-10 23:37:53');
/*!40000 ALTER TABLE `web_seccion` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'bd_transportes'
--

--
-- Dumping routines for database 'bd_transportes'
--
/*!50003 DROP PROCEDURE IF EXISTS `USP_ADMINISTRACION_PERFIL_LISTAR` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_ADMINISTRACION_PERFIL_LISTAR`(IN `id_usuario_` INT)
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

			WHERE SPU.id_usuario=id_usuario_ AND SM.IdObjeto!=''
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
			,CONCAT('|',id_menu,'_',GROUP_CONCAT(DISTINCT  id_objetos  ORDER BY id_objetos ASC SEPARATOR ','),'|') AS permisos
			
			
			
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
 
			,GROUP_CONCAT(DISTINCT  permisos  ORDER BY permisos ASC SEPARATOR '-') AS menu_objetos
 
 FROM resultado
 
 GROUP BY 
		`id_usuario`
		, `nombre_usuario`
		, `email`
		, `nombre_perfil`
		, `id_perfil`
		, `id_roles`;
				
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;

/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `USP_ADMINISTRACION_PERFIL_LISTAR_LOGIN` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_ADMINISTRACION_PERFIL_LISTAR_LOGIN`(IN `p_id_usuario` INT, IN `p_id_perfil` INT, IN `p_id_roles` INT)
BEGIN
  SELECT
    SPU.id_usuario,
    U.name AS nombre_usuario,
    U.email,
    SP.nombre AS nombre_perfil,
    SP.id_perfil,
    SRP.id_roles,
    (
      SELECT GROUP_CONCAT(DISTINCT CONCAT('|', SRM.id_menu, '_', objs.objeto_list) ORDER BY SRM.id_menu SEPARATOR '-')
      FROM (
        SELECT SRM2.id_menu,
               GROUP_CONCAT(DISTINCT SMO.id_objetos ORDER BY SMO.id_objetos SEPARATOR ',') AS objeto_list
        FROM seguridad_roles_perfil SRP2
        INNER JOIN seguridad_roles_menu SRM2 ON SRP2.id_roles = SRM2.id_roles
        INNER JOIN sistema_menu_objetos SMO ON SMO.id_menu = SRM2.id_menu AND (SMO.Activo = 'S' OR SMO.Activo IS NULL)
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
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `USP_SEGURIDAD_PERFIL_ASIGNAR` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_SEGURIDAD_PERFIL_ASIGNAR`(IN `id_usuario_` INT, IN `cadena_id_perfil` TEXT)
BEGIN

 DECLARE count INT Default 0 ;
 DECLARE valor1_ VARCHAR(255);
 
			
 read_loop: LOOP
         SET count	 = count+1;
         SET valor1_ = SPLIT_STR(cadena_id_perfil,"|",count);
				 
         IF valor1_ ='' THEN
            LEAVE read_loop;
         END IF;

				 INSERT INTO `seguridad_perfil_users` (`id_usuario`, `id_perfil`, `created_at`) VALUES (id_usuario_,valor1_,NOW());
			 
 END LOOP read_loop;
 
						
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `USP_SEGURIDAD_PERFIL_ELIMINAR_MULTIPLE` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_SEGURIDAD_PERFIL_ELIMINAR_MULTIPLE`(IN `cadena_id_perfil` TEXT)
BEGIN

 DECLARE count INT Default 0 ;
 DECLARE valor1_ VARCHAR(255);
 
			
 read_loop: LOOP
         SET count	 = count+1;
         SET valor1_ = SPLIT_STR(cadena_id_perfil,"|",count);
				 
         IF valor1_ ='' THEN
            LEAVE read_loop;
         END IF;

				 DELETE FROM `seguridad_perfil_users` WHERE id_perfil_users = valor1_;
			 
 END LOOP read_loop;
 
						
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `USP_SEGURIDAD_PERFIL_LISTAR` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_SEGURIDAD_PERFIL_LISTAR`()
BEGIN
		 
		SELECT 
				ROW_NUMBER() OVER (ORDER BY DM.id_perfil) AS RowIndex
				,DM.id_perfil
				,DM.nombre
				,DM.created_at
				,DM.Activo
		FROM seguridad_perfil DM;
						
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `USP_SEGURIDAD_PERFIL_OBTENER_CHECK` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_SEGURIDAD_PERFIL_OBTENER_CHECK`(IN `id_usuario_` INT)
BEGIN
		 
		SELECT 
				ROW_NUMBER() OVER (ORDER BY DM.id_perfil) AS RowIndex
				,DM.id_perfil
				,DM.nombre
				,DM.created_at
				,DM.Activo
		FROM seguridad_perfil DM WHERE DM.id_perfil NOT IN ( SELECT  SP.id_perfil FROM seguridad_perfil SP INNER JOIN seguridad_perfil_users SPU ON SP.id_perfil=SPU.id_perfil	WHERE  SPU.id_usuario = id_usuario_);
						
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `USP_SEGURIDAD_PERFIL_OBTENER_ELIMINAR` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_SEGURIDAD_PERFIL_OBTENER_ELIMINAR`(IN `id_perfil_users_` INT)
BEGIN
		 
		DELETE FROM seguridad_perfil_users WHERE  id_perfil_users = id_perfil_users_;
						
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `USP_SEGURIDAD_PERFIL_OBTENER_LISTA` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_SEGURIDAD_PERFIL_OBTENER_LISTA`(IN `p_id_usuario` INT)
BEGIN
  SELECT
    SP.id_perfil,
    SP.nombre
  FROM seguridad_perfil_users SPU
  INNER JOIN seguridad_perfil SP ON SPU.id_perfil = SP.id_perfil
  WHERE SPU.id_usuario = p_id_usuario
  ORDER BY SP.nombre ASC;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `USP_SEGURIDAD_ROLES_ASIGNAR` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_SEGURIDAD_ROLES_ASIGNAR`(IN `id_perfil_` INT, IN `cadena_id_roles` TEXT)
BEGIN

 DECLARE count INT Default 0 ;
 DECLARE valor1_ VARCHAR(255);
 
			
 read_loop: LOOP
         SET count	 = count+1;
         SET valor1_ = SPLIT_STR(cadena_id_roles,"|",count);
				 
         IF valor1_ ='' THEN
            LEAVE read_loop;
         END IF;

				 INSERT INTO `seguridad_roles_perfil` (`id_perfil`, `id_roles`, `created_at`) VALUES (id_perfil_,valor1_,NOW());
			 
 END LOOP read_loop;
 
						
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `USP_SEGURIDAD_ROLES_ASIGNAR_PERMISOS` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_SEGURIDAD_ROLES_ASIGNAR_PERMISOS`(IN `id_roles_` INT, IN `cadena_id_menu` LONGTEXT)
BEGIN





 DECLARE count INT Default 0 ;
 DECLARE valor1_ VARCHAR(255);
 
 SET SESSION sql_mode = 'NO_ENGINE_SUBSTITUTION';
 
 DELETE FROM seguridad_roles_menu WHERE id_roles=id_roles_;
 
 read_loop: LOOP
         SET count	 = count+1;
         SET valor1_ = SPLIT_STR(cadena_id_menu,"|",count);
				 
         IF valor1_ ='' THEN
            LEAVE read_loop;
         END IF;

				 INSERT INTO `seguridad_roles_menu`(`id_roles`, `id_menu`) VALUES (id_roles_,valor1_);
			 
 END LOOP read_loop;
 
						
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `USP_SEGURIDAD_ROLES_ELIMINAR_MULTIPLE` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_SEGURIDAD_ROLES_ELIMINAR_MULTIPLE`(IN `cadena_id_roles_perfil` TEXT)
BEGIN

 DECLARE count INT Default 0 ;
 DECLARE valor1_ VARCHAR(255);
 
			
 read_loop: LOOP
         SET count	 = count+1;
         SET valor1_ = SPLIT_STR(cadena_id_roles_perfil,"|",count);
				 
         IF valor1_ ='' THEN
            LEAVE read_loop;
         END IF;

				 DELETE FROM `seguridad_roles_perfil` WHERE id_roles_perfil = valor1_;
			 
 END LOOP read_loop;
 
						
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `USP_SEGURIDAD_ROLES_OBTENER_CHECK` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_SEGURIDAD_ROLES_OBTENER_CHECK`(IN `id_perfil_` INT)
BEGIN
		 
		SELECT 
				ROW_NUMBER() OVER (ORDER BY DM.id_roles) AS RowIndex
				,DM.id_roles
				,DM.nombre
				,DM.created_at
				,DM.Activo
		FROM seguridad_roles DM WHERE DM.id_roles NOT IN ( SELECT  SP.id_roles FROM seguridad_roles_perfil	SP WHERE  SP.id_perfil = id_perfil_);
						
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `USP_SEGURIDAD_ROLES_OBTENER_ELIMINAR` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_SEGURIDAD_ROLES_OBTENER_ELIMINAR`(IN `id_roles_perfil_` INT)
BEGIN
		 
		DELETE FROM seguridad_roles_perfil WHERE  id_roles_perfil = id_roles_perfil_;
						
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `USP_SEGURIDAD_ROLES_OBTENER_LISTA` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE PROCEDURE `USP_SEGURIDAD_ROLES_OBTENER_LISTA`(IN `id_perfil_` INT)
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
						
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

SET FOREIGN_KEY_CHECKS = @OLD_FOREIGN_KEY_CHECKS;

-- Dump completed on 2026-12-11 15:05:28
