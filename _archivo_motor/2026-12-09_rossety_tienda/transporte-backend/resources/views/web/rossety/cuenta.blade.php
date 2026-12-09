@extends('web.rossety.layouts.pagina')

@section('titulo', 'Mi cuenta')
@section('migas', 'Mi cuenta')
@section('subtitulo', 'Hola, ' . ($cliente->nombre ?? $usuario->name) . '. Aquí está todo lo tuyo.')

@section('contenido')
@php $tab = in_array(request('tab'), ['datos', 'pedidos', 'direcciones', 'favoritos', 'clave']) ? request('tab') : 'datos'; @endphp
<div class="rs-account">
    <aside class="rs-account__side">
        <div class="rs-account__user">
            <div class="rs-account__avatar">{{ mb_strtoupper(mb_substr($cliente->nombre ?? $usuario->name, 0, 1)) }}</div>
            <div>
                <strong>{{ trim(($cliente->nombre ?? $usuario->name).' '.($cliente->apellido ?? '')) }}</strong>
                <small>{{ $usuario->email }}</small>
            </div>
        </div>
        <nav class="rs-account__nav">
            <a href="{{ route('cuenta', ['tab' => 'datos']) }}" class="{{ $tab === 'datos' ? 'is-active' : '' }}"><i class="ph ph-user"></i>Mis datos</a>
            <a href="{{ route('cuenta', ['tab' => 'pedidos']) }}" class="{{ $tab === 'pedidos' ? 'is-active' : '' }}"><i class="ph ph-package"></i>Mis pedidos
                @if($pedidos->count())<span class="rs-account__badge">{{ $pedidos->count() }}</span>@endif</a>
            <a href="{{ route('cuenta', ['tab' => 'direcciones']) }}" class="{{ $tab === 'direcciones' ? 'is-active' : '' }}"><i class="ph ph-map-pin-line"></i>Mis direcciones
                @if($direcciones->count())<span class="rs-account__badge">{{ $direcciones->count() }}</span>@endif</a>
            <a href="{{ route('cuenta', ['tab' => 'favoritos']) }}" class="{{ $tab === 'favoritos' ? 'is-active' : '' }}"><i class="ph ph-heart"></i>Mis favoritos <span class="rs-account__badge js-fav-count">0</span></a>
            <a href="{{ route('cuenta', ['tab' => 'clave']) }}" class="{{ $tab === 'clave' ? 'is-active' : '' }}"><i class="ph ph-lock-key"></i>Cambiar contraseña</a>
            <a href="{{ route('logout') }}" class="rs-account__out"><i class="ph ph-sign-out"></i>Cerrar sesión</a>
        </nav>
    </aside>

    <section class="rs-account__panel">
        @if(session('success'))
            <div class="rs-alert rs-alert--ok"><i class="ph-fill ph-check-circle"></i>{{ session('success') }}</div>
        @endif
        @if($errors->any())
            <div class="rs-alert rs-alert--err"><i class="ph-fill ph-warning-circle"></i>
                <div>@foreach($errors->all() as $e)<div>{{ $e }}</div>@endforeach</div></div>
        @endif

        @if($tab === 'datos')
            <h2 class="rs-account__title">Mis datos</h2>
            <form method="POST" action="{{ route('cuenta.datos') }}" class="rs-auth__form" novalidate>
                @csrf
                <div class="rs-auth__grid">
                    <label class="rs-field"><span>Nombre *</span><input type="text" name="nombre" value="{{ old('nombre', $cliente->nombre ?? '') }}" required /></label>
                    <label class="rs-field"><span>Apellido</span><input type="text" name="apellido" value="{{ old('apellido', $cliente->apellido ?? '') }}" /></label>
                </div>
                <div class="rs-auth__grid">
                    <label class="rs-field"><span>Correo electrónico</span><input type="email" value="{{ $usuario->email }}" disabled /></label>
                    <label class="rs-field"><span>Teléfono / WhatsApp</span><input type="tel" name="telefono" value="{{ old('telefono', $cliente->telefono ?? '') }}" /></label>
                </div>
                <label class="rs-field"><span>Dirección de entrega</span><input type="text" name="direccion" value="{{ old('direccion', $cliente->direccion ?? '') }}" placeholder="Calle, número, distrito" /></label>
                <button class="rs-btn rs-btn--primary rs-auth__btn rs-auth__btn--auto" type="submit">Guardar cambios</button>
            </form>
        @endif

        @if($tab === 'pedidos')
            <h2 class="rs-account__title">Mis pedidos</h2>
            @if($pedidos->isEmpty())
                <div class="rs-cartpage__empty">
                    <i class="ph ph-package"></i>
                    <h3>Aún no tienes pedidos</h3>
                    <p>Cuando hagas tu primer pedido aparecerá aquí con su estado.</p>
                    <a class="rs-btn rs-btn--primary" href="{{ route('tienda') }}">Ir a la tienda</a>
                </div>
            @else
                <div class="rs-orders js-orders">
                    @foreach($pedidos as $i => $p)
                        @php
                            $codigo = $p->codigo_pedido ?: '#'.$p->id_pedido;
                            $items  = (int) $p->lineas->sum('pro_cantidad');
                        @endphp
                        <article class="rs-order-card">
                            <button class="rs-order-card__head js-order-toggle" type="button" aria-expanded="false" aria-controls="pedido-{{ $p->id_pedido }}">
                                <span class="rs-order-card__id">
                                    <i class="ph ph-package"></i>
                                    <span><strong>{{ $codigo }}</strong><small>{{ \Carbon\Carbon::parse($p->created_at)->format('d/m/Y') }} · {{ $items }} {{ $items === 1 ? 'artículo' : 'artículos' }}</small></span>
                                </span>
                                <span class="rs-state rs-state--{{ (int) $p->estado }}">{{ $p->estado_nombre ?? 'Pendiente' }}</span>
                                <strong class="rs-order-card__total">S/ {{ number_format((float) ($p->rs_total ?? $p->total), 2) }}</strong>
                                <i class="ph-bold ph-caret-down rs-order-card__chev"></i>
                            </button>
                            <div class="rs-order-card__body" id="pedido-{{ $p->id_pedido }}">
                                <div class="rs-order-card__inner">
                                    <label style="display:flex;align-items:center;gap:10px;font-size:14px;margin-bottom:12px">
                                        <input class="js-order-notifica" type="checkbox" data-id="{{ $p->id_pedido }}" @checked($p->notificar_estado) style="width:18px;height:18px;accent-color:#d62839">
                                        Recibir actualizaciones de este pedido por correo
                                    </label>
                                    <p class="js-order-notifica-status" role="status" style="font-size:13px;margin-bottom:12px"></p>
                                    <ul class="rs-order-lines">
                                        @forelse($p->lineas as $l)
                                            @php
                                                $img = $l->detalle['imagenes'][0] ?? asset('rossety/assets/images/catalogo/placeholder.svg');
                                            @endphp
                                            <li class="rs-order-line">
                                                <span class="rs-order-line__img"><img src="{{ $img }}" alt="{{ $l->pro_nombre }}" loading="lazy" /></span>
                                                <span class="rs-order-line__info">
                                                    <strong>{{ $l->pro_nombre }}</strong>
                                                    @if(!empty($l->codigo_producto))<small>Código: {{ $l->codigo_producto }}</small>@endif
                                                    <small>Cantidad: {{ (int) $l->pro_cantidad }} · Precio: S/ {{ number_format((float) $l->pro_precio, 2) }}</small>
                                                </span>
                                                <span class="rs-order-line__sub">S/ {{ number_format((float) $l->pro_precio * (int) $l->pro_cantidad, 2) }}</span>
                                                <button class="rs-order-line__eye js-order-eye" type="button" aria-label="Ver detalles de {{ $l->pro_nombre }}" title="Ver detalles" data-detalle='@json($l->detalle, JSON_UNESCAPED_UNICODE | JSON_HEX_APOS | JSON_HEX_QUOT)'><i class="ph ph-eye"></i><span>Ver detalles</span></button>
                                            </li>
                                        @empty
                                            <li class="rs-order-line rs-order-line--empty">Este pedido no tiene productos registrados.</li>
                                        @endforelse
                                    </ul>
                                    @php
                                        $envioCosto = (float) ($p->pasarela_costo_envio ?? 0);
                                        $totalFinal = $p->rs_total ?? ((float) $p->total + $envioCosto);
                                        $destinatario = trim(($p->direccion_envio_nombre ?? '').' '.($p->direccion_envio_apellido ?? ''));
                                        $ubicacion = collect([$p->direccion_envio_distrito, $p->direccion_envio_provincia, $p->direccion_envio_ciudad])->filter()->unique()->implode(', ');
                                        $compEstado = ! $p->subido_comprobante_url ? ['sin', 'Sin comprobante'] : ((int) $p->comprobante_conforme === 1 ? ['ok', 'Comprobante conforme'] : ['rev', 'En revisión']);
                                    @endphp
                                    <div class="rs-order-detail">
                                        <section class="rs-order-detail__col">
                                            <h4 class="rs-order-detail__title"><i class="ph ph-truck"></i>Entrega y seguimiento del pedido</h4>
                                            <ol class="rs-track">
                                                @foreach($p->seguimiento as $paso)
                                                    <li class="rs-track__item rs-track__item--{{ $paso['estado'] }}">
                                                        <span class="rs-track__dot"></span>
                                                        <div>
                                                            <strong>{{ $paso['titulo'] }}</strong>
                                                            <p>{{ $paso['texto'] }}</p>
                                                            @if(!empty($paso['nota']))<p class="rs-track__note"><i class="ph ph-chat-text"></i>{{ $paso['nota'] }}</p>@endif
                                                            <small>{{ $paso['fecha'] ?? ($paso['estado'] === 'pendiente' ? 'Pendiente' : '') }}</small>
                                                        </div>
                                                    </li>
                                                @endforeach
                                            </ol>
                                            @if($p->direccion_envio_ubicacion || $ubicacion)
                                                <div class="rs-order-box">
                                                    <h5><i class="ph ph-map-pin"></i>Entrega</h5>
                                                    @if($p->direccion_envio_ubicacion)<p><strong>{{ $p->direccion_envio_ubicacion }}</strong></p>@endif
                                                    @if($ubicacion)<p>{{ $ubicacion }}</p>@endif
                                                    @if($destinatario)<p>Destinatario: {{ $destinatario }}@if($p->direccion_envio_telefono) · {{ $p->direccion_envio_telefono }}@endif</p>@endif
                                                </div>
                                            @endif
                                        </section>
                                        <section class="rs-order-detail__col">
                                            <h4 class="rs-order-detail__title"><i class="ph ph-credit-card"></i>Medio de pago y resumen</h4>
                                            <div class="rs-order-box">
                                                <h5><i class="ph ph-whatsapp-logo"></i>Medio de pago</h5>
                                                <p><strong>{{ $p->metodo_pago ?: 'WhatsApp' }}</strong> <span class="rs-pill rs-pill--wa">Pedido por WhatsApp</span></p>
                                                <p class="rs-order-box__muted">Pagas por BCP o Yape y nos envías tu comprobante por WhatsApp.</p>
                                            </div>
                                            <div class="rs-order-box rs-order-box--sum">
                                                @if($p->rs_descuento > 0)<p><span>Cupón {{ $p->rs_cupon }}</span><strong>- S/ {{ number_format($p->rs_descuento,2) }}</strong></p>@endif
                                                <p><span>Subtotal</span><strong>S/ {{ number_format((float) $p->total, 2) }}</strong></p>
                                                <p><span>Envío</span><strong>{{ $envioCosto > 0 ? 'S/ '.number_format($envioCosto, 2) : 'Se coordina por WhatsApp' }}</strong></p>
                                                <p class="rs-order-box__total"><span>Total</span><strong>S/ {{ number_format($totalFinal, 2) }}</strong></p>
                                            </div>
                                            <div class="rs-order-box">
                                                <h5><i class="ph ph-receipt"></i>Comprobante de pago</h5>
                                                <p><span class="rs-pill rs-pill--{{ $compEstado[0] }}">{{ $compEstado[1] }}</span>
                                                    @if($p->subido_comprobante_url)<a class="rs-order-box__link" href="{{ \App\Support\LiamPageData::img((string) $p->subido_comprobante_url) }}" target="_blank" rel="noopener">{{ basename((string) $p->subido_comprobante_url) }}</a>@endif</p>
                                                @if(! $p->subido_comprobante_url)<p class="rs-order-box__muted">Envíanos la captura de tu pago por WhatsApp para confirmar tu pedido.</p>@endif
                                            </div>
                                        </section>
                                    </div>
                                    <div class="rs-order-card__foot">
                                        <a class="rs-btn rs-btn--wa rs-btn--sm js-wa" href="#" data-msg="Hola Detalles Rossety, quiero consultar el estado de mi pedido {{ $codigo }}{{ $p->subido_comprobante_url ? '' : ' y enviar mi comprobante de pago' }}."><i class="fa fa-whatsapp" aria-hidden="true"></i>{{ $p->subido_comprobante_url ? 'Consultar mi pedido' : 'Enviar comprobante / consultar' }}</a>
                                        <p class="rs-order-card__sum">Total del pedido <strong>S/ {{ number_format($totalFinal, 2) }}</strong></p>
                                    </div>
                                </div>
                            </div>
                        </article>
                    @endforeach
                </div>
            @endif
        @endif

        @if($tab === 'direcciones')
            <div class="js-dirs" data-dirs='@json($direcciones)' data-nombre="{{ trim(($cliente->nombre ?? $usuario->name).' '.($cliente->apellido ?? '')) }}" data-telefono="{{ $cliente->telefono ?? '' }}">
                <div class="rs-dirs__head">
                    <h2 class="rs-account__title" style="margin-bottom:0">Mis direcciones</h2>
                    @if($direcciones->count())<button class="rs-btn rs-btn--primary rs-btn--sm js-dir-add" type="button"><i class="ph-bold ph-plus"></i>Agregar dirección</button>@endif
                </div>
                <p class="rs-dirs__lead">Guarda Casa, Trabajo u otra dirección para no escribir los datos en cada compra. Para domicilio, completa tu solicitud de envío: la cobertura y el costo se confirman por WhatsApp. Para agencia, puedes usar su ciudad como destino. Si recoges en Rossety, no necesitas una dirección guardada.</p>

                @if($direcciones->isEmpty())
                    <div class="rs-dirs__empty">
                        <i class="ph ph-map-pin-line"></i>
                        <h3>Aún no tienes direcciones guardadas</h3>
                        <p>Agrega la primera y tus próximos pedidos serán más rápidos.</p>
                        <button class="rs-btn rs-btn--primary js-dir-add" type="button"><i class="ph-bold ph-plus"></i>Agregar dirección</button>
                    </div>
                @else
                    <div class="rs-dirs__grid">
                        @foreach($direcciones as $d)
                            <article class="rs-dir {{ $d->es_principal ? 'rs-dir--main' : '' }}">
                                <div class="rs-dir__body">
                                    <div class="rs-dir__top">
                                        <div>
                                            @if($d->es_principal)<span class="rs-dir__badge"><i class="ph-fill ph-star"></i>Principal</span>@endif
                                            <h3 class="rs-dir__alias">{{ $d->alias }}</h3>
                                        </div>
                                        <span class="rs-dir__pin"><i class="ph ph-map-pin"></i></span>
                                    </div>
                                    <p class="rs-dir__row"><i class="ph ph-user"></i><span>{{ $d->nombre_destinatario }}</span></p>
                                    <p class="rs-dir__row"><i class="ph ph-phone"></i><span>{{ $d->telefono }}</span></p>
                                    <p class="rs-dir__row"><i class="ph ph-house"></i><span>{{ $d->direccion }}</span></p>
                                    <p class="rs-dir__row"><i class="ph ph-buildings"></i><span>{{ $d->distrito }}, {{ $d->provincia }}, {{ $d->departamento }}</span></p>
                                    @if($d->referencia)<p class="rs-dir__row rs-dir__row--muted"><i class="ph ph-info"></i><span>{{ $d->referencia }}</span></p>@endif
                                </div>
                                <div class="rs-dir__actions">
                                    <button class="rs-dir__btn js-dir-edit" type="button" data-id="{{ $d->id }}"><i class="ph ph-pencil-simple"></i>Editar</button>
                                    @if(!$d->es_principal)<button class="rs-dir__btn js-dir-main" type="button" data-id="{{ $d->id }}"><i class="ph ph-star"></i>Hacer principal</button>@endif
                                    <button class="rs-dir__btn rs-dir__btn--del js-dir-del" type="button" data-id="{{ $d->id }}"><i class="ph ph-trash"></i>Eliminar</button>
                                </div>
                            </article>
                        @endforeach
                    </div>
                @endif

                <div class="rs-dir-modal js-dir-modal" role="dialog" aria-modal="true" aria-labelledby="dir-title">
                    <div class="rs-dir-modal__overlay js-dir-close"></div>
                    <div class="rs-dir-modal__box">
                        <button class="rs-dir-modal__x js-dir-close" type="button" aria-label="Cerrar"><i class="ph-bold ph-x"></i></button>
                        <h3 class="rs-dir-modal__title js-dir-title" id="dir-title">Nueva dirección</h3>
                        <form class="rs-dir-form js-dir-form" novalidate>
                            <input type="hidden" name="id" />
                            <div class="rs-dir-form__grid">
                                <label class="rs-dir-field"><span>Nombre de la dirección *</span><input type="text" name="alias" maxlength="100" placeholder="Casa, Trabajo, Casa de mamá…" /></label>
                                <label class="rs-dir-field"><span>Quién recibe *</span><input type="text" name="nombre_destinatario" maxlength="255" /></label>
                            </div>
                            <label class="rs-dir-field"><span>Teléfono de contacto *</span><input type="tel" name="telefono" maxlength="20" /></label>
                            <div class="rs-dir-form__grid rs-dir-form__grid--3">
                                <label class="rs-dir-field"><span>Departamento *</span><select name="departamento"></select></label>
                                <label class="rs-dir-field"><span>Provincia *</span><select name="provincia_sel"></select><input class="rs-hidden" type="text" name="provincia_txt" placeholder="Escribe tu provincia" /></label>
                                <label class="rs-dir-field"><span>Distrito *</span><select name="distrito_sel"></select><input class="rs-hidden" type="text" name="distrito_txt" placeholder="Escribe tu distrito" /></label>
                            </div>
                            <label class="rs-dir-field"><span>Calle y número *</span><input type="text" name="direccion" maxlength="500" placeholder="Jr. Los Girasoles 123" /></label>
                            <label class="rs-dir-field"><span>Referencia</span><input type="text" name="referencia" maxlength="500" placeholder="Frente al parque, puerta verde…" /></label>
                            <label class="rs-dir-check"><input type="checkbox" name="es_principal" />Usar como mi dirección principal</label>
                            <p class="rs-dir-alert js-dir-alert" hidden></p>
                            <div class="rs-dir-form__actions">
                                <button class="rs-btn rs-btn--ghost js-dir-close" type="button">Cancelar</button>
                                <button class="rs-btn rs-btn--primary js-dir-save" type="submit">Guardar dirección</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        @endif

        @if($tab === 'favoritos')
            <h2 class="rs-account__title">Mis favoritos</h2>
            <div class="js-fav-page">
                <div class="rs-favpage__bar js-fav-bar rs-hidden">
                    <p class="rs-favpage__count"><i class="ph-fill ph-heart"></i><span class="js-fav-total">0</span> productos guardados</p>
                    <a class="rs-btn rs-btn--ghost rs-btn--sm" href="{{ route('tienda') }}"><i class="ph-bold ph-arrow-left"></i>Seguir viendo la tienda</a>
                </div>
                <div class="rs-grid js-fav-grid"></div>
                <div class="rs-cartpage__empty js-fav-empty rs-hidden">
                    <i class="ph ph-heart"></i>
                    <h3>Aún no tienes favoritos</h3>
                    <p>Toca el corazón de un producto para guardarlo aquí y pedirlo cuando quieras.</p>
                    <a class="rs-btn rs-btn--primary" href="{{ route('tienda') }}">Ir a la tienda</a>
                </div>
            </div>
        @endif

        @if($tab === 'clave')
            <h2 class="rs-account__title">Cambiar contraseña</h2>
            <form method="POST" action="{{ route('cuenta.clave') }}" class="rs-auth__form" novalidate>
                @csrf
                <label class="rs-field"><span>Contraseña actual *</span>
                    <div class="rs-field__pass"><input type="password" name="password_actual" autocomplete="current-password" required />
                        <button type="button" class="rs-field__eye js-eye" aria-label="Mostrar contraseña"><i class="ph ph-eye"></i></button></div></label>
                <div class="rs-auth__grid">
                    <label class="rs-field"><span>Nueva contraseña *</span><input type="password" name="password" placeholder="Mínimo 8 caracteres" autocomplete="new-password" required /></label>
                    <label class="rs-field"><span>Repite la nueva *</span><input type="password" name="password_confirmation" autocomplete="new-password" required /></label>
                </div>
                <button class="rs-btn rs-btn--primary rs-auth__btn rs-auth__btn--auto" type="submit">Actualizar contraseña</button>
            </form>
        @endif
    </section>
</div>
@endsection

@section('estilos')
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/cart-page.css') }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/direcciones.css') }}?v={{ @filemtime(public_path('rossety/assets/css/rossety/direcciones.css')) }}" />
    <link rel="stylesheet" href="{{ asset('rossety/assets/css/rossety/favoritos.css') }}?v={{ @filemtime(public_path('rossety/assets/css/rossety/favoritos.css')) }}" />
@endsection

@section('scripts')
    <script src="{{ asset('rossety/assets/js/rossety/favoritos.js') }}?v={{ @filemtime(public_path('rossety/assets/js/rossety/favoritos.js')) }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/data/ubigeo.js') }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/direcciones.js') }}?v={{ @filemtime(public_path('rossety/assets/js/rossety/direcciones.js')) }}"></script>
    <script src="{{ asset('rossety/assets/js/rossety/cuenta.js') }}?v={{ @filemtime(public_path('rossety/assets/js/rossety/cuenta.js')) }}"></script>
@endsection
