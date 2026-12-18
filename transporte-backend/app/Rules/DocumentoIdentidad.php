<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/** RUC de 11 dígitos o DNI de 8 dígitos. */
class DocumentoIdentidad implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $documento = (string) $value;
        if (! preg_match('/^(?:\d{8}|\d{11})$/', $documento)) {
            $fail('Ingrese un RUC de 11 dígitos o un DNI de 8 dígitos.');
        }
    }
}
