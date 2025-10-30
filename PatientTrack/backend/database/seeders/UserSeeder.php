<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Create initial admin user if not exists
        if (!User::where('username', 'admin')->exists()) {
            User::create([
                'name' => 'Admin User',
                'username' => 'admin',
                'password' => Hash::make('admin123'),
                'plain_password' => 'admin123',
                'role' => 'admin',
                'status' => 'active',
            ]);
        }

        // Optional: Create sample users for other roles
        $roles = ['doctor', 'receptionist', 'laboratorist'];
        foreach ($roles as $role) {
            $username = $role . '_user';
            if (!User::where('username', $username)->exists()) {
                User::create([
                    'name' => ucfirst($role) . ' User',
                    'username' => $username,
                    'password' => Hash::make('password123'),
                    'plain_password' => 'password123',
                    'role' => $role,
                    'status' => 'active',
                ]);
            }
        }
    }
}
