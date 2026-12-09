@extends('web.rossety.layouts.pagina')

@section('titulo', 'Crear cuenta')
@section('migas', 'Crear cuenta')
@section('subtitulo', 'Guarda tus favoritos y revisa el estado de tus pedidos.')

@section('contenido')
<div class="rs-auth">
    <div class="rs-auth__card rs-auth__card--wide">
        <div class="rs-auth__icon"><i class="ph-fill ph-flower-lotus"></i></div>
        <h2 class="rs-auth__title">Crea tu cuenta</h2>
        <p class="rs-auth__lead">Solo toma un minuto.</p>

        @if($errors->any())
            <div class="rs-alert rs-alert--err"><i class="ph-fill ph-warning-circle"></i>
                <div>@foreach($errors->all() as $e)<div>{{ $e }}</div>@endforeach</div>
            </div>
        @endif

        <form method="POST" action="{{ route('register.post') }}" class="rs-auth__form" novalidate>
            @csrf
            <div class="rs-auth__grid">
                <label class="rs-field"><span>Nombre *</span>
                    <input type="text" name="nombre" value="{{ old('nombre') }}" placeholder="Tu nombre" autocomplete="given-name" required /></label>
                <label class="rs-field"><span>Apellido</span>
                    <input type="text" name="apellido" value="{{ old('apellido') }}" placeholder="Tu apellido" autocomplete="family-name" /></label>
            </div>
            <div class="rs-auth__grid">
                <label class="rs-field"><span>Correo electrónico *</span>
                    <input type="email" name="email" value="{{ old('email') }}" placeholder="tucorreo@ejemplo.com" autocomplete="email" required /></label>
                <label class="rs-field"><span>Teléfono / WhatsApp</span>
                    <input type="tel" name="telefono" value="{{ old('telefono') }}" placeholder="964 381 275" autocomplete="tel" /></label>
            </div>
            <div class="rs-auth__grid">
                <label class="rs-field"><span>Contraseña *</span>
                    <div class="rs-field__pass">
                        <input type="password" name="password" placeholder="Mínimo 8 caracteres" autocomplete="new-password" required />
                        <button type="button" class="rs-field__eye js-eye" aria-label="Mostrar contraseña"><i class="ph ph-eye"></i></button>
                    </div></label>
                <label class="rs-field"><span>Repite la contraseña *</span>
                    <input type="password" name="password_confirmation" placeholder="Repite tu contraseña" autocomplete="new-password" required /></label>
            </div>
            <label class="rs-check rs-check--block">
                <input type="checkbox" name="acepto_terminos" value="1" {{ old('acepto_terminos') ? 'checked' : '' }} required />
                Acepto los términos y condiciones y la política de privacidad.
            </label>
            <button class="rs-btn rs-btn--primary rs-auth__btn" type="submit">Crear mi cuenta</button>
        </form>
        <p class="rs-auth__foot">¿Ya tienes cuenta? <a class="rs-auth__link" href="{{ route('login') }}">Iniciar sesión</a></p>
    </div>
</div>
@endsection

@section('scripts')
    <script src="{{ asset('rossety/assets/js/rossety/cuenta.js') }}?v={{ @filemtime(public_path('rossety/assets/js/rossety/cuenta.js')) }}"></script>
@endsection
