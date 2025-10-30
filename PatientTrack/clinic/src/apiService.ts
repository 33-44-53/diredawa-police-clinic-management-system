import { Patient } from './types';

// Interface for creating a new patient (without id and with email)
interface CreatePatientData {
  name: string;
  email: string;
  phoneNumber: string;
  address: string;
  medicalRecordNo: string;
  sex: 'Male' | 'Female';
  age: number;
  designation: string;
  region: string;
  subcity: string;
  kebele: string;
  ketena: string;
  houseNumber: string;
  faculty: string;
  dateOfRegistration: string;
}

const API_URL = 'http://127.0.0.1:8000/api/patients';

export const fetchPatients = async (): Promise<Patient[]> => {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error('Failed to fetch patients');
    }
    return response.json();
};

export const fetchPatient = async (id: string): Promise<Patient> => {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
        throw new Error('Failed to fetch patient');
    }
    return response.json();
};

export const createPatient = async (patientData: CreatePatientData): Promise<Patient> => {
    // Convert camelCase to snake_case for backend compatibility
    const backendPatientData = {
        name: patientData.name,
        email: patientData.email,
        phone_number: patientData.phoneNumber,
        address: patientData.address,
        medical_record_no: patientData.medicalRecordNo,
        sex: patientData.sex,
        age: patientData.age,
        designation: patientData.designation,
        region: patientData.region,
        subcity: patientData.subcity,
        kebele: patientData.kebele,
        ketena: patientData.ketena,
        house_number: patientData.houseNumber,
        faculty: patientData.faculty,
        date_of_registration: patientData.dateOfRegistration
    };

    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(backendPatientData),
    });
    
    if (!response.ok) {
        // Try to parse the error response as JSON
        let errorMessage = 'Failed to create patient';
        try {
            const errorData = await response.json();
            if (errorData.message) {
                errorMessage = errorData.message;
            } else if (errorData.errors) {
                // Handle Laravel validation errors
                const errorMessages = Object.values(errorData.errors).flat();
                errorMessage = errorMessages.join(', ');
            }
        } catch (e) {
            // If parsing fails, use the generic error message
        }
        throw new Error(errorMessage);
    }
    
    return response.json();
};

export const updatePatient = async (id: string, patientData: Partial<CreatePatientData>): Promise<Patient> => {
    // Convert camelCase to snake_case for backend compatibility
    const backendPatientData: any = {};
    if (patientData.name) backendPatientData.name = patientData.name;
    if (patientData.email) backendPatientData.email = patientData.email;
    if (patientData.phoneNumber) backendPatientData.phone_number = patientData.phoneNumber;
    if (patientData.address) backendPatientData.address = patientData.address;
    if (patientData.medicalRecordNo) backendPatientData.medical_record_no = patientData.medicalRecordNo;
    if (patientData.sex) backendPatientData.sex = patientData.sex;
    if (patientData.age) backendPatientData.age = patientData.age;
    if (patientData.designation) backendPatientData.designation = patientData.designation;
    if (patientData.region) backendPatientData.region = patientData.region;
    if (patientData.subcity) backendPatientData.subcity = patientData.subcity;
    if (patientData.kebele) backendPatientData.kebele = patientData.kebele;
    if (patientData.ketena) backendPatientData.ketena = patientData.ketena;
    if (patientData.houseNumber) backendPatientData.house_number = patientData.houseNumber;
    if (patientData.faculty) backendPatientData.faculty = patientData.faculty;
    if (patientData.dateOfRegistration) backendPatientData.date_of_registration = patientData.dateOfRegistration;

    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(backendPatientData),
    });
    if (!response.ok) {
        throw new Error('Failed to update patient');
    }
    return response.json();
};

export const deletePatient = async (id: string): Promise<void> => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Failed to delete patient');
    }
};

// Visit Summaries API functions
export const fetchVisitSummaries = async (patientId: string): Promise<any[]> => {
    const response = await fetch(`http://127.0.0.1:8000/api/patients/${patientId}/visit-summaries`);
    if (!response.ok) {
        throw new Error('Failed to fetch visit summaries');
    }
    return response.json();
};

export const createVisitSummary = async (visitSummaryData: any): Promise<any> => {
    const response = await fetch(`http://127.0.0.1:8000/api/patients/${visitSummaryData.patient_id}/visit-summaries`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(visitSummaryData),
    });
    if (!response.ok) {
        throw new Error('Failed to create visit summary');
    }
    return response.json();
};

export const updateVisitSummary = async (id: string, visitSummaryData: any): Promise<any> => {
    const response = await fetch(`http://127.0.0.1:8000/api/visit-summaries/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(visitSummaryData),
    });
    if (!response.ok) {
        throw new Error('Failed to update visit summary');
    }
    return response.json();
};

export const deleteVisitSummary = async (id: string): Promise<void> => {
    const response = await fetch(`http://127.0.0.1:8000/api/visit-summaries/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Failed to delete visit summary');
    }
};

