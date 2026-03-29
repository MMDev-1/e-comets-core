<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\HttpFoundation\Response;

/**
 * Sets the Sanctum guard user when a valid Bearer token is present; does not require auth.
 */
class OptionalSanctumAuthentication
{
    public function handle(Request $request, Closure $next): Response
    {
        $bearer = $request->bearerToken();
        if ($bearer) {
            $accessToken = PersonalAccessToken::findToken($bearer);
            if ($accessToken?->tokenable instanceof User) {
                Auth::guard('sanctum')->setUser($accessToken->tokenable);
            }
        }

        return $next($request);
    }
}
