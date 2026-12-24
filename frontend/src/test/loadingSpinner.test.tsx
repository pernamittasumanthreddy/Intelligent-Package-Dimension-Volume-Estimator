import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LoadingSpinner } from '../components/LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders accessible loading status label', () => {
    render(<LoadingSpinner label="Analyzing package..." size="lg" />);
    expect(screen.getByRole('status')).toHaveTextContent('Analyzing package...');
  });
});
