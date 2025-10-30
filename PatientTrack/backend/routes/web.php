<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// Simple login route for web requests (redirects to API)
Route::get('/login', function () {
    return response()->json([
        'message' => 'Please use the API endpoints for authentication',
        'login_endpoint' => '/api/login',
        'register_endpoint' => '/api/register'
    ]);
})->name('login');

// Simple register route for web requests (redirects to API)
Route::get('/register', function () {
    return response()->json([
        'message' => 'Please use the API endpoints for registration',
        'register_endpoint' => '/api/register',
        'login_endpoint' => '/api/login'
    ]);
})->name('register');
