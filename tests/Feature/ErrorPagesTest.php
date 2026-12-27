<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;

it('renders a friendly error page for unknown routes', function (): void {
    config(['app.debug' => false]);

    $this->get('/definitely-not-a-page', ['X-Inertia' => 'true', 'X-Requested-With' => 'XMLHttpRequest'])
        ->assertNotFound();

    $this->get('/definitely-not-a-page')
        ->assertNotFound()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('error')
            ->where('status', 404));
});

it('renders a friendly error page for server errors when debug is off', function (): void {
    config(['app.debug' => false]);
    Route::get('/boom', fn (): never => throw new RuntimeException('boom'));

    $this->get('/boom')
        ->assertStatus(500)
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('error')
            ->where('status', 500));
});
