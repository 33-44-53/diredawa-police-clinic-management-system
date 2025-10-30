<?php


use App\Http\Controllers\AuthController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\VisitSummaryController;
use App\Http\Controllers\LabResultController;
use App\Http\Controllers\PrescriptionController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ReportsController;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\LabRequestController;
use App\Http\Controllers\ProfileController;

// Authentication routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public dashboard routes (no authentication required)
Route::get('/dashboard/statistics', [DashboardController::class, 'getStatistics']);
Route::get('/dashboard/monthly-analytics', [DashboardController::class, 'getMonthlyAnalytics']);
Route::get('/dashboard/recent-patients', [DashboardController::class, 'getRecentPatients']);
Route::get('/dashboard/chart-data', [DashboardController::class, 'getChartData']);
Route::get('/dashboard/export', [DashboardController::class, 'exportData']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/profile/update', [ProfileController::class, 'update']);

    // Lab Request routes
    Route::apiResource('lab-requests', LabRequestController::class)->middleware('role:doctor,laboratorist,admin');
    Route::post('/lab-requests/{labRequest}/mark-viewed', [LabRequestController::class, 'markAsViewed'])->middleware('role:doctor');

    // User management - Admin only
    Route::middleware('role:admin')->group(function () {
        Route::apiResource('users', UserController::class);
    });

    // Patient registration - Receptionist only
    Route::middleware('role:receptionist,admin')->group(function () {
        Route::post('/patients', [PatientController::class, 'store']);
    });

    // Patient list - Doctor, Admin
    Route::middleware('role:doctor,admin')->group(function () {
        Route::get('/patients', [PatientController::class, 'index']);
        Route::get('/patients/search', [PatientController::class, 'search']);
    });

    // Prescription - Doctor, Admin
    Route::middleware('role:doctor,admin')->group(function () {
        Route::apiResource('prescriptions', PrescriptionController::class);
        Route::get('/patients/{patient}/prescriptions', [PrescriptionController::class, 'index']);
        Route::post('/patients/{patient}/prescriptions', [PrescriptionController::class, 'store']);
    });

    // Laboratory - Laboratorist, Admin
    Route::middleware('role:laboratorist,admin')->group(function () {
        Route::apiResource('lab-results', LabResultController::class);
        Route::get('/patients/{patient}/lab-results', [LabResultController::class, 'index']);
        Route::post('/patients/{patient}/lab-results', [LabResultController::class, 'store']);
    });

    // Visit summaries - Doctor, Admin
    Route::middleware('role:doctor,admin')->group(function () {
        Route::apiResource('visit-summaries', VisitSummaryController::class);
        Route::get('/patients/{patient}/visit-summaries', [VisitSummaryController::class, 'index']);
        Route::post('/patients/{patient}/visit-summaries', [VisitSummaryController::class, 'store']);
    });

    // Reports - Admin only
    Route::middleware('role:admin')->group(function () {
        Route::get('/reports/patient-reports', [ReportsController::class, 'getPatientReports']);
    });
});

// Public patient view (for all authenticated users)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/patients/{patient}', [PatientController::class, 'show']);
});

// Patient routes (public)
Route::apiResource('patients', PatientController::class);
Route::get('/patients/search', [PatientController::class, 'search']);

// Visit summaries routes (public)
Route::get('/patients/{patient}/visit-summaries', [VisitSummaryController::class, 'index']);
Route::post('/patients/{patient}/visit-summaries', [VisitSummaryController::class, 'store']);
Route::get('/visit-summaries/{visitSummary}', [VisitSummaryController::class, 'show']);
Route::put('/visit-summaries/{visitSummary}', [VisitSummaryController::class, 'update']);
Route::delete('/visit-summaries/{visitSummary}', [VisitSummaryController::class, 'destroy']);

// Lab results routes (public)
Route::get('/patients/{patient}/lab-results', [LabResultController::class, 'index']);
Route::post('/patients/{patient}/lab-results', [LabResultController::class, 'store']);
Route::get('/lab-results', [LabResultController::class, 'all']);
Route::get('/lab-results/{labResult}', [LabResultController::class, 'show']);
Route::put('/lab-results/{labResult}', [LabResultController::class, 'update']);
Route::delete('/lab-results/{labResult}', [LabResultController::class, 'destroy']);

// Prescription routes (public)
Route::get('/patients/{patient}/prescriptions', [PrescriptionController::class, 'index']);
Route::post('/patients/{patient}/prescriptions', [PrescriptionController::class, 'store']);
Route::get('/prescriptions/{prescription}', [PrescriptionController::class, 'show']);
Route::put('/prescriptions/{prescription}', [PrescriptionController::class, 'update']);
Route::delete('/prescriptions/{prescription}', [PrescriptionController::class, 'destroy']);
Route::get('/prescriptions', [PrescriptionController::class, 'all']);

// User management routes (public)
Route::apiResource('users', UserController::class);

// Reports routes (public)
Route::get('/reports/patient-reports', [ReportsController::class, 'getPatientReports']);
