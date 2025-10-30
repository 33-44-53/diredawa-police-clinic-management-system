import { Patient } from "../types";

interface PatientCardProps {
  patient: Patient;
  isPreview?: boolean;
}

function PatientCard({ patient, isPreview = false }: PatientCardProps) {
  const handlePrint = () => {
    if (!isPreview) window.print();
  };

  if (isPreview) {
    return (
      <div className="bg-white border border-gray-300 rounded-lg p-6 shadow-md max-w-3xl mx-auto">
        <div className="text-center border-b border-gray-300 pb-3 mb-4">
          <h3 className="text-xl font-bold text-blue-900 uppercase">
            Diredawa Police Clinic
          </h3>
          <p className="text-sm text-blue-700">{patient.faculty}</p>
        </div>

        <div className="flex gap-6">
          <div className="flex-1">
            <div className="bg-blue-50 border border-blue-300 rounded p-3 mb-4 text-center">
              <p className="text-sm text-blue-700 font-semibold">Medical Record Number</p>
              <p className="text-lg font-bold text-blue-900">{patient.medicalRecordNo}</p>
            </div>
            <h4 className="font-bold text-gray-800 mb-2 text-sm">Personal Information</h4>
            <div className="space-y-1 text-sm">
              <div><span className="font-semibold text-gray-700">Name:</span> {patient.name}</div>
              <div><span className="font-semibold text-gray-700">Age:</span> {patient.age} yrs</div>
              <div><span className="font-semibold text-gray-700">Sex:</span> {patient.sex}</div>
              <div><span className="font-semibold text-gray-700">Phone:</span> {patient.phoneNumber}</div>
              <div><span className="font-semibold text-gray-700">Designation:</span> {patient.designation}</div>
              <div><span className="font-semibold text-gray-700">Reg Date:</span> {patient.dateOfRegistration}</div>
            </div>
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-gray-800 mb-2 text-sm">Address Information</h4>
            <div className="space-y-1 text-sm">
              <div><span className="font-semibold text-gray-700">Region:</span> {patient.region}</div>
              <div><span className="font-semibold text-gray-700">Subcity:</span> {patient.subcity}</div>
              <div><span className="font-semibold text-gray-700">Kebele:</span> {patient.kebele}</div>
              <div><span className="font-semibold text-gray-700">Ketena:</span> {patient.ketena}</div>
              <div><span className="font-semibold text-gray-700">House #:</span> {patient.houseNumber}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 print:p-0">
      <div className="bg-white border-2 border-blue-300 rounded-lg p-8 max-w-5xl mx-auto print:shadow-none print:border-black print:w-full print:max-w-none print:mx-0 print:p-4">
        <div className="text-center border-b-2 border-blue-300 pb-4 mb-4 print:text-xl">
          <h1 className="text-2xl font-bold text-blue-900 uppercase print:text-3xl">🏥 Diredawa Police Clinic</h1>
          <h2 className="text-lg font-semibold text-blue-800 mt-1 print:text-xl">
            Patient Medical Card
          </h2>
        </div>

        <div className="bg-blue-50 border-2 border-blue-300 rounded p-4 mb-6 text-center print:text-lg">
          <p className="text-sm text-blue-700 font-semibold uppercase print:text-base">
            Medical Record Number
          </p>
          <p className="text-2xl font-bold text-blue-900 font-mono print:text-3xl">
            {patient.medicalRecordNo}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-lg print:text-xl">
          <div>
            <p className="text-gray-600 font-semibold uppercase text-base print:text-lg">Full Name</p>
            <p className="text-gray-900 print:text-2xl">{patient.name}</p>
          </div>
          <div>
            <p className="text-gray-600 font-semibold uppercase text-base print:text-lg">Age</p>
            <p className="print:text-2xl">{patient.age} yrs</p>
          </div>

          <div>
            <p className="text-gray-600 font-semibold uppercase text-base print:text-lg">Sex</p>
            <p className="print:text-2xl">{patient.sex}</p>
          </div>
          <div>
            <p className="text-gray-600 font-semibold uppercase text-base print:text-lg">Reg Date</p>
            <p className="print:text-2xl">{patient.dateOfRegistration}</p>
          </div>

          {patient.designation && (
            <div>
              <p className="text-gray-600 font-semibold uppercase text-base print:text-lg">Designation</p>
              <p className="print:text-2xl">{patient.designation}</p>
            </div>
          )}
          {patient.phoneNumber && (
            <div>
              <p className="text-gray-600 font-semibold uppercase text-base print:text-lg">Phone</p>
              <p className="print:text-2xl">{patient.phoneNumber}</p>
            </div>
          )}
          {patient.region && (
            <div>
              <p className="text-gray-600 font-semibold uppercase text-base print:text-lg">Region</p>
              <p className="print:text-2xl">{patient.region}</p>
            </div>
          )}
          {patient.subcity && (
            <div>
              <p className="text-gray-600 font-semibold uppercase text-base print:text-lg">Subcity</p>
              <p className="print:text-2xl">{patient.subcity}</p>
            </div>
          )}
          {patient.kebele && (
            <div>
              <p className="text-gray-600 font-semibold uppercase text-base print:text-lg">Kebele</p>
              <p className="print:text-2xl">{patient.kebele}</p>
            </div>
          )}
          {patient.ketena && (
            <div>
              <p className="text-gray-600 font-semibold uppercase text-base print:text-lg">Ketena</p>
              <p className="print:text-2xl">{patient.ketena}</p>
            </div>
          )}
          {patient.houseNumber && (
            <div>
              <p className="text-gray-600 font-semibold uppercase text-base print:text-lg">House #</p>
              <p className="print:text-2xl">{patient.houseNumber}</p>
            </div>
          )}
        </div>

        <div className="border-t mt-6 pt-3 text-center text-base text-gray-700 print:text-lg">
          <p className="text-blue-800 font-semibold print:text-xl">
            ⚠️ Keep this card safe and bring it for all visits
          </p>
          <p className="print:text-lg">Issued by: Diredawa Police Clinic — Medical Records Department</p>
        </div>
      </div>
    </div>
  );
}

export default PatientCard;
