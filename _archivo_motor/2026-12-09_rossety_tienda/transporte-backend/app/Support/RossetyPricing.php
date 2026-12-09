<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Live prices shared by the public catalog and checkout. Never trust browser prices or old sessions. */
class RossetyPricing
{
    public static function offers(): array
    {
        if (! Schema::hasTable('web_promo_item')) return [];
        $items = DB::table('web_promo_item as i')->join('web_promo_bloque as b', 'b.id_promo_bloque', '=', 'i.id_promo_bloque')
            ->where('i.Activo', 'S')->where('b.Activo', 'S')->orderByDesc('i.id_promo_item')->get(['i.*', 'b.slug as bloque_slug']);
        $links = Schema::hasTable('web_promo_item_producto') ? DB::table('web_promo_item_producto')->get()->groupBy('id_promo_item') : collect();
        $out = [];
        foreach ($items as $item) {
            $offer = PromoPercentOffer::fromPromoItem($item) ?? PromoPackOffer::fromPromoItem($item);
            if (! $offer) continue;
            $ids = $links->get($item->id_promo_item, collect())->pluck('id_producto')->all();
            if ($item->id_producto) $ids[] = $item->id_producto;
            foreach (array_unique($ids) as $id) {
                $out[(int)$id] ??= $offer + ['nombre' => $item->nombre, 'bloque' => $item->bloque_slug];
            }
        }
        return $out;
    }

    public static function product(object $product, ?array $offers = null): array
    {
        $base = $product->precio === null ? null : round(max(0, (float)$product->precio), 2);
        $offer = ($offers ?? self::offers())[(int)$product->id_producto] ?? null;
        if (isset($offer['pack_qty']) && ($base === null || $offer['pack_price'] >= $base * $offer['pack_qty'])) $offer = null;
        $pct = $offer['porcentaje'] ?? ($offer ? 0 : (PromoPercentOffer::normalize((float)($product->descuento_porcentaje ?? 0))['porcentaje'] ?? 0));
        $final = $base === null ? null : PromoPercentOffer::applyToPrice($base, $pct)['precio_final'];
        // A pack must save money; otherwise sell at the normal price.
        $pack = $base !== null && isset($offer['pack_qty']) && $offer['pack_price'] < $base * $offer['pack_qty'] ? $offer : null;
        return ['precio' => $final, 'precioOriginal' => $base, 'descuentoPorcentaje' => $pct,
            'pack' => $pack ? ['cantidad' => $pack['pack_qty'], 'precio' => $pack['pack_price']] : null,
            'porCantidad' => $base !== null && (int)($product->precio_cantidad_desde ?? 0) >= 2
                && (float)($product->precio_cantidad_unitario ?? 0) > 0 && (float)$product->precio_cantidad_unitario < $base
                ? ['desde'=>(int)$product->precio_cantidad_desde,'unitario'=>round((float)$product->precio_cantidad_unitario,2)] : null];
    }

    public static function lineTotal(array $price, int $qty, ?int $productQuantity = null): float
    {
        $qty = max(0, $qty);
        $pack = $price['pack'] ?? null;
        $total = $pack ? round(intdiv($qty, $pack['cantidad']) * $pack['precio'] + ($qty % $pack['cantidad']) * $price['precio'], 2)
            : round($price['precio'] * $qty, 2);
        $volume = $price['porCantidad'] ?? null;
        if ($volume && ($productQuantity ?? $qty) >= $volume['desde']) $total = min($total, round($volume['unitario'] * $qty, 2));
        return $total;
    }

    /** Split a line into cent-exact unit prices so saved order lines match the charged total. */
    public static function units(float $total, int $qty): array
    {
        $cents = (int)round($total * 100);
        $low = intdiv($cents, $qty); $extra = $cents % $qty;
        return array_values(array_filter([['qty' => $qty - $extra, 'price' => $low / 100], ['qty' => $extra, 'price' => ($low + 1) / 100]], fn($line) => $line['qty'] > 0));
    }
}
