<?php

declare(strict_types=1);

use App\Providers\AppServiceProvider;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

afterEach(function (): void {
    DB::prohibitDestructiveCommands(false);
});

it('accepts any password of eight characters outside production', function (): void {
    $validator = Validator::make(['password' => 'password'], ['password' => Password::default()]);

    expect($validator->passes())->toBeTrue();
});

it('rejects a weak password in production', function (): void {
    app()->detectEnvironment(fn (): string => 'production');
    (new AppServiceProvider(app()))->boot();

    $validator = Validator::make(['password' => 'password'], ['password' => Password::default()]);

    expect($validator->fails())->toBeTrue();
});

it('accepts a strong uncompromised password in production', function (): void {
    Http::fake(['api.pwnedpasswords.com/*' => Http::response('')]);
    app()->detectEnvironment(fn (): string => 'production');
    (new AppServiceProvider(app()))->boot();

    $validator = Validator::make(['password' => 'Str0ng!Passw0rd'], ['password' => Password::default()]);

    expect($validator->passes())->toBeTrue();
});
