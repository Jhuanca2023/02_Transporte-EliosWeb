<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

/**
 * @OA\Info(
 *     title="Transportes Elio API",
 *     version="1.0.0",
 *     description="API REST del panel de Transportes Elio. Los endpoints protegidos requieren Bearer Token JWT.",
 *     @OA\Contact(email="soporte@example.test"),
 *     @OA\License(name="MIT")
 * )
 *
 * @OA\Server(
 *     url=L5_SWAGGER_CONST_HOST,
 *     description="Servidor de Producción"
 * )
 * @OA\Server(
 *     url="http://localhost:8000/api",
 *     description="Servidor Local (desarrollo)"
 * )
 *
 * @OA\SecurityScheme(
 *     securityScheme="bearerAuth",
 *     type="http",
 *     scheme="bearer",
 *     bearerFormat="JWT"
 * )
 *
 * @OA\Tag(name="Auth", description="Autenticación y sesión")
 * @OA\Tag(name="Backup", description="Respaldos de base de datos")
 * @OA\Tag(name="File Management", description="Gestión de archivos del servidor")
 * @OA\Tag(name="Menú", description="Gestión del menú del sistema")
 * @OA\Tag(name="Módulos", description="Gestión de módulos del sistema")
 * @OA\Tag(name="Objetos", description="Objetos del sistema (permisos granulares)")
 * @OA\Tag(name="Perfiles", description="Perfiles de seguridad")
 * @OA\Tag(name="Roles", description="Roles y permisos")
 * @OA\Tag(name="Sitio Web", description="Gestión de contenido del sitio web (páginas, secciones, SEO, contacto y bolsa de trabajo)")
 * @OA\Tag(name="Usuarios", description="Gestión de usuarios del sistema")
 *
 * ===================== SCHEMAS =====================
 *
 * @OA\Schema(
 *     schema="SuccessResponse",
 *     @OA\Property(property="success", type="boolean", example=true),
 *     @OA\Property(property="message", type="string", example="Operación exitosa"),
 *     @OA\Property(property="result", type="object")
 * )
 *
 * @OA\Schema(
 *     schema="ErrorResponse",
 *     @OA\Property(property="success", type="boolean", example=false),
 *     @OA\Property(property="message", type="string", example="Error en la operación")
 * )
 *
 * @OA\Schema(
 *     schema="User",
 *     @OA\Property(property="id", type="integer", example=1),
 *     @OA\Property(property="name", type="string", example="Juan Pérez"),
 *     @OA\Property(property="email", type="string", format="email", example="juan@example.test"),
 *     @OA\Property(property="Activo", type="string", enum={"S","N"}, example="S"),
 *     @OA\Property(property="avatar", type="string", nullable=true),
 *     @OA\Property(property="created_at", type="string", format="date-time")
 * )
 *
 * @OA\Schema(
 *     schema="LoginRequest",
 *     required={"email","password"},
 *     @OA\Property(property="email", type="string", format="email", example="ventas@example.test"),
 *     @OA\Property(property="password", type="string", format="password", example="secret123"),
 *     @OA\Property(property="remember", type="boolean", example=true)
 * )
 *
 * @OA\Schema(
 *     schema="LoginResponse",
 *     @OA\Property(property="status", type="integer", example=200),
 *     @OA\Property(property="token", type="string", example="eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."),
 *     @OA\Property(property="refreshToken", type="string", example="abc123refreshtoken"),
 *     @OA\Property(property="user", ref="#/components/schemas/User"),
 *     @OA\Property(property="perfil", type="array", @OA\Items(type="object"))
 * )
 *
 * @OA\Schema(
 *     schema="PaginatedListResponse",
 *     @OA\Property(property="success", type="boolean", example=true),
 *     @OA\Property(property="message", type="string", example="Listar registros"),
 *     @OA\Property(property="result", type="array", @OA\Items(type="object"))
 * )
 */
class SwaggerController extends Controller
{
    // Este controlador solo contiene las anotaciones OpenAPI base.
    // No expone rutas propias.
}
