import React from 'react';

interface StatusBadgeProps {
  status: string;
}

const STYLES: Record<string, string> = {
  completed: 'bg-success-soft text-success border-success/25',
  active: 'bg-success-soft text-success border-success/25',
  needs_calibration: 'bg-industrial-soft text-industrial-deep border-industrial/30',
  unclear_image: 'bg-amber-50 text-amber-800 border-amber-200',
  no_package_detected: 'bg-amber-50 text-amber-800 border-amber-200',
  processing: 'bg-charcoal/5 text-charcoal border-charcoal/15',
  pending: 'bg-charcoal/5 text-charcoal border-charcoal/15',
  failed: 'bg-red-50 text-red-700 border-red-200',
  inactive: 'bg-neutral-100 text-neutral-600 border-neutral-200',
  staging: 'bg-industrial-soft text-industrial-deep border-industrial/25',
  Small: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Medium: 'bg-industrial-soft text-industrial-deep border-industrial/30',
  Large: 'bg-charcoal text-ivory border-charcoal',
  'Extra Large': 'bg-red-900 text-ivory border-red-900',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const cls = STYLES[status] || 'bg-ivory-200 text-charcoal border-ivory-300';
  const label = status ? status.replace(/_/g, ' ') : 'Unknown';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize tracking-wide whitespace-nowrap ${cls}`}>
      {label}
    </span>
  );
};
