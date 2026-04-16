<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPlan
{
    // Plan hierarchy (higher = more features)
    private const PLAN_LEVELS = [
        'starter'    => 1,
        'grow'       => 2,
        'business'   => 3,
        'enterprise' => 4,
    ];

    public function handle(Request $request, Closure $next, string $requiredPlan): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $store = $user->stores()->first();

        if (!$store) {
            return response()->json(['message' => 'No store found.'], 403);
        }

        $userPlan     = $store->subscription_plan ?? 'starter';
        $userLevel    = self::PLAN_LEVELS[$userPlan] ?? 0;
        $requiredLevel = self::PLAN_LEVELS[$requiredPlan] ?? 1;

        if ($userLevel < $requiredLevel) {
            return response()->json([
                'message'       => 'This feature requires the ' . ucfirst($requiredPlan) . ' plan or higher.',
                'required_plan' => $requiredPlan,
                'current_plan'  => $userPlan,
            ], 403);
        }

        return $next($request);
    }
}
