<?php

use App\Http\Controllers\ReportsController;
use Illuminate\Support\Facades\Route;

// Reports routes
Route::get('/reports/patient-reports', [ReportsController::class, 'getPatientReports']);
