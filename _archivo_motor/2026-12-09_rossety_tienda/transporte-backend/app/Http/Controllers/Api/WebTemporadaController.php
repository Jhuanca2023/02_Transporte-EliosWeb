<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Support\CmsImageStorage;
use Illuminate\Support\Facades\DB;

/** Sección «Temporada» de la home: textos y hasta 12 productos fijos. */
class WebTemporadaController extends Controller
{
    public const MAX_PRODUCTOS = 12;

    /** Devuelve un 422 si marcar este producto superaría el máximo; null si se puede. */
    public static function validarCupo(?int $idProducto): ?JsonResponse
    {
        $q = DB::table('administracion_producto')->where('en_temporada', 'S');
        if ($idProducto) {
            $q->where('id_producto', '!=', $idProducto);
        }
        if ($q->count() >= self::MAX_PRODUCTOS) {
            return response()->json([
                'success' => false,
                'message' => 'La sección principal solo admite '.self::MAX_PRODUCTOS.' productos. Quita uno antes de agregar otro.',
                'result' => null,
            ], 422);
        }

        return null;
    }

    private function productosActuales()
    {
        return DB::table('administracion_producto as p')
            ->leftJoin('administracion_producto_categoria as c', 'c.id_producto_categoria', '=', 'p.id_producto_categoria')
            ->where('p.en_temporada', 'S')
            ->orderBy('p.orden_temporada')->orderBy('p.id_producto')
            ->get(['p.id_producto', 'p.nombre', 'p.precio', 'p.url_imagen', 'p.codigo_producto_new', 'p.ubicacion', 'p.etiqueta_badge', 'p.orden_temporada', 'c.nombre as categoria']);
    }

