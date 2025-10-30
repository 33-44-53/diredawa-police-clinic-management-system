<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LabResult;
use App\Models\Patient;

class LabResultSeeder extends Seeder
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

        $labResults = [];

        // Create lab results for some patients
        foreach ($patients as $patient) {
            $numTests = rand(0, 3); // 0-3 lab results per patient

            for ($i = 0; $i < $numTests; $i++) {
                $date = now()->subDays(rand(0, 30));
                $collectionDateTime = $date->format('Y-m-d H:i:s');
                $receivedDate = $date->addHours(rand(1, 24))->format('Y-m-d H:i:s');

                $tests = [];
                $numSubTests = rand(1, 3);
                for ($j = 0; $j < $numSubTests; $j++) {
                    $testStatus = rand(0, 1) ? 'completed' : 'pending';
                    $tests[] = [
                        'test_type' => $this->getRandomTestName(),
                        'measurement' => $testStatus === 'completed' ? $this->getRandomResult() : null,
                        'result' => $testStatus === 'completed' ? 'Normal' : 'Pending',
                        'reference_range' => $this->getRandomReferenceRange(),
                        'unit' => $this->getRandomUnits(),
                        'status' => $testStatus,
                    ];
                }

                $labResults[] = [
                    'patient_id' => $patient->id,
                    'lab_id' => 'LAB' . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT),
                    'specimen_type' => $this->getRandomSpecimenType(),
                    'collection_date_time' => $collectionDateTime,
                    'requested_by' => 'Dr. ' . $this->getRandomDoctorName(),
                    'department' => $this->getRandomDepartment(),
                    'received_in_lab' => $receivedDate,
                    'clinical_history' => $this->getRandomClinicalHistory(),
                    'tests' => $tests,
                    'general_comments' => rand(0, 1) ? 'All tests completed successfully.' : null,
                    'test_done_by' => 'Lab Tech ' . rand(1, 10),
                    'result_reviewed_by' => 'Dr. ' . $this->getRandomDoctorName(),
                    'created_at' => $date,
                    'updated_at' => $date,
                ];
            }
        }

        foreach ($labResults as $result) {
            LabResult::create($result);
        }

        $this->command->info('Demo lab results created successfully!');
        $this->command->info('Created ' . count($labResults) . ' demo lab results.');
    }

    private function getRandomTestName()
    {
        $tests = [
            'Complete Blood Count',
            'Blood Glucose',
            'Cholesterol',
            'Liver Function Test',
            'Kidney Function Test',
            'Thyroid Function Test',
            'Urine Analysis',
            'Chest X-Ray',
            'ECG',
            'Hemoglobin'
        ];
        return $tests[array_rand($tests)];
    }

    private function getRandomResult()
    {
        return (string) rand(50, 200) . '.' . rand(0, 9);
    }

    private function getRandomUnits()
    {
        $units = ['mg/dL', 'g/dL', 'IU/L', 'mmol/L', 'µg/dL', '%', 'cells/µL'];
        return $units[array_rand($units)];
    }

    private function getRandomReferenceRange()
    {
        $ranges = [
            '70-100 mg/dL',
            '12-16 g/dL',
            '0.5-5.0 IU/L',
            '3.5-5.5 mmol/L',
            '0.8-1.8 µg/dL',
            '35-45%',
            '4000-11000 cells/µL'
        ];
        return $ranges[array_rand($ranges)];
    }

    private function getRandomSpecimenType()
    {
        $types = ['Blood', 'Urine', 'Stool', 'Sputum', 'Swab'];
        return $types[array_rand($types)];
    }

    private function getRandomDoctorName()
    {
        $names = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
        return $names[array_rand($names)];
    }

    private function getRandomDepartment()
    {
        $departments = ['General Medicine', 'Cardiology', 'Endocrinology', 'Pediatrics', 'Surgery'];
        return $departments[array_rand($departments)];
    }

    private function getRandomClinicalHistory()
    {
        $histories = [
            'Patient presents with fever and cough.',
            'Routine check-up for diabetes management.',
            'Complaints of chest pain and shortness of breath.',
            'Follow-up for hypertension treatment.',
            'Suspected infection, requires lab confirmation.'
        ];
        return $histories[array_rand($histories)];
    }
}
