import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyticsApi, patientsApi } from '../api';
import { AssessmentSummary, RiskDistribution, HighRiskPatient } from '../types';
import { MetricCard } from '../components/ui/MetricCard';
import { RiskBadge } from '../components/ui/RiskBadge';
import { LoadingSkeleton, TableSkeleton } from '../components/ui/LoadingSkeleton';
import { EmptyState } from '../components/ui/EmptyState';
import {
  Users,
  AlertTriangle,
  ClipboardList,
  Activity,
  ArrowRight,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<AssessmentSummary | null>(null);
  const [distribution, setDistribution] = useState<RiskDistribution | null>(null);
  const [highRiskPatients, setHighRiskPatients] = useState<HighRiskPatient[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [sumRes, distRes, highRiskRes] = await Promise.all([
          analyticsApi.getAssessmentSummary(),
          analyticsApi.getRiskDistribution(),
          analyticsApi.getHighRiskPatients(),
        ]);
        setSummary(sumRes);
        setDistribution(distRes);
        setHighRiskPatients(highRiskRes);
      } catch (err: any) {
        console.error('Failed to load dashboard metrics:', err);
        setError('Failed to fetch hospital metrics from API. Please verify backend connectivity.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const pieData = distribution
    ? [
        { name: 'Low Risk', value: distribution.LOW || 0, color: '#10b981' },
        { name: 'Medium Risk', value: distribution.MEDIUM || 0, color: '#f59e0b' },
        { name: 'High Risk', value: distribution.HIGH || 0, color: '#f43f5e' },
      ].filter((item) => item.value > 0)
    : [];

  return (
    <div className="space-y-6">
      {/* Top Banner Disclaimer */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-sky-500/20 text-sky-300 text-xs font-bold uppercase tracking-wider border border-sky-500/30">
              Emergency Department Triage
            </span>
            <span className="text-xs text-slate-400">Random Forest Model v1.0.0</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white">CarePredict Operations Center</h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Real-time machine learning patient risk monitoring. Decision-support prediction only — not a substitute for clinical medical diagnosis.
          </p>
        </div>
        <button
          onClick={() => navigate('/assessments/new')}
          className="px-4 py-2.5 bg-gradient-to-r from-sky-500 to-teal-400 hover:from-sky-400 hover:to-teal-300 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg transition flex items-center gap-2 flex-shrink-0"
        >
          <span>Submit Triage Assessment</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Registered Patients"
          value={summary?.total_patients ?? 0}
          description="Active hospital directory"
          icon={Users}
          iconBgColor="bg-sky-50"
          iconColor="text-sky-600"
          isLoading={isLoading}
        />
        <MetricCard
          title="Active High Risk Cases"
          value={summary?.high_risk_count ?? 0}
          description="Require immediate clinical attention"
          icon={AlertTriangle}
          iconBgColor="bg-rose-50"
          iconColor="text-rose-600"
          trend={`${((summary?.high_risk_ratio ?? 0) * 100).toFixed(1)}% of total`}
          trendType="negative"
          isLoading={isLoading}
        />
        <MetricCard
          title="Total Assessments Submitted"
          value={summary?.total_assessments ?? 0}
          description="Physiological triage records"
          icon={ClipboardList}
          iconBgColor="bg-indigo-50"
          iconColor="text-indigo-600"
          isLoading={isLoading}
        />
        <MetricCard
          title="Population Avg SpO₂"
          value={`${summary?.average_oxygen_saturation ?? 0}%`}
          description={`Avg HR: ${summary?.average_heart_rate ?? 0} bpm`}
          icon={Activity}
          iconBgColor="bg-teal-50"
          iconColor="text-teal-600"
          isLoading={isLoading}
        />
      </div>

      {/* Main Grid: Charts & High Risk Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Distribution Chart */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-800">Risk Level Distribution</h3>
                <p className="text-xs text-slate-500">Population triage severity breakdown</p>
              </div>
              <ShieldCheck className="w-5 h-5 text-slate-400" />
            </div>

            {isLoading ? (
              <div className="h-64 flex items-center justify-center animate-pulse">
                <div className="w-32 h-32 rounded-full border-4 border-slate-200 border-t-sky-500 animate-spin" />
              </div>
            ) : pieData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '12px' }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState title="No Risk Data" description="Submit assessments to generate risk distribution charts." />
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 grid grid-cols-3 text-center">
            <div>
              <span className="block text-[10px] uppercase font-bold text-emerald-600">Low Risk</span>
              <span className="text-lg font-extrabold text-slate-900">{distribution?.LOW ?? 0}</span>
            </div>
            <div>
              <span className="block text-[10px] uppercase font-bold text-amber-600">Medium Risk</span>
              <span className="text-lg font-extrabold text-slate-900">{distribution?.MEDIUM ?? 0}</span>
            </div>
            <div>
              <span className="block text-[10px] uppercase font-bold text-rose-600">High Risk</span>
              <span className="text-lg font-extrabold text-slate-900">{distribution?.HIGH ?? 0}</span>
            </div>
          </div>
        </div>

        {/* High Risk Patients Attention Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <span>High-Risk Patient Priority Queue</span>
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                    {highRiskPatients.length} Critical
                  </span>
                </h3>
                <p className="text-xs text-slate-500">Patients flagged with HIGH triage risk assessments</p>
              </div>
              <button
                onClick={() => navigate('/risk-monitoring')}
                className="text-xs font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1"
              >
                <span>View Queue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {isLoading ? (
              <TableSkeleton rows={4} cols={5} />
            ) : highRiskPatients.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase font-bold tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-3">Patient Code</th>
                      <th className="py-3 px-3">Full Name</th>
                      <th className="py-3 px-3">Vitals (SpO₂ / HR / BP)</th>
                      <th className="py-3 px-3">ML Probability</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {highRiskPatients.map((patient) => (
                      <tr key={patient.patient_id} className="hover:bg-rose-50/40 transition">
                        <td className="py-3 px-3 font-mono font-bold text-slate-900">{patient.patient_code}</td>
                        <td className="py-3 px-3 font-bold text-slate-800">{patient.full_name}</td>
                        <td className="py-3 px-3 text-slate-600">
                          <span className="font-bold text-rose-600">{patient.oxygen_saturation}% SpO₂</span> | {patient.heart_rate} bpm | {patient.systolic_bp}/{patient.diastolic_bp} mmHg
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2">
                            <RiskBadge level={patient.predicted_risk} size="sm" />
                            <span className="font-bold text-slate-800">{(patient.prediction_probability * 100).toFixed(0)}%</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => navigate(`/patients/${patient.patient_id}`)}
                            className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs transition"
                          >
                            View Patient
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                title="No High Risk Patients"
                description="All evaluated patients are currently classified within low or medium risk physiological parameters."
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
