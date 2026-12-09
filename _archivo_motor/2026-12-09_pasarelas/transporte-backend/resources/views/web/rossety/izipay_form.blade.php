<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Pago seguro con tarjeta | Detalles Rossety</title>
    {{-- Krypton.js (Izipay / micuentaweb): formulario de pago con la clave pública configurada en el admin --}}
    <script src="https://static.micuentaweb.pe/static/js/krypton-client/V4.0/stable/kr-payment-form.min.js" kr-public-key="{{ $publicKey }}" kr-language="es-Es"></script>
    <link rel="stylesheet" href="https://static.micuentaweb.pe/static/js/krypton-client/V4.0/ext/classic.css">
    <script src="https://static.micuentaweb.pe/static/js/krypton-client/V4.0/ext/classic.js"></script>
    <style>
        html, body { margin: 0; padding: 0; background: #fff; overflow-x: hidden; font-family: system-ui, sans-serif; }
        body { display: flex; flex-direction: column; align-items: center; padding: 22px 0 26px; box-sizing: border-box; }
        .kr-embedded { width: 100%; box-sizing: border-box; padding: 0 28px; }
        @media (max-width: 420px) { .kr-embedded { padding: 0 16px; } }
        .kr-header, .kr-payment-header, [class*="kr-header"] { display: none !important; }
    </style>
</head>
<body>
    <div class="kr-embedded" kr-form-token="{{ $formToken }}"></div>

    <script>
        var P = window.parent;
        var token = document.querySelector('meta[name="csrf-token"]').getAttribute('content');

        function alto() {
            var h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
            P.postMessage({ type: 'rs-pay-resize', height: h }, '*');
        }
        function avisar(tipo, payload) { P.postMessage({ type: tipo, payload: payload || null }, '*'); }
        document.addEventListener('DOMContentLoaded', function () { alto(); setTimeout(alto, 800); setTimeout(alto, 2000); });

        if (typeof KR !== 'undefined') {
            KR.onLoaded(function () { setTimeout(alto, 300); avisar('rs-pay-ready'); });

            KR.onSubmit(function (res) {
                var d = res && res.payload ? res.payload : res;
                var raw = d.rawClientAnswer != null ? d.rawClientAnswer
                    : (d.clientAnswer ? (typeof d.clientAnswer === 'string' ? d.clientAnswer : JSON.stringify(d.clientAnswer)) : (d['kr-answer'] || ''));
                var hash = d.hash || d.krHash || '';

                // Pago no aprobado: se informa y NO se registra ningún pedido
                try {
                    var a = typeof raw === 'string' ? JSON.parse(raw) : raw;
                    if ((a.orderStatus || '') !== 'PAID') {
                        var det = a.transactions && a.transactions[0] ? a.transactions[0].detailedStatus || '' : '';
                        var msg = det === 'REFUSED' ? 'Pago rechazado por el banco. Verifica los datos de tu tarjeta o prueba con otra.'
                            : det === 'CANCELLED' ? 'El pago fue cancelado.'
                            : det === 'EXPIRED' ? 'El tiempo de pago expiró. Inténtalo de nuevo.'
                            : 'Tu pago no pudo completarse. Intenta con otra tarjeta.';
                        avisar('rs-pay-error', { message: msg });
                        return false;
                    }
                } catch (e) { /* el servidor valida la firma de todas formas */ }

                avisar('rs-pay-processing');
                fetch('{{ route('rossety.pago.capturar') }}', {
                    method: 'POST', credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': token, 'X-Requested-With': 'XMLHttpRequest' },
                    body: JSON.stringify({ 'kr-answer': raw, 'kr-hash': hash, 'kr-hash-algorithm': 'sha256_hmac' })
                }).then(function (r) { return r.json().catch(function () { return {}; }); })
                  .then(function (j) {
                      if (j && j.success) avisar('rs-pay-done', j);
                      else avisar('rs-pay-error', { message: (j && j.message) || 'No se pudo completar el pago.' });
                  })
                  .catch(function () { avisar('rs-pay-error', { message: 'Error de conexión. Si ya se te cobró, escríbenos por WhatsApp antes de reintentar.' }); });
                return false;
            });
        }
    </script>
</body>
</html>
