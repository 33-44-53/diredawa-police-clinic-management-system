<?php

namespace App\Http\Controllers;

use App\Models\LabRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Http\JsonResponse;

class LabRequestController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $role = $user->role;

        $query = LabRequest::with(['patient', 'doctor']);

        if ($role === 'doctor') {
            // Doctor sees only their own completed and not viewed requests
            $query->where('doctor_id', $user->id)
                  ->where('status', 'completed')
                  ->where('viewed_by_doctor', false);
        } elseif ($role === 'laboratorist') {
            // Lab sees all pending/in_progress requests
            $query->whereIn('status', ['pending', 'in_progress']);
        } elseif ($role === 'admin') {
            // Admin sees all
        } else {
            return response()->json(['error' => 'Insufficient permissions'], 403);
        }

        $labRequests = $query->orderByRaw("CASE WHEN priority = 'urgent' THEN 0 ELSE 1 END")
                             ->orderBy('created_at', 'desc')
                             ->get();

        return response()->json($labRequests);
    }

    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'patient_id' => 'required|exists:patients,id',
            'test_type' => 'required|string|max:255',
            'specimen_type' => 'required|string|max:255',
            'priority' => 'nullable|in:normal,urgent',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = $request->user();
        if ($user->role !== 'doctor') {
            return response()->json(['error' => 'Only doctors can create lab requests'], 403);
        }

        $labRequest = LabRequest::create([
            'patient_id' => $request->patient_id,
            'doctor_id' => $user->id,
            'test_type' => $request->test_type,
            'specimen_type' => $request->specimen_type,
            'priority' => $request->priority ?? 'normal',
            'status' => 'pending',
        ]);

        $labRequest->load(['patient', 'doctor']);

        return response()->json($labRequest, 201);
    }

    public function show(LabRequest $labRequest, Request $request): JsonResponse
    {
        $user = $request->user();
        $role = $user->role;

        if ($role === 'doctor' && $labRequest->doctor_id !== $user->id) {
            return response()->json(['error' => 'Insufficient permissions'], 403);
        }

        $labRequest->load(['patient', 'doctor']);

        return response()->json($labRequest);
    }

    public function update(Request $request, LabRequest $labRequest): JsonResponse
    {
        $user = $request->user();
        if ($user->role !== 'laboratorist') {
            return response()->json(['error' => 'Only laboratorists can update lab requests'], 403);
        }

        if (!in_array($labRequest->status, ['pending', 'in_progress'])) {
            return response()->json(['error' => 'Cannot update this lab request'], 403);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:in_progress,completed,cancelled',
            'results' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $labRequest->update($request->only(['status', 'results']));

        $labRequest->load(['patient', 'doctor']);

        return response()->json($labRequest);
    }

    public function destroy(LabRequest $labRequest, Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user->role !== 'doctor' || $labRequest->doctor_id !== $user->id) {
            return response()->json(['error' => 'Insufficient permissions'], 403);
        }

        if ($labRequest->status === 'completed') {
            return response()->json(['error' => 'Cannot delete completed lab requests'], 403);
        }

        $labRequest->delete();

        return response()->json(['message' => 'Lab request deleted successfully']);
    }

    public function markAsViewed(LabRequest $labRequest, Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user->role !== 'doctor' || $labRequest->doctor_id !== $user->id) {
            return response()->json(['error' => 'Insufficient permissions'], 403);
        }

        $labRequest->update(['viewed_by_doctor' => true]);

        return response()->json(['message' => 'Lab request marked as viewed']);
    }
}
