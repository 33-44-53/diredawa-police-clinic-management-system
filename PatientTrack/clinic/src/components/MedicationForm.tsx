import React, { useState } from 'react';
import { Medication } from '../types';

interface MedicationFormProps {
  onAddMedication: (medication: Medication) => void;
}

const MedicationForm: React.FC<MedicationFormProps> = ({ onAddMedication }) => {
  const [currentMedication, setCurrentMedication] = useState<Partial<Medication>>({
    name: '',
    strength: '',
    dosageForm: '',
    frequency: '',
    duration: ''
  });

  const handleAddMedication = () => {
    if (!currentMedication.name || !currentMedication.strength || !currentMedication.dosageForm) {
      alert('Please fill in all required fields: name, strength, and dosage form');
      return;
    }

    const newMedication: Medication = {
      name: currentMedication.name,
      strength: currentMedication.strength,
      dosageForm: currentMedication.dosageForm,
      frequency: currentMedication.frequency || '',
      duration: currentMedication.duration || ''
    };

    onAddMedication(newMedication);
    setCurrentMedication({
      name: '',
      strength: '',
      dosageForm: '',
      frequency: '',
      duration: ''
    });
  };

  return (
    <div className="mb-8">
      <h2 className="text-xl font-semibold text-gray-700 mb-4">Add New Medication</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            Dosage Form *
          </label>
          <select
            value={currentMedication.dosageForm}
            onChange={(e) => setCurrentMedication({...currentMedication, dosageForm: e.target.value})}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select dosage form</option>
            <option value="Tablet">Tablet</option>
            <option value="Capsule">Capsule</option>
            <option value="Syrup">Syrup</option>
            <option value="Injection">Injection</option>
            <option value="Cream">Cream</option>
            <option value="Ointment">Ointment</option>
            <option value="Suppository">Suppository</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Frequency
          </label>
          <select
            value={currentMedication.frequency}
            onChange={(e) => setCurrentMedication({...currentMedication, frequency: e.target.value})}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select frequency</option>
            <option value="Once daily">Once daily</option>
            <option value="Twice daily">Twice daily</option>
            <option value="Three times daily">Three times daily</option>
            <option value="Four times daily">Four times daily</option>
            <option value="As needed">As needed</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Duration
          </label>
          <input
            type="text"
            value={currentMedication.duration}
            onChange={(e) => setCurrentMedication({...currentMedication, duration: e.target.value})}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 7 days"
          />
        </div>
      </div>
      <button
        onClick={handleAddMedication}
        disabled={!currentMedication.name || !currentMedication.strength || !currentMedication.dosageForm}
        className="mt-4 px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Add Medication
      </button>
    </div>
  );
};

export default MedicationForm;
