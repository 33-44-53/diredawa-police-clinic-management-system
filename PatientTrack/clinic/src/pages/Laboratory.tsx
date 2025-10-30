import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import LabForm from '../components/LabForm';
import { fetchPatients } from '../apiService';
import { Patient } from '../types';

function Laboratory() {
  const location = useLocation();
  const initialTab = (location.state as any)?.activeTab || 'patients';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [labResults, setLabResults] = useState<any[]>([]);
  const [selectedLabResult, setSelectedLabResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [patientSearchQuery, setPatientSearchQuery] = useState('');
  const [labResultSearchQuery, setLabResultSearchQuery] = useState('');
  const [currentLabRequestId, setCurrentLabRequestId] = useState<number | undefined>(undefined);

  const labRequest = (location.state as any)?.labRequest;

  useEffect(() => {
    loadPatients();
    loadLabResults();
  }, []);

  useEffect(() => {
    if (labRequest && patients.length > 0) {
      const patient = patients.find(p => p.id === labRequest.patient_id);
      if (patient) {
        setSelectedPatient(patient);
        setCurrentLabRequestId(labRequest.id);
      }
    }
  }, [labRequest, patients]);

  const loadPatients = async () => {
    try {
      const data = await fetchPatients();
      setPatients(data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLabResults = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/lab-results');
      if (!response.ok) throw new Error('Failed to fetch lab results');
      const data = await response.json();
      setLabResults(data);
    } catch (error) {
      console.error('Error fetching lab results:', error);
    }
  };

  const handleStartTest = (patient: Patient) => {
    setSelectedPatient(patient);
  };

  const handleViewLabResult = (result: any) => {
    setSelectedLabResult(result);
  };

  const handleBackToList = () => {
    setSelectedLabResult(null);
  };

  const handleEditLabResult = (result: any) => {
    // For now, we'll just show an alert since edit functionality would require a more complex form
    alert(`Edit functionality for lab result ${result.lab_id} would be implemented here. This would open an edit form similar to LabForm.`);
  };

  const handleDeleteLabResult = async (id: number) => {
    if (confirm('Are you sure you want to delete this lab result? This action cannot be undone.')) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/lab-results/${id}`, {
          method: 'DELETE',
        });
        
        if (response.ok) {
          alert('Lab result deleted successfully!');
          loadLabResults(); // Reload the list
        } else {
          throw new Error('Failed to delete lab result');
        }
      } catch (error) {
        console.error('Error deleting lab result:', error);
        alert('Failed to delete lab result. Please try again.');
      }
    }
  };

  const filteredPatients = patients.filter(patient =>
    (patient.name || '').toLowerCase().includes(patientSearchQuery.toLowerCase()) ||
    (patient.medicalRecordNo || '').toLowerCase().includes(patientSearchQuery.toLowerCase())
  );

  const filteredLabResults = labResults.filter(result => {
    const patientName = (result.patient?.name || '').toLowerCase();
    const labId = (result.lab_id || '').toLowerCase();
    const query = labResultSearchQuery.toLowerCase();
    
    return patientName.includes(query) ||
           labId.includes(query);
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Laboratory</h1>
          <p className="text-gray-600 mt-1">Manage laboratory tests and results</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <span>🔬</span>
          <span>Lab Technician Dashboard</span>
        </div>
      </div>

      {!selectedPatient ? (
        <>
          {/* Tab Navigation */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6">
                <button
                  onClick={() => setActiveTab('patients')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'patients'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  📋 Lab Test
                </button>
                <button
                  onClick={() => setActiveTab('labResults')}
                  data-tab="labResults"
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'labResults'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  🧪 Lab Test History ({labResults.length})
                </button>

              </nav>
            </div>

            <div className="p-6">
              {activeTab === 'patients' && (
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-gray-900">Select Patient for Testing</h2>
                  
                  {/* Search Input */}
                  <input
                    type="text"
                    placeholder="Search patients by name or MRN..."
                    value={patientSearchQuery}
                    onChange={(e) => setPatientSearchQuery(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />

                  {loading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                      <p className="text-gray-600 mt-2">Loading patients...</p>
                    </div>
                  ) : filteredPatients.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <span className="text-4xl mb-4 block">🔍</span>
                      <p>No patients found</p>
                      <p className="text-sm">Try a different search term or register new patients</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredPatients.map((patient) => (
                        <div key={patient.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-center space-x-3 mb-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 text-lg">👤</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-lg font-medium text-gray-900 truncate">{patient.name}</h3>
                              <p className="text-sm text-gray-600">MRN: {patient.medicalRecordNo}</p>
                            </div>
                          </div>
                          
                          <div className="space-y-2 text-sm text-gray-600">
                            {patient.phoneNumber && (
                              <div className="flex items-center">
                                <span className="w-5">📞</span>
                                <span>{patient.phoneNumber}</span>
                              </div>
                            )}
                            {patient.age && (
                              <div className="flex items-center">
                                <span className="w-5">🎂</span>
                                <span>Age: {patient.age}</span>
                              </div>
                            )}
                            {patient.sex && (
                              <div className="flex items-center">
                                <span className="w-5">⚥</span>
                                <span>{patient.sex}</span>
                              </div>
                            )}
                          </div>

                          <button
                            onClick={() => handleStartTest(patient)}
                            className="w-full mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
                          >
                            <span className="mr-2">🔬</span>
                            Start Lab Test
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'labResults' && (
                <div>
                  {selectedLabResult ? (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold text-gray-900">Lab Result Details</h2>
                        <button
                          onClick={handleBackToList}
                          className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                        >
                          ← Back to List
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <h4 className="font-semibold text-gray-700 mb-3">Patient Information</h4>
                          <div className="space-y-2">
                            <div className="flex">
                              <span className="w-32 font-medium text-gray-600">Name:</span>
                              <span className="text-gray-800">{selectedLabResult.patient?.name}</span>
                            </div>
                            <div className="flex">
                              <span className="w-32 font-medium text-gray-600">Age:</span>
                              <span className="text-gray-800">{selectedLabResult.patient?.age} years</span>
                            </div>
                            <div className="flex">
                              <span className="w-32 font-medium text-gray-600">Sex:</span>
                              <span className="text-gray-800">{selectedLabResult.patient?.sex}</span>
                            </div>
                            <div className="flex">
                              <span className="w-32 font-medium text-gray-600">MRN:</span>
                              <span className="text-gray-800">{selectedLabResult.patient?.medicalRecordNo}</span>
                            </div>
                          </div>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <h4 className="font-semibold text-gray-700 mb-3">Specimen Information</h4>
                          <div className="space-y-2">
                            <div className="flex">
                              <span className="w-40 font-medium text-gray-600">Lab ID:</span>
                              <span className="text-gray-800">{selectedLabResult.lab_id}</span>
                            </div>
                            <div className="flex">
                              <span className="w-40 font-medium text-gray-600">Specimen Type:</span>
                              <span className="text-gray-800">{selectedLabResult.specimen_type}</span>
                            </div>
                            <div className="flex">
                              <span className="w-40 font-medium text-gray-600">Collection Date/Time:</span>
                              <span className="text-gray-800">{selectedLabResult.collection_date_time}</span>
                            </div>
                            <div className="flex">
                              <span className="w-40 font-medium text-gray-600">Requested By:</span>
                              <span className="text-gray-800">{selectedLabResult.requested_by}</span>
                            </div>
                            <div className="flex">
                              <span className="w-40 font-medium text-gray-600">Department:</span>
                              <span className="text-gray-800">{selectedLabResult.department}</span>
                            </div>
                            <div className="flex">
                              <span className="w-40 font-medium text-gray-600">Received in Lab:</span>
                              <span className="text-gray-800">{selectedLabResult.received_in_lab}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <h4 className="font-semibold text-gray-700 mb-3">Clinical History</h4>
                        <p className="text-gray-600">{selectedLabResult.clinical_history}</p>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <h4 className="font-semibold text-gray-700 mb-3">Test Results</h4>
                        {selectedLabResult.tests && selectedLabResult.tests.length > 0 ? (
                          <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-100">
                                <tr>
                                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Test Name
                                  </th>
                                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Result
                                  </th>
                                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Reference Range
                                  </th>
                                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {selectedLabResult.tests.map((test: any) => (
                                  <tr key={test.id || test.name}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                      {test.name}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                      {test.result} {test.measurement}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                      {test.referenceRange}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        test.status === 'normal' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                      }`}>
                                        {test.status}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <p className="text-gray-600">No test results available.</p>
                        )}
                      </div>

                      {selectedLabResult.general_comments && (
                        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                          <h4 className="font-semibold text-yellow-700 mb-2">General Comments</h4>
                          <p className="text-yellow-600">{selectedLabResult.general_comments}</p>
                        </div>
                      )}

                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <h4 className="font-semibold text-gray-700 mb-3">Lab Personnel</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <span className="font-medium text-gray-600">Test Done By:</span>
                            <span className="text-gray-800 ml-2">{selectedLabResult.test_done_by || 'Not specified'}</span>
                          </div>
                          <div>
                            <span className="font-medium text-gray-600">Result Reviewed By:</span>
                            <span className="text-gray-800 ml-2">{selectedLabResult.result_reviewed_by || 'Not specified'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-xl font-semibold text-gray-900 mb-4">Lab Test History</h2>
                      {activeTab === 'labResults' && !selectedLabResult && (
                        <input
                          type="text"
                          placeholder="Search lab results by patient name or lab ID..."
                          value={labResultSearchQuery}
                          onChange={(e) => setLabResultSearchQuery(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
                        />
                      )}

                      {filteredLabResults.length === 0 ? (
                        <p className="text-gray-600">No lab test results found.</p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                            <thead>
                              <tr className="border-b border-gray-200">
                                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Patient</th>
                                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Lab ID</th>
                                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Specimen Type</th>
                                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Collection Date & Time</th>
                                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredLabResults.map((result) => (
                                <tr key={result.id} className="border-b border-gray-100 hover:bg-gray-50">
                                  <td className="px-4 py-2 text-sm text-gray-900">{result.patient?.name}</td>
                                  <td className="px-4 py-2 text-sm text-gray-900">{result.lab_id}</td>
                                  <td className="px-4 py-2 text-sm text-gray-900">{result.specimen_type}</td>
                                  <td className="px-4 py-2 text-sm text-gray-900">{result.collection_date_time}</td>
                                  <td className="px-4 py-2 text-sm">
                                    <button
                                      onClick={() => handleViewLabResult(result)}
                                      className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition-colors"
                                    >
                                      View Details
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}


            </div>
          </div>
        </>
      ) : (
        <LabForm 
          patient={selectedPatient} 
          onBack={() => {
            setSelectedPatient(null);
            setCurrentLabRequestId(undefined);
          }}
          onSave={() => {
            setSelectedPatient(null);
            setCurrentLabRequestId(undefined);
            loadLabResults();
          }}
          labRequestId={currentLabRequestId}
          requestedTests={labRequest?.test_type}
          requestedSpecimen={labRequest?.specimen_type}
          requestingDoctor={labRequest?.doctor?.name}
        />
      )}
    </div>
  );
}

export default Laboratory;
