import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchPatients, createPrescription, fetchPrescriptions, updatePrescription } from '../apiService';
import { Patient as ApiPatient, Prescription as ApiPrescription, Medication } from '../types';
import MedicationForm from '../components/MedicationForm';

// Local interfaces for the form
interface LocalMedication extends Medication {
  id: string;
}

interface LocalPrescription {
  id: string;
  patientId: string;
  date: Date;
  medications: LocalMedication[];
  notes: string;
  diagnosis: string;
  prescriberName: string;
  dispenserName: string;
  qualification: string;
  registrationNumber: string;
}

interface PharmacyQueueItem {
  id: string;
  prescription: LocalPrescription;
  patient: ApiPatient;
  status: 'pending' | 'printed' | 'delivered';
  sentDate: Date;
  printedDate?: Date;
  deliveredDate?: Date;
}

type TabType = 'prescription' | 'pharmacy-queue';

const PrescriptionPage: React.FC = () => {
  const location = useLocation();

  // State hooks
  const [patients, setPatients] = useState<ApiPatient[]>([]);
  const [prescriptions, setPrescriptions] = useState<LocalPrescription[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<ApiPatient | null>(null);
  const [newMedication, setNewMedication] = useState<Omit<LocalMedication, 'id'>>({
    name: '',
    strength: '',
    dosageForm: '',
    frequency: '',
    duration: ''
  });
  const [notes, setNotes] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [prescriberName, setPrescriberName] = useState('');
  const [dispenserName, setDispenserName] = useState('');
  const [qualification, setQualification] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Tab and pharmacy queue state
  const [activeTab, setActiveTab] = useState<TabType>('prescription');
  const [pharmacyQueue, setPharmacyQueue] = useState<PharmacyQueueItem[]>([]);

  // Prescription history state
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'week' | 'month' | 'year'>('all');
  const [showHistoryDetails, setShowHistoryDetails] = useState<string | null>(null);

  useEffect(() => {
    const loadPatients = async () => {
      try {
        setLoading(true);
        const patientsData = await fetchPatients();
        setPatients(patientsData);
        
        // Load all prescriptions into pharmacy queue
        try {
          const allPrescriptions = await fetch('http://localhost:8000/api/prescriptions').then(res => res.json());
          const queueItems: PharmacyQueueItem[] = allPrescriptions.map((p: any) => {
            const patient = patientsData.find(pat => pat.id === p.patient_id);
            if (!patient) return null;
            return {
              id: `pq${p.id}`,
              prescription: {
                id: p.id,
                patientId: p.patient_id,
                date: new Date(p.date),
                medications: p.medications.map((m: any) => ({
                  id: Math.random().toString(36).substr(2, 9),
                  name: m.name,
                  strength: m.strength,
                  dosageForm: m.dosage_form,
                  frequency: m.frequency || '',
                  duration: m.duration || ''
                })),
                notes: '',
                diagnosis: p.diagnosis,
                prescriberName: p.prescriber_name,
                dispenserName: p.dispenser_name || '',
                qualification: p.qualification || '',
                registrationNumber: p.registration_number || ''
              },
              patient,
              status: (p.pharmacy_status || 'pending') as 'pending' | 'printed' | 'delivered',
              sentDate: new Date(p.date)
            };
          }).filter((item): item is PharmacyQueueItem => item !== null);
          setPharmacyQueue(queueItems);
        } catch (err) {
          console.error('Error loading prescriptions:', err);
        }
        // Parse patientId from URL query params
        const params = new URLSearchParams(location.search);
        const patientId = params.get('patientId');
        if (patientId && typeof patientId === 'string') {
          const patient = patientsData.find(p => p.id === patientId);
          if (patient) {
            setSelectedPatient(patient);
          }
        }
        
        // Load prescriptions for selected patient only if exists
        if (patientId) {
          const patient = patientsData.find(p => p.id === patientId);
          if (patient) {
            try {
              const prescriptionsData = await fetchPrescriptions(patient.id.toString());
              const localPrescriptions: LocalPrescription[] = prescriptionsData.map((p: ApiPrescription) => ({
                id: p.id,
                patientId: p.patientId,
                date: new Date(p.date),
                medications: p.medications.map(m => ({
                  id: Math.random().toString(36).substr(2, 9),
                  name: m.name,
                  strength: m.strength,
                  dosageForm: m.dosageForm,
                  frequency: m.frequency || '',
                  duration: m.duration || ''
                })),
                notes: '',
                diagnosis: p.diagnosis,
                prescriberName: p.prescriberName,
                dispenserName: p.dispenserName || '',
                qualification: p.qualification || '',
                registrationNumber: p.registrationNumber || ''
              }));
              setPrescriptions(localPrescriptions);
              
              // Load into pharmacy queue
              const queueItems: PharmacyQueueItem[] = localPrescriptions
                .filter(p => !p.id.startsWith('pr'))
                .map(prescription => ({
                  id: `pq${prescription.id}`,
                  prescription,
                  patient,
                  status: 'pending' as const,
                  sentDate: prescription.date
                }));
              setPharmacyQueue(queueItems);
            } catch (error) {
              console.error('Error loading prescriptions:', error);
            }
          }
        }
      } catch (err) {
        setError('Failed to load patients');
        console.error('Error loading patients:', err);
      } finally {
        setLoading(false);
      }
    };

    loadPatients();
  }, [location.search]);

  // Handle printing prescription
  const handlePrintPrescription = () => {
    if (!selectedPatient || !currentPrescription) return;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Prescription - ${selectedPatient.name}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; font-size: 12px; }
          .header { text-align: center; margin-bottom: 15px; }
          .header h1 { font-size: 18px; margin: 5px 0; }
          .header h2 { font-size: 14px; margin: 5px 0; }
          .patient-info { margin-bottom: 10px; }
          .patient-info h2 { font-size: 14px; margin-bottom: 5px; }
          .diagnosis h2 { font-size: 14px; margin-bottom: 5px; }
          .medications { margin-bottom: 10px; }
          .medications h2 { font-size: 14px; margin-bottom: 5px; }
          .medication { margin-bottom: 8px; padding: 8px; border: 1px solid #ccc; }
          .footer { margin-top: 15px; text-align: right; }
          .signature { margin-top: 20px; }
          @media print {
            body { margin: 10px; }
            .no-print { display: none; }
            @page { size: A4; margin: 10mm; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Diredawa Police Clinic</h1>
          <h2>MEDICAL PRESCRIPTION</h2>
          <p>Date: ${new Date().toLocaleDateString()}</p>
        </div>
        
        <div class="patient-info">
          <h2>Patient Information</h2>
          <p><strong>Name:</strong> ${selectedPatient.name}</p>
          <p><strong>Age:</strong> ${selectedPatient.age} years</p>
          <p><strong>Gender:</strong> ${selectedPatient.sex}</p>
          <p><strong>MRN:</strong> ${selectedPatient.medicalRecordNo}</p>
        </div>
        
        <div class="diagnosis">
          <h2>Diagnosis</h2>
          <p>${diagnosis}</p>
        </div>
        
        <div class="medications">
          <h2>Medications</h2>
          ${currentPrescription.medications.map(med => `
            <div class="medication">
              <p><strong>${med.name}</strong> ${med.strength}</p>
              <p>Form: ${med.dosageForm}</p>
              <p>Frequency: ${med.frequency}, Duration: ${med.duration}</p>
            </div>
          `).join('')}
        </div>
        
        ${notes ? `
        <div class="notes">
          <h2>Additional Notes</h2>
          <p>${notes}</p>
        </div>
        ` : ''}
        
        <div class="footer">
          <div class="signature">
            <p>_________________________</p>
            <p><strong>${prescriberName}</strong></p>
            <p>${qualification}</p>
            <p>Registration: ${registrationNumber}</p>
          </div>
        </div>
        
        <div class="no-print">
          <button onclick="window.print()">Print</button>
          <button onclick="window.close()">Close</button>
        </div>
      </body>
      </html>
    `;
    
    printWindow.document.write(printContent);
    printWindow.document.close();
  };

  // Handle saving prescription to backend
  const handleSavePrescription = async (status: 'draft' | 'final' = 'final') => {
    if (!selectedPatient) {
      alert('Please select a patient first!');
      return;
    }

    if (!currentPrescription || currentPrescription.medications.length === 0) {
      alert('Please add at least one medication to the prescription!');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const prescriptionData = {
        date: new Date().toISOString().split('T')[0],
        diagnosis: diagnosis || 'N/A',
        medications: currentPrescription.medications.map(med => ({
          name: med.name,
          strength: med.strength,
          dosageForm: med.dosageForm,
          frequency: med.frequency,
          duration: med.duration
        })),
        prescriberName: prescriberName || 'Doctor',
        dispenserName: dispenserName || '',
        qualification: qualification || '',
        registrationNumber: registrationNumber || '',
        status: status
      };

      console.log('Saving prescription with data:', prescriptionData);
      console.log('Patient ID:', selectedPatient.id);

      let savedPrescription;
      if (currentPrescription.id && !currentPrescription.id.startsWith('pr')) {
        // Update existing prescription (has real backend ID)
        savedPrescription = await updatePrescription(currentPrescription.id, prescriptionData);
      } else {
        // Create new prescription (draft or new)
        savedPrescription = await createPrescription(selectedPatient.id.toString(), prescriptionData);
      }

      console.log('Prescription saved successfully:', savedPrescription);

      // Reload prescriptions from backend
      const updatedPrescriptionsData = await fetchPrescriptions(selectedPatient.id);
      const localPrescriptions: LocalPrescription[] = updatedPrescriptionsData.map((p: ApiPrescription) => ({
        id: p.id,
        patientId: p.patientId,
        date: new Date(p.date),
        medications: p.medications.map(m => ({
          id: Math.random().toString(36).substr(2, 9),
          name: m.name,
          strength: m.strength,
          dosageForm: m.dosageForm,
          frequency: m.frequency || '',
          duration: m.duration || ''
        })),
        notes: '',
        diagnosis: p.diagnosis,
        prescriberName: p.prescriberName,
        dispenserName: p.dispenserName || '',
        qualification: p.qualification || '',
        registrationNumber: p.registrationNumber || ''
      }));
      setPrescriptions(localPrescriptions);

      // Update local state with the saved prescription
      const updatedPrescriptions = prescriptions.map(p =>
        p.patientId === selectedPatient.id
          ? {
              ...p,
              id: savedPrescription.id,
              diagnosis: savedPrescription.diagnosis,
              date: new Date(savedPrescription.date),
              prescriberName: savedPrescription.prescriber_name,
              dispenserName: savedPrescription.dispenser_name || '',
              qualification: savedPrescription.qualification || '',
              registrationNumber: savedPrescription.registration_number || ''
            }
          : p
      );

      if (!prescriptions.find(p => p.patientId === selectedPatient.id)) {
        updatedPrescriptions.push({
          ...currentPrescription,
          id: savedPrescription.id,
          diagnosis: savedPrescription.diagnosis,
          date: new Date(savedPrescription.date),
          prescriberName: savedPrescription.prescriber_name,
          dispenserName: savedPrescription.dispenser_name || '',
          qualification: savedPrescription.qualification || '',
          registrationNumber: savedPrescription.registration_number || ''
        });
      }

      setPrescriptions(updatedPrescriptions);

      // If sending to pharmacy, add to queue and switch to pharmacy tab
      if (status === 'final') {
        const queueItem: PharmacyQueueItem = {
          id: `pq${Date.now()}`,
          prescription: {
            ...currentPrescription,
            id: savedPrescription.id,
            diagnosis: savedPrescription.diagnosis,
            date: new Date(savedPrescription.date),
            prescriberName: savedPrescription.prescriber_name,
            dispenserName: savedPrescription.dispenser_name || '',
            qualification: savedPrescription.qualification || '',
            registrationNumber: savedPrescription.registration_number || ''
          },
          patient: selectedPatient,
          status: 'pending',
          sentDate: new Date()
        };

        console.log('Adding to pharmacy queue:', queueItem);
        setPharmacyQueue(prev => [...prev, queueItem]);
        setActiveTab('pharmacy-queue');
        alert('Prescription sent to pharmacy successfully!');
      } else {
        alert('Prescription saved as draft!');
      }

    } catch (err) {
      console.error('Error saving prescription:', err);
      setError('Failed to save prescription');
      alert('Failed to save prescription. Please check the console for details.');
    } finally {
      setLoading(false);
    }
  };

  // Remove the old handleAddMedication function since we will use PrescriptionForm component instead
  // The new medication adding will be handled inside PrescriptionForm and onSubmit will update prescriptions state

  // Handle removing a medication
  const handleRemoveMedication = (prescriptionId: string, medicationId: string) => {
    const updatedPrescriptions = prescriptions.map(prescription => {
      if (prescription.id === prescriptionId) {
        return {
          ...prescription,
          medications: prescription.medications.filter(med => med.id !== medicationId)
        };
      }
      return prescription;
    });
    
    setPrescriptions(updatedPrescriptions);
  };

  // Get current patient's prescription
  const currentPrescription = selectedPatient
    ? prescriptions.find(p => p.patientId === selectedPatient.id)
    : null;

  // Filter prescription history based on search and date filters
  const getFilteredPrescriptionHistory = () => {
    if (!selectedPatient) return [];

    let filtered = prescriptions.filter(p => p.patientId === selectedPatient.id);

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.medications.some(med => med.name.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply date filter
    const now = new Date();
    if (dateFilter !== 'all') {
      const filterDate = new Date();
      switch (dateFilter) {
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          break;
        case 'year':
          filterDate.setFullYear(now.getFullYear() - 1);
          break;
      }
      filtered = filtered.filter(p => p.date >= filterDate);
    }

    return filtered.sort((a, b) => b.date.getTime() - a.date.getTime());
  };

  // Export prescription history to CSV
  const exportPrescriptionHistory = () => {
    const filteredHistory = getFilteredPrescriptionHistory();
    if (filteredHistory.length === 0) return;

    const csvContent = [
      ['Date', 'Diagnosis', 'Medications', 'Status', 'Prescriber'],
      ...filteredHistory.map(p => [
        p.date.toLocaleDateString(),
        p.diagnosis,
        p.medications.map(m => `${m.name} ${m.strength}`).join('; '),
        p.id.startsWith('pr') ? 'Draft' : 'Final',
        p.prescriberName
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prescription_history_${selectedPatient?.name || 'patient'}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Pharmacy queue handlers
  const handleMarkAsPrinted = async (queueId: string) => {
    const item = pharmacyQueue.find(i => i.id === queueId);
    if (!item) return;
    
    try {
      await updatePrescription(item.prescription.id, { pharmacyStatus: 'printed' });
      setPharmacyQueue(prev => prev.map(i =>
        i.id === queueId
          ? { ...i, status: 'printed' as const, printedDate: new Date() }
          : i
      ));
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  const handleMarkAsDelivered = async (queueId: string) => {
    const item = pharmacyQueue.find(i => i.id === queueId);
    if (!item) return;
    
    try {
      await updatePrescription(item.prescription.id, { pharmacyStatus: 'delivered' });
      setPharmacyQueue(prev => prev.map(i =>
        i.id === queueId
          ? { ...i, status: 'delivered' as const, deliveredDate: new Date() }
          : i
      ));
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  const handlePrintPharmacyPrescription = (queueItem: PharmacyQueueItem) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Pharmacy Prescription - ${queueItem.patient.name}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; font-size: 12px; }
          .header { text-align: center; margin-bottom: 15px; border-bottom: 2px solid #000; padding-bottom: 10px; }
          .header h1 { font-size: 18px; margin: 5px 0; }
          .header h2 { font-size: 14px; margin: 5px 0; }
          .patient-info { margin-bottom: 10px; }
          .patient-info h2 { font-size: 14px; margin-bottom: 5px; }
          .diagnosis h2 { font-size: 14px; margin-bottom: 5px; }
          .medications { margin-bottom: 10px; }
          .medications h2 { font-size: 14px; margin-bottom: 5px; }
          .medication { margin-bottom: 8px; padding: 8px; border: 1px solid #000; border-radius: 3px; }
          .footer { margin-top: 15px; text-align: right; }
          .signature { margin-top: 20px; }
          .pharmacy-info { margin-bottom: 10px; text-align: center; font-weight: bold; font-size: 11px; }
          .status { position: absolute; top: 10px; right: 10px; padding: 3px 8px; border: 1px solid #000; font-size: 10px; }
          @media print {
            body { margin: 10mm; }
            .no-print { display: none; }
            .status { display: none; }
            @page { size: A4; margin: 10mm; }
          }
        </style>
      </head>
      <body>
        <div class="status">Status: ${queueItem.status.toUpperCase()}</div>

        <div class="header">
          <h1>Diredawa Police Clinic</h1>
          <h2>MEDICAL PRESCRIPTION</h2>
          <p>FOR PHARMACY USE</p>
          <p>Date: ${new Date().toLocaleDateString()}</p>
          <p>Sent to Pharmacy: ${queueItem.sentDate.toLocaleDateString()}</p>
        </div>

        <div class="pharmacy-info">
          <p>PHARMACY COPY - Please dispense medications as prescribed</p>
        </div>

        <div class="patient-info">
          <h2>Patient Information</h2>
          <p><strong>Name:</strong> ${queueItem.patient.name}</p>
          <p><strong>Age:</strong> ${queueItem.patient.age} years</p>
          <p><strong>Gender:</strong> ${queueItem.patient.sex}</p>
          <p><strong>MRN:</strong> ${queueItem.patient.medicalRecordNo}</p>
          <p><strong>Phone:</strong> ${queueItem.patient.phoneNumber}</p>
        </div>

        <div class="diagnosis">
          <h2>Diagnosis</h2>
          <p>${queueItem.prescription.diagnosis}</p>
        </div>

        <div class="medications">
          <h2>Medications</h2>
          ${queueItem.prescription.medications.map(med => `
            <div class="medication">
              <p><strong>${med.name}</strong> ${med.strength}</p>
              <p><strong>Form:</strong> ${med.dosageForm}</p>
              <p><strong>Frequency:</strong> ${med.frequency}, <strong>Duration:</strong> ${med.duration}</p>
            </div>
          `).join('')}
        </div>

        ${queueItem.prescription.notes ? `
        <div class="notes">
          <h2>Additional Notes</h2>
          <p>${queueItem.prescription.notes}</p>
        </div>
        ` : ''}

        <div class="footer">
          <div class="signature">
            <p>_________________________</p>
            <p><strong>${queueItem.prescription.prescriberName}</strong></p>
            <p>${queueItem.prescription.qualification}</p>
            <p>Registration: ${queueItem.prescription.registrationNumber}</p>
          </div>
        </div>

        <div class="no-print">
          <button onclick="window.print()">Print</button>
          <button onclick="window.close()">Close</button>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center text-red-600">
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 p-6 text-white">
          <h1 className="text-2xl font-bold">Doctor's Prescription Management</h1>
          <p className="mt-2">Create and manage patient prescriptions</p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-gray-100 px-6 py-4">
          <div className="flex space-x-4">
            <button
              onClick={() => setActiveTab('prescription')}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                activeTab === 'prescription'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-200'
              }`}
            >
              Prescription Creation
            </button>
            <button
              onClick={() => setActiveTab('pharmacy-queue')}
              className={`px-4 py-2 rounded-md font-medium transition-colors relative ${
                activeTab === 'pharmacy-queue'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-200'
              }`}
            >
              Pharmacy History
              {pharmacyQueue.length > 0 && (
                <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  {pharmacyQueue.filter(item => item.status === 'pending').length}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'prescription' && (
            <>
              {/* Patient Management */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-700 mb-4">Patient Information</h2>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Select Patient</label>
                  {patients.length === 0 ? (
                    <p className="text-gray-500 italic">No patients found. Please register patients first.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {patients.map(patient => (
                        <div
                          key={patient.id}
                          className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            selectedPatient?.id === patient.id
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-blue-300'
                          }`}
                          onClick={() => setSelectedPatient(patient)}
                        >
                          <h3 className="font-medium text-gray-800">{patient.name}</h3>
                          <p className="text-sm text-gray-600">
                            {patient.age} years, {patient.sex}
                          </p>
                          <p className="text-sm text-gray-600 mt-1">{patient.phoneNumber}</p>
                          <p className="text-sm text-gray-600">MRN: {patient.medicalRecordNo}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Enhanced Prescription History Bar */}
              {selectedPatient && (
                <div className="mb-8 border rounded-lg p-6 bg-white shadow-lg">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold text-gray-700">Prescription History</h2>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">
                        {getFilteredPrescriptionHistory().length} prescriptions
                      </span>
                      {getFilteredPrescriptionHistory().length > 0 && (
                        <button
                          onClick={exportPrescriptionHistory}
                          className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                          Export CSV
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Search and Filter Controls */}
                  <div className="mb-4 flex flex-wrap gap-4">
                    <div className="flex-1 min-w-64">
                      <input
                        type="text"
                        placeholder="Search by diagnosis or medication..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <label className="text-sm font-medium text-gray-700">Filter by:</label>
                      <select
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="all">All Time</option>
                        <option value="week">Last Week</option>
                        <option value="month">Last Month</option>
                        <option value="year">Last Year</option>
                      </select>
                    </div>
                  </div>

                  {/* Prescription History List */}
                  {getFilteredPrescriptionHistory().length > 0 ? (
                    <div className="max-h-96 overflow-y-auto space-y-4">
                      {getFilteredPrescriptionHistory().map((prescription) => (
                        <div key={prescription.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center space-x-3">
                              <h3 className="font-medium text-gray-800">
                                {prescription.date.toLocaleDateString()}
                              </h3>
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                prescription.id.startsWith('pr')
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-green-100 text-green-800'
                              }`}>
                                {prescription.id.startsWith('pr') ? 'Draft' : 'Final'}
                              </span>
                            </div>
                            <button
                              onClick={() => setShowHistoryDetails(showHistoryDetails === prescription.id ? null : prescription.id)}
                              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                            >
                              {showHistoryDetails === prescription.id ? 'Hide Details' : 'Show Details'}
                            </button>
                          </div>

                          <p className="text-sm text-gray-600 mb-2">
                            <strong>Diagnosis:</strong> {prescription.diagnosis}
                          </p>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              <span><strong>Prescriber:</strong> {prescription.prescriberName}</span>
                              <span><strong>Medications:</strong> {prescription.medications.length}</span>
                            </div>
                          </div>

                          {/* Expandable Details */}
                          {showHistoryDetails === prescription.id && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                              <h4 className="font-medium text-gray-700 mb-2">Medications:</h4>
                              <div className="space-y-2">
                                {prescription.medications.map((medication, index) => (
                                  <div key={index} className="bg-gray-50 p-3 rounded-md">
                                    <div className="flex justify-between items-start">
                                      <div>
                                        <p className="font-medium text-gray-800">{medication.name}</p>
                                        <p className="text-sm text-gray-600">
                                          {medication.strength} • {medication.dosageForm}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                          {medication.frequency} for {medication.duration}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {prescription.notes && (
                                <div className="mt-4">
                                  <h4 className="font-medium text-gray-700 mb-2">Additional Notes:</h4>
                                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md">{prescription.notes}</p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-lg">
                      <p className="text-blue-700">
                        {searchTerm || dateFilter !== 'all'
                          ? 'No prescriptions match your search criteria.'
                          : 'No prescription history found for this patient.'
                        }
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Current Prescription Section */}
              <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-gray-700">
                    Current Prescription for {selectedPatient?.name || 'Selected Patient'}
                  </h2>
                  <span className="text-sm text-gray-500">
                    {currentPrescription ? `Last updated: ${currentPrescription.date.toLocaleDateString()}` : 'No prescription yet'}
                  </span>
                </div>

                {currentPrescription && currentPrescription.medications.length > 0 ? (
                  <div className="bg-gray-50 rounded-lg p-4">
                    {currentPrescription.medications.map(medication => (
                      <div key={medication.id} className="mb-4 last:mb-0 p-4 bg-white rounded-lg shadow-sm">
                        <div className="flex justify-between items-start">
                        <div>
                            <h3 className="font-medium text-blue-600">{medication.name}</h3>
                            <p className="text-sm text-gray-600">
                              {medication.strength} - {medication.frequency} - {medication.duration}
                            </p>
                          </div>
                          <button
                            onClick={() => handleRemoveMedication(currentPrescription.id, medication.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
                    <p className="text-yellow-700">No medications prescribed yet for this patient.</p>
                  </div>
                )}
              </div>

              {/* Add Medication Form */}
              <MedicationForm
                onAddMedication={(medication: Medication) => {
                  if (!selectedPatient) return;
                  const currentPrescIndex = prescriptions.findIndex(p => p.patientId === selectedPatient.id);
                  const newMed: LocalMedication = {
                    ...medication,
                    id: Math.random().toString(36).substr(2, 9),
                  };
                  let updatedPrescriptions = [...prescriptions];
                  if (currentPrescIndex >= 0) {
                    updatedPrescriptions[currentPrescIndex].medications.push(newMed);
                  } else {
                    updatedPrescriptions.push({
                      id: `pr${Date.now()}`,
                      patientId: selectedPatient.id,
                      date: new Date(),
                      medications: [newMed],
                      notes: notes,
                      diagnosis: diagnosis,
                      prescriberName: prescriberName,
                      dispenserName: dispenserName,
                      qualification: qualification,
                      registrationNumber: registrationNumber
                    });
                  }
                  setPrescriptions(updatedPrescriptions);
                }}
              />

              {/* Notes Section */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-700 mb-4">Prescription Notes</h2>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add any additional notes or instructions for the patient..."
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4">
                <button 
                  onClick={() => handleSavePrescription('draft')}
                  className="px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Save Draft
                </button>
                <button 
                  onClick={handlePrintPrescription}
                  className="px-6 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                >
                  Print Prescription
                </button>
                <button
                  onClick={() => handleSavePrescription('final')}
                  className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Save
                </button>
              </div>
            </>
          )}

          {activeTab === 'pharmacy-queue' && (
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-700 mb-4">Pharmacy History</h2>
              {pharmacyQueue.length === 0 ? (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
                  <p className="text-yellow-700">No prescriptions in the pharmacy queue.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {pharmacyQueue.map(queueItem => (
                    <div key={queueItem.id} className="bg-white rounded-lg shadow p-4 border border-gray-300 relative">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="font-medium text-gray-800">
                          {queueItem.patient.name} - {queueItem.prescription.date.toLocaleDateString()}
                        </h3>
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          queueItem.status === 'pending' ? 'bg-yellow-200 text-yellow-800' :
                          queueItem.status === 'printed' ? 'bg-blue-200 text-blue-800' :
                          'bg-green-200 text-green-800'
                        }`}>
                          {queueItem.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2"><strong>Diagnosis:</strong> {queueItem.prescription.diagnosis}</p>
                      <div className="mb-2">
                        <h4 className="text-sm font-medium text-gray-700 mb-1">Medications:</h4>
                        {queueItem.prescription.medications.map((med, idx) => (
                          <div key={idx} className="text-sm text-gray-600 ml-2">
                            • {med.name} {med.strength} - {med.frequency} for {med.duration}
                          </div>
                        ))}
                      </div>
                      <div className="flex space-x-4">
                        <button
                          onClick={() => handlePrintPharmacyPrescription(queueItem)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handlePrintPharmacyPrescription(queueItem)}
                          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                          Print
                        </button>
                        {queueItem.status === 'pending' && (
                          <button
                            onClick={() => handleMarkAsPrinted(queueItem.id)}
                            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                          >
                            Mark as Printed
                          </button>
                        )}
                        {queueItem.status === 'printed' && (
                          <button
                            onClick={() => handleMarkAsDelivered(queueItem.id)}
                            className="px-4 py-2 bg-green-800 text-white rounded-md hover:bg-green-900 focus:outline-none focus:ring-2 focus:ring-green-700"
                          >
                            Mark as Delivered
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PrescriptionPage;
