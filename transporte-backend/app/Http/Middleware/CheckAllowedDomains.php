<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckAllowedDomains
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle($request, Closure $next)
    {
        $origin = $request->headers->get('Origin');

        $allowedDomains = config('cors.allowed_origins', []);
        $allowed = !$origin || in_array($origin, $allowedDomains, true);
        foreach (config('cors.allowed_origins_patterns', []) as $pattern) {
            if ($origin && preg_match($pattern, $origin)) $allowed = true;
        }
        if (!$allowed) {
            return response('Forbidden', 403);
        }

        return $next($request);
    }
}
