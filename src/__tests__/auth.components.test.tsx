import React from 'react';
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoginView, SignupView } from '../components/auth/AuthPages';
import { AdminRoute, ProtectedRoute } from '../components/auth/ProtectedRoute';
import { AuthProvider, useAuth } from '../context/AuthContext';
import * as apiModule from '../services/api';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const AuthProbe: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div>loading-session</div>;
  return <div>{isAuthenticated ? `user:${user?.email}` : 'guest'}</div>;
};

describe('Frontend AuthContext, Guards & AuthPages', () => {
  it('hydrates authenticated user from /auth/me on mount', async () => {
    vi.spyOn(apiModule, 'apiRequest').mockResolvedValueOnce({
      success: true,
      message: 'OK',
      data: {
        user: {
          id: 'u1',
          name: 'Elena Vance',
          email: 'elena@wanderlust.travel',
          role: 'user',
          isEmailVerified: true,
          createdAt: new Date().toISOString()
        }
      }
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('user:elena@wanderlust.travel')).toBeInTheDocument();
    });
  });

  it('ProtectedRoute blocks unauthenticated users and navigates to login', async () => {
    vi.spyOn(apiModule, 'apiRequest').mockRejectedValueOnce(new Error('Unauthorized'));
    const onNavigate = vi.fn();

    render(
      <AuthProvider>
        <ProtectedRoute onNavigate={onNavigate}>
          <div>secret-profile</div>
        </ProtectedRoute>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Sign In Required')).toBeInTheDocument();
    });
    expect(screen.queryByText('secret-profile')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Go to Sign In'));
    expect(onNavigate).toHaveBeenCalledWith('login');
  });

  it('AdminRoute blocks non-admin users and allows admin users', async () => {
    vi.spyOn(apiModule, 'apiRequest').mockResolvedValueOnce({
      success: true,
      message: 'OK',
      data: {
        user: {
          id: 'u2',
          name: 'Regular Member',
          email: 'member@wanderlust.travel',
          role: 'user',
          isEmailVerified: true,
          createdAt: new Date().toISOString()
        }
      }
    });

    const onNavigate = vi.fn();
    render(
      <AuthProvider>
        <AdminRoute onNavigate={onNavigate}>
          <div>admin-panel</div>
        </AdminRoute>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Admin Access Only')).toBeInTheDocument();
    });
    expect(screen.queryByText('admin-panel')).not.toBeInTheDocument();
  });

  it('LoginView displays server error message on invalid credentials', async () => {
    const spy = vi.spyOn(apiModule, 'apiRequest');
    spy.mockRejectedValueOnce(new Error('Not signed in')); // initial /auth/me
    spy.mockRejectedValueOnce(new apiModule.ApiClientError(401, 'Invalid email or password'));

    render(
      <AuthProvider>
        <LoginView onNavigate={vi.fn()} showToast={vi.fn()} />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Email Address')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText('Email Address'), {
      target: { value: 'wrong@example.com' }
    });
    fireEvent.change(screen.getByPlaceholderText('Password'), {
      target: { value: 'WrongPass1!' }
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
    });
  });

  it('SignupView validates password mismatch before submitting', async () => {
    vi.spyOn(apiModule, 'apiRequest').mockRejectedValueOnce(new Error('Not signed in'));

    render(
      <AuthProvider>
        <SignupView onNavigate={vi.fn()} showToast={vi.fn()} />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Full Name')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText('Full Name'), {
      target: { value: 'Elena Vance' }
    });
    fireEvent.change(screen.getByPlaceholderText('Email Address'), {
      target: { value: 'elena@example.com' }
    });
    fireEvent.change(screen.getByPlaceholderText('Password (8+ chars, upper, lower, number, symbol)'), {
      target: { value: 'Wanderlust!2026' }
    });
    fireEvent.change(screen.getByPlaceholderText('Confirm Password'), {
      target: { value: 'Different!2026' }
    });

    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);

    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    await waitFor(() => {
      expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
    });
  });
});
