<?php

namespace Tests\Feature;

use App\Models\Patient;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PatientRegistrationTest extends TestCase
{
    use RefreshDatabase;

    /** @test */
    public function it_registers_a_patient_successfully()
    {
        $response = $this->postJson('/api/patients', [
            'medical_record_no' => 'MRN12345',
            'name' => 'John Doe',
            'sex' => 'Male',
            'age' => 30,
            'designation' => 'Engineer',
            'address' => '123 Main St',
            'region' => 'Region',
            'subcity' => 'Subcity',
            'kebele' => 'Kebele',
            'phone_number' => '1234567890',
            'ketena' => 'Ketena',
            'house_number' => 'House 1',
            'faculty' => 'Engineering',
            'date_of_registration' => now(),
            'email' => 'john.doe@example.com',
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('patients', [
            'medical_record_no' => 'MRN12345',
            'name' => 'John Doe',
        ]);
    }

    /** @test */
    public function it_fails_to_register_a_patient_with_invalid_data()
    {
        $response = $this->postJson('/api/patients', [
            'medical_record_no' => '',
            'name' => '',
            'sex' => 'Unknown',
            'age' => 'not a number',
            'date_of_registration' => 'invalid date',
        ]);

        $response->assertStatus(422);
        $this->assertDatabaseCount('patients', 0);
    }
}
