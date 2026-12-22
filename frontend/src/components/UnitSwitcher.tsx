import React from 'react';
import { DisplayUnit, useUnit } from '../hooks/useUnit';

const UNITS: DisplayUnit[] = ['cm', 'mm', 'in'];

export const UnitSwitcher: React.FC = () => {
  const { unit, setUnit } = useUnit();

  return (
    <div
      role="group"
      aria-label="Measurement display unit"
      className="hidden sm:inline-flex items-center rounded-xl border border-ivory-300 bg-white p-0.5"
    >
      {UNITS.map((u) => (
        <button
          key={u}
          type="button"
          onClick={() => setUnit(u)}
          className={`num-mono rounded-lg px-2 py-1 text-[11px] font-bold uppercase transition-colors ${
            unit === u
              ? 'bg-charcoal text-industrial'
              : 'text-mutedgrey-dark hover:text-charcoal'
          }`}
        >
          {u}
        </button>
      ))}
    </div>
  );
};
