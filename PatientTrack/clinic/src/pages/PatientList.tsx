import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchPatients, deletePatient, updatePatient } from '../apiService';
import { Patient } from '../types';

const PatientList: React.FC = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<Patient>>({});

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async (query: string = '') => {
    try {
      const data = query 
        ? await fetch(`http://127.0.0.1:8000/api/patients/search?query=${query}`).then(res => res.json())
        : await fetchPatients();
      setPatients(data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this patient?')) {
      try {
        await deletePatient(id);
        setPatients(patients.filter(patient => patient.id !== id));
        alert('Patient deleted successfully');
      } catch (error) {
        console.error('Error deleting patient:', error);
        alert('Failed to delete patient');
      }
    }
  };

  const handleEdit = (patient: Patient) => {
    setEditingPatient(patient);
    setEditFormData(patient);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPatient) return;

    try {
      const updatedPatient = await updatePatient(editingPatient.id.toString(), editFormData);
      setPatients(patients.map(patient => 
        patient.id === editingPatient.id ? updatedPatient : patient
      ));
      setEditingPatient(null);
      setEditFormData({});
      alert('Patient updated successfully');
    } catch (error) {
      console.error('Error updating patient:', error);
      alert('Failed to update patient');
    }
  };

  const handleEditCancel = () => {
    setEditingPatient(null);
    setEditFormData({});
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Only update search query for the search input, not for form fields
    if (name === 'search') {
      setSearchQuery(value);
      loadPatients(value);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Patient List</h1>
      <input
        type="text"
        name="search"
        placeholder="Search by name or MRN"
        value={searchQuery}
        onChange={handleInputChange}
        className="border p-2 mb-4 w-full"
      />
      
      {editingPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white p-6 rounded-lg w-full max-w-4xl max-h-screen overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Edit Patient - {editingPatient.name}</h2>
            <form onSubmit={handleEditSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Personal Information */}
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-700">Personal Information</h3>
                <input
                  type="text"
                  name="name"
                  value={editFormData.name || ''}
                  onChange={handleInputChange}
                  placeholder="Full Name"
                  className="border p-2 w-full"
                  required
                />
                <input
                  type="text"
                  name="medicalRecordNo"
                  value={editFormData.medicalRecordNo || ''}
                  onChange={handleInputChange}
                  placeholder="Medical Record No"
                  className="border p-2 w-full"
                  required
                />
                <select
                  name="sex"
                  value={editFormData.sex || ''}
                  onChange={handleInputChange}
                  className="border p-2 w-full"
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                <input
                  type="number"
                  name="age"
                  value={editFormData.age || ''}
                  onChange={handleInputChange}
                  placeholder="Age"
                  min="0"
                  max="150"
                  onKeyPress={(e) => {
                    if (!/[0-9]/.test(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  className="border p-2 w-full"
                  required
                />
                <input
                  type="text"
                  name="designation"
                  value={editFormData.designation || ''}
                  onChange={handleInputChange}
                  placeholder="Designation"
                  className="border p-2 w-full"
                />
                <input
                  type="text"
                  name="faculty"
                  value={editFormData.faculty || ''}
                  onChange={handleInputChange}
                  placeholder="Faculty"
                  className="border p-2 w-full"
                />
              </div>

              {/* Contact Information */}
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-700">Contact Information</h3>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={editFormData.phoneNumber || ''}
                  onChange={handleInputChange}
                  placeholder="Phone Number"
                  pattern="[0-9+\-\s()]*"
                  onKeyPress={(e) => {
                    if (!/[0-9+\-\s()]/.test(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  className="border p-2 w-full"
                />
                <input
                  type="text"
                  name="address"
                  value={editFormData.address || ''}
                  onChange={handleInputChange}
                  placeholder="Address"
                  className="border p-2 w-full"
                />
                <input
                  type="text"
                  name="region"
                  value={editFormData.region || ''}
                  onChange={handleInputChange}
                  placeholder="Region"
                  className="border p-2 w-full"
                />
                <input
                  type="text"
                  name="subcity"
                  value={editFormData.subcity || ''}
                  onChange={handleInputChange}
                  placeholder="Subcity"
                  className="border p-2 w-full"
                />
                <input
                  type="text"
                  name="kebele"
                  value={editFormData.kebele || ''}
                  onChange={handleInputChange}
                  placeholder="Kebele"
                  className="border p-2 w-full"
                />
                <input
                  type="text"
                  name="ketena"
                  value={editFormData.ketena || ''}
                  onChange={handleInputChange}
                  placeholder="Ketena"
                  className="border p-2 w-full"
                />
                <input
                  type="text"
                  name="houseNumber"
                  value={editFormData.houseNumber || ''}
                  onChange={handleInputChange}
                  placeholder="House Number"
                  className="border p-2 w-full"
                />
              </div>

              {/* Registration Information */}
              <div className="space-y-2 md:col-span-2">
                <h3 className="font-semibold text-gray-700">Registration Information</h3>
                <input
                  type="date"
                  name="dateOfRegistration"
                  value={editFormData.dateOfRegistration || ''}
                  onChange={handleInputChange}
                  placeholder="Date of Registration"
                  className="border p-2 w-full"
                />
              </div>

              <div className="flex space-x-2 mt-4 md:col-span-2">
                <button
                  type="submit"
                  className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={handleEditCancel}
                  className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead>
            <tr>
              <th className="border px-4 py-2">Patient Name</th>
              <th className="border px-4 py-2">Medical Record Number</th>
              <th className="border px-4 py-2">Phone Number</th>
            </tr>
          </thead>
          <tbody>
            {patients.map(patient => (
              <tr key={patient.id}>
                <td className="border px-4 py-2">
                  <Link to={`/app/patient/${patient.id}`} className="text-blue-600 hover:underline">
                    {patient.name}
                  </Link>
                </td>
                <td className="border px-4 py-2">{patient.medicalRecordNo || 'N/A'}</td>
                <td className="border px-4 py-2">{patient.phoneNumber || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PatientList;
