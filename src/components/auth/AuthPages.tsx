import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Lock,
  MailCheck,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ApiClientError, apiRequest } from '../../services/api';
import { PageRoute } from '../../types/travel';
import { AdminDashboard } from '../admin/AdminDashboard';
import { AdminRoute, ProtectedRoute } from './ProtectedRoute';

interface AuthViewProps {
  onNavigate: (page: PageRoute) => void;
  showToast: (msg: string) => void;
  urlToken?: string;
}

const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export const LoginView: React.FC<AuthViewProps> = ({ onNavigate, showToast }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login({ email, password, rememberMe });
      showToast(`Welcome back, ${user.name}`);
      onNavigate('home');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to sign in');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-16 bg-[#F5F7FA]">
      <div className="max-w-md mx-auto px-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <div className="flex items-center gap-2 text-[#087EAA] text-xs font-mono font-bold">
            <Lock className="w-4 h-4" />
            <span>MEMBER PORTAL</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#071827]">Welcome Back to Wanderlust</h1>

          {error && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#087EAA]"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#087EAA]"
            />

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-[#087EAA]"
                />
                <span>Remember me for 30 days</span>
              </label>
              <button
                type="button"
                onClick={() => onNavigate('forgot-password')}
                className="font-semibold text-[#087EAA] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#071827] hover:bg-[#087EAA] disabled:opacity-60 text-white font-semibold text-sm transition"
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="text-center text-xs text-slate-500">
            New to Wanderlust?{' '}
            <button
              type="button"
              onClick={() => onNavigate('signup')}
              className="font-bold text-[#087EAA]"
            >
              Create an account
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export const SignupView: React.FC<AuthViewProps> = ({ onNavigate, showToast }) => {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!STRONG_PASSWORD_REGEX.test(password)) {
      setError('Password must be 8+ characters with uppercase, lowercase, number, and symbol.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the Terms and Conditions to continue.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name,
        email,
        phone: phone.trim() || undefined,
        password,
        confirmPassword,
        acceptedTerms: true
      });
      showToast('Account created! Check your email to verify your address.');
      onNavigate('profile');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-16 bg-[#F5F7FA]">
      <div className="max-w-md mx-auto px-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <div className="flex items-center gap-2 text-[#087EAA] text-xs font-mono font-bold">
            <Lock className="w-4 h-4" />
            <span>MEMBER PORTAL</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#071827]">Create Your Member Profile</h1>

          {error && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#087EAA]"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#087EAA]"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number (optional)"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#087EAA]"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (8+ chars, upper, lower, number, symbol)"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#087EAA]"
            />
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#087EAA]"
            />

            <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-[#087EAA]"
              />
              <span>I accept the Wanderlust Terms of Service and Privacy Policy.</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#071827] hover:bg-[#087EAA] disabled:opacity-60 text-white font-semibold text-sm transition"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="text-center text-xs text-slate-500">
            Already a member?{' '}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="font-bold text-[#087EAA]"
            >
              Sign in
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export const ForgotPasswordView: React.FC<AuthViewProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<null>('/auth/forgot-password', {
        method: 'POST',
        body: { email }
      });
      setMessage(res.message);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to send reset link');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-16 bg-[#F5F7FA]">
      <div className="max-w-md mx-auto px-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <div className="flex items-center gap-2 text-[#087EAA] text-xs font-mono font-bold">
            <KeyRound className="w-4 h-4" />
            <span>PASSWORD RECOVERY</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#071827]">Forgot Your Password?</h1>
          <p className="text-xs text-slate-600">
            Enter your email address and we will send a single-use password reset link.
          </p>

          {error && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}
          {message && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-medium">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Registered Email Address"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#087EAA]"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#071827] hover:bg-[#087EAA] disabled:opacity-60 text-white font-semibold text-sm transition"
            >
              {submitting ? 'Sending Link...' : 'Send Reset Link'}
            </button>
          </form>

          <div className="text-center text-xs text-slate-500">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="font-bold text-[#087EAA]"
            >
              Back to Sign In
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export const ResetPasswordView: React.FC<AuthViewProps> = ({
  onNavigate,
  showToast,
  urlToken = ''
}) => {
  const [token, setToken] = useState(urlToken);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!STRONG_PASSWORD_REGEX.test(password)) {
      setError('Password must be 8+ characters with uppercase, lowercase, number, and symbol.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<null>('/auth/reset-password', {
        method: 'POST',
        body: { token, password, confirmPassword }
      });
      showToast(res.message);
      onNavigate('login');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to reset password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-16 bg-[#F5F7FA]">
      <div className="max-w-md mx-auto px-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <div className="flex items-center gap-2 text-[#087EAA] text-xs font-mono font-bold">
            <KeyRound className="w-4 h-4" />
            <span>SET NEW PASSWORD</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#071827]">Reset Password</h1>

          {error && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {!urlToken && (
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste Reset Token"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm"
              />
            )}
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New Strong Password"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm New Password"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#071827] hover:bg-[#087EAA] disabled:opacity-60 text-white font-semibold text-sm transition"
            >
              {submitting ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export const VerifyEmailView: React.FC<AuthViewProps> = ({
  onNavigate,
  showToast,
  urlToken = ''
}) => {
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('Verifying your email address...');

  useEffect(() => {
    if (!urlToken) {
      setStatus('error');
      setMessage('Verification token is missing.');
      return;
    }

    apiRequest('/auth/verify-email', {
      method: 'POST',
      body: { token: urlToken }
    })
      .then(async (res) => {
        setStatus('success');
        setMessage(res.message);
        await refreshUser();
        showToast('Email verified!');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err instanceof ApiClientError ? err.message : 'Verification failed');
      });
  }, [urlToken, refreshUser, showToast]);

  return (
    <section className="py-16 bg-[#F5F7FA]">
      <div className="max-w-md mx-auto px-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-lg text-center space-y-4">
          <MailCheck
            className={`w-10 h-10 mx-auto ${
              status === 'success' ? 'text-emerald-600' : 'text-[#087EAA]'
            }`}
          />
          <h1 className="text-2xl font-extrabold text-[#071827]">Email Verification</h1>
          <p className="text-sm text-slate-600">{message}</p>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="w-full py-3 rounded-xl bg-[#071827] hover:bg-[#087EAA] text-white font-semibold text-sm transition"
          >
            Continue to Member Profile
          </button>
        </div>
      </div>
    </section>
  );
};

export const ProfileView: React.FC<AuthViewProps> = ({ onNavigate, showToast }) => {
  const { user, logout, updateProfile, changePassword, isAdmin } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr(null);
    setProfileMsg(null);
    try {
      await updateProfile({ name, phone: phone.trim() || undefined });
      setProfileMsg('Profile updated successfully.');
      showToast('Profile updated');
    } catch (err) {
      setProfileErr(err instanceof ApiClientError ? err.message : 'Update failed');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwErr(null);
    setPwMsg(null);
    if (!STRONG_PASSWORD_REGEX.test(newPassword)) {
      setPwErr('New password must be 8+ chars with upper, lower, number, and symbol.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwErr('New passwords do not match.');
      return;
    }

    try {
      const msg = await changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword
      });
      setPwMsg(msg);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      showToast('Password updated');
    } catch (err) {
      setPwErr(err instanceof ApiClientError ? err.message : 'Password change failed');
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    try {
      const res = await apiRequest<null>('/auth/resend-verification', {
        method: 'POST',
        body: { email: user.email }
      });
      showToast(res.message);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Could not resend email');
    }
  };

  return (
    <ProtectedRoute onNavigate={onNavigate}>
      <section className="py-14 bg-[#F5F7FA]">
        <div className="max-w-3xl mx-auto px-4 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-lg flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#087EAA] text-xs font-mono font-bold">
                <UserCheck className="w-4 h-4" />
                <span>WANDERLUST MEMBER PROFILE</span>
              </div>
              <h1 className="text-2xl font-extrabold text-[#071827]">{user?.name}</h1>
              <p className="text-xs text-slate-500">
                {user?.email} • Member since{' '}
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-[#071827] uppercase">
                  {user?.role}
                </span>
                {user?.isEmailVerified ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                    <CheckCircle2 className="w-3 h-3" /> Verified Email
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100"
                  >
                    Unverified — Resend Link
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="px-4 py-2.5 rounded-xl bg-[#087EAA] text-white text-xs font-semibold"
                >
                  Admin Console
                </button>
              )}
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  showToast('Signed out of Wanderlust');
                  onNavigate('home');
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#071827] text-xs font-semibold"
              >
                Sign Out
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <form
              onSubmit={handleProfileSave}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4"
            >
              <h2 className="text-lg font-bold text-[#071827]">Personal Details</h2>
              {profileErr && <p className="text-xs text-red-600">{profileErr}</p>}
              {profileMsg && <p className="text-xs text-emerald-600">{profileMsg}</p>}
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#071827] hover:bg-[#087EAA] text-white text-xs font-semibold transition"
              >
                Save Changes
              </button>
            </form>

            <form
              onSubmit={handlePasswordChange}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4"
            >
              <h2 className="text-lg font-bold text-[#071827]">Change Password</h2>
              {pwErr && <p className="text-xs text-red-600">{pwErr}</p>}
              {pwMsg && <p className="text-xs text-emerald-600">{pwMsg}</p>}
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current Password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Strong Password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="password"
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Confirm New Password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#071827] hover:bg-[#087EAA] text-white text-xs font-semibold transition"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>
      </section>
    </ProtectedRoute>
  );
};

export const AdminPanelView: React.FC<AuthViewProps> = ({ onNavigate, showToast }) => {
  return (
    <AdminRoute onNavigate={onNavigate}>
      <AdminDashboard onNavigate={onNavigate} showToast={showToast} />
    </AdminRoute>
  );
};
