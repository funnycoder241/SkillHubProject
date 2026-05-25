<?php

use Illuminate\Support\Facades\Route;

// Require Breeze authentication routes (e.g. POST /login, POST /logout, etc.)
require __DIR__.'/auth.php';

// Fallback all web paths to the React SPA entry point
Route::fallback(function () {
    return view('app');
});
