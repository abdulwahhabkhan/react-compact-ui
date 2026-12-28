<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia;
use Inertia\Testing\AssertableInertia as Assert;

test('passwords expire after 90 days by default', function (): void {
    expect(config('auth.password_expires_days'))->toBe(90);

    $freshUser = User::factory()->create(['password_changed_at' => now()->subDays(89)]);
    $staleUser = User::factory()->create(['password_changed_at' => now()->subDays(91)]);

    expect($freshUser->hasExpiredPassword())->toBeFalse()
        ->and($staleUser->hasExpiredPassword())->toBeTrue();
});

test('password expiry can be disabled', function (): void {
    config(['auth.password_expires_days' => 0]);

    $user = User::factory()->passwordExpired()->create();

    expect($user->hasExpiredPassword())->toBeFalse();
});

test('changing the password resets the expiry clock', function (): void {
    $user = User::factory()->passwordExpired()->create();

    $user->update(['password' => 'another-password']);

    expect($user->fresh()->hasExpiredPassword())->toBeFalse();
});

test('users with an expired password are redirected to the expired password page', function (): void {
    $user = User::factory()->passwordExpired()->create();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect(route('password.expired'));
});

test('users with a valid password can not see the expired password page', function (): void {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('password.expired'))
        ->assertRedirect(route('dashboard'));
});

test('expired password page is displayed when the password has expired', function (): void {
    $user = User::factory()->passwordExpired()->create();

    $this->actingAs($user)
        ->get(route('password.expired'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): AssertableInertia => $page
            ->component('auth/expired-password')
            ->where('expiresAfterDays', 90),
        );
});

test('users with an expired password can still log out', function (): void {
    $user = User::factory()->passwordExpired()->create();

    $this->actingAs($user)
        ->post(route('logout'))
        ->assertRedirect(route('home'));

    $this->assertGuest();
});

test('expired password can be changed', function (): void {
    $user = User::factory()->passwordExpired()->create();

    $this->actingAs($user)
        ->from(route('password.expired'))
        ->put(route('password.expired.update'), [
            'current_password' => 'password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('dashboard'));

    $user->refresh();

    expect(Hash::check('new-password', $user->password))->toBeTrue()
        ->and($user->hasExpiredPassword())->toBeFalse();

    $this->actingAs($user)->get(route('dashboard'))->assertOk();
});

test('current password must be correct to change an expired password', function (): void {
    $user = User::factory()->passwordExpired()->create();

    $this->actingAs($user)
        ->from(route('password.expired'))
        ->put(route('password.expired.update'), [
            'current_password' => 'wrong-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])
        ->assertSessionHasErrors('current_password')
        ->assertRedirect(route('password.expired'));

    expect($user->fresh()->hasExpiredPassword())->toBeTrue();
});

test('new password must be confirmed to change an expired password', function (): void {
    $user = User::factory()->passwordExpired()->create();

    $this->actingAs($user)
        ->from(route('password.expired'))
        ->put(route('password.expired.update'), [
            'current_password' => 'password',
            'password' => 'new-password',
            'password_confirmation' => 'different-password',
        ])
        ->assertSessionHasErrors('password');
});

test('users with a valid password are redirected away when submitting the expired password form', function (): void {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->put(route('password.expired.update'), [
            'current_password' => 'password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])
        ->assertRedirect(route('dashboard'));

    expect(Hash::check('password', $user->fresh()->password))->toBeTrue();
});

test('json requests with an expired password receive a forbidden response', function (): void {
    $user = User::factory()->passwordExpired()->create();

    $this->actingAs($user)
        ->getJson(route('dashboard'))
        ->assertForbidden();
});
