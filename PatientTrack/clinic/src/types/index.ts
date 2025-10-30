export interface Patient {
  id: string;
  medicalRecordNo: string;
  name: string;
  sex: 'Male' | 'Female';
  age: number;
  designation?: string;
  address?: string;
  region?: string;
  subcity?: string;
  kebele?: string;
  phoneNumber?: string;
  ketena?: string;
  houseNumber?: string;
  dateOfRegistration: string;
  faculty: string;
  email?: string;
}

export interface Visit {
  id: string;
  patientId: string;
  date: string;
  diagnosis: string;
  serialNumber: string;
  shortDescription: string;
}

export interface LabTest {
  id: string;
  patientId: string;
  lsbId: string;
  date: string;
  specimenType: string;
  patientLocation: string;
  specimenCollectionDate: string;
  specimenCollectionTime: string;
  requestedBy: string;
  department: string;
  receivedInLabDate: string;
  clinicalHistory: string;
  testResults: TestResult[];
  generalComments: string;
  testDoneBy: string;
  resultReviewedBy: string;
}

export interface TestResult {
  testType: string;
  measurement: string;
  result: string;
  referenceRange: string;
  unit: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  date: string;
  diagnosis: string;
  medications: Medication[];
  prescriberName: string;
  dispenserName: string;
  qualification: string;
  registrationNumber: string;
}

export interface Medication {
  name: string;
  strength: string;
  dosageForm: string;
  frequency?: string;
  duration?: string;
}

export interface TracerCard {
  id: string;
  patientId: string;
  facultyName: string;
  mrn: string;
  patientName: string;
  movements: TracerMovement[];
}

export interface TracerMovement {
  number: string;
  personSentTo: string;
  receiverSignature: string;
  date: string;
}

export type UserRole = 'admin' | 'doctor' | 'laboratorist' | 'folder-employee';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
}
