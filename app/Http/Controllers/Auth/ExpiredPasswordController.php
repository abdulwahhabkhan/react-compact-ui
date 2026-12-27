<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\PasswordUpdateRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class ExpiredPasswordController extends Controller
{
    /**
     * Show the forced password change page. Only reachable while the password is expired.
     */
    public function edit(Request $request): Response|RedirectResponse
    {
        if (! $request->user()->hasExpiredPassword()) {
            return redirect()->intended(config('fortify.home'));
        }

        return Inertia::render('auth/expired-password', [
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
            'expiresAfterDays' => (int) config('auth.password_expires_days'),
        ]);
    }

    /**
     * Replace the expired password with a new one.
     */
    public function update(PasswordUpdateRequest $request): RedirectResponse
    {
        if (! $request->user()->hasExpiredPassword()) {
            return redirect()->intended(config('fortify.home'));
        }

        $request->user()->update([
            'password' => $request->password,
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Password updated.')]);

        return redirect()->intended(config('fortify.home'));
    }
}
