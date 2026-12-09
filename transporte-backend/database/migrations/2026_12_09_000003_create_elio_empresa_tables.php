<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Transportes Elio — Información corporativa (un solo lugar para toda la web):
 *   web_empresa        datos generales, logos, correos, WhatsApp (una fila)
 *   web_empresa_sede   oficina Lima, planta Arequipa… (sección #sedes, footer, JSON-LD)
 *   web_empresa_red    redes sociales (vacías = no se muestran)
 *   web_certificacion  sellos del SGI con fecha de vigencia
 * Los datos DEMO se siembran aparte con es_demo = 'S'.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('web_empresa')) {
            Schema::create('web_empresa', function (Blueprint $table) {
                $table->bigIncrements('id_empresa');
                $table->string('razon_social', 200)->nullable();
                $table->string('nombre_comercial', 150)->nullable();
                $table->string('ruc', 11)->nullable();
                $table->string('lema', 200)->nullable();
                $table->string('logo', 500)->nullable();            // header
                $table->string('logo_footer', 500)->nullable();     // footer (si difiere)
                $table->string('favicon', 500)->nullable();
                $table->string('correo_comercial', 150)->nullable(); // destino de cotizaciones
                $table->string('correo_rrhh', 150)->nullable();      // destino de postulaciones
                $table->string('correo_sgi', 150)->nullable();
                $table->string('telefono_principal', 40)->nullable();
                $table->string('whatsapp', 20)->nullable();          // solo dígitos, formato internacional: 519XXXXXXXX
                $table->string('whatsapp_mensaje', 255)->nullable(); // texto prellenado de wa.me
                $table->string('whatsapp_burbuja_titulo', 120)->nullable();
                $table->string('whatsapp_burbuja_texto', 200)->nullable();
                $table->enum('whatsapp_visible', ['S', 'N'])->default('S');
                $table->string('horario', 200)->nullable();
                $table->enum('es_demo', ['S', 'N'])->default('S');   // el admin avisa mientras sea 'S'
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('web_empresa_sede')) {
            Schema::create('web_empresa_sede', function (Blueprint $table) {
                $table->bigIncrements('id_sede');
                $table->string('nombre', 120);                       // Oficina principal · Planta Arequipa
                $table->enum('tipo', ['oficina', 'planta', 'otro'])->default('oficina');
                $table->string('direccion', 255)->nullable();
                $table->string('ciudad', 120)->nullable();
                $table->string('telefono', 40)->nullable();
                $table->string('correo', 150)->nullable();
                $table->string('horario', 200)->nullable();
                $table->string('imagen', 500)->nullable();
                $table->decimal('lat', 10, 7)->nullable();
                $table->decimal('lng', 10, 7)->nullable();
                $table->string('mapa_url', 500)->nullable();
                $table->unsignedInteger('orden')->default(0);
                $table->enum('visible', ['S', 'N'])->default('S');
                $table->enum('es_demo', ['S', 'N'])->default('S');
                $table->enum('Activo', ['S', 'N'])->default('S');
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('web_empresa_red')) {
            Schema::create('web_empresa_red', function (Blueprint $table) {
                $table->bigIncrements('id_red');
                $table->string('red', 30);                           // facebook | youtube | linkedin | instagram | tiktok
                $table->string('url', 500)->nullable();
                $table->unsignedInteger('orden')->default(0);
                $table->enum('visible', ['S', 'N'])->default('S');
                $table->enum('Activo', ['S', 'N'])->default('S');
                $table->timestamps();
                $table->unique('red');
            });
        }

        if (!Schema::hasTable('web_certificacion')) {
            Schema::create('web_certificacion', function (Blueprint $table) {
                $table->bigIncrements('id_certificacion');
                $table->string('nombre', 150);                       // p. ej. Sistema de Gestión de la Calidad
                $table->string('norma', 80)->nullable();             // ISO 9001:2015…
                $table->string('imagen', 500)->nullable();
                $table->date('vigente_hasta')->nullable();
                // vigente | en_renovacion | oculta: decide cómo se muestra al vencer
                $table->enum('estado', ['vigente', 'en_renovacion', 'oculta'])->default('en_renovacion');
                $table->unsignedInteger('orden')->default(0);
                $table->enum('visible', ['S', 'N'])->default('S');
                $table->enum('Activo', ['S', 'N'])->default('S');
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('web_certificacion');
        Schema::dropIfExists('web_empresa_red');
        Schema::dropIfExists('web_empresa_sede');
        Schema::dropIfExists('web_empresa');
    }
};
