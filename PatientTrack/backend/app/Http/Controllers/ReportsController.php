<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ReportsController extends Controller
{
    /**
     * Get patient reports by gender and month
     */
    public function getPatientReports(Request $request): JsonResponse
    {
        $year = $request->query('year', now()->year);

        // Get monthly patient data grouped by gender
        $monthlyData = [];

        for ($month = 1; $month <= 12; $month++) {
            $monthName = date('F', mktime(0, 0, 0, $month, 1));

            // Count male patients registered in this month
            $maleCount = Patient::where('gender', 'male')
                ->whereYear('created_at', $year)
                ->whereMonth('created_at', $month)
                ->count();

            // Count female patients registered in this month
            $femaleCount = Patient::where('gender', 'female')
                ->whereYear('created_at', $year)
                ->whereMonth('created_at', $month)
                ->count();
            
            // Count all patients for this month
            $totalCount = Patient::whereYear('created_at', $year)
                ->whereMonth('created_at', $month)
                ->count();

            $monthlyData[] = [
                'month' => $monthName,
                'year' => $year,
                'male' => $maleCount,
                'female' => $femaleCount,
                'total' => $totalCount,
            ];
        }

        return response()->json($monthlyData);
    }
}
