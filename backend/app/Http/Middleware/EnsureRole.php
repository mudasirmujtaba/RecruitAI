<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    /**
     * Usage: ->middleware('role:recruiter') — 'recruiter' also admits 'admin'.
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            abort(401);
        }

        if (in_array('recruiter', $roles) && ! in_array('admin', $roles)) {
            $roles[] = 'admin';
        }

        if (! in_array($user->role, $roles)) {
            abort(403, 'Forbidden for your role.');
        }

        return $next($request);
    }
}
