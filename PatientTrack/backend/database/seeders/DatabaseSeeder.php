<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create demo admin user if it doesn't exist
        if (!User::where('username', 'admin')->exists()) {
            User::create([
                'name' => 'Administrator',
                'username' => 'admin',
                'password' => Hash::make('password'),
                'plain_password' => 'password',
                'role' => 'admin',
                'status' => 'active',
            ]);

            $this->command->info('Demo admin user created successfully!');
            $this->command->info('Username: admin');
            $this->command->info('Password: password');
        } else {
            $this->command->info('Demo admin user already exists.');
        }

        // Create demo patients - skipped to avoid sample data
        // $this->call(PatientSeeder::class);

        // Create demo visit summaries
        $this->call(VisitSummarySeeder::class);

        // Create demo lab results
        $this->call(LabResultSeeder::class);

        // Create demo prescriptions
        $this->call(PrescriptionSeeder::class);
    }
}