    public function obtener(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Temporada',
            'result' => [
                'config' => DB::table('web_temporada')->where('id', 1)->first(),
                'productos' => $this->productosActuales(),
                'max' => self::MAX_PRODUCTOS,
            ],
        ]);
    }

    public function guardar(Request $request): JsonResponse
    {
        $data = $request->validate([
            'eyebrow' => 'nullable|string|max:120',
            'titulo' => 'required|string|max:200',
            'texto' => 'nullable|string|max:500',
            'cta_texto' => 'nullable|string|max:80',
            'cta_url' => 'nullable|string|max:300',
            'Activo' => 'nullable|in:S,N',
        ]);
        $data['updated_at'] = now();
        DB::table('web_temporada')->updateOrInsert(['id' => 1], $data + ['created_at' => now()]);

        return response()->json(['success' => true, 'message' => 'Sección guardada', 'result' => DB::table('web_temporada')->where('id', 1)->first()]);
    }

    /** Productos para elegir (búsqueda por nombre o modelo). */
    public function buscar(Request $request): JsonResponse
    {
        $q = trim((string) $request->input('q', ''));
        $rows = DB::table('administracion_producto as p')
            ->where('p.Activo', 'S')
            ->when($q !== '', fn ($w) => $w->where(fn ($x) => $x->where('p.nombre', 'like', "%{$q}%")->orWhere('p.codigo_producto_new', 'like', "%{$q}%")))
            ->orderBy('p.nombre')->limit(30)
            ->get(['p.id_producto', 'p.nombre', 'p.precio', 'p.url_imagen', 'p.codigo_producto_new', 'p.en_temporada']);

        return response()->json(['success' => true, 'message' => 'Productos', 'result' => $rows]);
    }

    /** Agrega o quita un producto de la sección (máximo 12). */
    public function producto(Request $request): JsonResponse
    {
        $data = $request->validate(['id_producto' => 'required|integer', 'en_temporada' => 'required|in:S,N']);
        $id = (int) $data['id_producto'];

        if ($data['en_temporada'] === 'S') {
            if ($resp = self::validarCupo($id)) {
                return $resp;
            }
            $orden = (int) DB::table('administracion_producto')->where('en_temporada', 'S')->max('orden_temporada') + 1;
            DB::table('administracion_producto')->where('id_producto', $id)->update(['en_temporada' => 'S', 'orden_temporada' => $orden]);
        } else {
            DB::table('administracion_producto')->where('id_producto', $id)->update(['en_temporada' => 'N', 'orden_temporada' => 0]);
        }

        return response()->json(['success' => true, 'message' => 'Actualizado', 'result' => $this->productosActuales()]);
    }

    /** Cambia la imagen principal del producto desde el canvas. */
    public function imagen(Request $request): JsonResponse
    {
        $request->validate([
            'id_producto' => 'required|integer',
            'image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:10240',
        ]);
        $id = (int) $request->input('id_producto');
        $producto = DB::table('administracion_producto')->where('id_producto', $id)->first();
        if (! $producto) {
            return response()->json(['success' => false, 'message' => 'Producto no encontrado', 'result' => null], 404);
        }
        $ruta = CmsImageStorage::store($request->file('image'), 'producto_principal');
        CmsImageStorage::deleteIfOwned($producto->url_imagen);
        DB::table('administracion_producto')->where('id_producto', $id)->update(['url_imagen' => $ruta, 'updated_at' => now()]);

        return response()->json(['success' => true, 'message' => 'Imagen actualizada', 'result' => $this->productosActuales()]);
    }

    /** Elimina la imagen principal del producto (la web muestra el marcador). */
    public function quitarImagen(Request $request): JsonResponse
    {
        $id = (int) $request->validate(['id_producto' => 'required|integer'])['id_producto'];
        $producto = DB::table('administracion_producto')->where('id_producto', $id)->first();
        if ($producto) {
            CmsImageStorage::deleteIfOwned($producto->url_imagen);
            DB::table('administracion_producto')->where('id_producto', $id)->update(['url_imagen' => null, 'updated_at' => now()]);
        }

        return response()->json(['success' => true, 'message' => 'Imagen eliminada', 'result' => $this->productosActuales()]);
    }

    /** Cambia un producto de la sección por otro, conservando su posición. */
    public function reemplazar(Request $request): JsonResponse
    {
        $data = $request->validate(['id_actual' => 'required|integer', 'id_nuevo' => 'required|integer']);
        $actual = (int) $data['id_actual'];
        $nuevo = (int) $data['id_nuevo'];

        $fila = DB::table('administracion_producto')->where('id_producto', $nuevo)->first();
        if (! $fila) {
            return response()->json(['success' => false, 'message' => 'Producto no encontrado', 'result' => null], 404);
        }
        if ($nuevo !== $actual && $fila->en_temporada === 'S') {
            return response()->json(['success' => false, 'message' => 'Ese producto ya está en la sección principal.', 'result' => null], 422);
        }

        if ($nuevo !== $actual) {
            DB::transaction(function () use ($actual, $nuevo) {
                $orden = (int) DB::table('administracion_producto')->where('id_producto', $actual)->value('orden_temporada');
                DB::table('administracion_producto')->where('id_producto', $actual)->update(['en_temporada' => 'N', 'orden_temporada' => 0]);
                DB::table('administracion_producto')->where('id_producto', $nuevo)->update(['en_temporada' => 'S', 'orden_temporada' => $orden ?: 1]);
            });
        }

        return response()->json(['success' => true, 'message' => 'Producto actualizado', 'result' => $this->productosActuales()]);
    }

    public function orden(Request $request): JsonResponse
    {
        $ids = array_values(array_map('intval', (array) $request->input('ids', [])));
        foreach ($ids as $i => $id) {
            DB::table('administracion_producto')->where('id_producto', $id)->where('en_temporada', 'S')->update(['orden_temporada' => $i + 1]);
        }

        return response()->json(['success' => true, 'message' => 'Orden guardado', 'result' => $this->productosActuales()]);
    }
}
