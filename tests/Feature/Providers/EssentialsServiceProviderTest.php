<?php

declare(strict_types=1);

use App\Providers\EssentialsServiceProvider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

beforeEach(function (): void {
    app()->instance('request', Request::create('http://localhost'));
});

afterEach(function (): void {
    DB::prohibitDestructiveCommands(false);
});

it('keeps the request scheme outside production', function (): void {
    (new EssentialsServiceProvider(app()))->boot();

    expect(url('/'))->toBe('http://localhost');
});

it('forces https urls in production', function (): void {
    app()->detectEnvironment(fn (): string => 'production');

    (new EssentialsServiceProvider(app()))->boot();

    expect(url('/'))->toBe('https://localhost');
});
