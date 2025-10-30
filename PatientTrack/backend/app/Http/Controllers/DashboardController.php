<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use App\Models\VisitSummary;
use App\Models\LabResult;
use App\Models\Prescription;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * Get dashboard statistics
     */
    public function getStatistics(Request $request): JsonResponse
    {
        $totalPatients = Patient::count();
        $todayVisits = VisitSummary::whereDate('created_at', today())->count();
        $pendingLabTests = DB::table('lab_requests')->whereIn('status', ['pending', 'in_progress'])->count();
        $todayLabTests = LabResult::whereDate('created_at', today())->count();
        $totalLabTests = LabResult::count();
        $prescriptionsToday = Prescription::whereDate('created_at', today())->count();
        
        // User statistics for admin
        $totalUsers = User::count();
        $totalDoctors = User::where('role', 'doctor')->count();
        $totalLaboratorists = User::where('role', 'laboratorist')->count();
        $totalReceptionists = User::where('role', 'receptionist')->count();
        $totalAdmins = User::where('role', 'admin')->count();

        return response()->json([
            'total_patients' => $totalPatients,
            'today_visits' => $todayVisits,
            'pending_lab_tests' => $pendingLabTests,
            'today_lab_tests' => $todayLabTests,
            'total_lab_tests' => $totalLabTests,
            'prescriptions_today' => $prescriptionsToday,
            'total_users' => $totalUsers,
            'total_doctors' => $totalDoctors,
            'total_laboratorists' => $totalLaboratorists,
            'total_receptionists' => $totalReceptionists,
            'total_admins' => $totalAdmins,
        ]);
    }

    /**
     * Get monthly analytics data
     */
    public function getMonthlyAnalytics(Request $request): JsonResponse
    {
        $year = $request->query('year', now()->year);
        $month = $request->query('month', now()->month);

        $patientVisits = VisitSummary::whereYear('created_at', $year)
            ->whereMonth('created_at', $month)
            ->count();

        $labTests = LabResult::whereYear('created_at', $year)
            ->whereMonth('created_at', $month)
            ->count();

        $prescriptions = Prescription::whereYear('created_at', $year)
            ->whereMonth('created_at', $month)
            ->count();

        return response()->json([
            'patient_visits' => $patientVisits,
            'lab_tests' => $labTests,
            'prescriptions' => $prescriptions,
        ]);
    }

    /**
     * Get recent patients for dashboard
     */
    public function getRecentPatients(Request $request): JsonResponse
    {
        $limit = $request->query('limit', 4);

        $recentPatients = Patient::with(['visitSummaries' => function($query) {
            $query->latest('created_at')->first();
        }])
        ->orderBy('created_at', 'desc')
        ->limit($limit)
        ->get()
        ->map(function($patient) {
            $latestVisit = $patient->visitSummaries->first();
            return [
                'id' => $patient->id,
                'name' => $patient->name,
                'time' => $latestVisit ? $latestVisit->created_at->format('h:i A') : 'N/A',
                'status' => $latestVisit ? 'Completed' : 'New',
                'type' => $latestVisit ? 'Consultation' : 'Registration',
            ];
        });

        return response()->json($recentPatients);
    }

    /**
     * Get chart data for dashboard
     */
    public function getChartData(Request $request): JsonResponse
    {
        $period = $request->query('period', 'monthly');
        $months = $request->query('months', 6);

        $data = [];

        if ($period === 'monthly') {
            for ($i = $months - 1; $i >= 0; $i--) {
                $date = now()->subMonths($i);
                $monthName = $date->format('M Y');

                $patientVisits = VisitSummary::whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->count();

                $labTests = LabResult::whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->count();

                $prescriptions = Prescription::whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->count();
                
                $usersCreated = User::whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->count();
                
                $doctorsCreated = User::where('role', 'doctor')
                    ->whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->count();
                
                $receptionistsCreated = User::where('role', 'receptionist')
                    ->whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->count();
                
                $laboratoristsCreated = User::where('role', 'laboratorist')
                    ->whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->count();
                
                $adminsCreated = User::where('role', 'admin')
                    ->whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->count();

                $data[] = [
                    'period' => $monthName,
                    'patient_visits' => $patientVisits,
                    'lab_tests' => $labTests,
                    'prescriptions' => $prescriptions,
                    'users_created' => $usersCreated,
                    'doctors_created' => $doctorsCreated,
                    'receptionists_created' => $receptionistsCreated,
                    'laboratorists_created' => $laboratoristsCreated,
                    'admins_created' => $adminsCreated,
                ];
            }
        }

        return response()->json($data);
    }

    /**
     * Export dashboard data
     */
    public function exportData(Request $request): JsonResponse
    {
        $type = $request->query('type', 'statistics'); // statistics, patients, visits, etc.
        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');

        // This would typically generate a CSV or PDF file
        // For now, return JSON data that can be used for export
        $data = [];

        switch ($type) {
            case 'statistics':
                $data = $this->getStatistics($request)->getData();
                break;
            case 'patients':
                $data = Patient::when($startDate, function($query) use ($startDate) {
                    return $query->whereDate('created_at', '>=', $startDate);
                })->when($endDate, function($query) use ($endDate) {
                    return $query->whereDate('created_at', '<=', $endDate);
                })->get();
                break;
            case 'visits':
                $data = VisitSummary::with('patient')->when($startDate, function($query) use ($startDate) {
                    return $query->whereDate('created_at', '>=', $startDate);
                })->when($endDate, function($query) use ($endDate) {
                    return $query->whereDate('created_at', '<=', $endDate);
                })->get();
                break;
        }

        return response()->json([
            'export_type' => $type,
            'data' => $data,
            'generated_at' => now()->toISOString(),
        ]);
    }
}
