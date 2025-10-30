<?php

namespace App\Http\Controllers;

use App\Models\VisitSummary;
use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class VisitSummaryController extends Controller
{
    /**
     * Display a listing of visit summaries for a specific patient.
     */
    public function index($patientId): JsonResponse
    {
        $visitSummaries = VisitSummary::where('patient_id', $patientId)
            ->orderBy('date', 'desc')
            ->get();

        return response()->json($visitSummaries);
    }

    /**
     * Store a newly created visit summary.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'date' => 'required|date',
            'serial_number' => 'required|string|max:255',
            'diagnosis' => 'required|string|max:255',
            'description' => 'required|string',
        ]);

        $visitSummary = VisitSummary::create($validated);

        return response()->json($visitSummary, 201);
    }

    /**
     * Display the specified visit summary.
     */
    public function show(VisitSummary $visitSummary): JsonResponse
    {
        return response()->json($visitSummary);
    }

    /**
     * Update the specified visit summary.
     */
    public function update(Request $request, VisitSummary $visitSummary): JsonResponse
    {
        $validated = $request->validate([
            'date' => 'sometimes|date',
            'serial_number' => 'sometimes|string|max:255',
            'diagnosis' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
        ]);

        $visitSummary->update($validated);

        return response()->json($visitSummary);
    }

    /**
     * Remove the specified visit summary.
     */
    public function destroy(VisitSummary $visitSummary): JsonResponse
    {
        $visitSummary->delete();

        return response()->json(null, 204);
    }
}
