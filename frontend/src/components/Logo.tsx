import React from 'react';

interface LogoProps {
  theme?: 'dark' | 'light';
  compact?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ theme = 'dark', compact = false }) => {
  const textColor = theme === 'dark' ? 'text-ivory' : 'text-charcoal';
  const subColor = theme === 'dark' ? 'text-mutedgrey' : 'text-mutedgrey-dark';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-industrial text-charcoal shadow-industrial">
        <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3L24 8.5V19.5L14 25L4 19.5V8.5L14 3Z" />
          <path d="M14 14L24 8.5" />
          <path d="M14 14V25" />
          <path d="M14 14L4 8.5" />
        </svg>
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-charcoal border-2 border-industrial" />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className={`font-display text-base font-bold tracking-tight ${textColor}`}>
            PackVision<span className="text-industrial">.</span>AI
          </span>
          <span className={`num-mono text-[9px] uppercase tracking-[0.18em] ${subColor}`}>
            Volumetric Suite
          </span>
        </div>
      )}
    </div>
  );
};
