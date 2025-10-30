import { useState, useEffect } from 'react';
import PatientCard from '../components/PatientCard';
import { createPatient } from '../apiService';

function PatientRegistration() {
  const [formData, setFormData] = useState({
    name: '',
    sex: '',
    age: '',
    designation: '',
    address: '',
    region: '',
    subcity: '',
    kebele: '',
    phoneNumber: '',
    ketena: '',
    houseNumber: '',
    faculty: 'Diredawa Police Clinic'
  });

  const [showCard, setShowCard] = useState(false);
  const [generatedMRN, setGeneratedMRN] = useState('');

  useEffect(() => {
    generateMRN().then(mrn => setGeneratedMRN(mrn));
  }, []);

  const printCard = () => {
    const printContents = document.getElementById('patient-card-printable');
    if (printContents) {
      const newWindow = window.open('', '_blank');
      if (newWindow) {
        newWindow.document.write(`
          <html>
            <head>
              <title>${showCard ? 'Patient Card' : 'Patient Card Preview'} - ${formData.name}</title>
              <style>
                body { 
                  font-family: Arial, sans-serif; 
                  margin: 0; 
                  padding: 10mm; 
                  background: white;
                }
                .patient-card-print {
                  width: 100%;
                  max-width: 100%;
                  height: auto;
                  box-shadow: 0 0 10px rgba(0,0,0,0.1);
                  border: 2px solid #3b82f6;
                  padding: 10mm;
                  font-size: 12px;
                }
                @media print { 
                  body { 
                    margin: 0; 
                    padding: 0;
                    -webkit-print-color-adjust: exact;
                    color-adjust: exact;
                  }
                  .patient-card-print {
                    width: 100%;
                    max-width: 100%;
                    box-shadow: none;
                    border: 2px solid black;
                  }
                }
                @page { 
                  size: A4 landscape; 
                  margin: 10mm; 
                }
              </style>
            </head>
            <body>
              <div class="patient-card-print">
                ${printContents.innerHTML}
              </div>
            </body>
          </html>
        `);
        newWindow.document.close();
        newWindow.focus();
        newWindow.print();
        newWindow.close();
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const generateMRN = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/patients');
      const patients = await response.json();
      const nextNumber = patients.length + 1;
      return nextNumber.toString().padStart(6, '0');
    } catch (error) {
      return '000001';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const mrn = generatedMRN || await generateMRN();
    
    try {
        const patientData = {
            name: formData.name,
            email: '',
            phoneNumber: formData.phoneNumber,
            address: formData.address,
            medicalRecordNo: mrn,
            sex: formData.sex as 'Male' | 'Female',
            age: parseInt(formData.age),
            designation: formData.designation,
            region: formData.region,
            subcity: formData.subcity,
            kebele: formData.kebele,
            ketena: formData.ketena,
            houseNumber: formData.houseNumber,
            faculty: formData.faculty,
            dateOfRegistration: new Date().toISOString()
        };

      const patient = await createPatient(patientData);
      setGeneratedMRN(mrn);
      setShowCard(true);
      console.log('Patient registered successfully:', patient);

      // Open print window with only the patient card content
      setTimeout(() => {
        printCard();
      }, 500);
      
              // Reset form after successful registration
              setFormData({
                name: '',
                sex: '',
                age: '',
                designation: '',
                address: '',
                region: '',
                subcity: '',
                kebele: '',
                phoneNumber: '',
                ketena: '',
                houseNumber: '',
                faculty: 'Diredawa Police Clinic'
              });
    } catch (error: any) {
      console.error('Error registering patient:', error);
      alert(`Error registering patient: ${error.message || 'Please check your connection and try again.'}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Patient Registration</h1>
          <p className="text-gray-600 mt-1">Register a new patient in the system</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Registration Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-2 mb-6">
              <span className="text-2xl">👤</span>
              <h2 className="text-xl font-semibold text-gray-900">Patient Information</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter patient's full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sex *
                  </label>
                  <select
                    name="sex"
                    value={formData.sex}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select sex</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Age *
                  </label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    required
                    min="0"
                    max="150"
                    onKeyPress={(e) => {
                      if (!/[0-9]/.test(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter age"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Designation
                  </label>
                  <input
                    type="text"
                    name="designation"
                    value={formData.designation}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Job title or designation"
                  />
                </div>
              </div>

              {/* Address Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">📍 Address Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Address
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Street address"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Region
                    </label>
                    <input
                      type="text"
                      name="region"
                      value={formData.region}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Region"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Subcity
                    </label>
                    <input
                      type="text"
                      name="subcity"
                      value={formData.subcity}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Subcity"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Kebele
                    </label>
                    <input
                      type="text"
                      name="kebele"
                      value={formData.kebele}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Kebele"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ketena
                    </label>
                    <input
                      type="text"
                      name="ketena"
                      value={formData.ketena}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ketena"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      House Number
                    </label>
                    <input
                      type="text"
                      name="houseNumber"
                      value={formData.houseNumber}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="House number"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">📞 Contact Information</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    pattern="[0-9+\-\s()]*"
                    onKeyPress={(e) => {
                      if (!/[0-9+\-\s()]/.test(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Phone number"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-6 border-t">
                <button
                  type="button"
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Register Patient
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Patient Card Preview */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">🎫 Patient Card Preview</h3>
            {formData.name ? (
              <div id="patient-card-printable">
                <PatientCard
                  patient={{
                    id: 'preview',
                    medicalRecordNo: generatedMRN || 'Generating...',
                    name: formData.name,
                    sex: (formData.sex as 'Male' | 'Female') || undefined,
                    age: formData.age ? parseInt(formData.age) : 0,
                    designation: formData.designation || undefined,
                    address: formData.address || undefined,
                    region: formData.region || undefined,
                    subcity: formData.subcity || undefined,
                    kebele: formData.kebele || undefined,
                    phoneNumber: formData.phoneNumber || undefined,
                    ketena: formData.ketena || undefined,
                    houseNumber: formData.houseNumber || undefined,
                    dateOfRegistration: new Date().toLocaleDateString(),
                    faculty: formData.faculty
                  }}
                  isPreview={!showCard}
                />
                <button
                  onClick={printCard}
                  className="mt-3 w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors print:hidden"
                >
                  🖨️ Print Patient Card
                </button>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <span className="text-4xl mb-4 block">🎫</span>
                <p>Patient card preview will appear here as you fill the form</p>
              </div>
            )}
          </div>

          {/* Registration Tips */}
          <div className="bg-blue-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">💡 Registration Tips</h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li>• Ensure all required fields are filled</li>
              <li>• Double-check patient information</li>
              <li>• Medical Record Number is auto-generated</li>
              <li>• Patient card can be printed after registration</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PatientRegistration;