export const updateLabResult = async (id: string, labResultData: any): Promise<any> => {
    const response = await fetch(`http://127.0.0.1:8000/api/lab-results/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(labResultData),
    });
    if (!response.ok) {
        throw new Error('Failed to update lab result');
    }
    return response.json();
};

export const deleteLabResult = async (id: string): Promise<void> => {
    const response = await fetch(`http://127.0.0.1:8000/api/lab-results/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Failed to delete lab result');
    }
};

export const fetchPrescriptions = async (patientId: string, status?: 'draft' | 'final'): Promise<any[]> => {
    let url = `http://127.0.0.1:8000/api/patients/${patientId}/prescriptions`;
    if (status) {
        url += `?status=${status}`;
    }
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Failed to fetch prescriptions');
    }
    return response.json();
};

export const createPrescription = async (patientId: string, prescriptionData: any): Promise<any> => {
    const response = await fetch(`http://127.0.0.1:8000/api/patients/${patientId}/prescriptions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(prescriptionData),
    });
    
    if (!response.ok) {
        // Try to parse the error response as JSON
        let errorMessage = 'Failed to create prescription';
        try {
            const errorData = await response.json();
            if (errorData.message) {
                errorMessage = errorData.message;
            } else if (errorData.errors) {
                // Handle Laravel validation errors
                const errorMessages = Object.values(errorData.errors).flat();
                errorMessage = errorMessages.join(', ');
            }
        } catch (e) {
            // If parsing fails, use the generic error message
        }
        throw new Error(errorMessage);
    }
    
    return response.json();
};

export const updatePrescription = async (id: string, prescriptionData: any): Promise<any> => {
    const response = await fetch(`http://127.0.0.1:8000/api/prescriptions/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(prescriptionData),
    });

    if (!response.ok) {
        // Try to parse the error response as JSON
        let errorMessage = 'Failed to update prescription';
        try {
            const errorData = await response.json();
            if (errorData.message) {
                errorMessage = errorData.message;
            } else if (errorData.errors) {
                // Handle Laravel validation errors
                const errorMessages = Object.values(errorData.errors).flat();
                errorMessage = errorMessages.join(', ');
            }
        } catch (e) {
            // If parsing fails, use the generic error message
        }
        throw new Error(errorMessage);
    }

    return response.json();
};

export const deletePrescription = async (id: string): Promise<void> => {
    const response = await fetch(`http://127.0.0.1:8000/api/prescriptions/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Failed to delete prescription');
    }
};

export const fetchAllPrescriptions = async (): Promise<any[]> => {
    const response = await fetch('http://127.0.0.1:8000/api/prescriptions');
    if (!response.ok) {
        throw new Error('Failed to fetch all prescriptions');
    }
    return response.json();
};

// Lab Results API functions
export const fetchLabResults = async (patientId: string): Promise<any[]> => {
    const response = await fetch(`http://127.0.0.1:8000/api/patients/${patientId}/lab-results`);
    if (!response.ok) {
        throw new Error('Failed to fetch lab results');
    }
    return response.json();
};

export const createLabResult = async (patientId: string, labResultData: any): Promise<any> => {
    const response = await fetch(`http://127.0.0.1:8000/api/patients/${patientId}/lab-results`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(labResultData),
    });

    if (!response.ok) {
        // Try to parse the error response as JSON
        let errorMessage = 'Failed to create lab result';
        try {
            const errorData = await response.json();
            if (errorData.message) {
                errorMessage = errorData.message;
            } else if (errorData.errors) {
                // Handle Laravel validation errors
                const errorMessages = Object.values(errorData.errors).flat();
                errorMessage = errorMessages.join(', ');
            }
        } catch (e) {
            // If parsing fails, use the generic error message
        }
        throw new Error(errorMessage);
    }

    return response.json();
};

// Dashboard API functions
export const fetchDashboardStatistics = async (startDate?: string, endDate?: string): Promise<any> => {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);

    const url = `http://127.0.0.1:8000/api/dashboard/statistics${params.toString() ? '?' + params.toString() : ''}`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Failed to fetch dashboard statistics');
    }
    return response.json();
};

export const fetchMonthlyAnalytics = async (year?: number, month?: number): Promise<any> => {
    const params = new URLSearchParams();
    if (year) params.append('year', year.toString());
    if (month) params.append('month', month.toString());

    const url = `http://127.0.0.1:8000/api/dashboard/monthly-analytics${params.toString() ? '?' + params.toString() : ''}`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Failed to fetch monthly analytics');
    }
    return response.json();
};

export const fetchRecentPatients = async (limit?: number): Promise<any[]> => {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());

    const url = `http://127.0.0.1:8000/api/dashboard/recent-patients${params.toString() ? '?' + params.toString() : ''}`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Failed to fetch recent patients');
    }
    return response.json();
};

export const fetchChartData = async (period?: string, months?: number): Promise<any[]> => {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    if (months) params.append('months', months.toString());

    const url = `http://127.0.0.1:8000/api/dashboard/chart-data${params.toString() ? '?' + params.toString() : ''}`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Failed to fetch chart data');
    }
    return response.json();
};

export const exportDashboardData = async (type?: string, startDate?: string, endDate?: string): Promise<any> => {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);

    const url = `http://127.0.0.1:8000/api/dashboard/export${params.toString() ? '?' + params.toString() : ''}`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Failed to export dashboard data');
    }
    return response.json();
};


