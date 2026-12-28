<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia;
use Inertia\Testing\AssertableInertia as Assert;

test('guests see a login link for every user in the local environment', function (): void {
    app()->detectEnvironment(fn (): string => 'local');
    User::factory()->count(2)->create();

    $this->get(route('login'))
        ->assertInertia(fn (Assert $page): AssertableInertia => $page
            ->component('auth/login')
            ->has('loginLinkUsers', 2));
});

test('login links are not shared outside the local environment', function (): void {
    User::factory()->create();
    app()->detectEnvironment(fn (): string => 'production');

    $this->get(route('login'))
        ->assertInertia(fn (Assert $page): AssertableInertia => $page->where('loginLinkUsers', []));
});

test('posting to the login link route signs the user in', function (): void {
    app()->detectEnvironment(fn (): string => 'local');
    $user = User::factory()->create();

    $this->withSession(['_token' => 'token'])
        ->post(route('loginLinkLogin'), ['_token' => 'token', 'key' => $user->id])
        ->assertRedirect();

    $this->assertAuthenticatedAs($user);
});
