import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { fetchPatient, fetchVisitSummaries, fetchLabResults, createVisitSummary, createLabResult } from '../apiService';
import { Patient } from '../types';

// Define TypeScript interfaces for visit summaries and lab data
interface VisitSummary {
  id: string;
  patient_id: string;
  date: string;
  serial_number: string;
  diagnosis: string;
  description: string;
  created_at: string;
  updated_at: string;
}

interface LabResult {
  id: string;
  patient_id: string;
  lab_id: string;
  specimen_type: string;
  collection_date_time: string;
  requested_by: string;
  department: string;
  received_in_lab: string;
  clinical_history: string;
  tests: any[];
  created_at: string;
  updated_at: string;
}

interface LabTest {
  id: string;
  name: string;
  measurement: string;
  result: string;
  referenceRange: string;
  status: 'normal' | 'abnormal';
}

const PatientFolderSystem: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const initialTab = (location.state as any)?.activeTab || 'cover';
  const [patient, setPatient] = useState<Patient | null>(null);
  const [visitSummaries, setVisitSummaries] = useState<VisitSummary[]>([]);
  const [labResults, setLabResults] = useState<LabResult[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const getPatientData = async () => {
      if (!id) {
        setError('Patient ID is required');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const [patientData, visitSummariesData, labResultsData, prescriptionsData] = await Promise.all([
          fetchPatient(id),
          fetchVisitSummaries(id),
          fetchLabResults(id),
          fetch(`http://localhost:8000/api/patients/${id}/prescriptions`).then(res => res.json())
        ]);
        
        setPatient(patientData);
        setVisitSummaries(visitSummariesData);
        setLabResults(labResultsData);
        setPrescriptions(prescriptionsData);
        setError(null);
      } catch (error) {
        console.error('Error fetching patient data:', error);
        setError('Failed to fetch patient data. Please check if the backend server is running.');
      } finally {
        setLoading(false);
      }
    };

    getPatientData();
  }, [id]);

  // State for adding new visit summary
  const [newVisit, setNewVisit] = useState({
    date: '',
    serial_number: '',
    diagnosis: '',
    description: ''
  });

  // State for adding new lab result
  const [newLabResult, setNewLabResult] = useState<{
    lab_id: string;
    specimen_type: string;
    collection_date_time: string;
    requested_by: string;
    department: string;
    received_in_lab: string;
    clinical_history: string;
    tests: LabTest[];
  }>({
    lab_id: '',
    specimen_type: '',
    collection_date_time: '',
    requested_by: '',
    department: '',
    received_in_lab: '',
    clinical_history: '',
    tests: []
  });

  // State for adding new lab test
  const [newLabTest, setNewLabTest] = useState({
    name: '',
    measurement: '',
    result: '',
    referenceRange: '',
    status: 'normal' as 'normal' | 'abnormal'
  });

  // State for form visibility
  const [showVisitForm, setShowVisitForm] = useState(false);
  const [showLabForm, setShowLabForm] = useState(false);

  // Add new visit summary
  const addVisitSummary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newVisit.date && newVisit.diagnosis && id) {
      try {
        const visitSummaryData = {
          patient_id: id,
          date: newVisit.date,
          serial_number: newVisit.serial_number,
          diagnosis: newVisit.diagnosis,
          description: newVisit.description
        };
        
        const createdVisitSummary = await createVisitSummary(visitSummaryData);
        setVisitSummaries([...visitSummaries, createdVisitSummary]);
        setNewVisit({ date: '', serial_number: '', diagnosis: '', description: '' });
        setShowVisitForm(false);
        setError(null);
      } catch (error) {
        console.error('Error creating visit summary:', error);
        setError('Failed to create visit summary');
      }
    }
  };

  // Add new lab test to the current lab result form
  const addLabTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (newLabTest.name && newLabTest.result) {
      const newTest: LabTest = {
        id: Date.now().toString(),
        name: newLabTest.name,
        measurement: newLabTest.measurement,
        result: newLabTest.result,
        referenceRange: newLabTest.referenceRange,
        status: newLabTest.status
      };
      setNewLabResult({
        ...newLabResult,
        tests: [...newLabResult.tests, newTest]
      });
      setNewLabTest({ name: '', measurement: '', result: '', referenceRange: '', status: 'normal' });
    }
  };

  // Remove lab test
  const removeLabTest = (testId: string) => {
    setNewLabResult({
      ...newLabResult,
      tests: newLabResult.tests.filter(test => test.id !== testId)
    });
  };

  // Create new lab result
  const createNewLabResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newLabResult.lab_id && newLabResult.specimen_type && id && newLabResult.tests.length > 0) {
      try {
        const labResultData = {
          patient_id: id,
          lab_id: newLabResult.lab_id,
          specimen_type: newLabResult.specimen_type,
          collection_date_time: newLabResult.collection_date_time,
          requested_by: newLabResult.requested_by,
          department: newLabResult.department,
          received_in_lab: newLabResult.received_in_lab,
          clinical_history: newLabResult.clinical_history,
          tests: newLabResult.tests
        };
        
        const createdLabResult = await createLabResult(labResultData);
        setLabResults([...labResults, createdLabResult]);
        setNewLabResult({
          lab_id: '',
          specimen_type: '',
          collection_date_time: '',
          requested_by: '',
          department: '',
          received_in_lab: '',
          clinical_history: '',
          tests: []
        });
        setShowLabForm(false);
        setError(null);
      } catch (error) {
        console.error('Error creating lab result:', error);
        setError('Failed to create lab result');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-md overflow-hidden p-6">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading patient data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-md overflow-hidden p-6">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-md overflow-hidden p-6">
          <div className="text-center py-8 text-gray-500">
            <p>Patient not found.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
        {/* Header */}
        <div className="bg-blue-800 p-6 text-white">
          <h1 className="text-2xl font-bold">Patient Folder System</h1>
          <p className="mt-2">DIREDAWA POLICE CLINIC PATIENT FORM</p>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex flex-wrap">
            <button
              onClick={() => setActiveTab('cover')}
              className={`py-4 px-6 font-medium text-sm ${activeTab === 'cover' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Cover Page
            </button>
            <button
              onClick={() => setActiveTab('summary')}
              className={`py-4 px-6 font-medium text-sm ${activeTab === 'summary' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Summary Sheet
            </button>
            <button
              onClick={() => setActiveTab('patientForm')}
              className={`py-4 px-6 font-medium text-sm ${activeTab === 'patientForm' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Patient Form
            </button>
            <button
              onClick={() => setActiveTab('lab')}
              className={`py-4 px-6 font-medium text-sm ${activeTab === 'lab' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Laboratory Form
            </button>
            <button
              onClick={() => setActiveTab('prescriptions')}
              className={`py-4 px-6 font-medium text-sm ${activeTab === 'prescriptions' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Prescriptions
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Cover Page */}
          {activeTab === 'cover' && (
            <div className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h2 className="text-xl font-bold text-center text-blue-800 mb-4">DIREDAWA POLICE CLINIC</h2>
                <h3 className="text-lg font-semibold text-center text-gray-700">Patient Folder Cover Page</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h4 className="font-semibold text-gray-700 mb-3">Identification Information</h4>
                  <div className="space-y-2">
                    <div className="flex">
                      <span className="w-40 font-medium text-gray-600">Medical Record No:</span>
                      <span className="text-gray-800">{patient.medicalRecordNo}</span>
                    </div>
                    <div className="flex">
                      <span className="w-40 font-medium text-gray-600">Date of Registration:</span>
                      <span className="text-gray-800">{patient.dateOfRegistration}</span>
                    </div>
                    <div className="flex">
                      <span className="w-40 font-medium text-gray-600">Name:</span>
                      <span className="text-gray-800">{patient.name}</span>
                    </div>
                    <div className="flex">
                      <span className="w-40 font-medium text-gray-600">Sex:</span>
                      <span className="text-gray-800">{patient.sex}</span>
                    </div>
                    <div className="flex">
                      <span className="w-40 font-medium text-gray-600">Age:</span>
                      <span className="text-gray-800">{patient.age} years</span>
                    </div>
                    <div className="flex">
                      <span className="w-40 font-medium text-gray-600">Designation:</span>
                      <span className="text-gray-800">{patient.designation}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h4 className="font-semibold text-gray-700 mb-3">Contact Information</h4>
                  <div className="space-y-2">
                    <div className="flex">
                      <span className="w-40 font-medium text-gray-600">Address:</span>
                      <span className="text-gray-800">{patient.address}</span>
                    </div>
                    <div className="flex">
                      <span className="w-40 font-medium text-gray-600">Region:</span>
                      <span className="text-gray-800">{patient.region}</span>
                    </div>
                    <div className="flex">
                      <span className="w-40 font-medium text-gray-600">Subcity:</span>
                      <span className="text-gray-800">{patient.subcity}</span>
                    </div>
                    <div className="flex">
                      <span className="w-40 font-medium text-gray-600">Kebele:</span>
                      <span className="text-gray-800">{patient.kebele}</span>
                    </div>
                    <div className="flex">
                      <span className="w-40 font-medium text-gray-600">Phone Number:</span>
                      <span className="text-gray-800">{patient.phoneNumber}</span>
                    </div>
                    <div className="flex">
                      <span className="w-40 font-medium text-gray-600">Ketena:</span>
                      <span className="text-gray-800">{patient.ketena}</span>
                    </div>
                    <div className="flex">
                      <span className="w-40 font-medium text-gray-600">House Number:</span>
                      <span className="text-gray-800">{patient.houseNumber}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <h4 className="font-semibold text-yellow-800 mb-2">Important Notes</h4>
                <p className="text-sm text-yellow-700">
                  This folder contains sensitive medical information. Please handle with care and maintain confidentiality at all times.
                </p>
              </div>
            </div>
          )}

          {/* Summary Sheet */}
          {activeTab === 'summary' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Visit Summary Sheet</h2>
                  <p className="text-gray-600">One-line summary of each patient visit</p>
                </div>
                <button
                  onClick={() => setShowVisitForm(!showVisitForm)}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  {showVisitForm ? 'Cancel' : 'Add New Visit Summary'}
                </button>
              </div>

              {/* Add Visit Summary Form */}
              {showVisitForm && (
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Add New Visit Summary</h3>
                  <form onSubmit={addVisitSummary} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                        <input
                          type="date"
                          value={newVisit.date}
                          onChange={(e) => setNewVisit({...newVisit, date: e.target.value})}
                          className="border p-2 w-full rounded"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Serial Number</label>
                        <input
                          type="text"
                          value={newVisit.serial_number}
                          onChange={(e) => setNewVisit({...newVisit, serial_number: e.target.value})}
                          className="border p-2 w-full rounded"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis</label>
                      <input
                        type="text"
                        value={newVisit.diagnosis}
                        onChange={(e) => setNewVisit({...newVisit, diagnosis: e.target.value})}
                        className="border p-2 w-full rounded"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <textarea
                        value={newVisit.description}
                        onChange={(e) => setNewVisit({...newVisit, description: e.target.value})}
                        className="border p-2 w-full rounded"
                        rows={3}
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                      Add Visit Summary
                    </button>
                  </form>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Serial Number
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Diagnosis
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {visitSummaries.map((visit) => (
                      <tr key={visit.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {visit.serial_number}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {visit.date}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {visit.diagnosis}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {visit.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Patient Form */}
          {activeTab === 'patientForm' && (
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-4">Patient Form</h2>
              <p className="text-gray-600 mb-6">Detailed description of diagnosis and visits</p>

              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <span className="font-medium text-gray-700">Name: </span>
                    <span>{patient.name}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Age: </span>
                    <span>{patient.age} years</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Sex: </span>
                    <span>{patient.sex}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">MRN: </span>
                    <span>{patient.medicalRecordNo}</span>
                  </div>
                </div>
              </div>

              {visitSummaries.map((visit) => (
                <div key={visit.id} className="mb-6 border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold text-gray-800">Visit on {visit.date}</h3>
                    <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
                      {visit.serial_number}
                    </span>
                  </div>
                  <div className="mb-2">
                    <span className="font-medium text-gray-700">Diagnosis: </span>
                    <span>{visit.diagnosis}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Details: </span>
                    <p className="mt-1 text-gray-600">{visit.description}. Additional details about the visit would be recorded here, including symptoms, examination findings, treatment provided, and follow-up instructions.</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Laboratory Form */}
          {activeTab === 'lab' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">Laboratory Form</h2>
                <button
                  onClick={() => setShowLabForm(!showLabForm)}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  {showLabForm ? 'Cancel' : 'Add New Lab Result'}
                </button>
              </div>

              {/* Add Lab Result Form */}
              {showLabForm && (
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Add New Lab Result</h3>
                  <form onSubmit={createNewLabResult} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Lab ID</label>
                        <input
                          type="text"
                          value={newLabResult.lab_id}
                          onChange={(e) => setNewLabResult({...newLabResult, lab_id: e.target.value})}
                          className="border p-2 w-full rounded"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Specimen Type</label>
                        <input
                          type="text"
                          value={newLabResult.specimen_type}
                          onChange={(e) => setNewLabResult({...newLabResult, specimen_type: e.target.value})}
                          className="border p-2 w-full rounded"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Collection Date/Time</label>
                        <input
                          type="datetime-local"
                          value={newLabResult.collection_date_time}
                          onChange={(e) => setNewLabResult({...newLabResult, collection_date_time: e.target.value})}
                          className="border p-2 w-full rounded"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Requested By</label>
                        <input
                          type="text"
                          value={newLabResult.requested_by}
                          onChange={(e) => setNewLabResult({...newLabResult, requested_by: e.target.value})}
                          className="border p-2 w-full rounded"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                        <input
                          type="text"
                          value={newLabResult.department}
                          onChange={(e) => setNewLabResult({...newLabResult, department: e.target.value})}
                          className="border p-2 w-full rounded"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Received in Lab</label>
                        <input
                          type="datetime-local"
                          value={newLabResult.received_in_lab}
                          onChange={(e) => setNewLabResult({...newLabResult, received_in_lab: e.target.value})}
                          className="border p-2 w-full rounded"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Clinical History</label>
                      <textarea
                        value={newLabResult.clinical_history}
                        onChange={(e) => setNewLabResult({...newLabResult, clinical_history: e.target.value})}
                        className="border p-2 w-full rounded"
                        rows={3}
                        required
                      />
                    </div>

                    {/* Lab Tests Form */}
                    <div className="border-t pt-4 mt-4">
                      <h4 className="text-md font-semibold text-gray-800 mb-3">Lab Tests</h4>
                      <form onSubmit={addLabTest} className="space-y-3 mb-4">
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Test Name</label>
                            <input
                              type="text"
                              value={newLabTest.name}
                              onChange={(e) => setNewLabTest({...newLabTest, name: e.target.value})}
                              className="border p-1 w-full rounded text-sm"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Measurement</label>
                            <input
                              type="text"
                              value={newLabTest.measurement}
                              onChange={(e) => setNewLabTest({...newLabTest, measurement: e.target.value})}
                              className="border p-1 w-full rounded text-sm"
                              placeholder="mg/dL, etc."
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Result</label>
                            <input
                              type="text"
                              value={newLabTest.result}
                              onChange={(e) => setNewLabTest({...newLabTest, result: e.target.value})}
                              className="border p-1 w-full rounded text-sm"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Reference Range</label>
                            <input
                              type="text"
                              value={newLabTest.referenceRange}
                              onChange={(e) => setNewLabTest({...newLabTest, referenceRange: e.target.value})}
                              className="border p-1 w-full rounded text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                            <select
                              value={newLabTest.status}
                              onChange={(e) => setNewLabTest({...newLabTest, status: e.target.value as 'normal' | 'abnormal'})}
                              className="border p-1 w-full rounded text-sm"
                            >
                              <option value="normal">Normal</option>
                              <option value="abnormal">Abnormal</option>
                            </select>
                          </div>
                        </div>
                        <button
                          type="submit"
                          className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
                        >
                          Add Test
                        </button>
                      </form>

                      {/* Display Added Tests */}
                      {newLabResult.tests.length > 0 && (
                        <div className="bg-white p-3 rounded border">
                          <h5 className="font-medium text-gray-700 mb-2">Added Tests:</h5>
                          <div className="space-y-2">
                            {newLabResult.tests.map((test) => (
                              <div key={test.id} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                                <span className="text-sm">
                                  {test.name}: {test.result} {test.measurement} ({test.status})
                                </span>
                                <button
                                  onClick={() => removeLabTest(test.id)}
                                  className="text-red-500 hover:text-red-700 text-sm"
                                >
                                  Remove
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={newLabResult.tests.length === 0}
                      className={`px-4 py-2 rounded ${
                        newLabResult.tests.length === 0 
                          ? 'bg-gray-400 cursor-not-allowed' 
                          : 'bg-green-600 hover:bg-green-700 text-white'
                      }`}
                    >
                      Save Lab Result
                    </button>
                  </form>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Lab Results Display */}
                {labResults.length > 0 ? (
                  labResults.map((labResult) => (
                    <div key={labResult.id} className="mb-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <h4 className="font-semibold text-gray-700 mb-3">Patient Information</h4>
                          <div className="space-y-2">
                            <div className="flex">
                              <span className="w-32 font-medium text-gray-600">Name:</span>
                              <span className="text-gray-800">{patient?.name}</span>
                            </div>
                            <div className="flex">
                              <span className="w-32 font-medium text-gray-600">Age:</span>
                              <span className="text-gray-800">{patient?.age} years</span>
                            </div>
                            <div className="flex">
                              <span className="w-32 font-medium text-gray-600">Sex:</span>
                              <span className="text-gray-800">{patient?.sex}</span>
                            </div>
                            <div className="flex">
                              <span className="w-32 font-medium text-gray-600">Lab ID:</span>
                              <span className="text-gray-800">{labResult.lab_id}</span>
                            </div>
                            <div className="flex">
                              <span className="w-32 font-medium text-gray-600">MRN:</span>
                              <span className="text-gray-800">{patient?.medicalRecordNo}</span>
                            </div>
                          </div>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <h4 className="font-semibold text-gray-700 mb-3">Specimen Information</h4>
                          <div className="space-y-2">
                            <div className="flex">
                              <span className="w-40 font-medium text-gray-600">Specimen Type:</span>
                              <span className="text-gray-800">{labResult.specimen_type}</span>
                            </div>
                            <div className="flex">
                              <span className="w-40 font-medium text-gray-600">Collection Date/Time:</span>
                              <span className="text-gray-800">{labResult.collection_date_time}</span>
                            </div>
                            <div className="flex">
                              <span className="w-40 font-medium text-gray-600">Requested By:</span>
                              <span className="text-gray-800">{labResult.requested_by}</span>
                            </div>
                            <div className="flex">
                              <span className="w-40 font-medium text-gray-600">Department:</span>
                              <span className="text-gray-800">{labResult.department}</span>
                            </div>
                            <div className="flex">
                              <span className="w-40 font-medium text-gray-600">Received in Lab:</span>
                              <span className="text-gray-800">{labResult.received_in_lab}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mb-6">
                        <h4 className="font-semibold text-gray-700 mb-2">Clinical History</h4>
                        <p className="text-gray-600">{labResult.clinical_history}</p>
                      </div>

                      <h4 className="font-semibold text-gray-700 mb-3">Test Results</h4>
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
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
                            {labResult.tests && labResult.tests.map((test: any) => (
                              <tr key={test.id}>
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
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-8">No lab results found for this patient.</p>
                )}
              </div>
            </div>
          )}

          {/* Prescriptions */}
          {activeTab === 'prescriptions' && (
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-4">Prescriptions</h2>
              {prescriptions.length > 0 ? (
                <div className="space-y-6">
                  {prescriptions.map((prescription) => (
                    <div key={prescription.id} className="bg-white border border-gray-200 rounded-lg p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-800">Prescription #{prescription.id}</h3>
                          <p className="text-sm text-gray-600">Date: {new Date(prescription.date).toLocaleDateString()}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          prescription.status === 'final' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {prescription.status}
                        </span>
                      </div>
                      <div className="mb-4">
                        <h4 className="font-medium text-gray-700 mb-2">Diagnosis:</h4>
                        <p className="text-gray-600">{prescription.diagnosis}</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-700 mb-2">Medications:</h4>
                        <div className="space-y-3">
                          {prescription.medications.map((med: any, idx: number) => (
                            <div key={idx} className="bg-gray-50 p-3 rounded border border-gray-200">
                              <p className="font-medium text-gray-800">{med.name} - {med.strength}</p>
                              <p className="text-sm text-gray-600">Form: {med.dosage_form}</p>
                              <p className="text-sm text-gray-600">Frequency: {med.frequency}, Duration: {med.duration}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-sm text-gray-600">Prescribed by: {prescription.prescriber_name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No prescriptions found for this patient.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientFolderSystem;