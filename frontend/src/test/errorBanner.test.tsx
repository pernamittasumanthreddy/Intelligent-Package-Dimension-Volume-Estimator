import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBanner } from '../components/ErrorBanner';

describe('ErrorBanner', () => {
  it('renders alert role and triggers retry handler', () => {
    const onRetry = vi.fn();
    render(<ErrorBanner message="Failed to load records." onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load records.');
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
