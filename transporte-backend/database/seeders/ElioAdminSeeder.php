<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Crea el primer usuario administrador con el perfil ADMINISTRADOR.
 *
 * Usa ADMIN_EMAIL y ADMIN_PASSWORD del .env. Si no hay contraseña,
 * genera una al azar y la muestra una sola vez en la consola.
 * Si ya existe un usuario con ese correo, no lo modifica.
 */
class ElioAdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = trim((string) env('ADMIN_EMAIL', '')) ?: 'admin@ejemplo.com';
        if (User::where('email', $email)->exists()) {
            $this->command?->info("  El administrador $email ya existe; no se cambió.");
            return;
        }

        $clave = (string) env('ADMIN_PASSWORD', '');
        $generada = $clave === '';
        if ($generada) {
            $clave = Str::password(16, symbols: false);
        }

        $user = new User();
        $user->forceFill([
            'name' => 'Administrador',
            'email' => $email,
            'password' => Hash::make($clave),
            'Activo' => 'S',
            'es_administrador_principal' => 1,
            'email_verified_at' => now(),
        ])->save();

        $idPerfil = DB::table('seguridad_perfil')->where('nombre', 'ADMINISTRADOR')->value('id_perfil')
            ?? DB::table('seguridad_perfil')->min('id_perfil');
        if ($idPerfil) {
            DB::table('seguridad_perfil_users')->insert([
                'id_usuario' => $user->id,
                'id_perfil' => $idPerfil,
                'created_at' => now(),
            ]);
        }

        $this->command?->info("  Administrador creado: $email");
        if ($generada) {
            $this->command?->warn("  Contraseña temporal (cámbiala al entrar): $clave");
        }
    }
}
