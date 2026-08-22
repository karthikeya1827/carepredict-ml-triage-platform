import React from 'react';
import { RiskLevel } from '../../types';
import { ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react';
import clsx from 'clsx';

interface RiskBadgeProps {
  level: RiskLevel | string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level, size = 'md', showIcon = true }) => {
  const normalizedLevel = String(level).toUpperCase();

  const getStyle = () => {
    switch (normalizedLevel) {
      case 'HIGH':
        return {
          bg: 'bg-rose-100 text-rose-800 border-rose-200',
          icon: AlertOctagon,
          iconColor: 'text-rose-600',
          label: 'HIGH RISK',
        };
      case 'MEDIUM':
        return {
          bg: 'bg-amber-100 text-amber-800 border-amber-200',
          icon: AlertTriangle,
          iconColor: 'text-amber-600',
          label: 'MEDIUM RISK',
        };
      case 'LOW':
      default:
        return {
          bg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          icon: ShieldCheck,
          iconColor: 'text-emerald-600',
          label: 'LOW RISK',
        };
    }
  };

  const config = getStyle();
  const IconComponent = config.icon;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs font-semibold rounded-md border gap-1',
    md: 'px-2.5 py-1 text-xs font-bold rounded-lg border gap-1.5',
    lg: 'px-3 py-1.5 text-sm font-extrabold rounded-lg border gap-2',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center tracking-wide uppercase shadow-sm',
        config.bg,
        sizeClasses[size]
      )}
    >
      {showIcon && <IconComponent className={clsx(config.iconColor, iconSizes[size])} />}
      <span>{config.label}</span>
    </span>
  );
};
