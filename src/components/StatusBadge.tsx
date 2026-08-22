import React from 'react';

interface StatusBadgeProps {
  status: string;
  className?: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '', size = 'md' }) => {
  const normalized = status.toLowerCase();
  
  let styles = 'bg-slate-100 text-slate-700 border-slate-200';

  if (normalized === 'present' || normalized === 'approved' || normalized === 'active' || normalized === 'paid' || normalized === 'verified') {
    styles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (normalized === 'late' || normalized === 'half-day' || normalized === 'pending' || normalized === 'processing' || normalized === 'probation' || normalized === 'pending review') {
    styles = 'bg-amber-50 text-amber-700 border-amber-200';
  } else if (normalized === 'absent' || normalized === 'rejected' || normalized === 'inactive' || normalized === 'unpaid') {
    styles = 'bg-rose-50 text-rose-700 border-rose-200';
  } else if (normalized === 'on leave' || normalized === 'paid leave' || normalized === 'sick leave' || normalized === 'casual leave') {
    styles = 'bg-sky-50 text-sky-700 border-sky-200';
  } else if (normalized === 'cancelled' || normalized === 'canceled') {
    styles = 'bg-slate-100 text-slate-500 border-slate-300';
  } else if (normalized === 'admin') {
    styles = 'bg-indigo-50 text-indigo-700 border-indigo-200';
  } else if (normalized === 'employee') {
    styles = 'bg-teal-50 text-teal-700 border-teal-200';
  }

  const sizeClasses = size === 'sm' 
    ? 'px-2 py-0.5 text-xs font-medium' 
    : 'px-2.5 py-1 text-xs font-semibold';

  return (
    <span
      id={`status-badge-${normalized.replace(/\s+/g, '-')}`}
      className={`inline-flex items-center gap-1.5 rounded-full border ${sizeClasses} ${styles} ${className} whitespace-nowrap`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70"></span>
      {status}
    </span>
  );
};
