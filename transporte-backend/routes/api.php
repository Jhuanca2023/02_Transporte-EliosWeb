<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PerfilesController;
use App\Http\Controllers\Api\RolesController;
use App\Http\Controllers\Api\UserController;

use App\Http\Controllers\Api\FileController;
use App\Http\Controllers\Api\MetadatosPaginaController;
use App\Http\Controllers\Api\AppFaviconController;
use App\Http\Controllers\Api\SistemaMenuController;
use App\Http\Controllers\Api\SistemaMenuTreeviewController;
use App\Http\Controllers\Api\SistemaObjetosController;
use App\Http\Controllers\Api\SeguridadAuthProveedorController;
use App\Http\Controllers\Api\SeguridadAuthOAuthController;
use App\Http\Controllers\Api\SeguridadAuth2faController;
use App\Http\Controllers\Api\SeguridadUsuarioAuthConfigController;
use App\Http\Controllers\Api\BackupController;
use App\Http\Controllers\Api\WebContactoMensajeController;
use App\Http\Controllers\Api\ElioCmsController;
use App\Http\Controllers\Api\ElioBolsaController;
use App\Http\Controllers\Api\ElioUnidadesController;
use Carbon\Carbon;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/ 

Route::get('/', function () {
    return response()->json([
        'message' => 'API de Transportes Elio',
        'status' => 'Operativo'
    ]);
});

// Ruta corregida para usar JWT
Route::middleware('auth:api')->get('/user', function (Request $request) {
    return auth()->user(); // Cambiado a auth() en lugar de $request->user()
});

    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login',    [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('/auth/refresh', [AuthController::class, 'refresh']);
    Route::post('/auth/logout',  [AuthController::class, 'logout']);
    Route::post('/auth/olvido-contrasena', [AuthController::class, 'olvido_contrasena']);
    Route::post('/auth/restablecer-contrasena', [AuthController::class, 'restablecer_contrasena']);

    Route::get('/auth/metodos-login', [SeguridadAuthProveedorController::class, 'metodosLogin']);
    Route::get('/auth/oauth/redirect/{proveedor}', [SeguridadAuthOAuthController::class, 'redirect'])
        ->where('proveedor', 'microsoft|google')
        ->middleware('throttle:20,1');
    Route::get('/auth/oauth/callback/{proveedor}', [SeguridadAuthOAuthController::class, 'callback'])
        ->where('proveedor', 'microsoft|google')
        ->middleware('throttle:30,1');
    Route::post('/auth/oauth/exchange', [SeguridadAuthOAuthController::class, 'exchange'])
        ->middleware('throttle:15,1');

    Route::post('/auth/2fa/verify', [SeguridadAuth2faController::class, 'verify'])
        ->middleware('throttle:10,1');
    Route::post('/auth/2fa/mandatory/init', [SeguridadAuth2faController::class, 'mandatoryInit'])
        ->middleware('throttle:10,1');
    Route::post('/auth/2fa/mandatory/confirm', [SeguridadAuth2faController::class, 'mandatoryConfirm'])
        ->middleware('throttle:10,1');

    Route::post('/auth/metodos-por-email', [SeguridadUsuarioAuthConfigController::class, 'metodosPorEmail'])
        ->middleware('throttle:20,1');

Route::get('/config/favicon', [AppFaviconController::class, 'obtener']);

// Formularios públicos del sitio (Transportes Elio)
Route::post('/web/cotizacion',  [ElioBolsaController::class, 'cotizacion'])->middleware('throttle:5,1');
Route::post('/web/postulacion', [ElioBolsaController::class, 'postulacion'])->middleware('throttle:5,1');
Route::post('/web/unidad-consulta', [ElioUnidadesController::class, 'consulta'])->middleware('throttle:5,1');

