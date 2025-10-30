import React, { useState } from 'react';
import { Medication } from '../types';

interface PrescriptionFormProps {
  onSubmit: (prescriptionData: {
    diagnosis: string;
    medications: Medication[];
    prescriberName: string;
    dispenserName: string;
    qualification: string;
    registrationNumber: string;
  }) => void;
  initialData?: {
    diagnosis: string;
    medications: Medication[];
    prescriberName: string;
    dispenserName: string;
    qualification: string;
    registrationNumber: string;
  };
  loading?: boolean;
}

const PrescriptionForm: React.FC<PrescriptionFormProps> = ({
  onSubmit,
  initialData,
  loading = false
}) => {
  const [diagnosis, setDiagnosis] = useState(initialData?.diagnosis || '');
  const [prescriberName, setPrescriberName] = useState(initialData?.prescriberName || '');
  const [dispenserName, setDispenserName] = useState(initialData?.dispenserName || '');
  const [qualification, setQualification] = useState(initialData?.qualification || '');
  const [registrationNumber, setRegistrationNumber] = useState(initialData?.registrationNumber || '');
  
  const [medications, setMedications] = useState<Medication[]>(initialData?.medications || []);
  const [currentMedication, setCurrentMedication] = useState<Partial<Medication>>({
    name: '',
    strength: '',
    dosageForm: '',
    dosageQuality: '',
    price: 0
  });

  const handleAddMedication = () => {
    if (!currentMedication.name || !currentMedication.strength) return;
    
    const newMedication: Medication = {
      name: currentMedication.name,
      strength: currentMedication.strength,
      dosageForm: currentMedication.dosageForm || '',
      dosageQuality: currentMedication.dosageQuality || '',
      price: currentMedication.price || 0
    };
    
    setMedications([...medications, newMedication]);
    setCurrentMedication({
      name: '',
      strength: '',
      dosageForm: '',
      dosageQuality: '',
      price: 0
    });
  };

  const handleRemoveMedication = (index: number) => {
    const updatedMedications = medications.filter((_, i) => i !== index);
    setMedications(updatedMedications);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!diagnosis || !prescriberName || medications.length === 0) {
      alert('Please fill in all required fields: diagnosis, prescriber name, and at least one medication');
      return;
    }

    onSubmit({
      diagnosis,
      medications,
      prescriberName,
      dispenserName,
      qualification,
      registrationNumber
    });
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Diagnosis Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Diagnosis *
          </label>
          <textarea
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter patient diagnosis..."
            required
          />
        </div>

        {/* Medications Section */}
        <div>
          <h3 className="text-lg font-medium text-gray-700 mb-4">Medications *</h3>
          
          {/* Current Medications List */}
          {medications.length > 0 && (
            <div className="mb-4 bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-700 mb-2">Current Medications:</h4>
              {medications.map((med, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-white rounded border mb-2">
                  <div>
                    <span className="font-medium">{med.name}</span> - {med.strength}
                    {med.dosageForm && ` (${med.dosageForm})`}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveMedication(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add Medication Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Medication Name *
              </label>
              <input
                type="text"
                value={currentMedication.name}
                onChange={(e) => setCurrentMedication({...currentMedication, name: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Amoxicillin"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Strength *
              </label>
              <input
                type="text"
                value={currentMedication.strength}
                onChange={(e) => setCurrentMedication({...currentMedication, strength: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 500mg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dosage Form
              </label>
              <input
                type="text"
                value={currentMedication.dosageForm}
                onChange={(e) => setCurrentMedication({...currentMedication, dosageForm: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Tablet, Capsule"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dosage Quality
              </label>
              <input
                type="text"
                value={currentMedication.dosageQuality}
                onChange={(e) => setCurrentMedication({...currentMedication, dosageQuality: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Once daily, Twice daily"
              />
            </div>
          </div>
          
          <button
            type="button"
            onClick={handleAddMedication}
            disabled={!currentMedication.name || !currentMedication.strength}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Add Medication
          </button>
        </div>

        {/* Prescriber Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Prescriber Name *
            </label>
            <input
              type="text"
              value={prescriberName}
              onChange={(e) => setPrescriberName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Dr. John Smith"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dispenser Name
            </label>
            <input
              type="text"
              value={dispenserName}
              onChange={(e) => setDispenserName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Pharmacy Name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Qualification
            </label>
            <input
              type="text"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., MD, MBBS"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Registration Number
            </label>
            <input
              type="text"
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., MED12345"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading || medications.length === 0 || !diagnosis || !prescriberName}
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : 'Save Prescription'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PrescriptionForm;
