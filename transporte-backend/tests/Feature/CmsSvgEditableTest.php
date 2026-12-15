<?php

namespace Tests\Feature;

use App\Support\ElioCms;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class CmsSvgEditableTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    public function test_rutas_del_mapa_se_aplican_desde_el_contenido_publicado(): void
    {
        $pagina = DB::table('web_pagina')->where('slug', 'inicio')->value('id_pagina');
        DB::table('web_seccion')->insert([
            'id_pagina' => $pagina,
            'tipo' => 'coverage',
            'nombre_admin' => 'Cobertura y rutas',
            'orden' => 0,
            'visible' => 'S',
            'contenido' => json_encode(['fields' => [
                'maproute1' => 'ARGENTINA →',
                'maproute2' => 'PARAGUAY ↗',
                'maproute3' => 'URUGUAY ↓',
            ]], JSON_UNESCAPED_UNICODE),
            'contenido_borrador' => null,
            'Activo' => 'S',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $html = (new ElioCms())->render('inicio', false);

        $this->assertStringContainsString('ARGENTINA →', $html);
        $this->assertStringContainsString('PARAGUAY ↗', $html);
        $this->assertStringContainsString('URUGUAY ↓', $html);
        $this->assertStringNotContainsString('BOLIVIA →', $html);
        $this->assertStringNotContainsString('BRASIL ↗', $html);
        $this->assertStringNotContainsString('CHILE ↓', $html);
    }

    public function test_textos_del_diagrama_sgi_se_aplican_desde_el_contenido_publicado(): void
    {
        $pagina = DB::table('web_pagina')->where('slug', 'nosotros')->value('id_pagina');
        DB::table('web_seccion')->insert([
            'id_pagina' => $pagina,
            'tipo' => 'sgi',
            'nombre_admin' => 'Sistema de gestión integrado',
            'orden' => 0,
            'visible' => 'S',
            'contenido' => json_encode(['fields' => [
                'sgititle1' => 'GESTIÓN',
                'sgistandard1' => 'NORMA A',
                'sgititle2' => 'AMBIENTE',
                'sgistandard2' => 'NORMA B',
                'sgititle3' => 'SEGURIDAD',
                'sgistandard3' => 'NORMA C',
                'sgicore1' => 'SG',
                'sgidesc1' => 'Diagrama editable del sistema de gestión.',
            ]], JSON_UNESCAPED_UNICODE),
            'contenido_borrador' => null,
            'Activo' => 'S',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $html = (new ElioCms())->render('nosotros', false);

        $this->assertStringContainsString('GESTIÓN', $html);
        $this->assertStringContainsString('NORMA A', $html);
        $this->assertStringContainsString('SEGURIDAD', $html);
        $this->assertStringContainsString('NORMA C', $html);
        $this->assertStringContainsString('Diagrama editable del sistema de gestión.', $html);
        $this->assertStringNotContainsString('>CALIDAD</text>', $html);
        $this->assertStringNotContainsString('>ISO 9001</text>', $html);
        $this->assertStringNotContainsString('>ISO 45001</text>', $html);
    }
}
