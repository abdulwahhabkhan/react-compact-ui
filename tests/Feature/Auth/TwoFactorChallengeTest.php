<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::twoFactorAuthentication());
});

test('two factor challenge redirects to login when not authenticated', function () {
    $response = $this->get(route('two-factor.login'));

    $response->assertRedirect(route('login'));
});

test('two factor challenge can be rendered', function () {
    Features::twoFactorAuthentication([
        'confirm' => true,
        'confirmPassword' => true,
    ]);

    $user = User::factory()->withTwoFactor()->create();

    $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->get(route('two-factor.login'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/two-factor-challenge'),
        );
});

test('two factor challenge is limited to five attempts per login', function () {
    $user = User::factory()->withTwoFactor()->create();
    $otherUser = User::factory()->withTwoFactor()->create();

    foreach (range(1, 5) as $attempt) {
        $this->withSession(['login.id' => $user->id])
            ->post(route('two-factor.login.store'), ['code' => '000000']);
    }

    $this->withSession(['login.id' => $user->id])
        ->post(route('two-factor.login.store'), ['code' => '000000'])
        ->assertTooManyRequests();

    $otherUserResponse = $this->withSession(['login.id' => $otherUser->id])
        ->post(route('two-factor.login.store'), ['code' => '000000']);

    expect($otherUserResponse->status())->not->toBe(429);
});
