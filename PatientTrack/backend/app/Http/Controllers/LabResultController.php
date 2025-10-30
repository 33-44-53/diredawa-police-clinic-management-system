<?php

namespace App\Http\Controllers;

use App\Models\LabResult;
use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class LabResultController extends Controller
{
    /**
     * Display a listing of lab results for a specific patient.
     */
    public function index($patientId): JsonResponse
    {
        $labResults = LabResult::where('patient_id', $patientId)
            ->with('patient')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($labResults);
    }

    /**
     * Display all lab results.
     */
    public function all(): JsonResponse
    {
        $labResults = LabResult::with('patient')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($labResults);
    }

    /**
     * Store a newly created lab result.
     */
    public function store(Request $request, Patient $patient): JsonResponse
    {
        $validated = $request->validate([
            'lab_id' => 'required|string|max:255',
            'specimen_type' => 'required|string|max:255',
            'collection_date_time' => 'required|date',
            'requested_by' => 'required|string|max:255',
            'department' => 'nullable|string|max:255',
            'received_in_lab' => 'required|string|max:255',
            'clinical_history' => 'nullable|string',
            'tests' => 'required|array',
            'general_comments' => 'sometimes|string',
            'test_done_by' => 'sometimes|string|max:255',
            'result_reviewed_by' => 'nullable|string|max:255',
        ]);

        // Add patient_id from route parameter
        $validated['patient_id'] = $patient->id;

        $labResult = LabResult::create($validated);

        return response()->json($labResult, 201);
    }

    /**
     * Display the specified lab result.
     */
    public function show(LabResult $labResult): JsonResponse
    {
        return response()->json($labResult);
    }

    /**
     * Update the specified lab result.
     */
    public function update(Request $request, LabResult $labResult): JsonResponse
    {
        $validated = $request->validate([
            'lab_id' => 'sometimes|string|max:255',
            'specimen_type' => 'sometimes|string|max:255',
            'collection_date_time' => 'sometimes|date',
            'requested_by' => 'sometimes|string|max:255',
            'department' => 'sometimes|string|max:255',
            'received_in_lab' => 'sometimes|string|max:255',
            'clinical_history' => 'sometimes|string',
            'tests' => 'sometimes|array',
        ]);

        $labResult->update($validated);

        return response()->json($labResult);
    }

    /**
     * Remove the specified lab result.
     */
    public function destroy(LabResult $labResult): JsonResponse
    {
        $labResult->delete();

        return response()->json(null, 204);
    }
}
