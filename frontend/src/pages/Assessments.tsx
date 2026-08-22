import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyticsApi, patientsApi } from '../api';
import { HighRiskPatient, RiskLevel } from '../types';
import { RiskBadge } from '../components/ui/RiskBadge';
import { TableSkeleton } from '../components/ui/LoadingSkeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { ClipboardList, Search, Plus, Eye, Filter, Stethoscope } from 'lucide-react';

export const Assessments: React.FC = () => {
  const [highRiskList, setHighRiskList] = useState<HighRiskPatient[]>([]);
  const [filterRisk, setFilterRisk] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedItem, setSelectedItem] = useState<HighRiskPatient | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchAssessments = async () => {
      setIsLoading(true);
      try {
        const data = await analyticsApi.getHighRiskPatients();
        setHighRiskList(data);
      } catch (err) {
        console.error('Failed to fetch assessment records:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssessments();
  }, []);

  const filteredItems = highRiskList.filter((item) => {
    const matchesRisk = filterRisk === 'ALL' || item.predicted_risk === filterRisk;
    const matchesSearch =
      !search ||
      item.patient_code.toLowerCase().includes(search.toLowerCase()) ||
      item.full_name.toLowerCase().includes(search.toLowerCase());
    return matchesRisk && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Clinical Assessment History</h2>
          <p className="text-xs text-slate-500">Historical physiological assessments and triage prediction logs</p>
        </div>
        <button
          onClick={() => navigate('/assessments/new')}
          className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Assessment</span>
        </button>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Risk Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg w-full md:w-auto">
          {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((risk) => (
            <button
              key={risk}
              onClick={() => setFilterRisk(risk)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition flex-1 md:flex-initial ${
                filterRisk === risk
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {risk}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient or code..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-sky-500 transition"
          />
        </div>
      </div>

      {/* Assessments Table */}
      {isLoading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : filteredItems.length > 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Patient</th>
                  <th className="py-3.5 px-4">Assessment Timestamp</th>
                  <th className="py-3.5 px-4">Triage Risk</th>
                  <th className="py-3.5 px-4">SpO₂ / HR / BP</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => (
                  <tr key={item.assessment_id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block">{item.full_name}</span>
                      <span className="font-mono text-[10px] text-sky-700 font-bold">{item.patient_code}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-mono">
                      {new Date(item.assessment_timestamp).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <RiskBadge level={item.predicted_risk} size="sm" />
                        <span className="font-bold text-slate-800">
                          {(item.prediction_probability * 100).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <span className="font-bold text-slate-900">{item.oxygen_saturation}% SpO₂</span> | {item.heart_rate} bpm | {item.systolic_bp}/{item.diastolic_bp} mmHg
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => setSelectedItem(item)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs transition"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => navigate(`/patients/${item.patient_id}`)}
                        className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs transition"
                      >
                        Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          title="No Assessment Records"
          description={search ? `No assessments matching "${search}".` : 'No triage assessments logged for this filter.'}
          action={{ label: 'New Assessment', onClick: () => navigate('/assessments/new') }}
        />
      )}

      {/* Detail Modal */}
      {selectedItem && (
        <Modal
          isOpen={!!selectedItem}
          onClose={() => setSelectedItem(null)}
          title={`Assessment Details — ${selectedItem.full_name}`}
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <span className="block text-slate-500">Patient Code</span>
                <span className="font-mono font-bold text-slate-900">{selectedItem.patient_code}</span>
              </div>
              <div>
                <RiskBadge level={selectedItem.predicted_risk} size="md" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl border">
                <span className="text-slate-500 block">Oxygen SpO₂</span>
                <span className="font-bold text-slate-900 text-sm">{selectedItem.oxygen_saturation}%</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border">
                <span className="text-slate-500 block">Heart Rate</span>
                <span className="font-bold text-slate-900 text-sm">{selectedItem.heart_rate} bpm</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border">
                <span className="text-slate-500 block">Blood Pressure</span>
                <span className="font-bold text-slate-900 text-sm">
                  {selectedItem.systolic_bp}/{selectedItem.diastolic_bp} mmHg
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border">
                <span className="text-slate-500 block">ML Confidence</span>
                <span className="font-bold text-slate-900 text-sm">
                  {(selectedItem.prediction_probability * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="p-3 bg-slate-900 text-slate-300 rounded-xl text-[11px] leading-relaxed flex items-start gap-2">
              <Stethoscope className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
              <span>Decision-support prediction only. Not a clinical diagnosis.</span>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 bg-slate-900 text-white font-bold rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
