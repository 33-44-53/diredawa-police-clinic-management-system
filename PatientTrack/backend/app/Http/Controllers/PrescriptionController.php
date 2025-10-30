<?php

namespace App\Http\Controllers;

use App\Models\Prescription;
use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class PrescriptionController extends Controller
{
    /**
     * Display a listing of prescriptions for a specific patient.
     */
    public function index(Patient $patient): JsonResponse
    {
        // Optionally filter by status query param (draft or final)
        $status = request()->query('status');

        $query = Prescription::where('patient_id', $patient->id);

        if ($status) {
            $query->where('status', $status);
        }

        $prescriptions = $query->orderBy('date', 'desc')->get();

        return response()->json($prescriptions);
    }

    /**
     * Store a newly created prescription in storage.
     */
    public function store(Request $request, Patient $patient): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'date' => 'required|date',
            'diagnosis' => 'required|string|max:500',
            'medications' => 'required|array',
            'medications.*.name' => 'required|string|max:255',
            'medications.*.strength' => 'required|string|max:100',
            'medications.*.dosageForm' => 'required|string|max:100',
            'medications.*.frequency' => 'nullable|string|max:100',
            'medications.*.duration' => 'nullable|string|max:100',
            'prescriberName' => 'required|string|max:255',
            'dispenserName' => 'nullable|string|max:255',
            'qualification' => 'nullable|string|max:255',
            'registrationNumber' => 'nullable|string|max:100',
            'status' => 'required|string|in:draft,final',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $validated = $validator->validated();

        // Convert camelCase to snake_case for medications array
        $medications = array_map(function ($med) {
            return [
                'name' => $med['name'],
                'strength' => $med['strength'],
                'dosage_form' => $med['dosageForm'],
                'frequency' => $med['frequency'] ?? null,
                'duration' => $med['duration'] ?? null
            ];
        }, $validated['medications']);

        $prescription = Prescription::create([
            'patient_id' => $patient->id,
            'date' => $validated['date'],
            'diagnosis' => $validated['diagnosis'],
            'medications' => $medications,
            'prescriber_name' => $validated['prescriberName'],
            'dispenser_name' => $validated['dispenserName'] ?? null,
            'qualification' => $validated['qualification'] ?? null,
            'registration_number' => $validated['registrationNumber'] ?? null,
            'status' => $validated['status'],
        ]);

        return response()->json($prescription, 201);
    }

    /**
     * Display the specified prescription.
     */
    public function show(Prescription $prescription): JsonResponse
    {
        $prescription->load('patient');
        return response()->json($prescription);
    }

    /**
     * Update the specified prescription in storage.
     */
    public function update(Request $request, Prescription $prescription): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'date' => 'sometimes|required|date',
            'diagnosis' => 'sometimes|required|string|max:500',
            'medications' => 'sometimes|required|array',
            'medications.*.name' => 'sometimes|required|string|max:255',
            'medications.*.strength' => 'sometimes|required|string|max:100',
            'medications.*.dosageForm' => 'sometimes|required|string|max:100',
            'medications.*.frequency' => 'nullable|string|max:100',
            'medications.*.duration' => 'nullable|string|max:100',
            'prescriberName' => 'sometimes|required|string|max:255',
            'dispenserName' => 'nullable|string|max:255',
            'qualification' => 'nullable|string|max:255',
            'registrationNumber' => 'nullable|string|max:100',
            'status' => 'sometimes|required|string|in:draft,final',
            'pharmacyStatus' => 'nullable|string|in:pending,printed,delivered',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $validated = $validator->validated();

        // Map top-level camelCase to snake_case
        $updateData = [];
        
        if (isset($validated['date'])) $updateData['date'] = $validated['date'];
        if (isset($validated['diagnosis'])) $updateData['diagnosis'] = $validated['diagnosis'];
        if (isset($validated['status'])) $updateData['status'] = $validated['status'];
        if (isset($validated['prescriberName'])) $updateData['prescriber_name'] = $validated['prescriberName'];
        if (isset($validated['dispenserName'])) $updateData['dispenser_name'] = $validated['dispenserName'];
        if (isset($validated['qualification'])) $updateData['qualification'] = $validated['qualification'];
        if (isset($validated['registrationNumber'])) $updateData['registration_number'] = $validated['registrationNumber'];
        if (isset($validated['pharmacyStatus'])) $updateData['pharmacy_status'] = $validated['pharmacyStatus'];

        if (isset($validated['medications'])) {
            // Convert camelCase to snake_case for medications array
            $updateData['medications'] = array_map(function ($med) {
                return [
                    'name' => $med['name'],
                    'strength' => $med['strength'],
                    'dosage_form' => $med['dosageForm'],
                    'frequency' => $med['frequency'] ?? null,
                    'duration' => $med['duration'] ?? null
                ];
            }, $validated['medications']);
        }

        $prescription->update($updateData);

        return response()->json($prescription);
    }

    /**
     * Remove the specified prescription from storage.
     */
    public function destroy(Prescription $prescription): JsonResponse
    {
        $prescription->delete();

        return response()->json(['message' => 'Prescription deleted successfully']);
    }

    /**
     * Get all prescriptions (for admin/reporting purposes)
     */
    public function all(): JsonResponse
    {
        $prescriptions = Prescription::with('patient')
            ->orderBy('date', 'desc')
            ->get();

        return response()->json($prescriptions);
    }
}
