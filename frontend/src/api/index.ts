import apiClient from './client';
import {
  User,
  Patient,
  PatientCreate,
  PatientUpdate,
  PaginatedPatientsResponse,
  Assessment,
  AssessmentCreate,
  PredictionResponse,
  RiskHistoryItem,
  RiskDistribution,
  HighRiskPatient,
  AssessmentSummary,
  RiskExplanationResponse,
} from '../types';

export const authApi = {
  login: async (email: string, pass: string): Promise<{ access_token: string; token_type: string }> => {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', pass);

    const response = await apiClient.post('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
};

export const patientsApi = {
  createPatient: async (data: PatientCreate): Promise<Patient> => {
    const response = await apiClient.post('/patients', data);
    return response.data;
  },

  getPatients: async (page = 1, limit = 10, search?: string): Promise<PaginatedPatientsResponse> => {
    const params: any = { page, limit };
    if (search) params.search = search;
    const response = await apiClient.get('/patients', { params });
    return response.data;
  },

  getPatient: async (id: number): Promise<Patient> => {
    const response = await apiClient.get(`/patients/${id}`);
    return response.data;
  },

  updatePatient: async (id: number, data: PatientUpdate): Promise<Patient> => {
    const response = await apiClient.put(`/patients/${id}`, data);
    return response.data;
  },

  deletePatient: async (id: number): Promise<void> => {
    await apiClient.delete(`/patients/${id}`);
  },

  getRiskHistory: async (id: number): Promise<RiskHistoryItem[]> => {
    const response = await apiClient.get(`/patients/${id}/risk-history`);
    return response.data;
  },

  getPatientRiskExplanation: async (id: number): Promise<RiskExplanationResponse> => {
    const response = await apiClient.get(`/patients/${id}/risk-explanation`);
    return response.data;
  },
};

export const assessmentsApi = {
  createAssessment: async (patientId: number, data: AssessmentCreate): Promise<Assessment> => {
    const response = await apiClient.post(`/patients/${patientId}/assessments`, data);
    return response.data;
  },

  getAssessment: async (id: number): Promise<Assessment> => {
    const response = await apiClient.get(`/assessments/${id}`);
    return response.data;
  },

  getPatientAssessments: async (patientId: number, page = 1, limit = 50): Promise<Assessment[]> => {
    const response = await apiClient.get(`/patients/${patientId}/assessments`, {
      params: { page, limit },
    });
    return response.data;
  },
};

export const predictionsApi = {
  predictStateless: async (data: AssessmentCreate): Promise<PredictionResponse> => {
    const response = await apiClient.post('/predictions', data);
    return response.data;
  },
};

export const analyticsApi = {
  getRiskDistribution: async (): Promise<RiskDistribution> => {
    const response = await apiClient.get('/analytics/risk-distribution');
    return response.data;
  },

  getHighRiskPatients: async (): Promise<HighRiskPatient[]> => {
    const response = await apiClient.get('/analytics/high-risk-patients');
    return response.data;
  },

  getAssessmentSummary: async (): Promise<AssessmentSummary> => {
    const response = await apiClient.get('/analytics/summary');
    return response.data;
  },
};
