<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\VisitSummary;
use App\Models\Patient;

class VisitSummarySeeder extends Seeder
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

        $visits = [];

        // Create visits for the last 30 days
        for ($i = 0; $i < 30; $i++) {
            $date = now()->subDays($i);
            $numVisits = rand(1, 5); // 1-5 visits per day

            for ($j = 0; $j < $numVisits; $j++) {
                $patient = $patients->random();
                $visits[] = [
                    'patient_id' => $patient->id,
                    'date' => $date->toDateString(),
                    'serial_number' => 'VS' . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT),
                    'diagnosis' => $this->getRandomDiagnosis(),
                    'description' => 'Chief complaint: ' . $this->getRandomComplaint() . '. Treatment: ' . $this->getRandomTreatment() . '. Notes: Regular check-up and consultation.',
                    'created_at' => $date,
                    'updated_at' => $date,
                ];
            }
        }

        foreach ($visits as $visit) {
            VisitSummary::create($visit);
        }

        $this->command->info('Demo visit summaries created successfully!');
        $this->command->info('Created ' . count($visits) . ' demo visits.');
    }

    private function getRandomComplaint()
    {
        $complaints = [
            'Fever and headache',
            'Chest pain',
            'Abdominal pain',
            'Cough and cold',
            'Joint pain',
            'High blood pressure',
            'Diabetes check-up',
            'Routine examination',
            'Skin rash',
            'Back pain'
        ];
        return $complaints[array_rand($complaints)];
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

    private function getRandomTreatment()
    {
        $treatments = [
            'Prescribed antibiotics',
            'Blood pressure medication',
            'Insulin therapy',
            'Pain relievers',
            'Rest and fluids',
            'Physical therapy',
            'Dietary changes',
            'Follow-up appointment',
            'Vaccination',
            'Monitoring'
        ];
        return $treatments[array_rand($treatments)];
    }
}
