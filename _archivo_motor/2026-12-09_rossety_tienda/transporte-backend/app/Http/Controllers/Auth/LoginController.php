<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Foundation\Auth\AuthenticatesUsers;
use Illuminate\Http\Request;
use Illuminate\View\View;

class LoginController extends Controller
{
    use AuthenticatesUsers;

    protected $redirectTo = '/mi-cuenta';

    public function __construct()
    {
        $this->middleware('guest')->except('logout');
        $this->middleware('auth')->only('logout');
    }

    /** Inicio de sesión con el diseño de Rossety. */
    public function showLoginForm()
    {
        return app(\App\Http\Controllers\Web\RossetyCuentaController::class)->login();
    }

    protected function loggedOut(Request $request)
    {
        return redirect('/');
    }
}