Route::group(['middleware' => ['auth:api']], function () {
    Route::get('/email-template', [\App\Http\Controllers\Api\EmailTemplateController::class, 'index']);
    Route::post('/email-template', [\App\Http\Controllers\Api\EmailTemplateController::class, 'save']);
    Route::post('/email-template/preview', [\App\Http\Controllers\Api\EmailTemplateController::class, 'preview']);
    //await axios.post(`${API_URL}/api/usuario/obtener`, { id: userId }); - React
    Route::post('/perfil/validar_conexion',       [AuthController::class, 'validar_conexion']);
    Route::post('/perfil/validar_perfil',         [AuthController::class, 'validar_perfil']);

    Route::get('/auth/2fa/status', [SeguridadAuth2faController::class, 'status']);
    Route::post('/auth/2fa/setup', [SeguridadAuth2faController::class, 'setup'])->middleware('throttle:5,1');
    Route::post('/auth/2fa/confirm', [SeguridadAuth2faController::class, 'confirm'])->middleware('throttle:10,1');
    Route::post('/auth/2fa/disable', [SeguridadAuth2faController::class, 'disable'])->middleware('throttle:5,1');
    Route::post('/auth/2fa/recovery/regenerate', [SeguridadAuth2faController::class, 'regenerateRecovery'])
        ->middleware('throttle:3,1');

    //Perfiles
    Route::get('/perfiles/obtener',               [PerfilesController::class, 'obtener']);
    Route::get('/perfiles/listar',                [PerfilesController::class, 'listar']);
    Route::post('/perfiles/crear',                [PerfilesController::class, 'crear']);
    Route::put('/perfiles/actualizar',            [PerfilesController::class, 'actualizar']);
    Route::delete('/perfiles/eliminar',           [PerfilesController::class, 'eliminar']);

    Route::post('/perfiles/obtener_asignar',      [PerfilesController::class, 'obtener_asignar']);
    Route::get('/perfiles/obtener_lista',         [PerfilesController::class, 'obtener_lista']);
    Route::get('/perfiles/obtener_check',         [PerfilesController::class, 'obtener_check']);
    Route::delete('/perfiles/obtener_eliminar',   [PerfilesController::class, 'obtener_eliminar']);
    Route::delete('/perfiles/eliminar_multiple',  [PerfilesController::class, 'eliminar_multiple']);

    //Roles-1
    Route::get('/roles/obtener',                  [RolesController::class, 'obtener']);
    Route::get('/roles/listar',                   [RolesController::class, 'listar']);
    Route::post('/roles/crear',                   [RolesController::class, 'crear']);
    Route::put('/roles/actualizar',               [RolesController::class, 'actualizar']);
    Route::delete('/roles/eliminar',              [RolesController::class, 'eliminar']);
    Route::get('/roles/listar_treeview',          [SistemaMenuTreeviewController::class, 'listar']);
    Route::post('/roles/agregar_permisos',        [SistemaMenuTreeviewController::class, 'guardar']);
    Route::post('/roles/copiar_permisos',         [SistemaMenuTreeviewController::class, 'copiar_permisos']);
    
    Route::get('/menu_treeview/listar',           [SistemaMenuTreeviewController::class, 'listar']);
    Route::post('/menu_treeview/guardar',         [SistemaMenuTreeviewController::class, 'guardar']);
    
    Route::post('/roles/obtener_asignar',         [RolesController::class, 'obtener_asignar']);
    Route::get('/roles/obtener_lista',            [RolesController::class, 'obtener_lista']);
    Route::get('/roles/obtener_check',            [RolesController::class, 'obtener_check']);
    Route::delete('/roles/obtener_eliminar',      [RolesController::class, 'obtener_eliminar']);
    Route::delete('/roles/eliminar_multiple',     [RolesController::class, 'eliminar_multiple']);

    // Menús y objetos (gestión)
    Route::get('/menu/listar_rutas_sistema',      [SistemaMenuController::class, 'listarRutasSistema']);
    Route::get('/menu/resolver_modulo_ruta',       [SistemaMenuController::class, 'resolver_modulo_ruta']);
    Route::post('/menu/desactivar_modulo_rol',     [SistemaMenuController::class, 'desactivar_modulo_rol']);
    Route::get('/menu/favoritos/listar',           [SistemaMenuController::class, 'listar_favoritos']);
    Route::post('/menu/favoritos/toggle',          [SistemaMenuController::class, 'toggle_favorito']);
    Route::post('/menu/favoritos/registrar_visita', [SistemaMenuController::class, 'registrar_visita_favorito']);
    Route::get('/menu/historial_sessiones/listar', [SistemaMenuController::class, 'listar_historial_sessiones']);
    Route::post('/menu/historial_sessiones/registrar', [SistemaMenuController::class, 'registrar_historial_sessiones']);
    Route::post('/menu/historial_sessiones/eliminar', [SistemaMenuController::class, 'eliminar_historial_sessiones']);
    Route::get('/menu/listar',                    [SistemaMenuController::class, 'listar']);
    Route::get('/menu/listar_modulos',            [SistemaMenuController::class, 'listar_modulos']);
    Route::post('/menu/crear_modulo',             [SistemaMenuController::class, 'crear_modulo']);
    Route::post('/menu/convertir_sin_modulo',     [SistemaMenuController::class, 'convertir_sin_modulo']);
    Route::put('/menu/actualizar_modulo',         [SistemaMenuController::class, 'actualizar_modulo']);
    Route::delete('/menu/eliminar_modulo',        [SistemaMenuController::class, 'eliminar_modulo']);
    Route::post('/menu/eliminar_modulos',         [SistemaMenuController::class, 'eliminar_modulos']);
    Route::post('/menu/eliminar_menus',           [SistemaMenuController::class, 'eliminar_menus']);
    Route::post('/menu/reordenar_modulos',       [SistemaMenuController::class, 'reordenar_modulos']);
    Route::get('/menu/listar_orden_sidebar',      [SistemaMenuController::class, 'listar_orden_sidebar']);
    Route::post('/menu/reordenar_sidebar',        [SistemaMenuController::class, 'reordenar_sidebar']);
    Route::get('/menu/mi_orden_sidebar',              [SistemaMenuController::class, 'listar_mi_orden_sidebar']);
    Route::post('/menu/guardar_mi_orden_sidebar',    [SistemaMenuController::class, 'guardar_mi_orden_sidebar']);
    Route::post('/menu/guardar_mi_etiqueta_sidebar', [SistemaMenuController::class, 'guardar_mi_etiqueta_sidebar']);
    Route::post('/menu/guardar_etiqueta_sidebar',    [SistemaMenuController::class, 'guardar_etiqueta_sidebar']);
    Route::get('/menu/listar_sidebar',            [SistemaMenuController::class, 'listar_sidebar']);
    Route::post('/menu/crear',                    [SistemaMenuController::class, 'crear']);
    Route::put('/menu/actualizar',                 [SistemaMenuController::class, 'actualizar']);
    Route::post('/menu/reordenar',                 [SistemaMenuController::class, 'reordenar']);
    Route::delete('/menu/eliminar',               [SistemaMenuController::class, 'eliminar']);
    Route::get('/menu/listar_objetos_menu',      [SistemaMenuController::class, 'listar_objetos_menu']);
    Route::post('/menu/asignar_objeto',           [SistemaMenuController::class, 'asignar_objeto']);
    Route::delete('/menu/quitar_objeto',         [SistemaMenuController::class, 'quitar_objeto']);
    Route::get('/menu/listar_objetos_modulo',    [SistemaMenuController::class, 'listar_objetos_modulo']);
    Route::post('/menu/asignar_objeto_modulo',   [SistemaMenuController::class, 'asignar_objeto_modulo']);
    Route::delete('/menu/quitar_objeto_modulo',  [SistemaMenuController::class, 'quitar_objeto_modulo']);

    Route::get('/administracion_etiquetas/listar',          [\App\Http\Controllers\Api\AdministracionEtiquetasController::class, 'listar']);
    Route::get('/administracion_etiquetas/listar_opciones', [\App\Http\Controllers\Api\AdministracionEtiquetasController::class, 'listar_opciones']);
    Route::post('/administracion_etiquetas/crear',          [\App\Http\Controllers\Api\AdministracionEtiquetasController::class, 'crear']);
    Route::put('/administracion_etiquetas/actualizar',      [\App\Http\Controllers\Api\AdministracionEtiquetasController::class, 'actualizar']);
    Route::delete('/administracion_etiquetas/eliminar',     [\App\Http\Controllers\Api\AdministracionEtiquetasController::class, 'eliminar']);

    Route::get('/objetos/listar',                 [SistemaObjetosController::class, 'listar']);
    Route::post('/objetos/crear',                 [SistemaObjetosController::class, 'crear']);
    Route::put('/objetos/actualizar',            [SistemaObjetosController::class, 'actualizar']);
    Route::delete('/objetos/eliminar',            [SistemaObjetosController::class, 'eliminar']);

    //Usuarios
    Route::post('/usuario/obtener',               [UserController::class, 'obtener']);
    Route::get('/usuario/listar',                 [UserController::class, 'listar']);
    Route::post('/usuario/crear',                 [UserController::class, 'crear']);
    Route::post('/usuario/actualizar',            [UserController::class, 'actualizar']);
    Route::delete('/usuario/eliminar',            [UserController::class, 'eliminar']);
    Route::get('/usuario/admin-principal',        [UserController::class, 'adminPrincipal']);
    Route::post('/usuario/transferir-admin-principal', [UserController::class, 'transferirAdminPrincipal']);
    Route::post('/usuario/auth-config/obtener', [SeguridadUsuarioAuthConfigController::class, 'obtener']);
    Route::post('/usuario/auth-config/guardar', [SeguridadUsuarioAuthConfigController::class, 'guardar']);
    Route::post('/usuario/auth-config/resetear-2fa', [SeguridadUsuarioAuthConfigController::class, 'resetear2fa']);

    //Backup
    Route::get('/backup/listar',           [BackupController::class, 'listar']);
    Route::post('/backup/generar',         [BackupController::class, 'generar']);
    Route::get('/backup/descargar',        [BackupController::class, 'descargar']);
    Route::delete('/backup/eliminar',      [BackupController::class, 'eliminar']);

     

    

       

    

    // Web Contacto Mensajes (solo lectura admin)
    Route::get('/web_contacto_mensaje/listar',                    [WebContactoMensajeController::class, 'listar']);
    Route::get('/web_contacto_mensaje/obtener',                   [WebContactoMensajeController::class, 'obtener']);
    Route::post('/web_contacto_mensaje/estado',                   [WebContactoMensajeController::class, 'estado']);
    Route::delete('/web_contacto_mensaje/eliminar',                [WebContactoMensajeController::class, 'eliminar']);

    
    // Balance Ventas
    
    Route::get('/storage/{filename}',                            [FileController::class, 'show']);
    Route::get('/storage_ckeditor/{filename}',                   [FileController::class, 'show_ckeditor']);//PARA DARLE PERSMISOS A LAS IMAGENES DE SUBIDA DE IMAGENES CKEDITO

    
    
    // Metadatos del día
    Route::get('/metadatospagina/obtener',                             [MetadatosPaginaController::class, 'obtener']);
    Route::get('/metadatospagina/listar',                              [MetadatosPaginaController::class, 'listar']);
    Route::post('/metadatospagina/crear',                              [MetadatosPaginaController::class, 'crear']);
    Route::put('/metadatospagina/actualizar',                          [MetadatosPaginaController::class, 'actualizar']);
    Route::put('/metadatospagina/desactivar',                          [MetadatosPaginaController::class, 'desactivar']);
    Route::put('/metadatospagina/restaurar',                           [MetadatosPaginaController::class, 'restaurar']);
    

    

     // Proveedores de inicio de sesión
     Route::get('/auth-proveedor/listar',                    [SeguridadAuthProveedorController::class, 'listar']);
     Route::post('/auth-proveedor/habilitar',                [SeguridadAuthProveedorController::class, 'habilitar']);
     Route::post('/auth-proveedor/predeterminado',           [SeguridadAuthProveedorController::class, 'predeterminado']);
     Route::post('/auth-proveedor/actualizar-config',       [SeguridadAuthProveedorController::class, 'actualizarConfig']);

    // Sitio web — editor tipo canvas (Transportes Elio)
    Route::get('/elio-cms/paginas',                 [ElioCmsController::class, 'paginas']);
    Route::get('/elio-cms/pagina/{slug}',           [ElioCmsController::class, 'pagina']);
    Route::post('/elio-cms/pagina/{slug}/guardar',  [ElioCmsController::class, 'guardar']);
    Route::post('/elio-cms/pagina/{slug}/descartar',[ElioCmsController::class, 'descartar']);
    Route::post('/elio-cms/pagina/{slug}/seo',      [ElioCmsController::class, 'seo']);
    Route::post('/elio-cms/publicar',               [ElioCmsController::class, 'publicar']);
    Route::post('/elio-cms/imagen',                 [ElioCmsController::class, 'imagen']);
    Route::post('/elio-cms/documento',              [ElioCmsController::class, 'documento']);
    Route::get('/elio-cms/whatsapp',                [ElioCmsController::class, 'whatsapp']);
    Route::post('/elio-cms/whatsapp',               [ElioCmsController::class, 'guardarWhatsapp']);

    // Bolsa de trabajo
    // Venta de unidades: catálogo, categorías y vista previa de la ficha
    Route::get('/elio-unidades',                     [ElioUnidadesController::class, 'listar']);
    Route::get('/elio-unidades/categorias',          [ElioUnidadesController::class, 'categorias']);
    Route::post('/elio-unidades/categorias/guardar', [ElioUnidadesController::class, 'guardarCategoria']);
    Route::post('/elio-unidades/categorias/ordenar', [ElioUnidadesController::class, 'ordenarCategorias']);
    Route::post('/elio-unidades/categorias/eliminar',[ElioUnidadesController::class, 'eliminarCategoria']);
    Route::post('/elio-unidades/guardar',            [ElioUnidadesController::class, 'guardar']);
    Route::post('/elio-unidades/duplicar',           [ElioUnidadesController::class, 'duplicar']);
    Route::post('/elio-unidades/cambiar',            [ElioUnidadesController::class, 'cambiar']);
    Route::post('/elio-unidades/eliminar',           [ElioUnidadesController::class, 'eliminar']);
    Route::post('/elio-unidades/imagen',             [ElioUnidadesController::class, 'imagen']);
    Route::post('/elio-unidades/vista-previa',       [ElioUnidadesController::class, 'vistaPrevia']);
    Route::get('/elio-unidades/{id}',                [ElioUnidadesController::class, 'obtener'])->whereNumber('id');

    Route::get('/elio-bolsa/convocatorias',          [ElioBolsaController::class, 'convocatorias']);
    Route::post('/elio-bolsa/convocatorias/guardar', [ElioBolsaController::class, 'guardarConvocatoria']);
    Route::post('/elio-bolsa/convocatorias/eliminar',[ElioBolsaController::class, 'eliminarConvocatoria']);
    Route::get('/elio-bolsa/postulaciones',          [ElioBolsaController::class, 'postulaciones']);
    Route::post('/elio-bolsa/postulaciones/estado',  [ElioBolsaController::class, 'estadoPostulacion']);
    Route::get('/elio-bolsa/postulaciones/{id}/cv',  [ElioBolsaController::class, 'descargarCv'])->whereNumber('id');

    // Favicon panel / web (archivos en public/)
    Route::post('/config/favicon', [AppFaviconController::class, 'actualizar']);

});

