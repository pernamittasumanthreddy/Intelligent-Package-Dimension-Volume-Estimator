import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { StatusBadge } from '../components/StatusBadge';
import { Logo } from '../components/Logo';
import { SignInPage } from '../pages/SignInPage';
import { AuthProvider } from '../hooks/useAuth';
import { ToastProvider } from '../hooks/useToast';

vi.mock('../services/api', () => ({
  TOKEN_KEYS: { access: 'a', refresh: 'r' },
  authApi: {
    me: vi.fn().mockRejectedValue(new Error('unauth')),
    login: vi.fn(),
    logout: vi.fn(),
  },
  extractErrorMessage: (e: Error) => e.message,
}));

describe('PackVision UI Components', () => {
  it('renders brand logo wordmark', () => {
    render(<Logo theme="dark" />);
    expect(screen.getByText(/PackVision/i)).toBeInTheDocument();
  });

  it('formats status badges cleanly', () => {
    render(<StatusBadge status="needs_calibration" />);
    expect(screen.getByText('needs calibration')).toBeInTheDocument();
  });

  it('renders Sign In page with email, password, and demo buttons', () => {
    render(
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter>
            <SignInPage />
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    );
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Use Customer Demo/i })).toBeInTheDocument();
  });
});
