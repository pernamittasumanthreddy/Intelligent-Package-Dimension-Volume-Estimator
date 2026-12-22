import React, { useMemo } from 'react';

interface BarcodeSvgProps {
  value: string;
  height?: number;
  className?: string;
}

/** Deterministic local SVG 1D barcode renderer (zero external APIs). */
export const BarcodeSvg: React.FC<BarcodeSvgProps> = ({ value, height = 56, className = '' }) => {
  const bars = useMemo(() => {
    const clean = (value || 'PKG-00000000').toUpperCase();
    const widths: number[] = [2, 1, 2, 1]; // start guard
    for (let i = 0; i < clean.length; i++) {
      const code = clean.charCodeAt(i);
      widths.push(((code >> 0) & 1) ? 2 : 1);
      widths.push(((code >> 1) & 1) ? 2 : 1);
      widths.push(((code >> 2) & 1) ? 3 : 1);
      widths.push(((code >> 3) & 1) ? 2 : 1);
      widths.push(((code >> 4) & 1) ? 1 : 2);
      widths.push(1);
    }
    widths.push(2, 1, 1, 2); // end guard
    return widths;
  }, [value]);

  const totalWidth = bars.reduce((sum, w) => sum + w, 0);
  let cursor = 0;

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <svg
        viewBox={`0 0 ${totalWidth} ${height}`}
        className="w-full max-w-[280px] h-auto"
        role="img"
        aria-label={`Barcode for ${value}`}
      >
        {bars.map((w, idx) => {
          const x = cursor;
          cursor += w;
          if (idx % 2 === 1) return null;
          return <rect key={idx} x={x} y={0} width={w} height={height} fill="#171A1D" />;
        })}
      </svg>
      <span className="num-mono text-[11px] font-bold tracking-[0.22em] text-charcoal mt-1">
        {value}
      </span>
    </div>
  );
};
