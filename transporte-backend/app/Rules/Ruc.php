<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/** RUC peruano: 11 dígitos, prefijo válido y dígito verificador (módulo 11). */
class Ruc implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! self::valido((string) $value)) {
            $fail('Ingrese un RUC válido de 11 dígitos.');
        }
    }

    public static function valido(string $ruc): bool
    {
        if (! preg_match('/^(10|15|16|17|20)\d{9}$/', $ruc)) {
            return false;
        }
        $suma = 0;
        foreach ([5, 4, 3, 2, 7, 6, 5, 4, 3, 2] as $i => $peso) {
            $suma += (int) $ruc[$i] * $peso;
        }

        return (11 - $suma % 11) % 10 === (int) $ruc[10];
    }
}
