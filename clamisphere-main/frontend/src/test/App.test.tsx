import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { LoginPage } from '../pages/LoginPage';
import { StatusBadge } from '../components/StatusBadge';

describe('ClaimSphere Frontend Components', () => {
  it('renders the sign-in form and demo quick-fill without marketing copy', () => {
    render(
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter>
            <LoginPage />
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    );

    expect(screen.getByText('ClaimSphere')).toBeInTheDocument();
    expect(screen.getByText('ClaimSphere').closest('section')).toBeInTheDocument();
    expect(screen.queryByText('How ClaimSphere works')).not.toBeInTheDocument();
    expect(screen.queryByText('DEMO • SAMPLE DATA')).not.toBeInTheDocument();
    expect(screen.queryByText(/Claims, made clearer|One secure place to manage care and coverage|Human review stays in control|Secure access for every step/i)).not.toBeInTheDocument();
    expect(screen.getByText('Sign in to your account')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Use a demo account'));
    const reviewerBtn = screen.getByText('reviewer@claimsphere.io');
    expect(screen.getByText('patient@claimsphere.io')).toBeInTheDocument();
    expect(screen.getByText('patient.maya@claimsphere.io')).toBeInTheDocument();
    expect(screen.queryByText('patient.noah@claimsphere.io')).not.toBeInTheDocument();
    expect(screen.getByText('hospital@claimsphere.io')).toBeInTheDocument();
    expect(screen.getByText('hospital.valley@claimsphere.io')).toBeInTheDocument();
    expect(screen.queryByText('hospital.cedar@claimsphere.io')).not.toBeInTheDocument();
    fireEvent.click(reviewerBtn);
    const emailInput = screen.getByPlaceholderText('you@claimsphere.io') as HTMLInputElement;
    expect(emailInput.value).toBe('reviewer@claimsphere.io');
  });

  it('toggles password visibility from the eye control', () => {
    render(
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter>
            <LoginPage />
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    );

    const passwordInput = screen.getByLabelText('Password') as HTMLInputElement;
    expect(passwordInput.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(passwordInput.type).toBe('text');
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(passwordInput.type).toBe('password');
  });

  it('switches between sign-in and signup forms from the centered account tabs', () => {
    render(
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter>
            <LoginPage />
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    );

    const patientTab = screen.getByRole('button', { name: /Patient Sign Up/ });
    expect(patientTab).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(patientTab);
    expect(patientTab).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Create your patient account')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
  });

  it('renders StatusBadge formatted labels', () => {
    render(<StatusBadge value="CLARIFICATION_REQUESTED" />);
    expect(screen.getByText('CLARIFICATION REQUESTED')).toBeInTheDocument();
  });
});
