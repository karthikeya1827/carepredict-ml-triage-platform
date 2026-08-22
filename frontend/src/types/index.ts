export type Role = 'ADMIN' | 'DOCTOR' | 'STAFF';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: Role;
  is_active: boolean;
  created_at: string;
}

export interface Patient {
  id: number;
  patient_code: string;
  full_name: string;
  date_of_birth: string;
  gender: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface PatientCreate {
  patient_code: string;
  full_name: string;
  date_of_birth: string;
  gender: string;
  phone?: string;
}

export interface PatientUpdate {
  full_name?: string;
  date_of_birth?: string;
  gender?: string;
  phone?: string;
}

export interface PaginatedPatientsResponse {
  items: Patient[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface Vitals {
  age: number;
  heart_rate: number;
  systolic_bp: number;
  diastolic_bp: number;
  temperature: number;
  oxygen_saturation: number;
  respiratory_rate: number;
  chest_pain: boolean;
  shortness_of_breath: boolean;
  dizziness: boolean;
  confusion: boolean;
  fatigue: boolean;
}

export interface FeatureContribution {
  feature: string;
  display_name: str;
  value: any;
  shap_value: number;
  impact: 'high' | 'medium' | 'low';
  direction: 'increases_risk' | 'decreases_risk' | 'neutral';
  description: string;
}

export interface SignificantChange {
  feature: string;
  display_name: string;
  previous_value: any;
  current_value: any;
  change: number;
  severity: 'significant' | 'moderate';
}

export interface RiskEscalationDetail {
  detected: boolean;
  from_risk: RiskLevel | null;
  to_risk: RiskLevel;
  risk_changed: boolean;
  risk_escalated: boolean;
  probability_change: number;
  message: string;
}

export interface PredictionResponse {
  predicted_risk: RiskLevel;
  prediction_probability: number;
  model_version: str;
  disclaimer: string;
  explanation?: FeatureContribution[];
}

export interface AssessmentCreate extends Vitals {}

export interface Assessment extends Vitals {
  id: number;
  patient_id: number;
  assessment_timestamp: string;
  predicted_risk: RiskLevel;
  prediction_probability: number;
  model_version: string;
  disclaimer: string;
  explanation?: FeatureContribution[];
  risk_escalation?: RiskEscalationDetail;
  significant_changes?: SignificantChange[];
}

export interface RiskHistoryItem {
  id: number;
  assessment_timestamp: string;
  predicted_risk: RiskLevel;
  prediction_probability: number;
  model_version: string;
  vitals: Vitals;
}

export interface RiskExplanationResponse {
  patient_id: number;
  patient_code: string;
  full_name: string;
  assessment_id: number;
  assessment_timestamp: string;
  model_version: string;
  disclaimer: string;
  current_prediction: {
    risk_level: RiskLevel;
    probability: number;
    assessment_id: number;
    timestamp: string;
  };
  previous_prediction?: {
    risk_level: RiskLevel;
    probability: number;
    assessment_id: number;
    timestamp: string;
  };
  risk_escalation: RiskEscalationDetail;
  significant_changes: SignificantChange[];
  explanation: FeatureContribution[];
}

export interface RiskDistribution {
  LOW: number;
  MEDIUM: number;
  HIGH: number;
}

export interface HighRiskPatient {
  patient_id: number;
  patient_code: string;
  full_name: string;
  gender: string;
  assessment_id: number;
  assessment_timestamp: string;
  predicted_risk: RiskLevel;
  prediction_probability: number;
  oxygen_saturation: number;
  heart_rate: number;
  systolic_bp: number;
  diastolic_bp: number;
}

export interface AssessmentSummary {
  total_assessments: number;
  total_patients: number;
  average_age: number;
  average_heart_rate: number;
  average_systolic_bp: number;
  average_oxygen_saturation: number;
  high_risk_count: number;
  high_risk_ratio: number;
}
