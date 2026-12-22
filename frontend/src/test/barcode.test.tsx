import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BarcodeSvg } from '../components/BarcodeSvg';

describe('BarcodeSvg', () => {
  it('renders deterministic SVG barcode with accessible label and code text', () => {
    render(<BarcodeSvg value="PKG-4829ABCD" />);
    expect(screen.getByRole('img', { name: 'Barcode for PKG-4829ABCD' })).toBeInTheDocument();
    expect(screen.getByText('PKG-4829ABCD')).toBeInTheDocument();
  });
});
