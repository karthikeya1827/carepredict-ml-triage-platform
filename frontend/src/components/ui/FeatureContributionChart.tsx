import React, { useState } from 'react';
import { FeatureContribution } from '../../types';
import { ShieldAlert, TrendingUp, TrendingDown, Minus, Info, ChevronDown, ChevronUp, Cpu } from 'lucide-react';
import clsx from 'clsx';

interface FeatureContributionChartProps {
  contributions: FeatureContribution[];
  modelVersion?: string;
  probability?: number;
}

export const FeatureContributionChart: React.FC<FeatureContributionChartProps> = ({
  contributions,
  modelVersion = '1.0.0',
  probability,
}) => {
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  // Take top 6 most impactful features for clear UI display
  const topContributions = contributions.slice(0, 6);

  // Calculate max abs shap value for relative bar widths
  const maxAbsShap = Math.max(...topContributions.map((c) => Math.abs(c.shap_value)), 0.01);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <span>Why This Risk Was Predicted</span>
            <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 text-[10px] font-extrabold uppercase tracking-wider">
              SHAP Explainable AI
            </span>
          </h3>
          <p className="text-xs text-slate-500">
            Top physiological features associated with the model's triage score
          </p>
        </div>
        <button
          onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
          className="text-xs font-semibold text-sky-600 hover:text-sky-800 transition flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>{showTechnicalDetails ? 'Hide Technical ML Specs' : 'Technical Details'}</span>
          {showTechnicalDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Feature Contribution Bars */}
      <div className="space-y-4">
        {topContributions.map((item, idx) => {
          const absVal = Math.abs(item.shap_value);
          const barPercent = Math.min(Math.round((absVal / maxAbsShap) * 100), 100);
          const isIncreasing = item.direction === 'increases_risk';
          const isDecreasing = item.direction === 'decreases_risk';

          return (
            <div key={idx} className="space-y-1.5 p-3 rounded-xl bg-slate-50/70 border border-slate-100">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  {isIncreasing ? (
                    <TrendingUp className="w-4 h-4 text-rose-500 flex-shrink-0" />
                  ) : isDecreasing ? (
                    <TrendingDown className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  ) : (
                    <Minus className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  )}
                  <span className="font-bold text-slate-900">{item.display_name}</span>
                  <span className="text-slate-500 font-mono text-[11px]">({item.value})</span>
                </div>
                <span
                  className={clsx(
                    'px-2 py-0.5 rounded text-[10px] font-extrabold uppercase',
                    item.impact === 'high' && 'bg-rose-100 text-rose-700',
                    item.impact === 'medium' && 'bg-amber-100 text-amber-700',
                    item.impact === 'low' && 'bg-slate-200 text-slate-700'
                  )}
                >
                  {item.impact} Impact
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className={clsx(
                    'h-full rounded-full transition-all duration-500',
                    isIncreasing ? 'bg-gradient-to-r from-rose-400 to-rose-600' : 'bg-gradient-to-r from-teal-400 to-emerald-500'
                  )}
                  style={{ width: `${Math.max(barPercent, 8)}%` }}
                />
              </div>

              {/* Human Description */}
              <p className="text-[11px] text-slate-600 leading-snug pl-6 pt-0.5">{item.description}</p>
            </div>
          );
        })}
      </div>

      {/* Expandable Technical Details */}
      {showTechnicalDetails && (
        <div className="p-4 rounded-xl bg-slate-900 text-slate-300 text-xs font-mono space-y-2 border border-slate-800 animate-fade-in">
          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400 font-sans font-bold">XAI Algorithm:</span>
            <span className="text-sky-300 font-bold">SHAP TreeExplainer (Random Forest)</span>
          </div>
          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400 font-sans font-bold">Model Version:</span>
            <span className="text-white font-bold">v{modelVersion}</span>
          </div>
          {probability !== undefined && (
            <div className="flex justify-between border-b border-slate-800 pb-2">
              <span className="text-slate-400 font-sans font-bold">Model Probability:</span>
              <span className="text-emerald-400 font-bold">{(probability * 100).toFixed(2)}%</span>
            </div>
          )}
          <div className="pt-2 text-[10px] text-slate-400 font-sans leading-relaxed">
            <span className="font-bold text-white">Methodology Note:</span> SHAP values compute exact Shapley additivity contributions for single-sample tree split pathways. Feature contributions indicate statistical model importance and do not establish direct medical causation.
          </div>
        </div>
      )}

      {/* Non-causal Disclaimer Note */}
      <div className="p-3 rounded-xl bg-sky-50 text-sky-900 text-xs flex items-start gap-2 border border-sky-100">
        <Info className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Feature contributions indicate how strongly each vital sign influenced this statistical model prediction. This information is intended strictly for clinical decision support.
        </p>
      </div>
    </div>
  );
};
