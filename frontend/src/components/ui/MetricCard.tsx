import React from 'react';
import { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface MetricCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  iconBgColor?: string;
  iconColor?: string;
  trend?: string;
  trendType?: 'positive' | 'negative' | 'neutral';
  isLoading?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  description,
  icon: Icon,
  iconBgColor = 'bg-sky-50',
  iconColor = 'text-sky-600',
  trend,
  trendType = 'neutral',
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm animate-pulse">
        <div className="flex items-center justify-between mb-3">
          <div className="h-4 bg-slate-200 rounded w-24"></div>
          <div className="w-10 h-10 bg-slate-100 rounded-lg"></div>
        </div>
        <div className="h-8 bg-slate-200 rounded w-16 mb-2"></div>
        <div className="h-3 bg-slate-100 rounded w-32"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-all">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</span>
        <div className={clsx('p-2.5 rounded-lg flex items-center justify-center', iconBgColor, iconColor)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-2xl lg:text-3xl font-extrabold text-slate-900">{value}</span>
        {trend && (
          <span
            className={clsx(
              'text-xs font-bold px-1.5 py-0.5 rounded-md',
              trendType === 'positive' && 'bg-emerald-100 text-emerald-700',
              trendType === 'negative' && 'bg-rose-100 text-rose-700',
              trendType === 'neutral' && 'bg-slate-100 text-slate-600'
            )}
          >
            {trend}
          </span>
        )}
      </div>

      {description && <p className="text-xs text-slate-500">{description}</p>}
    </div>
  );
};
