import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ConfirmModal } from '../components/ConfirmModal';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { SignUpPage } from '../pages/SignUpPage';
import { AuthProvider } from '../hooks/useAuth';
import { ToastProvider } from '../hooks/useToast';

vi.mock('../services/api', () => ({
  TOKEN_KEYS: { access: 'a', refresh: 'r' },
  authApi: {
    me: vi.fn().mockRejectedValue(new Error('unauth')),
    register: vi.fn(),
    logout: vi.fn(),
  },
  extractErrorMessage: (e: Error) => e.message,
}));

describe('PackVision Interactive Component Tests', () => {
  it('handles ConfirmModal cancel and confirm callbacks', () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    render(
      <ConfirmModal
        open
        title="Delete Measurement"
        description="Confirm removal."
        confirmLabel="Yes, Delete"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));
    fireEvent.click(screen.getByRole('button', { name: /Yes, Delete/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('redirects unauthenticated users from ProtectedRoute to Sign In', async () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/dashboard']}>
          <Routes>
            <Route path="/signin" element={<div>Sign In Destination</div>} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <div>Private Dashboard</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
    expect(await screen.findByText('Sign In Destination')).toBeInTheDocument();
  });

  it('validates mismatched passwords on SignUpPage', () => {
    render(
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter>
            <SignUpPage />
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    );
    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Jordan Lee' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'jordan@example.com' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'StrongPass123!' } });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), { target: { value: 'OtherPass456!' } });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));
    expect(screen.getByText(/Passwords do not match/i)).toBeInTheDocument();
  });
});
