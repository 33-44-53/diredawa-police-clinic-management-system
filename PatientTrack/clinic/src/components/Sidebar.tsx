import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useState, useEffect } from 'react';
import { fetchDashboardStatistics } from '../apiService';

function Sidebar() {
  const location = useLocation();
  const { role } = useAuth();
  const [stats, setStats] = useState({ total_patients: 0, pending_lab_tests: 0, prescriptions_today: 0, total_doctors: 0, total_laboratorists: 0, total_receptionists: 0, today_lab_tests: 0, total_lab_tests: 0, today_visits: 0 });
  const [completedLabCount, setCompletedLabCount] = useState(0);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await fetchDashboardStatistics();
        setStats(data);
      } catch (error) {
        console.error('Failed to load stats:', error);
      }
    };
    loadStats();
    
    // Real-time updates every 5 seconds
    const statsInterval = setInterval(loadStats, 5000);

    if (role === 'doctor') {
      const loadLabResults = async () => {
        try {
          const response = await fetch('http://localhost:8000/api/lab-requests', {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
          });
          const data = await response.json();
          const completed = data.filter((r: any) => r.status === 'completed').length;
          setCompletedLabCount(completed);
        } catch (error) {
          console.error('Failed to load lab results:', error);
        }
      };
      loadLabResults();
      const interval = setInterval(loadLabResults, 30000);
      return () => {
        clearInterval(interval);
        clearInterval(statsInterval);
      };
    }
    
    return () => clearInterval(statsInterval);
  }, [role]);

  const getMenuItems = () => {
    if (role === 'admin') {
      // Admin only has access to User Management and Reports
      return {
        filteredBase: [],
        filteredAdmin: [
          { path: '/app/users', label: 'User Management', icon: '👥', roles: ['admin'] },
          { path: '/app/reports', label: 'Reports', icon: '📈', roles: ['admin', 'laboratorist'] },
        ]
      };
    }

    const baseItems = [
      { path: '/app', label: 'Dashboard', icon: '📊', roles: ['admin', 'doctor', 'receptionist', 'laboratorist'] },
      { path: '/app/registration', label: 'Patient Registration', icon: '👤', roles: ['admin', 'receptionist'] },
      { path: '/app/patient/search', label: 'Patient List', icon: '📁', roles: ['admin', 'doctor'] },
      { path: '/app/lab-request', label: 'Lab Request', icon: '🧪', roles: ['doctor'] },
      { path: '/app/lab-queue', label: 'Lab Results', icon: '📋', roles: ['doctor'] },
      { path: '/app/lab-queue', label: 'Lab Requests', icon: '📋', roles: ['laboratorist'] },
      { path: '/app/laboratory', label: 'Laboratory', icon: '🔬', roles: ['admin', 'laboratorist'], state: { activeTab: 'labResults' } },
      { path: '/app/prescription', label: 'Prescriptions', icon: '💊', roles: ['admin', 'doctor'] },
    ];

    const adminItems = [
      { path: '/app/users', label: 'User Management', icon: '👥', roles: ['admin'] },
      { path: '/app/reports', label: 'Reports', icon: '📈', roles: ['admin'] },
      { path: '/app/Contact', label: 'Contact', icon: '📞', roles: ['admin'] },
    ];

    const filteredBase = baseItems.filter(item => item.roles.includes(role || ''));
    const filteredAdmin = adminItems.filter(item => item.roles.includes(role || ''));

    return { filteredBase, filteredAdmin };
  };

  const { filteredBase, filteredAdmin } = getMenuItems();

  return (
    <div className="fixed left-0 top-16 h-full w-64 bg-sky-500 shadow-lg border-r border-sky-400 overflow-y-auto">
      <div className="p-4 pb-24">
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
            Main Menu
          </h3>
          {filteredBase.map((item) => (
            <Link
              key={item.path + item.label}
              to={item.path}
              state={(item as any).state}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 cursor-pointer relative ${
                location.pathname === item.path
                  ? 'bg-sky-600 text-white border-r-4 border-white shadow-lg transform scale-105'
                  : 'text-white hover:bg-sky-600 hover:shadow-md hover:transform hover:scale-105 hover:translate-x-1'
              }`}
            >
              <span className="text-lg transition-transform duration-300 hover:scale-110">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
              {item.label === 'Lab Results' && completedLabCount > 0 && (
                <span className="absolute top-2 right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {completedLabCount}
                </span>
              )}
            </Link>
          ))}
        </div>

        {filteredAdmin.length > 0 && (
          <div className="mt-8 space-y-2">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Administration
            </h3>
            {filteredAdmin.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 cursor-pointer ${
                  location.pathname === item.path
                    ? 'bg-sky-600 text-white border-r-4 border-white shadow-lg transform scale-105'
                    : 'text-white hover:bg-sky-600 hover:shadow-md hover:transform hover:scale-105 hover:translate-x-1'
                }`}
              >
                <span className="text-lg transition-transform duration-300 group-hover:scale-110">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-lg">📋</span>
            <span className="font-semibold text-blue-900 dark:text-blue-100">Quick Stats</span>
          </div>
          {role === 'admin' ? (
            <div className="space-y-1 text-sm text-blue-700 dark:text-blue-300">
              <div>👨‍⚕️ Doctors: {stats.total_doctors}</div>
              <div>🔬 Laboratorists: {stats.total_laboratorists}</div>
              <div>📋 Receptionists: {stats.total_receptionists}</div>
            </div>
          ) : role === 'laboratorist' ? (
            <div className="space-y-1 text-sm text-blue-700 dark:text-blue-300">
              <div>🧪 Total Tests: {stats.total_lab_tests}</div>
              <div>🔬 Today's Tests: {stats.today_lab_tests}</div>
              <div>⏳ Pending Tests: {stats.pending_lab_tests}</div>
            </div>
          ) : role === 'receptionist' ? (
            <div className="space-y-1 text-sm text-blue-700 dark:text-blue-300">
              <div>📊 Total Patients: {stats.total_patients}</div>
              <div>🩺 Today's Visits: {stats.today_visits}</div>
            </div>
          ) : (
            <div className="space-y-1 text-sm text-blue-700 dark:text-blue-300">
              <div>📊 Total Patients: {stats.total_patients}</div>
              <div>🔬 Today's Lab Tests: {stats.today_lab_tests}</div>
              <div>💊 Prescriptions: {stats.prescriptions_today}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
