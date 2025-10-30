import React, { useState, useEffect } from 'react';
import { fetchPatients } from '../apiService';
import { Patient } from '../types';

const LabRequest: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [testType, setTestType] = useState<string[]>([]);
  const [specimenType, setSpecimenType] = useState<string[]>([]);
  const [priority, setPriority] = useState<string>('normal');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const data = await fetchPatients();
      setPatients(data);
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/lab-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          patient_id: selectedPatient.id,
          test_type: testType.join(', '),
          specimen_type: specimenType.join(', '),
          priority: priority
        })
      });

      if (!response.ok) throw new Error('Failed to create lab request');

      alert('Lab request created successfully!');
      setTestType([]);
      setSpecimenType([]);
      setPriority('normal');
      setSelectedPatient(null);
    } catch (error) {
      console.error('Error creating lab request:', error);
      alert('Failed to create lab request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Lab Request</h1>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Create New Lab Request</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Patient</label>
            <select
              value={selectedPatient?.id?.toString() || ''}
              onChange={(e) => {
                const patient = patients.find(p => p.id?.toString() === e.target.value);
                setSelectedPatient(patient || null);
              }}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Select a patient</option>
              {patients.map(patient => (
                <option key={patient.id} value={patient.id?.toString()}>
                  {patient.name} - MRN: {patient.medicalRecordNo}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Test Type (Click to select multiple)</label>
            <div className="border border-gray-300 rounded-md p-2 max-h-60 overflow-y-auto">
              {['Hematology', 'Serology', 'Urinalysis', 'Chemistry', 'Parasitology', 'Immunohematology', 'Microbiology', 'Coagulation', 'Electrolyte', 'Hormonal'].map(test => (
                <label key={test} className="flex items-center space-x-2 p-2 hover:bg-gray-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={testType.includes(test)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setTestType([...testType, test]);
                      } else {
                        setTestType(testType.filter(t => t !== test));
                      }
                    }}
                    className="rounded"
                  />
                  <span>{test}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="normal">Normal</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Specimen Type (Click to select multiple)</label>
            <div className="border border-gray-300 rounded-md p-2">
              {['Blood', 'Urine', 'Stool', 'Sputum', 'Swab', 'Tissue', 'N/A'].map(specimen => (
                <label key={specimen} className="flex items-center space-x-2 p-2 hover:bg-gray-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={specimenType.includes(specimen)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSpecimenType([...specimenType, specimen]);
                      } else {
                        setSpecimenType(specimenType.filter(s => s !== specimen));
                      }
                    }}
                    className="rounded"
                  />
                  <span>{specimen}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Submitting...' : 'Submit Lab Request'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LabRequest;
