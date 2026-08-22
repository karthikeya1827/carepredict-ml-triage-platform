import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { patientsApi, assessmentsApi } from '../api';
import { Patient, Assessment, AssessmentCreate } from '../types';
import { RiskBadge } from '../components/ui/RiskBadge';
import { Toast } from '../components/ui/Toast';
import { FeatureContributionChart } from '../components/ui/FeatureContributionChart';
import {
  Activity,
  Heart,
  Wind,
  Thermometer,
  Stethoscope,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  User,
} from 'lucide-react';

export const NewAssessment: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialPatientId = searchParams.get('patient_id') ? Number(searchParams.get('patient_id')) : undefined;

  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<number | undefined>(initialPatientId);
  const [isLoadingPatients, setIsLoadingPatients] = useState(true);

  // Form State
  const [formData, setFormData] = useState<AssessmentCreate>({
    age: 55,
    heart_rate: 110,
    systolic_bp: 145,
    diastolic_bp: 92,
    temperature: 38.2,
    oxygen_saturation: 92.0,
    respiratory_rate: 24,
    chest_pain: false,
    shortness_of_breath: true,
    dizziness: false,
    confusion: false,
    fatigue: true,
  });

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultAssessment, setResultAssessment] = useState<Assessment | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchPatientsList = async () => {
      setIsLoadingPatients(true);
      try {
        const data = await patientsApi.getPatients(1, 100);
        setPatients(data.items);
        if (!selectedPatientId && data.items.length > 0) {
          setSelectedPatientId(data.items[0].id);
        }
      } catch (err) {
        console.error('Failed to load patient list:', err);
      } finally {
        setIsLoadingPatients(false);
      }
    };

    fetchPatientsList();
  }, []);

  const handleInputChange = (field: keyof AssessmentCreate, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) {
      setError('Please select a patient to assess.');
      return;
    }

    if (formData.systolic_bp <= formData.diastolic_bp) {
      setError(`Systolic BP (${formData.systolic_bp}) must be strictly greater than Diastolic BP (${formData.diastolic_bp}).`);
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const assessment = await assessmentsApi.createAssessment(selectedPatientId, formData);
      setResultAssessment(assessment);
      setToast({ message: 'ML Risk Prediction & XAI Explanation successfully generated!', type: 'success' });
    } catch (err: any) {
      console.error('Assessment submission error:', err);
      const detail = err.response?.data?.detail || 'Failed to submit triage assessment.';
      setError(typeof detail === 'string' ? detail : JSON.stringify(detail));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">New Clinical Risk Assessment</h2>
        <p className="text-xs text-slate-500">Submit patient vital signs to trigger real-time ML risk triage prediction</p>
      </div>

      {resultAssessment ? (
        /* ML Result Screen */
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-md space-y-6 animate-fade-in">
          <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <span className="px-3 py-1 bg-sky-500/20 text-sky-300 text-xs font-bold uppercase rounded-md border border-sky-500/30 tracking-wider">
                ML TRIAGE RESULT EVALUATED
              </span>
              <h3 className="text-2xl font-extrabold text-white">
                Patient Triage Category: <RiskBadge level={resultAssessment.predicted_risk} size="lg" />
              </h3>
              <p className="text-sm text-slate-300 font-semibold">
                Model Confidence Probability:{' '}
                <span className="text-white text-lg font-extrabold">
                  {(resultAssessment.prediction_probability * 100).toFixed(1)}%
                </span>{' '}
                | Algorithm v{resultAssessment.model_version}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setResultAssessment(null)}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition"
              >
                Assess Another Patient
              </button>
              <button
                onClick={() => navigate(`/patients/${selectedPatientId}`)}
                className="px-4 py-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs rounded-xl transition flex items-center gap-1.5"
              >
                <span>View Patient Profile</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Innovation: Explainable AI SHAP Chart on Result Screen */}
          {resultAssessment.explanation && (
            <FeatureContributionChart
              contributions={resultAssessment.explanation}
              modelVersion={resultAssessment.model_version}
              probability={resultAssessment.prediction_probability}
            />
          )}

          {/* Assessment Overview Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Evaluated Vitals</h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block">Oxygen SpO₂</span>
                  <span className="font-bold text-slate-900 text-sm">{resultAssessment.oxygen_saturation}%</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block">Heart Rate</span>
                  <span className="font-bold text-slate-900 text-sm">{resultAssessment.heart_rate} bpm</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block">Blood Pressure</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {resultAssessment.systolic_bp}/{resultAssessment.diastolic_bp} mmHg
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block">Body Temperature</span>
                  <span className="font-bold text-slate-900 text-sm">{resultAssessment.temperature}°C</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Flagged Symptoms</h4>
              <div className="flex flex-wrap gap-2 text-xs">
                {resultAssessment.chest_pain && (
                  <span className="px-3 py-1 bg-rose-100 text-rose-800 rounded-lg font-bold">Chest Pain</span>
                )}
                {resultAssessment.shortness_of_breath && (
                  <span className="px-3 py-1 bg-rose-100 text-rose-800 rounded-lg font-bold">Shortness of Breath</span>
                )}
                {resultAssessment.dizziness && (
                  <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-lg font-bold">Dizziness</span>
                )}
                {resultAssessment.confusion && (
                  <span className="px-3 py-1 bg-rose-100 text-rose-800 rounded-lg font-bold">Confusion / Altered Mental State</span>
                )}
                {resultAssessment.fatigue && (
                  <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg font-medium">Severe Fatigue</span>
                )}
              </div>
            </div>
          </div>

          {/* Decision Support Banner */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
            <Stethoscope className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <span className="font-bold">Medical Disclaimer:</span> {resultAssessment.disclaimer}
            </p>
          </div>
        </div>
      ) : (
        /* Assessment Entry Form */
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Step 1: Patient Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase text-slate-700">Select Patient for Triage</label>
            <div className="relative">
              <select
                value={selectedPatientId || ''}
                onChange={(e) => {
                  const pid = Number(e.target.value);
                  setSelectedPatientId(pid);
                }}
                disabled={isLoadingPatients}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-1 focus:ring-sky-500 transition"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name} ({p.patient_code}) — DOB: {p.date_of_birth} ({p.gender})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Step 2: Vital Signs Inputs */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Physiological Vital Signs</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Patient Age (Years)</label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={formData.age}
                  onChange={(e) => handleInputChange('age', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Heart Rate (bpm)</label>
                <input
                  type="number"
                  min="30"
                  max="250"
                  value={formData.heart_rate}
                  onChange={(e) => handleInputChange('heart_rate', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold"
                  required
                />
                <span className="text-[10px] text-slate-400">Normal range: 60-100 bpm</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Oxygen Saturation SpO₂ (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="50"
                  max="100"
                  value={formData.oxygen_saturation}
                  onChange={(e) => handleInputChange('oxygen_saturation', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold"
                  required
                />
                <span className="text-[10px] text-slate-400">Normal: 95-100%</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Systolic BP (mmHg)</label>
                <input
                  type="number"
                  min="50"
                  max="250"
                  value={formData.systolic_bp}
                  onChange={(e) => handleInputChange('systolic_bp', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Diastolic BP (mmHg)</label>
                <input
                  type="number"
                  min="30"
                  max="150"
                  value={formData.diastolic_bp}
                  onChange={(e) => handleInputChange('diastolic_bp', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Temperature (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  min="30"
                  max="45"
                  value={formData.temperature}
                  onChange={(e) => handleInputChange('temperature', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold"
                  required
                />
                <span className="text-[10px] text-slate-400">Normal: 36.5-37.5°C</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Respiratory Rate (/min)</label>
                <input
                  type="number"
                  min="5"
                  max="60"
                  value={formData.respiratory_rate}
                  onChange={(e) => handleInputChange('respiratory_rate', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold"
                  required
                />
                <span className="text-[10px] text-slate-400">Normal: 12-20</span>
              </div>
            </div>
          </div>

          {/* Step 3: Symptoms Checkboxes */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Reported Symptoms</h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={formData.chest_pain}
                  onChange={(e) => handleInputChange('chest_pain', e.target.checked)}
                  className="w-4 h-4 text-sky-600 rounded"
                />
                <span className="font-semibold text-slate-800">Chest Pain</span>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={formData.shortness_of_breath}
                  onChange={(e) => handleInputChange('shortness_of_breath', e.target.checked)}
                  className="w-4 h-4 text-sky-600 rounded"
                />
                <span className="font-semibold text-slate-800">Shortness of Breath</span>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={formData.dizziness}
                  onChange={(e) => handleInputChange('dizziness', e.target.checked)}
                  className="w-4 h-4 text-sky-600 rounded"
                />
                <span className="font-semibold text-slate-800">Dizziness</span>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={formData.confusion}
                  onChange={(e) => handleInputChange('confusion', e.target.checked)}
                  className="w-4 h-4 text-sky-600 rounded"
                />
                <span className="font-semibold text-slate-800">Confusion / Altered State</span>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={formData.fatigue}
                  onChange={(e) => handleInputChange('fatigue', e.target.checked)}
                  className="w-4 h-4 text-sky-600 rounded"
                />
                <span className="font-semibold text-slate-800">Severe Fatigue</span>
              </label>
            </div>
          </div>

          {/* Form Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate('/assessments')}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-sky-600/25 transition disabled:opacity-50 flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Evaluating Prediction & SHAP XAI...</span>
                </>
              ) : (
                <>
                  <Activity className="w-4 h-4" />
                  <span>Evaluate ML Triage Risk</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};
