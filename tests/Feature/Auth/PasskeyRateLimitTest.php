<?php

declare(strict_types=1);

use Illuminate\Support\Str;
use Laravel\Fortify\Features;

beforeEach(function (): void {
    $this->skipUnlessFortifyHas(Features::passkeys());
});

it('returns 429 after ten passkey requests from the same session', function (): void {
    $this->withCookie(config('session.cookie'), Str::random(40));

    foreach (range(1, 10) as $attempt) {
        $this->get(route('passkey.login-options'))->assertOk();
    }

    $this->get(route('passkey.login-options'))->assertTooManyRequests();
});

it('limits passkey login attempts per credential', function (): void {
    foreach (range(1, 10) as $attempt) {
        $this->post(route('passkey.login'), ['credential' => ['id' => 'credential-a']]);
    }

    $otherCredentialResponse = $this->post(route('passkey.login'), ['credential' => ['id' => 'credential-b']]);
    $sameCredentialResponse = $this->post(route('passkey.login'), ['credential' => ['id' => 'credential-a']]);

    expect($otherCredentialResponse->status())->not->toBe(429);
    $sameCredentialResponse->assertTooManyRequests();
});
