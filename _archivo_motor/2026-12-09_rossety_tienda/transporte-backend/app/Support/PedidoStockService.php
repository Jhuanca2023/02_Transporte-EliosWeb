<?php

namespace App\Support;

use App\Models\OpePedidos;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class PedidoStockService
{
    /** Llamar dentro de una transacción y con el pedido bloqueado. */
    public static function descontarAlAprobar(OpePedidos $pedido): void
    {
        if ((int) $pedido->estado === 7) {
            throw new RuntimeException('El pedido está cancelado o rechazado. Reactívalo antes de aprobar el comprobante.');
        }
        if ($pedido->stock_descontado_at !== null && $pedido->stock_repuesto_at === null) {
            return;
        }

        self::procesarLineas($pedido, false);
        $pedido->stock_descontado_at = now();
        $pedido->stock_repuesto_at = null;
    }

    /** Llamar dentro de la misma transacción que guarda el estado, con el pedido bloqueado. */
    public static function cambiarEstado(OpePedidos $pedido, int $nuevoEstado): void
    {
        if ($nuevoEstado === 7) {
            if ($pedido->stock_descontado_at !== null && $pedido->stock_repuesto_at === null) {
                self::procesarLineas($pedido, true);
                $pedido->stock_repuesto_at = now();
            }
        } elseif ((int) $pedido->estado === 7 && $pedido->stock_descontado_at !== null && $pedido->stock_repuesto_at !== null) {
            // Reactivar una venta ya descontada exige volver a disponer de esas unidades.
            self::procesarLineas($pedido, false);
            $pedido->stock_descontado_at = now();
            $pedido->stock_repuesto_at = null;
        }
    }

    private static function procesarLineas(OpePedidos $pedido, bool $reponer): void
    {

        $lineas = DB::table('ope_pedidos_producto')->where('id_pedido', $pedido->id_pedido)
            ->orderBy('id_producto')->orderBy('id_pedido_producto')->get();
        if ($lineas->isEmpty()) {
            throw new RuntimeException('El pedido no tiene productos para descontar stock.');
        }

        $tallas = DB::table('repositorio_producto')->where('id_pedido', $pedido->id_pedido)
            ->pluck('talla_pedida', 'id_pedido_producto');
        foreach ($lineas as $linea) {
            if ((int) $linea->id_producto < 1 || (int) $linea->pro_cantidad < 1) {
                throw new RuntimeException('El pedido contiene un producto o cantidad inválidos.');
            }
            $talla = trim((string) ($tallas[$linea->id_pedido_producto] ?? ''));
            if ($talla === '' && preg_match('/\s*[·•]\s*Talla\s+(.+)$/iu', (string) $linea->pro_nombre, $m)) {
                $talla = trim($m[1]);
            }
            if ($reponer) {
                ProductoStockService::reponerVenta((int) $linea->id_producto, (int) $linea->pro_cantidad, $talla ?: null);
            } else {
                ProductoStockService::descontarVenta((int) $linea->id_producto, (int) $linea->pro_cantidad, $talla ?: null);
            }
        }
    }
}
