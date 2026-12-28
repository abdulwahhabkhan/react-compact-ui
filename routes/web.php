<?php

use App\Http\Controllers\Auth\ExpiredPasswordController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function (): void {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
    Route::inertia('invoices', 'invoices')->name('invoices');
    Route::resource('users', UserController::class)->except(['create', 'edit']);
});

Route::middleware(['auth'])->group(function (): void {
    Route::get('password/expired', [ExpiredPasswordController::class, 'edit'])->name('password.expired');
    Route::put('password/expired', [ExpiredPasswordController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('password.expired.update');
});

require __DIR__.'/settings.php';
