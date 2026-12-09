<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Pasarela de pago | Detalles Rossety</title>
    <meta name="description" content="Finaliza tu compra en Detalles Rossety en tres pasos: perfil, entrega y pago." />
    @include('web.rossety.partials.brand_head', [
        'ogTitle' => 'Pasarela de pago | Detalles Rossety',
        'ogDescription' => 'Finaliza tu compra en Detalles Rossety en tres pasos: perfil, entrega y pago.',
    ])
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap" />
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css" />
    <link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.0.3/src/regular/style.css" />
    <link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.0.3/src/bold/style.css" />
    <link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.0.3/src/fill/style.css" />
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/base.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/layout.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/components.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/pasarela.css') }}?v={{ @filemtime(public_path('rossety/assets/css/rossety/pasarela.css')) }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/cursor.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/loader.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/cart.css') }}" />
</head>
<body class="rp-body">
    <div class="rs-loader" role="status" aria-live="polite" aria-label="Cargando Detalles Rossety">
        <span class="rs-loader__panel rs-loader__panel--l"></span>
        <span class="rs-loader__panel rs-loader__panel--r"></span>
        <span class="rs-loader__bg"></span>
        <div class="js-loader-hearts"></div>
        <div class="rs-loader__box">
            <div class="rs-loader__logo-wrap"><span class="rs-loader__ring"></span><img class="rs-loader__logo" src="{{ $rsLogo }}" alt="Detalles Rossety" /></div>
            <h2 class="rs-loader__title">Detalles Rossety</h2>
            <p class="rs-loader__msg js-loader-msg">Preparando tus detalles...</p>
            <div class="rs-loader__bar"><span class="rs-loader__fill"></span><span class="rs-loader__runner"><i class="ph-fill ph-gift"></i></span></div>
            <p class="rs-loader__count js-loader-count">0%</p>
        </div>
    </div>

    @include('web.rossety.partials.header')

    <div class="rp-stepbar">
        <div class="rp-stepbar__in">
            <ol class="rp-nav js-nav" aria-label="Pasos de la compra">
                <li class="rp-nav__item" data-step="perfil"><span class="rp-nav__n">1</span>Perfil</li>
                <li class="rp-nav__item" data-step="entrega"><span class="rp-nav__n">2</span>Entrega</li>
                <li class="rp-nav__item" data-step="pago"><span class="rp-nav__n">3</span>Pago</li>
            </ol>
        </div>
    </div>

    <main class="rp-main js-checkout">
        <div class="rp-empty js-no-items" hidden>
            <i class="ph ph-handbag"></i>
            <h1>Tu carrito está vacío</h1>
            <p>Agrega al menos un detalle para poder finalizar tu pedido.</p>
            <a class="rp-btn rp-btn--primary" href="{{ route('tienda') }}">Ir a la tienda</a>
        </div>

        <div class="rp-grid js-has-items" hidden>
            <div class="rp-steps">

                {{-- ① PERFIL --}}
                <section class="rp-step rp-step--open" data-step="perfil">
                    <header class="rp-step__head js-edit" role="button" tabindex="0" aria-expanded="true">
                        <span class="rp-step__num">1</span><h2 class="rp-step__title">Perfil</h2>
                        <div class="rp-step__sum js-sum"></div>
                        <span class="rp-step__pen" aria-hidden="true"><i class="ph ph-pencil-simple-line"></i></span>
                    </header>
                    <div class="rp-step__body"><div class="rp-step__inner">
                        <form class="rp-form js-form-perfil" novalidate>
                            <label class="rp-field rp-field--full"><span>Correo electrónico</span><input type="email" name="correo" autocomplete="email" placeholder="tucorreo@ejemplo.com" /><em class="rp-err"></em></label>
                            <div class="rp-row">
                                <label class="rp-field"><span>Nombre</span><input type="text" name="nombre" autocomplete="given-name" /><em class="rp-err"></em></label>
                                <label class="rp-field"><span>Apellidos</span><input type="text" name="apellidos" autocomplete="family-name" /><em class="rp-err"></em></label>
                            </div>
                            <div class="rp-row">
                                <div class="rp-field"><span>Documento de identidad</span>
                                    <div class="rp-doc">
                                        <select name="tipoDoc" aria-label="Tipo de documento"><option>DNI</option><option>CE</option><option>Pasaporte</option></select>
                                        <input type="text" name="documento" inputmode="numeric" maxlength="12" aria-label="Número de documento" />
                                    </div><em class="rp-err"></em></div>
                                <label class="rp-field"><span>Teléfono móvil</span><input type="tel" name="telefono" inputmode="tel" autocomplete="tel" placeholder="9XX XXX XXX" maxlength="16" /><em class="rp-err"></em></label>
                            </div>
                            <div class="rp-field rp-field--full"><span>Tipo de comprobante</span>
                                <div class="rp-seg">
                                    <label class="rp-seg__opt rp-seg__opt--on"><input type="radio" name="comprobante" value="Boleta" checked /><i></i>Boleta</label>
                                    <label class="rp-seg__opt"><input type="radio" name="comprobante" value="Factura" /><i></i>Factura</label>
                                </div>
                            </div>
                            <div class="rp-row js-factura" hidden>
                                <label class="rp-field"><span>RUC</span><input type="text" name="ruc" inputmode="numeric" maxlength="11" /><em class="rp-err"></em></label>
                                <label class="rp-field"><span>Razón social</span><input type="text" name="razon" /><em class="rp-err"></em></label>
                            </div>
                            <label class="rp-check"><input type="checkbox" name="notifica" /><span>Deseo recibir notificación de la entrega de mis pedidos</span></label>
                            <div class="rp-actions"><button class="rp-btn rp-btn--primary" type="submit">Ir a la entrega</button></div>
                        </form>
                    </div></div>
                </section>

                {{-- ② ENTREGA --}}
                <section class="rp-step" data-step="entrega">
                    <header class="rp-step__head js-edit" role="button" tabindex="0" aria-expanded="false">
                        <span class="rp-step__num">2</span><h2 class="rp-step__title">Entrega</h2>
                        <div class="rp-step__sum js-sum"></div>
                        <span class="rp-step__pen" aria-hidden="true"><i class="ph ph-pencil-simple-line"></i></span>
                    </header>
                    <div class="rp-step__body"><div class="rp-step__inner">
                        <div class="rp-ship">
                            <div class="rp-modes js-modes" role="radiogroup" aria-label="Modalidad de entrega">
                                <label class="rp-mode js-mode-recojo"><input type="radio" name="modo" value="recojo" /><i></i>Recojo en Rossety</label>
                                <label class="rp-mode rp-mode--on js-mode-domicilio"><input type="radio" name="modo" value="domicilio" checked /><i></i><span class="js-delivery-label">Envío a domicilio</span></label>
                                <label class="rp-mode js-mode-agencia"><input type="radio" name="modo" value="agencia" /><i></i>Envío por agencia</label>
                            </div>
                            <p class="rp-muted js-delivery-cobertura" hidden></p>
                            <div class="rp-saved js-saved" hidden>
                                <label class="rp-saved__label" for="rp-saved">Mis direcciones guardadas</label>
                                <select id="rp-saved" class="js-saved-sel"></select>
                                <p class="rp-muted">Completa tu solicitud con los datos guardados. Confirmaremos el envío por WhatsApp.</p>
                            </div>
                            <div class="rp-addr js-addr">
                                <div class="rp-addr__row">
                                    <i class="ph ph-map-pin"></i>
                                    <div class="rp-addr__txt js-addr-txt"></div>
                                    <button class="rp-link js-addr-open" type="button">Cambiar</button>
                                </div>
                                <label class="rp-date" for="rp-fecha">
                                    <i class="ph ph-calendar-blank"></i>
                                    <select id="rp-fecha" class="js-fecha" aria-label="Fecha de entrega"></select>
                                    <i class="ph-bold ph-caret-down rp-date__caret"></i>
                                </label>
                            </div>
                            <div class="rp-row js-agencia-fields" hidden>
                                <label class="rp-field"><span>Empresa de transporte</span><select class="js-transportista"><option value="">Coordinar por WhatsApp</option><option value="shalom">Shalom</option><option value="olva">Olva</option><option value="otro">Otra empresa</option></select></label>
                                <label class="rp-field"><span>Agencia de destino (opcional)</span><input class="js-agencia" maxlength="200" placeholder="Nombre o dirección de la agencia" /></label>
                            </div>
                            <p class="rp-muted js-agencia-nota" hidden>Confirmaremos la agencia y el flete por WhatsApp antes del despacho.</p>
                            <div class="rp-opts js-opts"></div>
                            <p class="rp-err rp-err--block js-ship-err" hidden></p>
                            <div class="rp-actions"><button class="rp-btn rp-btn--primary js-go-pago" type="button">Ir al pago</button></div>
                        </div>
                    </div></div>
                </section>

                {{-- ③ PAGO --}}
                <section class="rp-step" data-step="pago">
                    <header class="rp-step__head js-edit" role="button" tabindex="0" aria-expanded="false">
                        <span class="rp-step__num">3</span><h2 class="rp-step__title">Pago</h2>
                        <div class="rp-step__sum js-sum"></div>
                        <span class="rp-step__pen" aria-hidden="true"><i class="ph ph-pencil-simple-line"></i></span>
                    </header>
                    <div class="rp-step__body"><div class="rp-step__inner">
                        <div class="rp-pays js-pays" role="radiogroup" aria-label="Método de pago"></div>
                        <p class="rp-muted js-whatsapp-nota" hidden>Registraremos tu pedido. Al abrir WhatsApp, envía el mensaje para coordinar el stock, el envío y el pago con nuestra asesora.</p>
                        <label class="rp-check rp-check--terms"><input type="checkbox" name="terminos" /><span>He leído y acepto los <a href="{{ route('contacto.pagina') }}#faq" target="_blank" rel="noopener">términos y condiciones</a> y las políticas de privacidad.</span></label>
                        <p class="rp-err rp-err--block js-pay-err" hidden></p>
                        <div class="rp-actions"><button class="rp-btn rp-btn--primary js-finish" type="button" disabled>Finalizar compra</button></div>
                    </div></div>
                </section>
            </div>

            <aside class="rp-aside" aria-label="Resumen de la compra">
                <div class="rp-aside__head"><h2>Resumen</h2><a class="rp-back" href="/carrito"><i class="ph-bold ph-arrow-left"></i>Volver a carrito</a></div>
                <div class="rp-items js-items"></div>
