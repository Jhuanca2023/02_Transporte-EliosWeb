<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Support\RossetyCatalog;
use App\Support\RossetyCheckout;
use Gloudemans\Shoppingcart\Facades\Cart;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RossetyController extends Controller
{
    private function page(string $view, array $extra = [])
    {
        return response()
            ->view($view, array_merge(RossetyCatalog::viewShared(), $extra))
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    }

    public function inicio()
    {
        return $this->page('web.rossety.inicio');
    }

    public function nosotros()
    {
        return $this->page('web.rossety.nosotros');
    }

    public function terminos()
    {
        return $this->legal('terminos');
    }

    public function privacidad()
    {
        return $this->legal('privacidad');
    }

    private function legal(string $slug)
    {
        $doc = \App\Support\RossetyLegal::get($slug);
        abort_if(! $doc || $doc['activo'] !== 'S', 404);

        return $this->page('web.rossety.legal', ['doc' => $doc]);
    }

    public function contacto()
    {
        return $this->page('web.rossety.contacto');
    }

    public function tienda(?string $category = null, ?string $subcategory = null)
    {
        if ($category && ! request()->query('cat')) {
            $qs = 'cat='.urlencode($category);
            if ($subcategory) {
                $qs .= '&sub='.urlencode($subcategory);
            }

            return redirect('/tienda?'.$qs);
        }

        return $this->page('web.rossety.tienda');
    }

    public function producto(?string $slug = null)
    {
        if ($slug && ! request()->query('id')) {
            return redirect('/producto?id='.urlencode($slug));
        }

        return $this->page('web.rossety.producto');
    }

    public function favoritos()
    {
        return $this->page('web.rossety.favoritos');
    }

    public function carrito()
    {
        return $this->page('web.rossety.carrito');
    }

    public function checkout()
    {
        // Con sesión iniciada: perfil y direcciones guardadas del cliente (Mi cuenta ▸ Mis direcciones)
        $dirs = collect();
        $usuario = null;
        if (auth()->check()) {
            $u = auth()->user();
            $cli = DB::table('administracion_cliente')->where('id_usuario', $u->id)->first();
            $dirs = RossetyCuentaController::direccionesDe((int) $u->id);
            $usuario = [
                'id' => (int) $u->id,
                'correo' => (string) $u->email,
                'nombre' => (string) ($cli->nombre ?? $u->name ?? ''),
                'apellidos' => (string) ($cli->apellido ?? ''),
                'telefono' => (string) ($cli->telefono ?? ''),
            ];
        }

        return $this->page('web.rossety.checkout', [
            'rsDirecciones' => $dirs,
            'rsCheckout' => RossetyCheckout::datosPublicos() + ['usuario' => $usuario, 'direcciones' => $dirs->values()],
        ]);
    }

    public function gracias()
    {
        return $this->page('web.rossety.gracias');
    }

    /** @param  array<int, array{nombre: string, qty: int, subtotal: float}>  $lineas */
    private function mensajePedido(string $codigo, array $d, array $lineas, float $subtotal, array $e, array $metodo, string $dedicatoria, float $total, float $descuento = 0): string
    {
        $c = $d['cliente'];
        $v = $d['envio'];
        $L = ['*NUEVO PEDIDO — Detalles Rossety*', '*N° de pedido:* '.$codigo, '', '*DATOS DEL CLIENTE*',
            '• Nombre: '.trim($c['nombre'].' '.$c['apellidos']),
            '• '.($c['tipoDoc'] ?? 'Documento').': '.$c['documento'],
            '• Teléfono: '.$c['telefono'], '• Correo: '.$c['correo']];
        if (! empty($d['comprobante']['ruc'])) {
            $L[] = '• Factura: RUC '.$d['comprobante']['ruc'].' — '.($d['comprobante']['razon'] ?? '');
        }
        $L[] = '';
        $L[] = '*ENTREGA*';
        $L[] = '• Modalidad: '.$e['opcion'];
        $fechaLabel = match ($e['modo']) { 'agencia' => '• Despacho solicitado: ', 'recojo' => '• Recojo solicitado: ', default => '• Entrega solicitada: ' };
        $L[] = $fechaLabel.$e['fecha_texto'].($e['franja'] ? ' · '.$e['franja'] : '');
        $L[] = '• Dirección: '.$v['direccion'];
        $ubicacion = implode(', ', array_filter([$v['distrito'], $v['provincia'], $v['departamento']]));
        if ($ubicacion !== '') $L[] = '• '.$ubicacion;
        if ($e['modo'] === 'agencia' && ! empty($d['entrega']['transportista'])) {
            $L[] = '• Empresa: '.(['shalom' => 'Shalom', 'olva' => 'Olva', 'otro' => 'Otra empresa'][$d['entrega']['transportista']]);
        }
        if (! empty($d['entrega']['referencia'])) {
            $L[] = '• Referencia: '.$d['entrega']['referencia'];
        }
        if (! empty($d['entrega']['destinatario'])) {
            $L[] = '• Recibe: '.$d['entrega']['destinatario'].(! empty($d['entrega']['telefono']) ? ' ('.$d['entrega']['telefono'].')' : '');
        }
        if (! empty($d['entrega']['mapa'])) {
            $L[] = '• Mapa: '.$d['entrega']['mapa'];
        }
        $L[] = '';
        $L[] = '*PRODUCTOS*';
        foreach ($lineas as $i => $l) {
            $L[] = ($i + 1).'. '.$l['nombre'].' — Cant: '.$l['qty'].' — S/ '.number_format($l['subtotal'], 2);
        }
        $L[] = '';
        $L[] = '• Subtotal: S/ '.number_format($subtotal, 2);
        if ($descuento > 0) {
            $L[] = '• Cupón '.strtoupper(trim((string) ($d['cupon'] ?? ''))).': - S/ '.number_format($descuento, 2);
        }
        $L[] = '• Envío: '.($e['costo'] > 0 ? 'S/ '.number_format($e['costo'], 2) : ($e['por_coordinar'] ? $e['nota_costo'] : 'Gratis'));
        $L[] = '*• Total: S/ '.number_format($total, 2).'*';
        $L[] = '• Pago: '.$metodo['nombre'];
        if ($dedicatoria !== '') {
            $L[] = '';
            $L[] = '*DEDICATORIA*'.(! empty($d['dedicatoria_ocasion']) ? ' ('.$d['dedicatoria_ocasion'].')' : '');
            $L[] = $dedicatoria;
        }
        if (! empty($d['obs'])) {
            $L[] = '';
            $L[] = '*OBSERVACIONES*';
            $L[] = trim($d['obs']);
        }
        $L[] = '';
        $L[] = 'Quedo atento(a) para coordinar el pago y la entrega. ¡Gracias!';

        return implode("\n", $L);
    }

    private function reglasPedido(): array
    {
        return [
            'items' => 'required|array|min:1',
            'items.*.id' => 'required|string',
            'items.*.color' => 'nullable|string|max:7',
            'items.*.qty' => 'required|integer|min:1',
            'cliente.nombre' => 'required|string|max:255',
            'cliente.apellidos' => 'required|string|max:255',
            'cliente.correo' => 'required|email',
            'cliente.notifica' => 'nullable|boolean',
            'cliente.telefono' => 'required|string|max:20',
            'cliente.documento' => 'required|string|max:20',
            'cliente.tipoDoc' => 'nullable|string|max:40',
            'envio.direccion' => 'required_if:entrega.modo,domicilio|nullable|string|max:500',
            'envio.departamento' => 'required_unless:entrega.modo,recojo|nullable|string|max:120',
            'envio.provincia' => 'required_unless:entrega.modo,recojo|nullable|string|max:120',
            'envio.distrito' => 'required_unless:entrega.modo,recojo|nullable|string|max:120',
            'comprobante.tipo' => 'nullable|string|max:40',
            'comprobante.ruc' => 'nullable|string|max:20',
            'comprobante.razon' => 'nullable|string|max:255',
            'dedicatoria' => 'nullable|string|max:1000',
            'dedicatoria_ocasion' => 'nullable|string|max:60',
            'obs' => 'nullable|string|max:1000',
            'cupon' => 'nullable|string|max:40',
            'entrega.modo' => 'required|in:domicilio,recojo,agencia',
            'entrega.opcion_id' => 'required|integer',
            'entrega.fecha' => 'required|date_format:Y-m-d',
            'entrega.franja_id' => 'nullable|integer',
            'entrega.destinatario' => 'nullable|string|max:255',
            'entrega.telefono' => 'nullable|string|max:20',
            'entrega.referencia' => 'nullable|string|max:300',
            'entrega.mapa' => 'nullable|string|max:300',
            'entrega.transportista' => 'nullable|in:shalom,olva,otro',
            'entrega.agencia' => 'nullable|string|max:200',
            'pago.codigo' => 'required|string|max:40',
        ];
    }

    private function falla(string $msg, int $code = 422)
    {
        return response()->json(['success' => false, 'message' => $msg, 'result' => null], $code);
    }

    /**
     * Valida el pedido, recalcula entrega/descuento/total en el servidor, llena el carrito de Laravel y
     * deja listos los campos txt_* que usa el registro de pedidos. Devuelve el contexto o una respuesta de error.
     *
     * @return array<string, mixed>|\Illuminate\Http\JsonResponse
     */
    public function validarCupon(Request $request)
    {
        $v = $request->validate(['codigo'=>'required|string|max:40','email'=>'required|email']);
        $c = \App\Support\NewsletterCoupons::validate($v['codigo'],$v['email'],session('rs_coupon_token'));
        return response()->json(['success'=>true,'codigo'=>$c->codigo,'porcentaje'=>(int)$c->porcentaje]);
    }

    private function armarPedido(Request $request)
    {
        $data = $request->validate($this->reglasPedido());
        if ($data['entrega']['modo'] === 'recojo') {
            $sede = RossetyCheckout::sede();
            $data['envio'] = ['direccion' => 'Recojo en tienda: '.$sede['direccion'], 'departamento' => '', 'provincia' => '', 'distrito' => ''];
            $data['entrega']['referencia'] = '';
            $data['entrega']['mapa'] = '';
        } elseif ($data['entrega']['modo'] === 'agencia') {
            $data['envio']['direccion'] = 'Recojo en agencia: '.($data['entrega']['agencia'] ?? 'por coordinar');
            $data['entrega']['mapa'] = '';
            $data['entrega']['referencia'] = '';
        }
        $data['entrega']['destinatario'] = trim($data['entrega']['destinatario'] ?? '') ?: trim($data['cliente']['nombre'].' '.$data['cliente']['apellidos']);
        $data['entrega']['telefono'] = trim($data['entrega']['telefono'] ?? '') ?: $data['cliente']['telefono'];

        $subtotal = 0.0;
        $offers = \App\Support\RossetyPricing::offers();
        $pricedLines = [];
        $quantities = [];
        $seen = [];
        foreach ($data['items'] as $line) {
            $product = DB::table('administracion_producto')->where('slug', $line['id'])->where('Activo', 'S')->first();
            if (! $product || $product->precio === null) return $this->falla('Un producto ya no está disponible. Actualiza el carrito.');
            $color = \App\Support\RossetyColors::select($product, $line['color'] ?? null);
            $key = $product->id_producto.':'.($color['hex'] ?? '');
            if (isset($seen[$key])) return $this->falla('Hay una línea duplicada en el carrito. Actualiza la página.');
            $seen[$key] = true;
            $quantities[$product->id_producto] = ($quantities[$product->id_producto] ?? 0) + (int)$line['qty'];
            if ($quantities[$product->id_producto] > (int)$product->stock) return $this->falla('Stock insuficiente para '.$product->nombre.'. Actualiza el carrito.');
            $pricing = \App\Support\RossetyPricing::product($product, $offers);
            $lineTotal = \App\Support\RossetyPricing::lineTotal($pricing, (int)$line['qty']);
            $pricedLines[] = ['product' => $product, 'qty' => (int)$line['qty'], 'total' => $lineTotal, 'pricing' => $pricing, 'color' => $color];
            $subtotal += $lineTotal;
        }
        // Las variantes de color del mismo producto comparten el mínimo de unidades.
        $subtotal = 0;
        foreach ($pricedLines as &$pricedLine) {
            $pricedLine['total'] = \App\Support\RossetyPricing::lineTotal($pricedLine['pricing'], $pricedLine['qty'], $quantities[$pricedLine['product']->id_producto]);
            $subtotal += $pricedLine['total'];
        }
        unset($pricedLine);
        $subtotal = round($subtotal, 2);
        try {
            $entrega = RossetyCheckout::calcularEntrega($data['entrega'], $data['envio'], $subtotal);
            $metodo = RossetyCheckout::metodoElegido($data['pago']['codigo']);
        } catch (ValidationException $e) {
            return $this->falla(collect($e->errors())->flatten()->first() ?: 'Revisa los datos de entrega y pago.');
        }
        $dedicatoria = RossetyCheckout::dedicatoria($data['dedicatoria'] ?? '');
        $descuento = 0;
        $couponToken = null;
        if (!empty($data['cupon'])) {
            try {
                $couponToken = session('rs_coupon_token') ?: \Illuminate\Support\Str::random(48);
                $coupon = \App\Support\NewsletterCoupons::reserve($data['cupon'],$data['cliente']['correo'],$couponToken);
                session(['rs_coupon_token'=>$couponToken]);
                $descuento = round($subtotal * $coupon->porcentaje / 100, 2);
            } catch (ValidationException $e) { return $this->falla(collect($e->errors())->flatten()->first()); }
        }
        $total = round($subtotal - $descuento + $entrega['costo'], 2);

        Cart::destroy();
        foreach ($pricedLines as $index => $line) {
            $product = $line['product'];
            foreach (\App\Support\RossetyPricing::units($line['total'], $line['qty']) as $segment => $unit) {
                Cart::add($product->codigo_producto, $product->nombre.($line['color'] ? ' · '.$line['color']['nombre'] : ''), $unit['qty'], $unit['price'], [
                    'img' => $product->url_imagen,
                    'codigo_producto' => $product->codigo_producto,
                    'id_producto' => $product->id_producto,
                    'slug' => $product->slug,
                    'descripcion' => $product->descripcion,
                    'descripcion_t_igv' => round($unit['price'] * $unit['qty'] - ($unit['price'] * $unit['qty'] / 1.18), 2),
                    'precio_lista' => $line['pricing']['precioOriginal'],
                    'pricing_segment' => $index.':'.$segment,
                    'color' => $line['color']['nombre'] ?? null,
                    'peso_kilogramo' => $product->peso_kilogramo ?? null,
                ]);
            }
        }
        if (Cart::count() < 1) {
            return $this->falla('No hay productos con precio para registrar el pedido.');
        }

        $envioTxt = $entrega['costo'] > 0 ? 'S/ '.number_format($entrega['costo'], 2) : ($entrega['por_coordinar'] ? $entrega['nota_costo'] : 'Gratis');
        $obs = 'Entrega: '.$entrega['opcion'].' · '.$entrega['fecha_texto'].($entrega['franja'] ? ' · '.$entrega['franja'] : '').' · Envío: '.$envioTxt."\n";
        if (! empty($data['entrega']['destinatario'])) {
            $obs .= 'Recibe: '.$data['entrega']['destinatario'].(! empty($data['entrega']['telefono']) ? ' ('.$data['entrega']['telefono'].')' : '')."\n";
        }
        if (! empty($data['entrega']['referencia'])) {
            $obs .= 'Referencia: '.$data['entrega']['referencia']."\n";
        }
        if (! empty($data['entrega']['mapa'])) {
            $obs .= 'Mapa: '.$data['entrega']['mapa']."\n";
        }
        $obs .= 'Pago: '.$metodo['nombre']."\n";
        if ($descuento > 0) {
            $obs .= 'Cupón '.strtoupper(trim($data['cupon'])).': - S/ '.number_format($descuento, 2)."\n";
        }
        if ($dedicatoria !== '') {
            $obs .= 'Dedicatoria'.(! empty($data['dedicatoria_ocasion']) ? ' ('.$data['dedicatoria_ocasion'].')' : '').': '.$dedicatoria."\n";
        }
        if (! empty($data['obs'])) {
            $obs .= $data['obs'];
        }
        $obs = mb_substr($obs, 0, 990);

        $campos = [
            'rs_coupon' => $data['cupon'] ?? '',
            'rs_coupon_token' => $couponToken,
            'rs_subtotal' => $subtotal,
            'rs_shipping' => $entrega['costo'],
            'rs_discount' => $descuento,
            'rs_final_total' => $total,
            'rs_checkout_detalle' => [
                'entrega' => $entrega + [
                    'destinatario' => $data['entrega']['destinatario'] ?? '',
                    'telefono' => $data['entrega']['telefono'] ?? '',
                    'referencia' => $data['entrega']['referencia'] ?? '',
                    'mapa' => $data['entrega']['mapa'] ?? '',
                    'transportista' => $data['entrega']['modo'] === 'agencia' ? ($data['entrega']['transportista'] ?? '') : '',
                    'agencia' => $data['entrega']['modo'] === 'agencia' ? ($data['entrega']['agencia'] ?? '') : '',
                ],
                'pago' => ['codigo' => $metodo['codigo'], 'nombre' => $metodo['nombre']],
                'dedicatoria' => $dedicatoria,
                'dedicatoria_ocasion' => $dedicatoria !== '' ? ($data['dedicatoria_ocasion'] ?? '') : '',
            ],
            'txt_nombre' => $data['cliente']['nombre'],
            'txt_apellido' => $data['cliente']['apellidos'],
            'txt_email' => $data['cliente']['correo'],
            'notificar_estado' => (bool) ($data['cliente']['notifica'] ?? false),
            'txt_direccion' => $data['envio']['direccion'],
            'txt_telefono' => $data['cliente']['telefono'],
            'txt_dni' => $data['cliente']['documento'],
            'txt_tipo_documento' => $data['cliente']['tipoDoc'] ?? 'DNI',
            'txt_ruc' => $data['comprobante']['ruc'] ?? null,
            'txt_razon_social' => $data['comprobante']['razon'] ?? null,
            'txt_listar_departamentos' => $data['envio']['departamento'],
            'txt_listar_provincias' => $data['envio']['provincia'],
            'txt_listar_distritos' => $data['envio']['distrito'],
            'txt_observaciones' => trim($obs),
            'cb_metodo_pago' => ($data['comprobante']['tipo'] ?? '') === 'Factura' ? 'F' : 'B',
            'radio_metodo_pago' => '1',
            'check_terminos' => '1',
        ];
        $request->attributes->set('rs_checkout',true);
        $request->merge($campos);
        session(['rs_validated_checkout' => $campos]);

        return compact('data', 'entrega', 'metodo', 'subtotal', 'descuento', 'total', 'dedicatoria', 'campos', 'pricedLines');
    }

    /** Datos propios de Rossety sobre un pedido ya registrado (envío, fecha, método). */
    private function anotarPedido(string $codigo, array $entrega, array $metodo): void
    {
        try {
            DB::table('ope_pedidos')->where('codigo_pedido', $codigo)->update([
                'metodo_envio' => mb_substr($entrega['opcion'], 0, 250),
                'pasarela_costo_envio' => (string) $entrega['costo'],
                'pasarela_metodo' => mb_substr($metodo['nombre'], 0, 250),
                'hora_regresiva_descripcion' => mb_substr($entrega['fecha_texto'].($entrega['franja'] ? ' · '.$entrega['franja'] : ''), 0, 250),
            ]);
        } catch (\Throwable $e) {
            // el pedido ya existe; estos campos son informativos
        }
    }

    /** Pedido que se coordina por WhatsApp o con pago manual (Yape / transferencia). Los pagos en línea van por iniciarPago(). */
    public function pedido(Request $request)
    {
        $p = $this->armarPedido($request);
        if ($p instanceof \Illuminate\Http\JsonResponse) {
            return $p;
        }
        $data = $p['data'];
        $entrega = $p['entrega'];
        $metodo = $p['metodo'];

        if (RossetyCheckout::esEnLinea($metodo)) {
            return $this->falla('Este método se paga en línea. Presiona «Finalizar compra» para abrir la ventana de pago.');
        }

        try {
            $checkout = app(CheckoutController::class);
            $respuesta = \App\Services\PaymentGatewayManager::isWhatsapp()
                ? $checkout->enviar_pedido_whatsapp($request)
                : $checkout->enviar_pago_sin_culqi($request);

            $body = $respuesta->getData(true);
            if (empty($body['success']) || ! is_array($body['result'] ?? null)) {
                return $respuesta;
            }

            $codigo = (string) ($body['result'][0] ?? '');
            $this->anotarPedido($codigo, $entrega, $metodo);

            $lineas = [];
            foreach ($p['pricedLines'] as $line) {
                $lineas[] = ['nombre' => (string)$line['product']->nombre.($line['color'] ? ' · '.$line['color']['nombre'] : ''), 'qty' => $line['qty'], 'subtotal' => $line['total']];
            }
            $body['whatsapp_url'] = 'https://wa.me/'.RossetyCheckout::numeroWhatsapp().'?text='.rawurlencode(
                $this->mensajePedido($codigo, $data, $lineas, $p['subtotal'], $entrega, $metodo, $p['dedicatoria'], $p['total'], $p['descuento'])
            );
            // Con una pasarela activa no se abre WhatsApp: el pedido queda registrado y se paga como indicó el método
            $body['abrir_whatsapp'] = \App\Services\PaymentGatewayManager::isWhatsapp() && in_array($metodo['codigo'], ['whatsapp', 'yape', 'transferencia'], true);
            $body['envio_costo'] = $entrega['costo'];
            $body['total_final'] = $p['total'];

            return response()->json($body);
        } catch (ValidationException $e) {
            return $this->falla(collect($e->errors())->flatten()->first() ?: 'Revisa los datos del pedido.');
        }
    }

    // ───────────────────────── Pago en línea (Izipay) ─────────────────────────

    /** Prepara el cobro: recalcula el total en el servidor y devuelve el formToken de Izipay. */
    public function iniciarPago(Request $request)
    {
        $p = $this->armarPedido($request);
        if ($p instanceof \Illuminate\Http\JsonResponse) {
            return $p;
        }
        if (! RossetyCheckout::esEnLinea($p['metodo'])) {
            return $this->falla('Ese método no se paga en línea.');
        }
        $centimos = (int) round($p['total'] * 100);
        if ($centimos < 100) {
            return $this->falla('El monto a pagar es muy bajo para la pasarela.');
        }

        try {
            $izipay = new \App\Services\IzipayService();
            $orden = 'RS-'.time().'-'.bin2hex(random_bytes(3));
            $token = $izipay->createPayment([
                'amount' => $centimos, 'currency' => 'PEN', 'order_id' => $orden,
                'email' => $p['campos']['txt_email'], 'user_id' => auth()->check() ? auth()->id() : null,
            ]);
        } catch (\Throwable $e) {
            \Log::error('Izipay iniciarPago: '.$e->getMessage());

            return $this->falla('No pudimos abrir la ventana de pago. Revisa las claves de Izipay en el admin o inténtalo de nuevo.');
        }

        // El cobro se registra en la sesión: el navegador no puede cambiar monto, correo ni datos del pedido
        session([
            'izipay_order_temp' => $orden,
            'izipay_email' => $p['campos']['txt_email'],
            'izipay_amount' => $centimos,
            'izipay_form_data' => $p['campos'],
            'rs_pay_extra' => ['entrega' => $p['entrega'], 'metodo' => $p['metodo'], 'total' => $p['total'], 'checkout' => $p['campos']],
        ]);

        return response()->json([
            'success' => true, 'message' => 'Listo',
            'formToken' => $token, 'amount' => $centimos, 'total' => $p['total'], 'envio_costo' => $p['entrega']['costo'],
            'form_url' => route('rossety.pago.form').'?formToken='.urlencode($token),
        ]);
    }

    /** Página que se carga dentro de la ventana de pago (Krypton.js de Izipay). */
    public function formularioPago(Request $request)
    {
        $token = (string) $request->query('formToken');
        if ($token === '' || ! session()->has('izipay_order_temp')) {
            return response('<p style="font-family:sans-serif;padding:24px">La sesión de pago expiró. Cierra esta ventana y vuelve a intentarlo.</p>', 410);
        }

        return response()->view('web.rossety.izipay_form', [
            'formToken' => $token,
            'publicKey' => (new \App\Services\IzipayService())->getPublicKey(),
        ])->header('Cache-Control', 'no-store');
    }

    /** Recibe el resultado firmado de Izipay; solo si el pago está aprobado registra el pedido. */
    public function capturarPago(Request $request)
    {
        if (! session()->has('izipay_order_temp')) {
            return $this->falla('La sesión de pago expiró. Vuelve a intentarlo.');
        }
        $request->attributes->set('rs_checkout',true);
        $extra = session('rs_pay_extra');
        if (!empty($extra['checkout'])) session(['rs_validated_checkout'=>$extra['checkout']]);
        $request->merge([
            'form_data' => session('izipay_form_data'),
            'email' => session('izipay_email'),
            'amount' => session('izipay_amount'),
        ]);

        $respuesta = app(CheckoutController::class)->enviar_pago_con_izipay($request);
        $body = $respuesta->getData(true);
        if (! empty($body['success']) && is_array($body['result'] ?? null) && $extra) {
            $this->anotarPedido((string) ($body['result'][0] ?? ''), $extra['entrega'], $extra['metodo']);
            $body['total_final'] = $extra['total'];
            $body['envio_costo'] = $extra['entrega']['costo'];
            session()->forget(['rs_pay_extra']);
        }

        return response()->json($body, $respuesta->getStatusCode());
    }
}
