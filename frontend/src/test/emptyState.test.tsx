import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EmptyState } from '../components/EmptyState';

describe('EmptyState', () => {
  it('renders copy and invokes optional action callback', () => {
    const onAction = vi.fn();
    render(
      <EmptyState
        title="No measurements yet"
        description="Upload a parcel image to start."
        actionLabel="New Measurement"
        onAction={onAction}
      />,
    );
    expect(screen.getByText('No measurements yet')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'New Measurement' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
