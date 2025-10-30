<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PatientController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Patient::all();
    }

    /**
     * Search patients by name or medical record number.
     */
    public function search(Request $request)
    {
        $request->validate([
            'query' => 'required|string|max:255',
        ]);

        $query = $request->input('query');

        $patients = Patient::where('name', 'like', '%' . $query . '%')
            ->orWhere('medical_record_no', 'like', '%' . $query . '%')
            ->get();

        return response()->json($patients);
    }

    /**
     * Get patients registered yesterday by given names.
     */
    public function getPatientsRegisteredYesterdayByName(Request $request)
    {
        $request->validate([
            'names' => 'required|array',
            'names.*' => 'string',
        ]);

        $names = $request->input('names');

        $yesterday = now()->subDay()->toDateString();

        $patients = Patient::whereIn('name', $names)
            ->whereDate('date_of_registration', $yesterday)
            ->get(['name', 'address', 'region', 'subcity', 'kebele', 'ketena', 'house_number', 'faculty', 'date_of_registration']);

        return response()->json($patients);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            $validatedData = $request->validate([
                'medical_record_no' => 'required|string|max:255|unique:patients',
                'name' => 'required|string|max:255',
                'sex' => 'required|in:Male,Female',
                'age' => 'required|integer',
                'designation' => 'nullable|string|max:255',
                'address' => 'nullable|string|max:255',
                'region' => 'nullable|string|max:255',
                'subcity' => 'nullable|string|max:255',
                'kebele' => 'nullable|string|max:255',
                'phone_number' => 'nullable|string|max:15',
                'ketena' => 'nullable|string|max:255',
                'house_number' => 'nullable|string|max:255',
                'faculty' => 'nullable|string|max:255',
                'date_of_registration' => 'required|date',
                'email' => 'nullable|string|email|max:255|unique:patients',
            ]);

            // Handle empty strings for nullable fields
            foreach (['address', 'region', 'subcity', 'kebele', 'phone_number', 'ketena', 'house_number', 'faculty', 'designation', 'email'] as $field) {
                if (isset($validatedData[$field]) && $validatedData[$field] === '') {
                    $validatedData[$field] = null;
                }
            }

Log::info('Patient registration data', ['data' => $validatedData]);
$patient = Patient::create($validatedData);
Log::info('Patient registered successfully', ['patient' => $patient->toArray()]);

            return response()->json($patient, 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation error registering patient: ' . $e->getMessage());
            return response()->json([
                'error' => 'Validation failed',
                'message' => $e->getMessage(),
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Error registering patient: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to register patient: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return Patient::findOrFail($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'medical_record_no' => 'sometimes|required|string|max:255|unique:patients,medical_record_no,' . $id,
            'name' => 'sometimes|required|string|max:255',
            'sex' => 'sometimes|required|in:Male,Female',
            'age' => 'sometimes|required|integer',
            'designation' => 'sometimes|nullable|string|max:255',
            'address' => 'sometimes|nullable|string|max:255',
            'region' => 'sometimes|nullable|string|max:255',
            'subcity' => 'sometimes|nullable|string|max:255',
            'kebele' => 'sometimes|nullable|string|max:255',
            'phone_number' => 'sometimes|nullable|string|max:15',
            'ketena' => 'sometimes|nullable|string|max:255',
            'house_number' => 'sometimes|nullable|string|max:255',
            'faculty' => 'sometimes|nullable|string|max:255',
            'date_of_registration' => 'sometimes|required|date',
            'email' => 'sometimes|nullable|string|email|max:255|unique:patients,email,' . $id,
        ]);

        $patient = Patient::findOrFail($id);
        $patient->update($request->all());

        return response()->json($patient, 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $patient = Patient::findOrFail($id);
        $patient->delete();

        return response()->json(null, 204);
    }
}