@if(\App\Support\NewsletterCoupons::enabled())
                <form class="rp-coupon js-coupon" novalidate>
                    <input type="text" name="cupon" placeholder="Código de cupón" aria-label="Código de cupón" autocomplete="off" />
                    <button type="submit">Aplicar</button>
                </form>
@endif
                <p class="rp-coupon__msg js-coupon-msg" hidden></p>
                <dl class="rp-totals">
                    <div class="rp-totals__row"><dt>Subtotal</dt><dd class="js-sub">S/ 0.00</dd></div>
                    <div class="rp-totals__row rp-totals__row--disc js-disc-row" hidden><dt>Cupón <b class="js-coupon-code"></b></dt><dd class="js-disc">- S/ 0.00</dd></div>
                    <div class="rp-totals__row"><dt>Gastos del envío</dt><dd class="js-ship">Por definir</dd></div>
                    <div class="rp-totals__row rp-totals__row--total"><dt>Total</dt><dd class="js-total">S/ 0.00</dd></div>
                </dl>
                <p class="rp-muted js-total-envio-nota" hidden>El total no incluye el envío pendiente de confirmar por WhatsApp.</p>
                <div class="rp-ded js-ded" hidden></div>
                <ul class="rp-trust"><li><i class="ph-fill ph-lock-simple"></i>Tus datos están protegidos</li><li><i class="ph-fill ph-gift"></i>Empaque especial incluido</li></ul>
            </aside>
        </div>
    </main>

    <footer class="rp-foot">© 2026 Detalles Rossety. Todos los derechos reservados.</footer>

    {{-- MODAL: dirección (2 pasos) --}}
    <div class="rp-modal js-addr-modal" role="dialog" aria-modal="true" aria-labelledby="rp-addr-title" hidden>
        <div class="rp-modal__overlay js-addr-close"></div>
        <div class="rp-modal__box rp-modal__box--addr">
            <header class="rp-modal__head">
                <div><h3 id="rp-addr-title">Agregar dirección</h3><p class="js-addr-step">Paso 1 de 2</p></div>
                <button class="rp-modal__x js-addr-close" type="button" aria-label="Cerrar"><i class="ph-bold ph-x"></i></button>
            </header>
            <form class="rp-modal__body js-addr-form" novalidate>
                <div class="rp-pane js-addr-p1">
                    <div class="rp-row rp-row--3">
                        <label class="rp-field"><span>Departamento</span><select name="departamento"></select><em class="rp-err"></em></label>
                        <label class="rp-field"><span>Provincia</span><select name="provincia"></select><em class="rp-err"></em></label>
                        <label class="rp-field"><span>Distrito</span><select name="distrito"></select><em class="rp-err"></em></label>
                    </div>
                    <div class="rp-row rp-row--calle">
                        <label class="rp-field"><span>Avenida / Calle / Jirón</span><input type="text" name="calle" autocomplete="off" /><em class="rp-err"></em></label>
                        <div class="rp-field"><span>Número</span>
                            <div class="rp-num"><input type="text" name="numero" inputmode="numeric" placeholder="Ingresar número" aria-label="Número" /><label class="rp-num__sn"><input type="checkbox" name="sinNumero" /><i></i>Sin número</label></div>
                            <em class="rp-err"></em></div>
                    </div>
                    <div class="rp-row">
                        <label class="rp-field"><span>Piso / Dpto. (opcional)</span><input type="text" name="piso" autocomplete="off" /></label>
                        <label class="rp-field"><span>Referencia</span><input type="text" name="referencia" autocomplete="off" placeholder="Frente al parque, puerta verde…" /></label>
                    </div>
                    <label class="rp-check"><input type="checkbox" name="otroDestinatario" /><span class="js-otro-dest-label">Recibirá otra persona</span></label>
                    <div class="rp-row js-destinatario-fields" hidden>
                        <label class="rp-field"><span>Destinatario</span><input type="text" name="destinatario" autocomplete="off" /><em class="rp-err"></em></label>
                        <label class="rp-field"><span>Teléfono del destinatario</span><input type="tel" name="telefonoDest" inputmode="tel" maxlength="16" /><em class="rp-err"></em></label>
                    </div>
                    <div class="js-save-wrap" hidden>
                        <label class="rp-check"><input type="checkbox" name="guardar" /><span>Guardar esta dirección en mi cuenta</span></label>
                        <label class="rp-field js-alias-wrap" hidden><span>Nombre de la dirección</span><input type="text" name="alias" maxlength="100" placeholder="Casa, Trabajo, Casa de mamá…" /></label>
                    </div>
                </div>
                <div class="rp-pane js-addr-p2" hidden>
                    <div class="rp-addrbox"><small>DIRECCIÓN</small><strong class="js-addr-full"></strong></div>
                    <p class="rp-map__hint">Si desea una mayor precisión ubique el pin</p>
                    <div class="rp-map js-map" aria-label="Mapa para ubicar el pin"></div>
                    <p class="rp-map__status js-map-status"></p>
                </div>
            </form>
            <footer class="rp-modal__foot">
                <button class="rp-btn rp-btn--ghost js-addr-cancel" type="button">Cancelar</button>
                <button class="rp-btn rp-btn--primary js-addr-next" type="button">Continuar</button>
            </footer>
        </div>
    </div>

    {{-- MODAL: dedicatoria --}}
    <div class="rp-modal js-ded-modal" role="dialog" aria-modal="true" aria-labelledby="rp-ded-title" hidden>
        <div class="rp-modal__overlay js-ded-close"></div>
        <div class="rp-modal__box rp-modal__box--ded">
            <header class="rp-modal__head rp-modal__head--ded">
                <button class="rp-modal__back js-ded-close" type="button" aria-label="Volver"><i class="ph-bold ph-caret-left"></i></button>
                <h3 id="rp-ded-title">Redactar mensaje personalizado</h3>
                <button class="rp-modal__x rp-modal__x--red js-ded-close" type="button" aria-label="Cerrar"><i class="ph-bold ph-x"></i></button>
            </header>
            <div class="rp-modal__body">
                <p class="rp-ded__lead">¿No sabes qué escribir? Selecciona la ocasión y te ayudamos.</p>
                <div class="rp-ded__card">
                    <div class="rp-ded__occ"><label for="rp-occ">Ocasión</label><span class="rp-select"><select id="rp-occ" class="js-occ"></select><i class="ph-bold ph-caret-down"></i></span></div>
                    <div class="rp-tools" role="toolbar" aria-label="Formato">
                        <button type="button" data-cmd="bold" aria-label="Negrita"><b>B</b></button>
                        <button type="button" data-cmd="italic" aria-label="Cursiva"><i>I</i></button>
                        <button type="button" data-cmd="underline" aria-label="Subrayado"><u>U</u></button>
                        <button type="button" data-cmd="strikeThrough" aria-label="Tachado"><s>S</s></button>
                        <span class="rp-tools__sep"></span>
                        <button type="button" class="js-align" aria-label="Alinear"><i class="ph ph-text-align-left"></i></button>
                    </div>
                    <div class="rp-editor js-editor" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Mensaje" data-placeholder="Escribe tu mensaje aquí"></div>
                    <div class="rp-sug"><h4>Sugerencias para mensaje personalizado</h4><div class="rp-sug__list js-sug"></div></div>
                </div>
                <p class="rp-ded__count"><span class="js-left">240</span> caracteres restantes</p>
            </div>
            <footer class="rp-modal__foot">
                <button class="rp-btn rp-btn--ghost js-ded-close" type="button">Cancelar</button>
                <button class="rp-btn rp-btn--primary js-ded-ok" type="button" disabled>Confirmar</button>
            </footer>
        </div>
    </div>

    @include('web.rossety.partials.catalog')
    <script>window.RP = @json($rsCheckout);</script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
    <script src="{{ asset('rossety/assets/js/rossety/core.js') }}?v={{ filemtime(public_path('rossety/assets/js/rossety/core.js')) }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/cart.js') }}?v={{ filemtime(public_path('rossety/assets/js/rossety/cart.js')) }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/data/ubigeo.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/pasarela.js') }}?v={{ @filemtime(public_path('rossety/assets/js/rossety/pasarela.js')) }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/cursor.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/loader.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/laravel.js') }}"></script>
</body>
</html>
