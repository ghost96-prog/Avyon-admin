import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import adminLogo from '../assets/admin.png';

function Logo({ size = 'w-20 h-20' }) {
  return (
    <div className={`${size} overflow-hidden rounded-2xl shadow-[var(--shadow-pop)]`}>
      <img src={adminLogo} alt="Avyon Admin" className="w-full h-full object-cover scale-[1.55]" />
    </div>
  );
}

export default function LoginPage() {
  const { login, authError, firebaseUser, isAdmin, isLoading, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Once Firebase confirms the user AND the admin claim check has resolved, leave the login page.
  useEffect(() => {
    if (!isLoading && firebaseUser && isAdmin) {
      navigate('/', { replace: true });
    }
  }, [isLoading, firebaseUser, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await login(email, password);
    setSubmitting(false);
  };

  // Signed in with Firebase, but the account has no admin claim.
  if (!isLoading && firebaseUser && !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] px-4">
        <div className="w-full max-w-sm bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[var(--shadow-card)] p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[var(--color-danger-bg)] flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6 text-[var(--color-danger)]" />
          </div>
          <h1 className="text-lg font-semibold text-[var(--color-text)] mb-1">No admin access</h1>
          <p className="text-sm text-[var(--color-text-muted)] mb-6">
            {firebaseUser.email} is signed in, but doesn't have admin permissions for this panel.
          </p>
          <Button variant="dark" size="lg" onClick={logout} className="w-full">
            Sign in with a different account
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr] bg-[var(--color-bg)]">
      {/* Brand panel (desktop) */}
      <div className="hidden lg:flex relative flex-col justify-between overflow-hidden bg-[var(--color-navy-950)] text-white p-12">
        <div className="absolute -top-32 -right-32 w-[28rem] h-[28rem] rounded-full bg-[var(--color-brand-500)]/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 w-[26rem] h-[26rem] rounded-full bg-[var(--color-brand-700)]/25 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <Logo size="w-11 h-11" />
          <span className="text-lg font-semibold tracking-tight">Avyon</span>
        </div>
        <div className="relative">
          <Logo size="w-40 h-40" />
          <h2 className="mt-8 text-3xl font-semibold tracking-tight leading-tight max-w-md">
            Every business, branch and subscription, in one place.
          </h2>
          <p className="mt-3 text-white/60 max-w-md text-sm leading-relaxed">
            See who is live, who is about to lapse and how long accounts have been expired, then act on it.
          </p>
        </div>
        <p className="relative text-xs text-white/35">© {new Date().getFullYear()} Avyon</p>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex flex-col items-center text-center mb-8">
            <Logo />
            <h1 className="text-xl font-semibold text-[var(--color-text)] mt-4">Avyon Admin</h1>
          </div>
          <div className="hidden lg:block mb-8">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)]">Welcome back</h1>
            <p className="text-sm text-[var(--color-text-muted)] mt-1">Sign in to manage subscriptions and businesses.</p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[var(--shadow-card)] p-6 space-y-4"
          >
            {authError && (
              <div className="text-sm text-[var(--color-danger)] bg-[var(--color-danger-bg)] rounded-lg px-3 py-2">
                {authError}
              </div>
            )}
            <Input
              label="Email"
              icon={Mail}
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              icon={Lock}
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="text-xs text-[var(--color-text-muted)] text-center mt-6">
            Access is granted by an administrator. There is no self-service signup.
          </p>
        </div>
      </div>
    </div>
  );
}
