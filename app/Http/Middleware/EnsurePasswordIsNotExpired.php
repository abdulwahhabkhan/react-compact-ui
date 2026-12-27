<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePasswordIsNotExpired
{
    /**
     * Routes an authenticated user with an expired password may still reach.
     *
     * @var array<int, string>
     */
    protected array $allowedRoutes = [
        'password.expired',
        'password.expired.update',
        'logout',
    ];

    /**
     * Redirect users whose password has expired to the change password page.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user instanceof User || ! $user->hasExpiredPassword() || $request->routeIs(...$this->allowedRoutes)) {
            return $next($request);
        }

        if ($request->expectsJson()) {
            abort(403, __('Your password has expired.'));
        }

        return redirect()->route('password.expired');
    }
}
