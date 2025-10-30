import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  fetchDashboardStatistics,
  fetchRecentPatients,
  fetchChartData
} from '../apiService';

interface StatItem {
  title: string;
  value: string;
  icon: string;
  color: string;
  change: string;
}

interface RecentPatient {
  id: number;
  name: string;
  time: string;
  status: string;
  type: string;
}

interface ChartDataItem {
  period: string;
  patient_visits: number;
  lab_tests: number;
  prescriptions: number;
  users_created?: number;
  doctors_created?: number;
  receptionists_created?: number;
  laboratorists_created?: number;
  admins_created?: number;
}

function Dashboard() {
  const { role } = useAuth();
  const [stats, setStats] = useState<StatItem[]>([]);
  const [recentPatients, setRecentPatients] = useState<RecentPatient[]>([]);
  const [chartData, setChartData] = useState<ChartDataItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (role === 'admin') {
      setStats([
        { title: 'Total Users', value: '0', icon: '👥', color: 'bg-blue-500', change: '' },
        { title: 'Doctors', value: '0', icon: '👨‍⚕️', color: 'bg-green-500', change: '' },
        { title: 'Receptionists', value: '0', icon: '📋', color: 'bg-purple-500', change: '' },
        { title: 'Laboratorists', value: '0', icon: '🔬', color: 'bg-yellow-500', change: '' },
        { title: 'Admins', value: '0', icon: '👑', color: 'bg-red-500', change: '' },
      ]);
    } else if (role === 'doctor') {
      setStats([
        { title: 'Total Patients', value: '0', icon: '🏥', color: 'bg-blue-500', change: '' },
        { title: 'Today\'s Patients', value: '0', icon: '👥', color: 'bg-green-500', change: '' },
        { title: 'Today\'s Lab Tests', value: '0', icon: '🔬', color: 'bg-yellow-500', change: '' },
        { title: 'Today\'s Prescriptions', value: '0', icon: '💊', color: 'bg-purple-500', change: '' },
      ]);
    } else if (role === 'receptionist') {
      setStats([
        { title: 'Patient Records', value: '0', icon: '📁', color: 'bg-gray-500', change: '' },
        { title: 'Today\'s Visits', value: '0', icon: '🩺', color: 'bg-green-500', change: '' },
      ]);
    } else if (role === 'laboratorist') {
      setStats([
        { title: 'Total Tests', value: '0', icon: '🧪', color: 'bg-blue-500', change: '' },
        { title: 'Today\'s Tests', value: '0', icon: '🔬', color: 'bg-green-500', change: '' },
        { title: 'Pending Tests', value: '0', icon: '⏳', color: 'bg-yellow-500', change: '' },
      ]);
    }
  }, [role]);

  useEffect(() => {
    async function loadDashboardData(showLoading = true) {
      if (showLoading) setLoading(true);
      setError(null);
      try {
        const statsData = await fetchDashboardStatistics();
        let roleStats: StatItem[] = [];

        if (role === 'admin') {
          roleStats = [
            { title: 'Total Users', value: statsData.total_users?.toString() || '0', icon: '👥', color: 'bg-blue-500', change: '' },
            { title: 'Doctors', value: statsData.total_doctors?.toString() || '0', icon: '👨‍⚕️', color: 'bg-green-500', change: '' },
            { title: 'Receptionists', value: statsData.total_receptionists?.toString() || '0', icon: '📋', color: 'bg-purple-500', change: '' },
            { title: 'Laboratorists', value: statsData.total_laboratorists?.toString() || '0', icon: '🔬', color: 'bg-yellow-500', change: '' },
            { title: 'Admins', value: statsData.total_admins?.toString() || '0', icon: '👑', color: 'bg-red-500', change: '' },
          ];
        } else if (role === 'doctor') {
          roleStats = [
            { title: 'Total Patients', value: statsData.total_patients.toString(), icon: '🏥', color: 'bg-blue-500', change: '' },
            { title: 'Today\'s Patients', value: statsData.today_visits.toString(), icon: '👥', color: 'bg-green-500', change: '' },
            { title: 'Today\'s Lab Tests', value: statsData.today_lab_tests?.toString() || '0', icon: '🔬', color: 'bg-yellow-500', change: '' },
            { title: 'Today\'s Prescriptions', value: statsData.prescriptions_today.toString(), icon: '💊', color: 'bg-purple-500', change: '' },
          ];
        } else if (role === 'receptionist') {
          roleStats = [
            { title: 'Patient Records', value: statsData.total_patients.toString(), icon: '📁', color: 'bg-gray-500', change: '' },
            { title: 'Today\'s Visits', value: statsData.today_visits.toString(), icon: '🩺', color: 'bg-green-500', change: '' },
          ];
        } else if (role === 'laboratorist') {
          roleStats = [
            { title: 'Total Tests', value: statsData.total_lab_tests?.toString() || '0', icon: '🧪', color: 'bg-blue-500', change: '' },
            { title: 'Today\'s Tests', value: statsData.today_lab_tests?.toString() || '0', icon: '🔬', color: 'bg-green-500', change: '' },
            { title: 'Pending Tests', value: statsData.pending_lab_tests.toString(), icon: '⏳', color: 'bg-yellow-500', change: '' },
          ];
        }

        setStats(roleStats);

        let recentData = [];
        if (role === 'admin') {
          recentData = [];
        } else if (role === 'receptionist') {
          recentData = await fetchRecentPatients(4);
        } else if (role === 'doctor') {
          recentData = await fetchRecentPatients(4).then(data => data.filter(p => p.type === 'visit' || p.type === 'prescription'));
        } else if (role === 'laboratorist') {
          recentData = await fetchRecentPatients(4).then(data => data.filter(p => p.type === 'lab'));
        }
        setRecentPatients(recentData);

        const chartDataResponse = await fetchChartData('monthly', 3);
        setChartData(chartDataResponse);

      } catch (err) {
        if (showLoading) setError('Failed to load dashboard data');
      } finally {
        if (showLoading) setLoading(false);
      }
    }
    if (role) {
      loadDashboardData(true);
      
      const interval = setInterval(() => {
        loadDashboardData(false);
      }, 5000);
      
      return () => clearInterval(interval);
    }
  }, [role]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {role === 'admin' ? 'Admin Dashboard' : 
             role === 'doctor' ? 'Doctor Dashboard' : 
             role === 'receptionist' ? 'Reception Dashboard' : 
             role === 'laboratorist' ? 'Lab Dashboard' : 'Dashboard'}
          </h1>
          <p className="text-gray-600 mt-1">
            Welcome to Diredawa Police Clinic Management System - {role ? role.charAt(0).toUpperCase() + role.slice(1) : 'User'} View
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <span>📅</span>
          <span>{new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}</span>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-red-400">⚠️</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error loading dashboard data</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <span className="text-2xl">{stat.icon}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                {role === 'admin' ? '👥 User Statistics' :
                 role === 'receptionist' ? '📋 Recent Registrations' :
                 role === 'doctor' ? '📋 Recent Patient Visits' :
                 role === 'laboratorist' ? '📋 Pending Lab Requests' :
                 '📋 Recent Activity'}
              </h2>
              {role === 'admin' ? (
                <div>
                  {chartData.length > 0 ? (
                    <div>
                      <div className="flex justify-center gap-4 mb-2 text-xs">
                        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-green-500 rounded"></div>Doctors</div>
                        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-purple-500 rounded"></div>Receptionists</div>
                        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-yellow-500 rounded"></div>Laboratorists</div>
                        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-red-500 rounded"></div>Admins</div>
                      </div>
                      <svg width="100%" height="200" className="mb-4">
                        {chartData.map((data, index) => {
                          const barWidth = 80 / chartData.length;
                          const x = 10 + (index * (90 / chartData.length));
                          const maxUsers = Math.max(...chartData.map(d => (d.doctors_created || 0) + (d.receptionists_created || 0) + (d.laboratorists_created || 0) + (d.admins_created || 0)), 10);
                          
                          const doctors = data.doctors_created || 0;
                          const receptionists = data.receptionists_created || 0;
                          const laboratorists = data.laboratorists_created || 0;
                          const admins = data.admins_created || 0;
                          const total = doctors + receptionists + laboratorists + admins;
                          
                          const doctorsHeight = (doctors / maxUsers) * 140;
                          const receptionistsHeight = (receptionists / maxUsers) * 140;
                          const laboratoristsHeight = (laboratorists / maxUsers) * 140;
                          const adminsHeight = (admins / maxUsers) * 140;
                          
                          const doctorsY = 160 - doctorsHeight;
                          const receptionistsY = doctorsY - receptionistsHeight;
                          const laboratoristsY = receptionistsY - laboratoristsHeight;
                          const adminsY = laboratoristsY - adminsHeight;
                          
                          return (
                            <g key={index}>
                              <rect x={`${x}%`} y={doctorsY} width={`${barWidth}%`} height={doctorsHeight} fill="#10b981" rx="2" />
                              <rect x={`${x}%`} y={receptionistsY} width={`${barWidth}%`} height={receptionistsHeight} fill="#a855f7" rx="2" />
                              <rect x={`${x}%`} y={laboratoristsY} width={`${barWidth}%`} height={laboratoristsHeight} fill="#eab308" rx="2" />
                              <rect x={`${x}%`} y={adminsY} width={`${barWidth}%`} height={adminsHeight} fill="#ef4444" rx="2" />
                              <text x={`${x + barWidth / 2}%`} y="180" textAnchor="middle" fontSize="11" fill="#6b7280">{data.period}</text>
                              <text x={`${x + barWidth / 2}%`} y={adminsY - 5} textAnchor="middle" fontSize="12" fill="#374151" fontWeight="bold">{total}</text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <span className="text-4xl mb-2 block">👥</span>
                      <p>No user data available</p>
                    </div>
                  )}
                </div>
              ) : recentPatients.length > 0 ? (
                <div className="space-y-4">
                  {recentPatients.map((patient) => (
                    <div key={patient.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-semibold">{patient.id}</span>
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{patient.name}</h3>
                          <p className="text-sm text-gray-500">{patient.type} • {patient.time}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          patient.status === 'Completed' ? 'bg-green-100 text-green-800' :
                          patient.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {patient.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <span className="text-4xl mb-2 block">📋</span>
                  <p>No recent {role === 'receptionist' ? 'registrations' : role === 'doctor' ? 'visits' : role === 'laboratorist' ? 'lab requests' : 'activity'} found</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">⚡ Quick Actions</h2>
              <div className="space-y-3">
                {role === 'admin' && (
                  <>
                    <Link to="/app/users" className="flex items-center space-x-3 p-3 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors">
                      <span className="text-xl">👥</span>
                      <span className="font-medium text-indigo-900">Manage Users</span>
                    </Link>
                    <Link to="/app/reports" className="flex items-center space-x-3 p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors">
                      <span className="text-xl">📈</span>
                      <span className="font-medium text-purple-900">Generate Reports</span>
                    </Link>
                  </>
                )}
                {role === 'doctor' && (
                  <>
                    <Link to="/app/prescription" className="flex items-center space-x-3 p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors">
                      <span className="text-xl">💊</span>
                      <span className="font-medium text-purple-900">Write Prescription</span>
                    </Link>
                    <Link to="/app/patient/search" className="flex items-center space-x-3 p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                      <span className="text-xl">📁</span>
                      <span className="font-medium text-blue-900">View Patient Records</span>
                    </Link>
                  </>
                )}
                {role === 'receptionist' && (
                  <>
                    <Link to="/app/registration" className="flex items-center space-x-3 p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                      <span className="text-xl">👤</span>
                      <span className="font-medium text-blue-900">Register New Patient</span>
                    </Link>
                  </>
                )}
                {role === 'laboratorist' && (
                  <Link to="/app/laboratory" className="flex items-center space-x-3 p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                    <span className="text-xl">🔬</span>
                    <span className="font-medium text-green-900">Process Lab Tests</span>
                  </Link>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                📈 {role === 'admin' ? 'Statistics Graph' : 
                    role === 'doctor' ? 'Patient Analytics' : 
                    role === 'receptionist' ? 'Registration Analytics' : 
                    role === 'laboratorist' ? 'Lab Analytics' : 'Analytics'}
              </h2>
              {!loading && !error && chartData.length > 0 ? (
                <div className="space-y-4">
                  {role === 'admin' ? (
                    <div className="space-y-3">
                      <div className="text-sm font-medium text-gray-700 mb-2">User Growth (Last 3 Months)</div>
                      {chartData.map((data, index) => (
                        <div key={index}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">{data.period}</span>
                            <span className="font-medium">{data.users_created || 0} users</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full" style={{ width: `${Math.min(((data.users_created || 0) / 10) * 100, 100)}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : role === 'laboratorist' ? (
                    <div className="space-y-3">
                      <div className="text-sm font-medium text-gray-700 mb-2">Lab Tests (Last 3 Months)</div>
                      {chartData.slice(0, 3).map((data, index) => (
                        <div key={index}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">{data.period}</span>
                            <span className="font-medium">{data.lab_tests} tests</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div className="bg-blue-500 h-3 rounded-full" style={{ width: `${Math.min((data.lab_tests / 50) * 100, 100)}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : role === 'doctor' ? (
                    <div className="space-y-3">
                      <div className="text-sm font-medium text-gray-700 mb-2">Patient Visits (Last 3 Months)</div>
                      {chartData.slice(0, 3).map((data, index) => (
                        <div key={index}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">{data.period}</span>
                            <span className="font-medium">{data.patient_visits} visits</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div className="bg-blue-500 h-3 rounded-full" style={{ width: `${Math.min((data.patient_visits / 50) * 100, 100)}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    chartData.slice(0, 3).map((data, index) => (
                      <div key={index}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{data.period}</span>
                          <span className="font-medium">{data.patient_visits}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${Math.min((data.patient_visits / 1000) * 100, 100)}%` }}></div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : !loading && !error && chartData.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <span className="text-4xl mb-2 block">📊</span>
                  <p>No analytics data available</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
