import React from 'react';
import { RiskEscalationDetail, SignificantChange } from '../../types';
import { AlertTriangle, ArrowRight, ShieldCheck, Activity, Info } from 'lucide-react';
import clsx from 'clsx';

interface RiskEscalationBannerProps {
  escalation: RiskEscalationDetail;
  changes?: SignificantChange[];
}

export const RiskEscalationBanner: React.FC<RiskEscalationBannerProps> = ({ escalation, changes = [] }) => {
  if (escalation.detected || escalation.risk_escalated) {
    return (
      <div className="bg-rose-950 text-white rounded-2xl p-6 border border-rose-800 shadow-lg space-y-4 animate-bounce-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex-shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 rounded bg-rose-500/30 text-rose-200 text-xs font-extrabold uppercase tracking-wider">
                Risk Escalation Alert
              </span>
              <h3 className="text-xl font-extrabold text-white mt-1">
                Triage Escalation: {escalation.from_risk} <ArrowRight className="w-4 h-4 inline mx-1" /> {escalation.to_risk}
              </h3>
            </div>
          </div>
          <div className="bg-rose-900/60 px-4 py-2 rounded-xl border border-rose-700 text-xs font-bold text-rose-200 self-start sm:self-auto">
            {escalation.message}
          </div>
        </div>

        {/* Significant Vital Changes Grid */}
        {changes.length > 0 && (
          <div className="pt-3 border-t border-rose-800/80 space-y-2">
            <span className="text-xs font-bold text-rose-200 uppercase tracking-wider block">
              Significant Changes Since Previous Assessment:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {changes.map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-rose-900/40 border border-rose-800 text-xs flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white block">{item.display_name}</span>
                    <span className="text-[11px] text-rose-300">
                      {item.previous_value} → <span className="font-bold text-white">{item.current_value}</span>
                    </span>
                  </div>
                  <span className="font-mono font-extrabold text-rose-300 px-2 py-0.5 rounded bg-rose-950/60 border border-rose-800">
                    {item.change > 0 ? `+${item.change}` : item.change}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (escalation.from_risk && !escalation.risk_escalated) {
    return (
      <div className="bg-emerald-950 text-emerald-100 rounded-2xl p-5 border border-emerald-800/80 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base font-bold text-white">Risk Status Stable</h4>
            <p className="text-xs text-emerald-300/80">{escalation.message}</p>
          </div>
        </div>
        <span className="px-3 py-1 bg-emerald-900/60 text-emerald-200 text-xs font-bold rounded-lg border border-emerald-700">
          No Escalation
        </span>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 text-slate-300 rounded-2xl p-4 border border-slate-800 flex items-center justify-between text-xs">
      <div className="flex items-center gap-2.5">
        <Info className="w-4 h-4 text-sky-400 flex-shrink-0" />
        <span>{escalation.message}</span>
      </div>
      <span className="px-2.5 py-0.5 bg-slate-800 text-slate-400 rounded font-mono font-bold text-[10px] uppercase">
        Baseline Record
      </span>
    </div>
  );
};
