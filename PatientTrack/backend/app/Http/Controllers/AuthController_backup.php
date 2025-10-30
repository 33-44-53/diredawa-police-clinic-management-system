<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $username = $request->input('username');
        $password = $request->input('password');

        // Hardcoded test users for development (remove in production)
        $testUsers = [
            'admin' => [
                'password' => 'admin123',
                'user' => [
                    'id' => 1,
                    'name' => 'Admin User',
                    'username' => 'admin',
                    'role' => 'admin',
                    'status' => 'active',
                ]
            ],
            'doctor' => [
                'password' => 'doctor123',
                'user' => [
                    'id' => 2,
                    'name' => 'Doctor User',
                    'username' => 'doctor',
                    'role' => 'doctor',
                    'status' => 'active',
                ]
            ],
            'test' => [
                'password' => 'test123',
                'user' => [
                    'id' => 3,
                    'name' => 'Test User',
                    'username' => 'test',
                    'role' => 'doctor',
                    'status' => 'active',
                ]
            ]
        ];

        // Check if user exists and password matches
        if (isset($testUsers[$username]) && $testUsers[$username]['password'] === $password) {
            // Generate a simple token (in production, use proper JWT or Sanctum)
            $token = base64_encode($username . ':' . time() . ':' . rand(1000, 9999));
            
            return response()->json([
                'token' => $token,
                'user' => $testUsers[$username]['user']
            ]);
        }

        return response()->json([
            'message' => 'The provided credentials do not match our records.',
            'errors' => [
                'username' => ['The provided credentials do not match our records.']
            ]
        ], 401);
    }

    public function register(Request $request)
    {
        return response()->json([
            'message' => 'Registration is currently disabled. Please contact an administrator.'
        ], 403);
    }

    public function logout(Request $request)
    {
        return response()->json(['message' => 'Logged out successfully']);
    }

    public function user(Request $request)
    {
        // For testing, return a default user
        return response()->json([
            'id' => 1,
            'name' => 'Test User',
            'username' => 'test',
            'role' => 'doctor',
            'status' => 'active'
        ]);
    }
}