<?php

namespace Tests\Feature;

use App\Models\Backup;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class BackupTest extends TestCase
{
    use DatabaseTransactions;

    public function test_backup_gets_an_id_without_supplying_one(): void
    {
        $backup = Backup::create([
            'nombre_archivo' => 'test_backup.sql',
            'ruta' => storage_path('app/backup/test_backup.sql'),
            'tamaño' => 1,
            'tipo' => 'database',
        ]);

        $this->assertGreaterThan(0, $backup->id_backup);
        $this->assertSame($backup->nombre_archivo, Backup::findOrFail($backup->id_backup)->nombre_archivo);
    }

    public function test_can_generate_list_and_download_a_database_backup(): void
    {
        $this->actingAs(User::firstOrFail(), 'api');
        $response = $this->postJson('/api/backup/generar');
        $response->assertOk()->assertJsonPath('success', true);

        $backup = Backup::findOrFail($response->json('result.id_backup'));
        try {
            $this->assertFileExists($backup->ruta);
            $this->assertGreaterThan(0, filesize($backup->ruta));
            $this->getJson('/api/backup/listar')->assertOk()->assertJsonFragment([
                'nombre_archivo' => $backup->nombre_archivo,
            ]);
            $this->get('/api/backup/descargar?id='.$backup->id_backup)
                ->assertOk()->assertDownload($backup->nombre_archivo);
        } finally {
            // Solo retirar el archivo creado por esta prueba; los registros se revierten.
            if (is_file($backup->ruta)) {
                unlink($backup->ruta);
            }
        }
    }
}
