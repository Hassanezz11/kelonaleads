<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Gate a route to a whitelist of roles, e.g. middleware('role:owner,admin').
 */
class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        if (! $request->user() || ! in_array($request->user()->role, $roles, true)) {
            return response()->json([
                'message' => 'Forbidden. This action requires one of these roles: '.implode(', ', $roles).'.',
            ], 403);
        }

        return $next($request);
    }
}
