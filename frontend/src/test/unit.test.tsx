import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { UnitProvider, useUnit } from '../hooks/useUnit';
import { UnitSwitcher } from '../components/UnitSwitcher';

const DimPreview = () => {
  const { formatTriplet } = useUnit();
  return <div data-testid="triplet">{formatTriplet(25.4, 12.7, 10)}</div>;
};

describe('UnitSwitcher live conversions', () => {
  it('converts cm -> mm -> in and persists selection', () => {
    localStorage.clear();
    render(
      <UnitProvider>
        <UnitSwitcher />
        <DimPreview />
      </UnitProvider>
    );
    expect(screen.getByTestId('triplet').textContent).toBe('25.4 × 12.7 × 10.0 cm');

    fireEvent.click(screen.getByRole('button', { name: 'mm' }));
    expect(screen.getByTestId('triplet').textContent).toBe('254 × 127 × 100 mm');
    expect(localStorage.getItem('packvision_display_unit')).toBe('mm');

    fireEvent.click(screen.getByRole('button', { name: 'in' }));
    expect(screen.getByTestId('triplet').textContent).toBe('10.0 × 5.0 × 3.9 in');
    expect(localStorage.getItem('packvision_display_unit')).toBe('in');
  });
});
