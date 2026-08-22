import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { patientsApi } from '../api';
import { Patient, RiskHistoryItem, RiskExplanationResponse } from '../types';
import { RiskBadge } from '../components/ui/RiskBadge';
import { CardSkeleton } from '../components/ui/LoadingSkeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { FeatureContributionChart } from '../components/ui/FeatureContributionChart';
import { RiskEscalationBanner } from '../components/ui/RiskEscalationBanner';
import {
  ArrowLeft,
  Calendar,
  Phone,
  User,
  Heart,
  Activity,
  Thermometer,
  Wind,
  Plus,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export const PatientProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const patientId = Number(id);

  const [patient, setPatient] = useState<Patient | null>(null);
  const [riskHistory, setRiskHistory] = useState<RiskHistoryItem[]>([]);
  const [explanationData, setExplanationData] = useState<RiskExplanationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchPatientData = async () => {
      setIsLoading(true);
      try {
        const [pRes, hRes] = await Promise.all([
          patientsApi.getPatient(patientId),
          patientsApi.getRiskHistory(patientId),
        ]);
        setPatient(pRes);
        setRiskHistory(hRes);

        // Fetch XAI Risk Explanation if assessments exist
        if (hRes.length > 0) {
          try {
            const expRes = await patientsApi.getPatientRiskExplanation(patientId);
            setExplanationData(expRes);
          } catch (err) {
            console.error('Explanation fetch warning:', err);
          }
        }
      } catch (err: any) {
        console.error('Failed to load patient profile:', err);
      } finally {
        setIsLoading(false);
      }
    };

    if (patientId) {
      fetchPatientData();
    }
  }, [patientId]);

  const latestAssessment = riskHistory.length > 0 ? riskHistory[0] : null;

  const calculateAge = (dobString: string) => {
    const dob = new Date(dobString);
    const diff_ms = Date.now() - dob.getTime();
    const age_dt = new Date(diff_ms);
    return Math.abs(age_dt.getUTCFullYear() - 1970);
  };

  const chartData = [...riskHistory]
    .reverse()
    .map((item) => ({
      timestamp: new Date(item.assessment_timestamp).toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      probability: Math.round(item.prediction_probability * 100),
      risk: item.predicted_risk,
    }));

  if (isLoading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <EmptyState
        title="Patient Not Found"
        description="The requested patient record could not be found."
        action={{ label: 'Return to Patient List', onClick: () => navigate('/patients') }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Navigation Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/patients')}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Patient Directory</span>
        </button>
        <button
          onClick={() => navigate(`/assessments/new?patient_id=${patient.id}`)}
          className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Assessment</span>
        </button>
      </div>

      {/* Patient Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 text-sky-400 font-extrabold text-xl flex items-center justify-center flex-shrink-0 shadow-md">
            {patient.full_name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{patient.full_name}</h1>
              <span className="px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 font-mono font-bold text-xs text-slate-700">
                {patient.patient_code}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-400" />
                {patient.gender}, {calculateAge(patient.date_of_birth)} yrs
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                DOB: {patient.date_of_birth}
              </span>
              {patient.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {patient.phone}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Latest Risk Assessment Banner */}
        {latestAssessment ? (
          <div className="bg-slate-900 text-white rounded-xl p-4 border border-slate-800 flex items-center gap-4 self-stretch md:self-auto min-w-[260px]">
            <div className="space-y-1 flex-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Latest ML Triage Risk
              </span>
              <div className="flex items-center gap-2">
                <RiskBadge level={latestAssessment.predicted_risk} size="lg" />
              </div>
              <span className="text-xs text-slate-300 block font-semibold pt-1">
                Confidence: {(latestAssessment.prediction_probability * 100).toFixed(1)}% | Model v{latestAssessment.model_version}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 font-medium">
            No assessments recorded yet.
          </div>
        )}
      </div>

      {/* Innovation 1: Risk Escalation Banner */}
      {explanationData?.risk_escalation && (
        <RiskEscalationBanner
          escalation={explanationData.risk_escalation}
          changes={explanationData.significant_changes}
        />
      )}

      {/* Innovation 2: Explainable AI SHAP Feature Contributions Chart */}
      {explanationData?.explanation && (
        <FeatureContributionChart
          contributions={explanationData.explanation}
          modelVersion={explanationData.model_version}
          probability={explanationData.current_prediction?.probability}
        />
      )}

      {/* Vital Signs Grid (Latest Assessment) */}
      {latestAssessment && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Current Physiological Vitals</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold uppercase">SpO₂ Oxygen</span>
                <Wind className="w-4 h-4 text-sky-500" />
              </div>
              <span className="text-2xl font-extrabold text-slate-900">{latestAssessment.vitals.oxygen_saturation}%</span>
              <span className="block text-[10px] text-slate-400 mt-1">Target: &gt;95%</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold uppercase">Heart Rate</span>
                <Heart className="w-4 h-4 text-rose-500" />
              </div>
              <span className="text-2xl font-extrabold text-slate-900">{latestAssessment.vitals.heart_rate} <span className="text-xs font-normal text-slate-500">bpm</span></span>
              <span className="block text-[10px] text-slate-400 mt-1">Normal: 60-100</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold uppercase">Blood Pressure</span>
                <Activity className="w-4 h-4 text-indigo-500" />
              </div>
              <span className="text-2xl font-extrabold text-slate-900">
                {latestAssessment.vitals.systolic_bp}/{latestAssessment.vitals.diastolic_bp}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">mmHg (Sys/Dia)</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold uppercase">Temperature</span>
                <Thermometer className="w-4 h-4 text-amber-500" />
              </div>
              <span className="text-2xl font-extrabold text-slate-900">{latestAssessment.vitals.temperature}°C</span>
              <span className="block text-[10px] text-slate-400 mt-1">Normal: 36.5-37.5</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold uppercase">Resp. Rate</span>
                <Wind className="w-4 h-4 text-teal-500" />
              </div>
              <span className="text-2xl font-extrabold text-slate-900">{latestAssessment.vitals.respiratory_rate} <span className="text-xs font-normal text-slate-500">/min</span></span>
              <span className="block text-[10px] text-slate-400 mt-1">Normal: 12-20</span>
            </div>
          </div>
        </div>
      )}

      {/* Longitudinal Risk History Timeline Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800">Longitudinal Triage Risk Trend</h3>
            <p className="text-xs text-slate-500">Historical prediction confidence timeline</p>
          </div>
          <ShieldCheck className="w-5 h-5 text-slate-400" />
        </div>

        {chartData.length > 0 ? (
          <div className="h-64 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="timestamp" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} unit="%" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '12px' }}
                  formatter={(val: any) => [`${val}% Probability`, 'ML Risk Score']}
                />
                <Line
                  type="monotone"
                  dataKey="probability"
                  stroke="#0284c7"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#0369a1' }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState
            title="No Risk History"
            description="Submit an assessment to generate longitudinal triage tracking trends."
          />
        )}
      </div>

      {/* Assessment Log History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-800">Assessment History Log</h3>
        {riskHistory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Predicted Risk</th>
                  <th className="py-3 px-4">Probability</th>
                  <th className="py-3 px-4">SpO₂ / HR / BP</th>
                  <th className="py-3 px-4">Model Version</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {riskHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono font-medium text-slate-700">
                      {new Date(item.assessment_timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <RiskBadge level={item.predicted_risk} size="sm" />
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {(item.prediction_probability * 100).toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {item.vitals.oxygen_saturation}% SpO₂ | {item.vitals.heart_rate} bpm | {item.vitals.systolic_bp}/{item.vitals.diastolic_bp} mmHg
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400">v{item.model_version}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No History Records" description="No previous clinical assessments found for this patient." />
        )}
      </div>

      {/* Medical Disclaimer */}
      <div className="p-4 rounded-xl bg-slate-900 text-slate-300 text-xs flex items-start gap-3">
        <Stethoscope className="w-5 h-5 text-sky-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-bold text-white">Decision-Support Notice:</span> Predictions generated by CarePredict are educational indicators derived from statistical machine learning algorithms. They are not intended as medical diagnoses or treatment instructions.
        </p>
      </div>
    </div>
  );
};
