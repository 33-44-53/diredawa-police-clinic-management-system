import { useState } from 'react';
import { createLabResult } from '../apiService';

interface LabFormProps {
  patient: any;
  onBack: () => void;
  onSave?: () => void;
  labRequestId?: number;
  requestedTests?: string;
  requestedSpecimen?: string;
  requestingDoctor?: string;
}

interface LabTest {
  name: string;
  unit: string;
  range: string;
}

interface TestTypeConfig {
  icon: string;
  measurements: LabTest[];
}

function LabForm({ patient, onBack, labRequestId, requestedTests, requestedSpecimen, requestingDoctor }: LabFormProps) {
  const [selectedTests, setSelectedTests] = useState<string[]>([]);
  const [testResults, setTestResults] = useState<any>({});
  
  const currentUser = (() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  })();
  
  const [formData, setFormData] = useState({
    lsbId: `LSB${Date.now()}`,
    specimenType: requestedSpecimen || '',
    specimenCollectionDate: new Date().toISOString().split('T')[0],
    specimenCollectionTime: new Date().toTimeString().split(' ')[0],
    requestedBy: requestingDoctor || '',
    receivedInLabDate: new Date().toISOString().split('T')[0],
    generalComments: '',
    testDoneBy: currentUser?.name || ''
  });

  // Pre-select tests from lab request
  useState(() => {
    if (requestedTests) {
      const testsArray = requestedTests.split(',').map(t => t.trim());
      const matchedTests: string[] = [];
      const initialResults: any = {};
      
      testsArray.forEach(requestedTest => {
        // Map requested test names to test type categories
        const testMapping: Record<string, string> = {
          'CBC': 'Hematology',
          'Blood Sugar': 'Chemistry',
          'Urinalysis': 'Urinalysis',
          'Stool Examination': 'Parasitology',
          'Liver Function Test': 'Chemistry',
          'Kidney Function Test': 'Chemistry',
          'Lipid Profile': 'Chemistry',
          'Thyroid Function Test': 'Hormonal',
          'HIV Test': 'Serology',
          'Hepatitis Panel': 'Serology',
          'Malaria Test': 'Parasitology'
        };
        
        const testType = testMapping[requestedTest];
        if (testType && !matchedTests.includes(testType)) {
          matchedTests.push(testType);
          initialResults[testType] = {};
        }
      });
      
      setSelectedTests(matchedTests);
      setTestResults(initialResults);
    }
  });

  
  const testTypes: Record<string, TestTypeConfig> = {
    'Hematology': {
      icon: '🩸',
      measurements: [
        { name: 'WBC', unit: '×10³/μL', range: '4.0-11.0' },
        { name: 'RBC', unit: '×10⁶/μL', range: '4.5-5.5' },
        { name: 'HGB', unit: 'g/dL', range: '12.0-16.0' },
        { name: 'HCT', unit: '%', range: '36-46' },
        { name: 'Platelet', unit: '×10³/μL', range: '150-450' },
        { name: 'Lymphocyte', unit: '%', range: '20-40' },
        { name: 'Neutrophil', unit: '%', range: '50-70' },
        { name: 'Basophil', unit: '%', range: '0-2' },
        { name: 'Eosinophil', unit: '%', range: '1-4' },
        { name: 'Monocyte', unit: '%', range: '2-8' }
      ]
    },
    'Serology': {
      icon: '🧪',
      measurements: [
        { name: 'Widal H Ag', unit: '', range: 'Negative' },
        { name: 'Widal O Ag', unit: '', range: 'Negative' },
        { name: 'Weil-Felix Proteus OX19 Ag', unit: '', range: 'Negative' },
        { name: 'Hepatitis B Surface Antigen', unit: '', range: 'Negative' },
        { name: 'HCV', unit: '', range: 'Negative' },
        { name: 'H.Pylori Ab (Blood)', unit: '', range: 'Negative' },
        { name: 'H.Pylori Ag (Stool)', unit: '', range: 'Negative' },
        { name: 'VDRL/RPR', unit: '', range: 'Non-Reactive' },
        { name: 'Pregnancy (HCG)', unit: '', range: 'Negative' },
        { name: 'RF (Rheumatoid Factor)', unit: 'IU/mL', range: '<20' },
        { name: 'ASO Titration', unit: 'IU/mL', range: '<200' },
        { name: 'Vibrio Cholera (RDT)', unit: '', range: 'Negative' }
      ]
    },
    'Urinalysis': {
      icon: '🥤',
      measurements: [
        { name: 'Color', unit: '', range: 'Yellow' },
        { name: 'Specific Gravity', unit: '', range: '1.003-1.030' },
        { name: 'pH', unit: '', range: '5.0-8.0' },
        { name: 'Albumin', unit: '', range: 'Negative' },
        { name: 'Sugar', unit: '', range: 'Negative' },
        { name: 'Ketone', unit: '', range: 'Negative' },
        { name: 'Bilirubin', unit: '', range: 'Negative' },
        { name: 'Urobilinogen', unit: '', range: 'Normal' },
        { name: 'Nitrate', unit: '', range: 'Negative' },
        { name: 'Blood', unit: '', range: 'Negative' },
        { name: 'Leukocyte', unit: '', range: 'Negative' }
      ]
    },
    'Chemistry': {
      icon: '⚗️',
      measurements: [
        { name: 'FBS', unit: 'mg/dL', range: '70-100' },
        { name: 'RBS', unit: 'mg/dL', range: '70-140' },
        { name: 'SGOT', unit: 'U/L', range: '5-40' },
        { name: 'SGPT', unit: 'U/L', range: '5-40' },
        { name: 'ALP', unit: 'U/L', range: '44-147' },
        { name: 'Alpha Amylase', unit: 'U/L', range: '25-125' },
        { name: 'D.Bilirubin', unit: 'mg/dL', range: '0.0-0.3' },
        { name: 'T.Bilirubin', unit: 'mg/dL', range: '0.3-1.2' },
        { name: 'BUN/Urea', unit: 'mg/dL', range: '7-20' },
        { name: 'Creatinine', unit: 'mg/dL', range: '0.6-1.2' },
        { name: 'T.Cholesterol', unit: 'mg/dL', range: '<200' },
        { name: 'LDH', unit: 'U/L', range: '140-280' },
        { name: 'HDL', unit: 'mg/dL', range: '>40' },
        { name: 'Total Protein', unit: 'g/dL', range: '6.0-8.3' }
      ]
    },
    'Parasitology': {
      icon: '🦠',
      measurements: [
        { name: 'Blood Film', unit: '', range: 'No parasites seen' },
        { name: 'Stool Exam', unit: '', range: 'No parasites seen' },
        { name: 'Appearance', unit: '', range: 'Formed' },
        { name: 'Consistency', unit: '', range: 'Soft' },
        { name: 'Mucus', unit: '', range: 'Negative' },
        { name: 'Pus Cells', unit: '/hpf', range: '0-2' },
        { name: 'Bacteria', unit: '', range: 'Few' },
        { name: 'Ova/Parasites', unit: '', range: 'Not seen' }
      ]
    },
    'Immunohematology': {
      icon: '🩸',
      measurements: [
        { name: 'Blood Group', unit: '', range: 'A/B/AB/O' },
        { name: 'Rh', unit: '', range: 'Positive/Negative' },
        { name: 'Crossmatch', unit: '', range: 'Compatible' }
      ]
    },
    'Microbiology': {
      icon: '🔬',
      measurements: [
        { name: 'Gram Stain', unit: '', range: 'No organisms seen' },
        { name: 'KOH', unit: '', range: 'Negative' }
      ]
    },
    'Coagulation': {
      icon: '⏱️',
      measurements: [
        { name: 'PT', unit: 'seconds', range: '11-13' },
        { name: 'PTT', unit: 'seconds', range: '25-35' },
        { name: 'INR', unit: '', range: '0.8-1.2' }
      ]
    },
    'Electrolyte': {
      icon: '⚡',
      measurements: [
        { name: 'Na', unit: 'mEq/L', range: '136-145' },
        { name: 'K', unit: 'mEq/L', range: '3.5-5.0' },
        { name: 'Cl', unit: 'mEq/L', range: '98-107' },
        { name: 'Mg', unit: 'mg/dL', range: '1.7-2.2' },
        { name: 'Ca', unit: 'mg/dL', range: '8.5-10.5' },
        { name: 'P', unit: 'mg/dL', range: '2.5-4.5' }
      ]
    },
    'Hormonal': {
      icon: '🧬',
      measurements: [
        { name: 'Total Thyroxine (T4)', unit: 'μg/dL', range: '4.5-12.0' },
        { name: 'T3', unit: 'ng/dL', range: '80-200' },
        { name: 'TSH', unit: 'μIU/mL', range: '0.4-4.0' },
        { name: 'FSH', unit: 'mIU/mL', range: '1.5-12.4' }
      ]
    }
  };

  const handleTestSelection = (testType: string) => {
    if (selectedTests.includes(testType)) {
      setSelectedTests(selectedTests.filter(t => t !== testType));
      const newResults = { ...testResults };
      delete newResults[testType];
      setTestResults(newResults);
    } else {
      setSelectedTests([...selectedTests, testType]);
      setTestResults({
        ...testResults,
        [testType]: {}
      });
    }
  };

  const handleResultChange = (testType: string, measurement: string, value: string) => {
    setTestResults({
      ...testResults,
      [testType]: {
        ...testResults[testType],
        [measurement]: value
      }
    });
  };

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Required field validation
    if (!formData.specimenType) newErrors.specimenType = 'Specimen type is required';
    if (!formData.requestedBy) newErrors.requestedBy = 'Requested by is required';
    if (selectedTests.length === 0) newErrors.tests = 'At least one test must be selected';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      alert('Please fill in all required fields');
      return;
    }

    // Debug: Log patient information
    console.log('Patient object:', patient);
    console.log('Patient ID:', patient.id);
    console.log('Patient ID type:', typeof patient.id);

    setIsSubmitting(true);
    try {
      // Transform the test data to match the expected format in PatientFolder.tsx
      const formattedTests = [];
      for (const testType of selectedTests) {
        const testResultsForType = testResults[testType] || {};
        const testConfig = testTypes[testType];
        
        for (const measurement of testConfig.measurements) {
          const resultValue = testResultsForType[measurement.name];
          if (resultValue) {
            formattedTests.push({
              name: measurement.name,
              measurement: measurement.unit,
              result: resultValue,
              referenceRange: measurement.range,
              status: 'normal' // You might want to add logic to determine status based on result vs range
            });
          }
        }
      }

      const labResultData = {
        patient_id: patient.id,
        lab_id: formData.lsbId,
        specimen_type: formData.specimenType,
        collection_date_time: formData.specimenCollectionDate + ' ' + formData.specimenCollectionTime,
        requested_by: formData.requestedBy,
        department: '',
        received_in_lab: formData.receivedInLabDate,
        clinical_history: '',
        tests: formattedTests,
        general_comments: formData.generalComments,
        test_done_by: formData.testDoneBy,
        result_reviewed_by: ''
      };

      await createLabResult(patient.id.toString(), labResultData);
      
      // Mark lab request as completed if it exists
      if (labRequestId) {
        try {
          await fetch(`http://localhost:8000/api/lab-requests/${labRequestId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
              status: 'completed',
              results: { lab_result_data: labResultData }
            })
          });
        } catch (error) {
          console.error('Failed to update lab request status:', error);
        }
      }
      
      alert('Lab results saved successfully! Doctor has been notified.');
      onBack();
    } catch (error: any) {
      console.error('Failed to save lab results:', error);
      // Show detailed error message from backend if available
      const errorMessage = error.message || 'Failed to save lab results. Please check all required fields and try again.';
      alert(`Error: ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
    }
  };



  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-800"
          >
            <span>←</span>
            <span>Back to Lab Dashboard</span>
          </button>
          <div className="h-6 w-px bg-gray-300"></div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Laboratory Test Form</h1>
            <p className="text-gray-600">Patient: {patient.name} • MRN: {patient.medicalRecordNo}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Patient & Specimen Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">📋 Patient & Specimen Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">LSB ID</label>
              <input
                type="text"
                value={formData.lsbId}
                onChange={(e) => setFormData({...formData, lsbId: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                readOnly
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Specimen Type</label>
              <select
                value={formData.specimenType}
                onChange={(e) => setFormData({...formData, specimenType: e.target.value})}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.specimenType ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select specimen type</option>
                <option value="Blood">Blood</option>
                <option value="Urine">Urine</option>
                <option value="Stool">Stool</option>
                <option value="Sputum">Sputum</option>
                <option value="Other">Other</option>
              </select>
              {errors.specimenType && (
                <p className="mt-1 text-sm text-red-600">{errors.specimenType}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Collection Date</label>
              <input
                type="date"
                value={formData.specimenCollectionDate}
                onChange={(e) => setFormData({...formData, specimenCollectionDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Collection Time</label>
              <input
                type="time"
                value={formData.specimenCollectionTime}
                onChange={(e) => setFormData({...formData, specimenCollectionTime: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Requested By</label>
              <input
                type="text"
                value={formData.requestedBy}
                onChange={(e) => setFormData({...formData, requestedBy: e.target.value})}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.requestedBy ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Doctor name"
              />
              {errors.requestedBy && (
                <p className="mt-1 text-sm text-red-600">{errors.requestedBy}</p>
              )}
            </div>
          </div>
        </div>

        {/* Test Selection */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">🔬 Select Tests to Perform</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(testTypes).map(([testType, config]) => (
              <button
                key={testType}
                type="button"
                onClick={() => handleTestSelection(testType)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedTests.includes(testType)
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <div className="text-2xl mb-2">{config.icon}</div>
                <div className="text-sm font-medium">{testType}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Test Results */}
        {selectedTests.length > 0 && (
          <div className="space-y-6">
            {selectedTests.map((testType) => (
              <div key={testType} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <span>{testTypes[testType].icon}</span>
                  <span>{testType} Results</span>
                </h3>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 px-3 font-medium text-gray-700">Test</th>
                        <th className="text-left py-2 px-3 font-medium text-gray-700">Result</th>
                        <th className="text-left py-2 px-3 font-medium text-gray-700">Unit</th>
                        <th className="text-left py-2 px-3 font-medium text-gray-700">Reference Range</th>
                      </tr>
                    </thead>
                    <tbody>
                      {testTypes[testType].measurements.map((measurement, index) => (
                        <tr key={index} className="border-b border-gray-100">
                          <td className="py-2 px-3 text-sm font-medium text-gray-900">
                            {measurement.name}
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="text"
                              value={testResults[testType]?.[measurement.name] || ''}
                              onChange={(e) => handleResultChange(testType, measurement.name, e.target.value)}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                              placeholder="Enter result"
                            />
                          </td>
                          <td className="py-2 px-3 text-sm text-gray-600">
                            {measurement.unit}
                          </td>
                          <td className="py-2 px-3 text-sm text-gray-600">
                            {measurement.range}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Comments and Signatures */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">📝 Comments & Signatures</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">General Comments</label>
              <textarea
                value={formData.generalComments}
                onChange={(e) => setFormData({...formData, generalComments: e.target.value})}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Enter any additional comments or observations"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Test Done By</label>
              <input
                type="text"
                value={formData.testDoneBy}
                onChange={(e) => setFormData({...formData, testDoneBy: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-50"
                placeholder="Lab technician name"
                readOnly
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            💾 Save and Send to OPD
          </button>
        </div>
      </form>
    </div>
  );
}

export default LabForm;
