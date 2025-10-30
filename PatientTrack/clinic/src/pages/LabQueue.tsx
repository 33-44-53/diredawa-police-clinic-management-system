import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface LabRequest {
  id: number;
  patient_id: number;
  doctor_id: number;
  test_type: string;
  specimen_type: string;
  status: string;
  priority: string;
  results: any;
  patient: { name: string; medicalRecordNo: string };
  doctor: { name: string };
  created_at: string;
}

const LabQueue: React.FC = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<LabRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<LabRequest | null>(null);
  const [results, setResults] = useState('');
  const [loading, setLoading] = useState(false);
  const userRole = (() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr).role;
      } catch {
        return null;
      }
    }
    return null;
  })();

  useEffect(() => {
    loadRequests();
    const interval = setInterval(loadRequests, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadRequests = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/lab-requests', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setRequests(data);
    } catch (error) {
      console.error('Error loading lab requests:', error);
    }
  };

  const handleUpdateStatus = async (requestId: number, status: string, resultsData?: any) => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/api/lab-requests/${requestId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          status,
          results: resultsData || null
        })
      });

      if (!response.ok) throw new Error('Failed to update status');

      alert('Status updated successfully!');
      loadRequests();
      setSelectedRequest(null);
      setResults('');
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  const currentUserId = (() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr).id;
      } catch {
        return null;
      }
    }
    return null;
  })();

  const pendingRequests = requests.filter(r => r.status === 'pending' || r.status === 'in_progress');
  const completedRequests = requests.filter(r => r.status === 'completed' && r.doctor_id === currentUserId);
  const sortedRequests = userRole === 'doctor' ? completedRequests : [...requests].sort((a, b) => {
    if (a.priority === 'urgent' && b.priority !== 'urgent') return -1;
    if (a.priority !== 'urgent' && b.priority === 'urgent') return 1;
    return 0;
  });
  const displayRequests = sortedRequests;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        {userRole === 'doctor' ? 'Lab Results' : 'Lab Request Queue'}
      </h1>
      


      <div className="grid grid-cols-1 gap-4">
        {displayRequests.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
            <p>{userRole === 'doctor' ? 'No lab results found' : 'No pending lab requests found'}</p>
          </div>
        ) : (
          displayRequests.map(request => (
          <div key={request.id} className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold">{request.patient.name}</h3>
                <p className="text-sm text-gray-600">MRN: {request.patient.medicalRecordNo}</p>
                <p className="text-sm text-gray-600">Requested by: Dr. {request.doctor.name}</p>
              </div>
              <div className="flex flex-col gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  request.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {request.status}
                </span>
                {request.priority === 'urgent' && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                    🚨 URGENT
                  </span>
                )}
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm"><strong>Test Type:</strong> {request.test_type}</p>
              <p className="text-sm"><strong>Specimen:</strong> {request.specimen_type}</p>
              <p className="text-sm text-gray-500">Requested: {new Date(request.created_at).toLocaleString()}</p>
            </div>

            {userRole === 'laboratorist' && (
              <>
                {request.status === 'pending' && (
                  <button
                    onClick={async () => {
                      await handleUpdateStatus(request.id, 'in_progress');
                      navigate('/app/laboratory', { state: { labRequest: request } });
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 mr-2 mt-2"
                  >
                    Conduct Test
                  </button>
                )}
                
                {request.status === 'in_progress' && (
                  <button
                    onClick={() => {
                      navigate('/app/laboratory', { state: { labRequest: request } });
                    }}
                    className="bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 mr-2 mt-2"
                  >
                    Continue Test
                  </button>
                )}
                
                {request.status === 'completed' && (
                  <button
                    onClick={() => navigate(`/app/patient/${request.patient_id}`, { state: { activeTab: 'lab' } })}
                    className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 mt-2"
                  >
                    View Results
                  </button>
                )}
              </>
            )}





            {request.status === 'completed' && userRole === 'doctor' && (
              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/app/patient/${request.patient_id}`, { state: { activeTab: 'lab' } })}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  View Lab Results
                </button>
                <button
                  onClick={async () => {
                    try {
                      await fetch(`http://localhost:8000/api/lab-requests/${request.id}/mark-viewed`, {
                        method: 'POST',
                        headers: {
                          'Authorization': `Bearer ${localStorage.getItem('token')}`
                        }
                      });
                      alert('Marked as seen');
                      loadRequests();
                    } catch (error) {
                      console.error('Error marking as viewed:', error);
                      alert('Failed to mark as seen');
                    }
                  }}
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                >
                  Mark as Seen
                </button>
              </div>
            )}
          </div>
          ))
        )}
      </div>

      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Submit Test Results</h2>
            <p className="mb-4">Patient: {selectedRequest.patient.name}</p>
            <p className="mb-4">Test: {selectedRequest.test_type}</p>
            
            <textarea
              value={results}
              onChange={(e) => setResults(e.target.value)}
              placeholder="Enter test results..."
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4"
            />

            <div className="flex space-x-2">
              <button
                onClick={() => handleUpdateStatus(selectedRequest.id, 'completed', { result: results })}
                disabled={!results || loading}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400"
              >
                Submit
              </button>
              <button
                onClick={() => {
                  setSelectedRequest(null);
                  setResults('');
                }}
                className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LabQueue;
