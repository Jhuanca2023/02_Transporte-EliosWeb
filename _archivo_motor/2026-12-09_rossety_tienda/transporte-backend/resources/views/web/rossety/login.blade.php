@extends('web.rossety.layouts.pagina')

@section('titulo', 'Iniciar sesión')
@section('migas', 'Iniciar sesión')
@section('subtitulo', 'Entra a tu cuenta para ver tus pedidos y guardar tus favoritos.')

@section('contenido')
<div class="rs-auth">
    <div class="rs-auth__card">
        <div class="rs-auth__icon"><i class="ph-fill ph-heart"></i></div>
        <h2 class="rs-auth__title">Bienvenida de vuelta</h2>
        <p class="rs-auth__lead">Ingresa con tu correo y contraseña.</p>

        @if(session('success') || session('status'))
            <div class="rs-alert rs-alert--ok"><i class="ph-fill ph-check-circle"></i>{{ session('success') ?? session('status') }}</div>
        @endif
        @if($errors->any())
            <div class="rs-alert rs-alert--err"><i class="ph-fill ph-warning-circle"></i>{{ $errors->first() }}</div>
        @endif

        <form method="POST" action="{{ route('login') }}" class="rs-auth__form" novalidate>
            @csrf
            <label class="rs-field">
                <span>Correo electrónico</span>
                <input type="email" name="email" value="{{ old('email') }}" placeholder="tucorreo@ejemplo.com" autocomplete="email" required autofocus />
            </label>
            <label class="rs-field">
                <span>Contraseña</span>
                <div class="rs-field__pass">
                    <input type="password" name="password" placeholder="Tu contraseña" autocomplete="current-password" required />
                    <button type="button" class="rs-field__eye js-eye" aria-label="Mostrar contraseña"><i class="ph ph-eye"></i></button>
                </div>
            </label>
            <div class="rs-auth__row">
                <label class="rs-check"><input type="checkbox" name="remember" {{ old('remember') ? 'checked' : '' }} /> Mantener sesión</label>
                <a class="rs-auth__link" href="{{ route('forget.password.get') }}">¿Olvidaste tu contraseña?</a>
            </div>
            <button class="rs-btn rs-btn--primary rs-auth__btn" type="submit">Iniciar sesión</button>
        </form>
        <p class="rs-auth__foot">¿Aún no tienes cuenta? <a class="rs-auth__link" href="{{ route('register') }}">Crear cuenta</a></p>
    </div>
</div>
@endsection

@section('scripts')
    <script src="{{ asset('rossety/assets/js/rossety/cuenta.js') }}?v={{ @filemtime(public_path('rossety/assets/js/rossety/cuenta.js')) }}"></script>
@endsection
