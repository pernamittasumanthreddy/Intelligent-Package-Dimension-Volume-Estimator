import React from 'react';

interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-10 w-10 border-[3px]',
};

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  label = 'Loading...',
  size = 'md',
}) => {
  return (
    <div role="status" aria-live="polite" className="inline-flex items-center gap-2.5 text-sm text-muted">
      <span
        className={`inline-block animate-spin rounded-full border-charcoal/20 border-t-industrial ${SIZE_CLASSES[size]}`}
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
};
