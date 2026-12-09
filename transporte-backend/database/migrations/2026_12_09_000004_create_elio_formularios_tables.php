<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Transportes Elio — formularios de la plantilla.
 *  - Cotización (contacto.html #form-contacto): se REUTILIZA web_contacto_mensaje
 *    y se le agregan los campos que faltan (empresa, tipo de servicio, estado…).
 *  - Bolsa de trabajo: web_convocatoria reemplaza assets/data/puestos.js y
 *    web_postulacion guarda el formulario #form-postulacion (CV en disco privado).
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('web_contacto_mensaje')) {
            $agregar = [
                'empresa'           => fn (Blueprint $t) => $t->string('empresa', 200)->nullable(),
                'tipo_servicio'     => fn (Blueprint $t) => $t->string('tipo_servicio', 80)->nullable(),
                'acepto_privacidad' => fn (Blueprint $t) => $t->enum('acepto_privacidad', ['S', 'N'])->default('N'),
                'origen'            => fn (Blueprint $t) => $t->string('origen', 40)->nullable(),           // cotizacion | contacto
                'estado'            => fn (Blueprint $t) => $t->enum('estado', ['nuevo', 'atendido', 'descartado'])->default('nuevo'),
                'nota_interna'      => fn (Blueprint $t) => $t->text('nota_interna')->nullable(),
                'ip'                => fn (Blueprint $t) => $t->string('ip', 45)->nullable(),
                'user_agent'        => fn (Blueprint $t) => $t->string('user_agent', 255)->nullable(),
            ];
            foreach ($agregar as $col => $def) {
                if (!Schema::hasColumn('web_contacto_mensaje', $col)) {
                    Schema::table('web_contacto_mensaje', function (Blueprint $t) use ($def) { $def($t); });
                }
            }
        }

        if (!Schema::hasTable('web_convocatoria')) {
            Schema::create('web_convocatoria', function (Blueprint $table) {
                $table->bigIncrements('id_convocatoria');
                $table->string('slug', 80)->unique();               // se envía con el formulario (antes "id" en puestos.js)
                $table->string('titulo', 150);
                $table->string('area', 80)->nullable();             // Operaciones · Mantenimiento · HSEC · Administración
                $table->string('ciudad', 80)->nullable();
                $table->string('modalidad', 80)->nullable();        // Tiempo completo · Por proyecto
                $table->date('publicado')->nullable();
                $table->date('cierre')->nullable();                 // tras esta fecha no se muestra
                $table->string('resumen', 400)->nullable();
                $table->json('requisitos')->nullable();
                $table->enum('es_ejemplo', ['S', 'N'])->default('N'); // muestra la etiqueta "Ejemplo"
                $table->unsignedInteger('orden')->default(0);
                $table->enum('visible', ['S', 'N'])->default('S');
                $table->enum('Activo', ['S', 'N'])->default('S');
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('web_postulacion')) {
            Schema::create('web_postulacion', function (Blueprint $table) {
                $table->bigIncrements('id_postulacion');
                $table->unsignedBigInteger('id_convocatoria')->nullable(); // NULL = postulación espontánea
                $table->string('puesto', 150)->nullable();                // texto elegido en el formulario
                $table->string('nombre', 150);
                $table->string('dni', 12)->nullable();
                $table->string('correo', 150);
                $table->string('telefono', 30)->nullable();
                $table->string('ciudad', 80)->nullable();
                $table->string('licencia', 40)->nullable();
                $table->string('experiencia', 40)->nullable();
                $table->text('mensaje')->nullable();
                $table->string('cv_ruta', 500)->nullable();               // disco privado, nunca public/
                $table->string('cv_nombre_original', 255)->nullable();
                $table->unsignedInteger('cv_tamano')->nullable();
                $table->enum('acepto_privacidad', ['S', 'N'])->default('N');
                $table->enum('estado', ['nuevo', 'revisado', 'entrevista', 'descartado', 'contratado'])->default('nuevo');
                $table->text('nota_interna')->nullable();
                $table->enum('email_enviado', ['S', 'N'])->default('N');
                $table->string('ip', 45)->nullable();
                $table->string('user_agent', 255)->nullable();
                $table->timestamps();

                $table->foreign('id_convocatoria')->references('id_convocatoria')->on('web_convocatoria')->nullOnDelete();
                $table->index(['estado', 'created_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('web_postulacion');
        Schema::dropIfExists('web_convocatoria');

        if (Schema::hasTable('web_contacto_mensaje')) {
            foreach (['empresa', 'tipo_servicio', 'acepto_privacidad', 'origen', 'estado', 'nota_interna', 'ip', 'user_agent'] as $col) {
                if (Schema::hasColumn('web_contacto_mensaje', $col)) {
                    Schema::table('web_contacto_mensaje', fn (Blueprint $t) => $t->dropColumn($col));
                }
            }
        }
    }
};
