import React from 'react';
import { Lock, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PageRoute } from '../../types/travel';

interface GuardProps {
  children: React.ReactNode;
  onNavigate: (page: PageRoute) => void;
}

export const ProtectedRoute: React.FC<GuardProps> = ({ children, onNavigate }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <section className="py-16 bg-[#F5F7FA]">
        <div className="max-w-md mx-auto px-4 text-center text-sm text-slate-500">
          Verifying your Wanderlust session...
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="py-16 bg-[#F5F7FA]">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-lg text-center space-y-4">
            <Lock className="w-8 h-8 text-[#087EAA] mx-auto" />
            <h2 className="text-xl font-extrabold text-[#071827]">Sign In Required</h2>
            <p className="text-sm text-slate-600">
              Please sign in to access your Wanderlust member profile and protected preferences.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="w-full py-3 rounded-xl bg-[#071827] hover:bg-[#087EAA] text-white font-semibold text-sm transition"
            >
              Go to Sign In
            </button>
          </div>
        </div>
      </section>
    );
  }

  return <>{children}</>;
};

export const AdminRoute: React.FC<GuardProps> = ({ children, onNavigate }) => {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();

  if (isLoading) {
    return (
      <section className="py-16 bg-[#F5F7FA]">
        <div className="max-w-md mx-auto px-4 text-center text-sm text-slate-500">
          Checking permissions...
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <ProtectedRoute onNavigate={onNavigate}>{children}</ProtectedRoute>
    );
  }

  if (!isAdmin) {
    return (
      <section className="py-16 bg-[#F5F7FA]">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-lg text-center space-y-4">
            <ShieldAlert className="w-8 h-8 text-amber-500 mx-auto" />
            <h2 className="text-xl font-extrabold text-[#071827]">Admin Access Only</h2>
            <p className="text-sm text-slate-600">
              Your account does not have administrator privileges for this section.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full py-3 rounded-xl bg-[#071827] hover:bg-[#087EAA] text-white font-semibold text-sm transition"
            >
              Return Home
            </button>
          </div>
        </div>
      </section>
    );
  }

  return <>{children}</>;
};
