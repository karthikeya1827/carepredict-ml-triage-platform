import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyticsApi, patientsApi } from '../api';
import { HighRiskPatient, RiskDistribution } from '../types';
import { MetricCard } from '../components/ui/MetricCard';
import { RiskBadge } from '../components/ui/RiskBadge';
import { TableSkeleton } from '../components/ui/LoadingSkeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { AlertTriangle, ShieldCheck, ShieldAlert, Activity, ArrowRight, TrendingUp, Minus } from 'lucide-react';

interface ExtendedHighRiskPatient extends HighRiskPatient {
  escalationStatus?: 'ESCALATED' | 'STABLE' | 'DE_ESCALATED';
}

export const RiskMonitoring: React.FC = () => {
  const [highRiskList, setHighRiskList] = useState<ExtendedHighRiskPatient[]>([]);
  const [distribution, setDistribution] = useState<RiskDistribution | null>(null);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'HIGH_RISK' | 'ESCALATED' | 'STABLE'>('ALL');
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [highRes, distRes] = await Promise.all([
          analyticsApi.getHighRiskPatients(),
          analyticsApi.getRiskDistribution(),
        ]);

        // Enrich with escalation status
        const enriched = await Promise.all(
          highRes.map(async (p) => {
            try {
              const exp = await patientsApi.getPatientRiskExplanation(p.patient_id);
              let status: 'ESCALATED' | 'STABLE' | 'DE_ESCALATED' = 'STABLE';
              if (exp.risk_escalation.detected) {
                status = 'ESCALATED';
              } else if (exp.risk_escalation.risk_changed && !exp.risk_escalation.risk_escalated) {
                status = 'DE_ESCALATED';
              }
              return { ...p, escalationStatus: status };
            } catch {
              return { ...p, escalationStatus: 'STABLE' as const };
            }
          })
        );

        setHighRiskList(enriched);
        setDistribution(distRes);
      } catch (err) {
        console.error('Failed to load risk monitoring data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredPatients = highRiskList.filter((p) => {
    if (activeFilter === 'ESCALATED') return p.escalationStatus === 'ESCALATED';
    if (activeFilter === 'STABLE') return p.escalationStatus === 'STABLE';
    if (activeFilter === 'HIGH_RISK') return p.predicted_risk === 'HIGH';
    return true;
  });

  const escalatedCount = highRiskList.filter((p) => p.escalationStatus === 'ESCALATED').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <span>High-Risk Patient Triage Monitoring</span>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold animate-pulse">
              Live Feed
            </span>
          </h2>
          <p className="text-xs text-slate-500">Real-time emergency triage queue prioritizing critical physiological alerts & risk escalations</p>
        </div>
        <button
          onClick={() => navigate('/assessments/new')}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 self-start sm:self-auto"
        >
          <Activity className="w-4 h-4" />
          <span>New Assessment</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <MetricCard
          title="High Risk Alert Cases"
          value={distribution?.HIGH ?? 0}
          description="Immediate physician intervention required"
          icon={AlertTriangle}
          iconBgColor="bg-rose-50"
          iconColor="text-rose-600"
          isLoading={isLoading}
        />
        <MetricCard
          title="Recent Escalations"
          value={escalatedCount}
          description="Triage risk escalated (e.g. MED → HIGH)"
          icon={TrendingUp}
          iconBgColor="bg-amber-50"
          iconColor="text-amber-600"
          trend={`${escalatedCount} Critical`}
          trendType="negative"
          isLoading={isLoading}
        />
        <MetricCard
          title="Medium Risk Priority"
          value={distribution?.MEDIUM ?? 0}
          description="Monitor vitals frequently"
          icon={ShieldAlert}
          iconBgColor="bg-amber-50"
          iconColor="text-amber-600"
          isLoading={isLoading}
        />
        <MetricCard
          title="Low Risk Stable"
          value={distribution?.LOW ?? 0}
          description="Standard outpatient monitoring"
          icon={ShieldCheck}
          iconBgColor="bg-emerald-50"
          iconColor="text-emerald-600"
          isLoading={isLoading}
        />
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
          {(
            [
              { key: 'ALL', label: 'All Patients' },
              { key: 'HIGH_RISK', label: 'High Risk Only' },
              { key: 'ESCALATED', label: 'Recent Escalations' },
              { key: 'STABLE', label: 'Stable Patients' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${
                activeFilter === tab.key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs font-medium text-slate-500">
          Showing <span className="font-bold text-slate-800">{filteredPatients.length}</span> queue entries
        </span>
      </div>

      {/* Critical Attention Queue Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-800">Critical Priority Queue</h3>
          <span className="text-xs text-slate-500 font-medium">Updated live from PostgreSQL assessments database</span>
        </div>

        {isLoading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : filteredPatients.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Patient</th>
                  <th className="py-3.5 px-4">Gender</th>
                  <th className="py-3.5 px-4">Risk Trend</th>
                  <th className="py-3.5 px-4">Latest Assessment Time</th>
                  <th className="py-3.5 px-4">Physiological Vitals</th>
                  <th className="py-3.5 px-4">ML Confidence</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPatients.map((patient) => (
                  <tr key={patient.patient_id} className="hover:bg-rose-50/50 transition">
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block">{patient.full_name}</span>
                      <span className="font-mono text-[10px] text-sky-700 font-bold">{patient.patient_code}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium">{patient.gender}</td>
                    <td className="py-3.5 px-4">
                      {patient.escalationStatus === 'ESCALATED' ? (
                        <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" /> Escalated
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
                          <Minus className="w-3 h-3 text-slate-400" /> Stable
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {new Date(patient.assessment_timestamp).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      <span className="font-extrabold text-rose-600">{patient.oxygen_saturation}% SpO₂</span> | {patient.heart_rate} bpm | {patient.systolic_bp}/{patient.diastolic_bp} mmHg
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <RiskBadge level={patient.predicted_risk} size="sm" />
                        <span className="font-extrabold text-slate-900">
                          {(patient.prediction_probability * 100).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => navigate(`/patients/${patient.patient_id}`)}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs transition inline-flex items-center gap-1"
                      >
                        <span>View Profile & XAI</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No Matching Patients"
            description="No patients currently match the selected triage escalation filter."
          />
        )}
      </div>
    </div>
  );
};
