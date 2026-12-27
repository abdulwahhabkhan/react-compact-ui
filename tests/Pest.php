<?php

declare(strict_types=1);

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\Sleep;
use Tests\TestCase;

use function Pest\Laravel\freezeSecond;
use function Pest\Laravel\withoutVite;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
|
| Feature and Browser tests boot the application with a fresh database and
| fail on any stray HTTP request or process. Unit and Arch tests stay plain.
|
*/

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->beforeEach(function (): void {
        Http::preventStrayRequests();
        Process::preventStrayProcesses();
        Sleep::fake();
        freezeSecond();
        config(['inertia.ssr.enabled' => false]);
    })
    ->in('Feature', 'Browser');

pest()
    ->beforeEach(function (): void {
        withoutVite();
    })->in('Feature');

/*
| Browser tests always load the compiled assets from `npm run build`, even
| while a Vite dev server is running, so results match CI.
*/

pest()->beforeEach(function (): void {
    Vite::useHotFile(storage_path('framework/testing/vite.hot'));
})->in('Browser');
