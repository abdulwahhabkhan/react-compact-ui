<?php

use App\Models\User;

test('guests cannot view users', function (): void {
    $this->get(route('users.index'))->assertRedirect(route('login'));
    $this->getJson(route('users.show', User::factory()->create()))->assertUnauthorized();
});

test('users list is paginated and searchable', function (): void {
    $admin = User::factory()->create(['name' => 'Alpha Admin']);
    User::factory()->create(['name' => 'Zed Target', 'email' => 'zed@example.com']);

    $this->actingAs($admin)
        ->get(route('users.index', ['search' => 'zed']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('users')
            ->where('filters.search', 'zed')
            ->has('users.data', 1)
            ->where('users.data.0.email', 'zed@example.com'));
});

test('show returns the latest saved data without secrets', function (): void {
    $admin = User::factory()->create();
    $user = User::factory()->create(['name' => 'Old Name']);
    $user->update(['name' => 'Fresh Name']);

    $this->actingAs($admin)
        ->getJson(route('users.show', $user))
        ->assertOk()
        ->assertJsonPath('data.name', 'Fresh Name')
        ->assertJsonMissingPath('data.password');
});

test('a user can be created', function (): void {
    $this->actingAs(User::factory()->create())
        ->post(route('users.store'), [
            'name' => 'New Person',
            'email' => 'new@example.com',
            'password' => 'Str0ng-Passw0rd!',
            'password_confirmation' => 'Str0ng-Passw0rd!',
        ])
        ->assertRedirect();

    expect(User::where('email', 'new@example.com')->exists())->toBeTrue();
});

test('creating a user validates input', function (): void {
    $this->actingAs(User::factory()->create())
        ->post(route('users.store'), ['name' => '', 'email' => 'nope'])
        ->assertSessionHasErrors(['name', 'email', 'password']);
});

test('a user can be updated without changing the password', function (): void {
    $user = User::factory()->create();
    $hash = $user->password;

    $this->actingAs(User::factory()->create())
        ->put(route('users.update', $user), [
            'name' => 'Renamed',
            'email' => $user->email,
            'password' => '',
        ])
        ->assertRedirect();

    expect($user->refresh()->name)->toBe('Renamed')
        ->and($user->password)->toBe($hash);
});

test('changing the email resets verification and must stay unique', function (): void {
    $user = User::factory()->create();
    $other = User::factory()->create();
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->put(route('users.update', $user), ['name' => $user->name, 'email' => $other->email])
        ->assertSessionHasErrors('email');

    $this->actingAs($admin)
        ->put(route('users.update', $user), ['name' => $user->name, 'email' => 'changed@example.com'])
        ->assertSessionHasNoErrors();

    expect($user->refresh()->email_verified_at)->toBeNull();
});

test('a user can be deleted but not oneself', function (): void {
    $admin = User::factory()->create();
    $user = User::factory()->create();

    $this->actingAs($admin)->delete(route('users.destroy', $user))->assertRedirect();
    expect(User::find($user->id))->toBeNull();

    $this->actingAs($admin)->delete(route('users.destroy', $admin))->assertForbidden();
    expect(User::find($admin->id))->not->toBeNull();
});
