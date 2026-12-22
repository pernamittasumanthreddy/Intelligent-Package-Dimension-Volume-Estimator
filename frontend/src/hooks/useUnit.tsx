import React, { createContext, useCallback, useContext, useState } from 'react';

export type DisplayUnit = 'cm' | 'mm' | 'in';

const UNIT_FACTORS: Record<DisplayUnit, number> = {
  cm: 1,
  mm: 10,
  in: 1 / 2.54,
};

const STORAGE_KEY = 'packvision_display_unit';

interface UnitContextValue {
  unit: DisplayUnit;
  setUnit: (u: DisplayUnit) => void;
  convertFromCm: (cmValue: number) => number;
  formatDim: (cmValue: number | null | undefined, decimals?: number) => string;
  formatTriplet: (l?: number | null, w?: number | null, h?: number | null) => string;
}

const UnitContext = createContext<UnitContextValue | undefined>(undefined);

function getInitialUnit(): DisplayUnit {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as DisplayUnit | null;
    if (saved && saved in UNIT_FACTORS) return saved;
  } catch {
    // ignore
  }
  return 'cm';
}

export const UnitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [unit, setUnitState] = useState<DisplayUnit>(getInitialUnit);

  const setUnit = useCallback((u: DisplayUnit) => {
    setUnitState(u);
    try {
      localStorage.setItem(STORAGE_KEY, u);
    } catch {
      // ignore
    }
  }, []);

  const convertFromCm = useCallback(
    (cmValue: number) => cmValue * UNIT_FACTORS[unit],
    [unit]
  );

  const formatDim = useCallback(
    (cmValue: number | null | undefined, decimals?: number) => {
      if (cmValue == null) return '—';
      const val = cmValue * UNIT_FACTORS[unit];
      const d = decimals ?? (unit === 'mm' ? 0 : 1);
      return `${val.toFixed(d)} ${unit}`;
    },
    [unit]
  );

  const formatTriplet = useCallback(
    (l?: number | null, w?: number | null, h?: number | null) => {
      if (l == null || w == null || h == null) return '—';
      const d = unit === 'mm' ? 0 : 1;
      return `${(l * UNIT_FACTORS[unit]).toFixed(d)} × ${(w * UNIT_FACTORS[unit]).toFixed(d)} × ${(h * UNIT_FACTORS[unit]).toFixed(d)} ${unit}`;
    },
    [unit]
  );

  return (
    <UnitContext.Provider value={{ unit, setUnit, convertFromCm, formatDim, formatTriplet }}>
      {children}
    </UnitContext.Provider>
  );
};

export function useUnit(): UnitContextValue {
  const ctx = useContext(UnitContext);
  if (!ctx) throw new Error('useUnit must be used inside UnitProvider');
  return ctx;
}
