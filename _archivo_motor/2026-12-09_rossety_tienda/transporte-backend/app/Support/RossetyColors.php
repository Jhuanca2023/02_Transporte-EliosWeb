<?php
namespace App\Support;

use Illuminate\Validation\ValidationException;

class RossetyColors
{
    public static function options($raw): array
    {
        return []; // La tienda no usa selector de color (no es textil)
    }

    public static function select(object $product, ?string $hex): ?array
    {
        $options = self::options($product->colores_disponibles ?? null);
        if (!$options) return null;
        foreach ($options as $option) if ($option['hex'] === strtoupper((string)$hex)) return $option;
        throw ValidationException::withMessages(['items' => 'Elige un color disponible para '.$product->nombre.'.']);
    }
}
