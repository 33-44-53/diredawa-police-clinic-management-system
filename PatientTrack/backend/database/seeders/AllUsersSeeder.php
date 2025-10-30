<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AllUsersSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'name' => 'Admin User',
                'username' => 'admin',
                'password' => Hash::make('admin123'),
                'plain_password' => 'admin123',
                'role' => 'admin',
                'status' => 'active',
            ],
            [
                'name' => 'Doctor User',
                'username' => 'doctor',
                'password' => Hash::make('doctor123'),
                'plain_password' => 'doctor123',
                'role' => 'doctor',
                'status' => 'active',
            ],
            [
                'name' => 'Receptionist User',
                'username' => 'receptionist',
                'password' => Hash::make('receptionist123'),
                'plain_password' => 'receptionist123',
                'role' => 'receptionist',
                'status' => 'active',
            ],
            [
                'name' => 'Laboratorist User',
                'username' => 'laboratorist',
                'password' => Hash::make('laboratorist123'),
                'plain_password' => 'laboratorist123',
                'role' => 'laboratorist',
                'status' => 'active',
            ],
        ];

        foreach ($users as $user) {
            User::create($user);
        }
    }
}