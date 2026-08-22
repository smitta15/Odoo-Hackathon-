import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  id?: string;
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky' | 'slate';
  trend?: {
    value: string;
    isPositive: boolean;
  };
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  id,
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'indigo',
  trend,
  onClick
}) => {
  const colorMap = {
    indigo: { bg: 'bg-indigo-50 text-indigo-600', border: 'hover:border-indigo-200' },
    emerald: { bg: 'bg-emerald-50 text-emerald-600', border: 'hover:border-emerald-200' },
    amber: { bg: 'bg-amber-50 text-amber-600', border: 'hover:border-amber-200' },
    rose: { bg: 'bg-rose-50 text-rose-600', border: 'hover:border-rose-200' },
    sky: { bg: 'bg-sky-50 text-sky-600', border: 'hover:border-sky-200' },
    slate: { bg: 'bg-slate-50 text-slate-600', border: 'hover:border-slate-300' }
  };

  const selectedColor = colorMap[color];

  return (
    <div
      id={id || `stat-card-${title.toLowerCase().replace(/\s+/g, '-')}`}
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs transition-all ${
        onClick ? 'cursor-pointer hover:shadow-md ' + selectedColor.border : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</span>
        <div className={`p-2.5 rounded-lg ${selectedColor.bg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-2xl font-bold text-slate-900 tracking-tight">{value}</span>
        {trend && (
          <span
            className={`text-xs font-medium ${
              trend.isPositive ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {trend.isPositive ? '↑' : '↓'} {trend.value}
          </span>
        )}
      </div>
      {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
    </div>
  );
};
