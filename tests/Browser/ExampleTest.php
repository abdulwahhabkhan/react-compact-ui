<?php

declare(strict_types=1);

it('may welcome the user', function (): void {
    $page = visit('/');

    $page->assertTitle('Welcome - '.config('app.name'))
        ->assertSee("Let's get started")
        ->assertNoJavaScriptErrors();
});
