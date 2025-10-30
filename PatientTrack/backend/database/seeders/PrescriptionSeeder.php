<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Prescription;
use App\Models\Patient;

class PrescriptionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $patients = Patient::all();

        if ($patients->isEmpty()) {
            $this->command->error('No patients found. Please run PatientSeeder first.');
            return;
        }

        $prescriptions = [];

        // Create prescriptions for some patients
        foreach ($patients as $patient) {
            $numPrescriptions = rand(0, 2); // 0-2 prescriptions per patient

            for ($i = 0; $i < $numPrescriptions; $i++) {
                $date = now()->subDays(rand(0, 30));

                $medications = [];
                $numMeds = rand(1, 3);
                for ($j = 0; $j < $numMeds; $j++) {
                    $medications[] = [
                        'name' => $this->getRandomMedication(),
                        'strength' => $this->getRandomDosage(),
                        'dosage_form' => 'Tablet',
                        'dosage_quality' => rand(1, 4),
                        'price' => rand(5, 50),
                        'frequency' => $this->getRandomFrequency(),
                        'duration' => rand(3, 14) . ' days',
                        'instructions' => $this->getRandomInstructions(),
                    ];
                }

                $prescriptions[] = [
                    'patient_id' => $patient->id,
                    'date' => $date->toDateString(),
                    'diagnosis' => $this->getRandomDiagnosis(),
                    'medications' => $medications,
                    'prescriber_name' => 'Dr. ' . $this->getRandomDoctorName(),
                    'dispenser_name' => 'Pharm. ' . $this->getRandomDoctorName(),
                    'qualification' => 'MD',
                    'registration_number' => 'REG' . rand(1000, 9999),
                    'status' => rand(0, 1) ? 'final' : 'draft',
                    'created_at' => $date,
                    'updated_at' => $date,
                ];
            }
        }

        foreach ($prescriptions as $prescription) {
            Prescription::create($prescription);
        }

        $this->command->info('Demo prescriptions created successfully!');
        $this->command->info('Created ' . count($prescriptions) . ' demo prescriptions.');
    }

    private function getRandomMedication()
    {
        $medications = [
            'Amoxicillin',
            'Ibuprofen',
            'Metformin',
            'Lisinopril',
            'Simvastatin',
            'Omeprazole',
            'Amlodipine',
            'Metoprolol',
            'Prednisone',
            'Warfarin'
        ];
        return $medications[array_rand($medications)];
    }

    private function getRandomDosage()
    {
        $dosages = [
            '500 mg',
            '200 mg',
            '10 mg',
            '20 mg',
            '40 mg',
            '5 mg',
            '25 mg',
            '100 mg',
            '50 mg',
            '75 mg'
        ];
        return $dosages[array_rand($dosages)];
    }

    private function getRandomFrequency()
    {
        $frequencies = [
            'Once daily',
            'Twice daily',
            'Three times daily',
            'Four times daily',
            'Every 6 hours',
            'Every 8 hours',
            'Every 12 hours',
            'As needed'
        ];
        return $frequencies[array_rand($frequencies)];
    }

    private function getRandomInstructions()
    {
        $instructions = [
            'Take with food',
            'Take on empty stomach',
            'Take before bedtime',
            'Take with plenty of water',
            'Avoid alcohol',
            'Monitor blood pressure',
            'Check blood sugar regularly',
            'Report any side effects'
        ];
        return $instructions[array_rand($instructions)];
    }

    private function getRandomDoctorName()
    {
        $names = [
            'Smith',
            'Johnson',
            'Williams',
            'Brown',
            'Jones',
            'Garcia',
            'Miller',
            'Davis',
            'Rodriguez',
            'Martinez'
        ];
        return $names[array_rand($names)];
    }

    private function getRandomDiagnosis()
    {
        $diagnoses = [
            'Viral infection',
            'Hypertension',
            'Diabetes mellitus',
            'Arthritis',
            'Common cold',
            'Gastritis',
            'Migraine',
            'Anemia',
            'Bronchitis',
            'Healthy'
        ];
        return $diagnoses[array_rand($diagnoses)];
    }
}
