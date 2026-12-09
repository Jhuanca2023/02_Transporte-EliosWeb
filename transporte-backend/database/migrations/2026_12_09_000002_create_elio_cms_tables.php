<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Transportes Elio — CMS tipo canvas.
 * Una sola estructura para las 5 páginas de la plantilla:
 *   web_pagina        una fila por página (SEO y estado)
 *   web_seccion       bloques de la página (tipo de la plantilla, orden, visible, contenido JSON)
 *   web_seccion_item  elementos repetibles de un bloque (tarjetas, cifras, fotos, pasos…)
 * Eliminar = Activo 'N' (se puede restaurar). Ocultar = visible 'N'.
 * Los textos de la plantilla se siembran en una migración aparte (seed_elio_*).
 */
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('web_pagina')) {
            Schema::create('web_pagina', function (Blueprint $table) {
                $table->bigIncrements('id_pagina');
                $table->string('slug', 60)->unique();          // inicio | nosotros | servicios | contacto | bolsa-trabajo
                $table->string('nombre', 120);                  // nombre en el admin
                $table->string('ruta', 120);                    // /, /nosotros…
                $table->boolean('en_menu')->default(true);      // bolsa-trabajo = false
                $table->unsignedInteger('orden_menu')->default(0);
                $table->string('titulo_seo', 160)->nullable();
                $table->string('descripcion_seo', 320)->nullable();
                $table->string('og_imagen', 500)->nullable();
                $table->enum('Activo', ['S', 'N'])->default('S');
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('web_seccion')) {
            Schema::create('web_seccion', function (Blueprint $table) {
                $table->bigIncrements('id_seccion');
                $table->unsignedBigInteger('id_pagina');
                $table->string('tipo', 60);                     // hero | stats | services | ops | mosaic | plant | band | coverage | clients | cta | mv | …
                $table->string('ancla', 80)->nullable();         // historia, sgi, cotizar, convocatorias…
                $table->string('nombre_admin', 120)->nullable();
                $table->unsignedInteger('orden')->default(0);
                $table->enum('visible', ['S', 'N'])->default('S');
                $table->json('contenido')->nullable();           // publicado
                $table->json('contenido_borrador')->nullable();  // edición sin publicar
                $table->timestamp('publicado_at')->nullable();
                $table->enum('Activo', ['S', 'N'])->default('S');
                $table->timestamps();

                $table->foreign('id_pagina')->references('id_pagina')->on('web_pagina')->cascadeOnDelete();
                $table->index(['id_pagina', 'Activo', 'visible', 'orden'], 'web_seccion_listado_idx');
            });
        }

        if (!Schema::hasTable('web_seccion_item')) {
            Schema::create('web_seccion_item', function (Blueprint $table) {
                $table->bigIncrements('id_item');
                $table->unsignedBigInteger('id_seccion');
                $table->string('grupo', 60)->default('items');   // una sección puede tener varias listas (p. ej. slides y accesos)
                $table->unsignedInteger('orden')->default(0);
                $table->enum('visible', ['S', 'N'])->default('S');
                $table->json('contenido')->nullable();
                $table->json('contenido_borrador')->nullable();
                $table->enum('Activo', ['S', 'N'])->default('S');
                $table->timestamps();

                $table->foreign('id_seccion')->references('id_seccion')->on('web_seccion')->cascadeOnDelete();
                $table->index(['id_seccion', 'grupo', 'Activo', 'visible', 'orden'], 'web_seccion_item_listado_idx');
            });
        }

        // Las 5 páginas de la plantilla (títulos y descripciones exactos del HTML).
        $paginas = [
            ['inicio', 'Inicio', '/', true, 1,
             'Transportes Elio S.A.C. | Transporte de combustibles y carga en el Perú',
             'Transportes Elio S.A.C.: transporte terrestre de combustibles líquidos, carga en general y servicio de camioneta de escolta a nivel nacional, desde Lima y Arequipa.'],
            ['nosotros', 'Nosotros', '/nosotros', true, 2,
             'Nosotros | Transportes Elio S.A.C.',
             'Conozca la historia, misión, visión, valores y el Sistema de Gestión Integrado de Transportes Elio S.A.C.'],
            ['servicios', 'Servicios', '/servicios', true, 3,
             'Servicios | Transportes Elio S.A.C.',
             'Transporte de combustibles líquidos, carga en general y camioneta de escolta. Instalaciones, unidades, personal y capacitación de Transportes Elio S.A.C.'],
            ['contacto', 'Contacto', '/contacto', true, 4,
             'Contacto | Transportes Elio S.A.C.',
             'Solicite una cotización de transporte de combustibles, carga en general o camioneta de escolta. Sede principal en Lima y planta en Arequipa.'],
            ['bolsa-trabajo', 'Bolsa de trabajo', '/bolsa-trabajo', false, 0,
             'Bolsa de trabajo | Transportes Elio S.A.C.',
             'Convocatorias laborales de Transportes Elio S.A.C. Revise los puestos disponibles y envíe su CV a través del formulario de postulación.'],
        ];

        foreach ($paginas as [$slug, $nombre, $ruta, $enMenu, $orden, $titulo, $desc]) {
            if (DB::table('web_pagina')->where('slug', $slug)->exists()) {
                continue;
            }
            DB::table('web_pagina')->insert([
                'slug' => $slug, 'nombre' => $nombre, 'ruta' => $ruta,
                'en_menu' => $enMenu, 'orden_menu' => $orden,
                'titulo_seo' => $titulo, 'descripcion_seo' => $desc,
                'Activo' => 'S', 'created_at' => now(), 'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('web_seccion_item');
        Schema::dropIfExists('web_seccion');
        Schema::dropIfExists('web_pagina');
    }
};
