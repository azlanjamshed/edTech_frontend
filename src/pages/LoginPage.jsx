import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Gift, LogIn, PenTool } from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { getStoredReferralCode } from '../utils/referral';
import Button from '../components/common/Button';
import GoogleSignInButton from '../components/GoogleSignInButton';
import Seo from '../components/Seo';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from?.pathname;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [referralBanner, setReferralBanner] = useState(null);
  const storedRef = getStoredReferralCode();

  useEffect(() => {
    if (!storedRef) return undefined;
    let ignore = false;
    apiClient
      .get(ENDPOINTS.REFERRALS.VALIDATE(storedRef))
      .then((res) => {
        if (!ignore) setReferralBanner(res.data.data);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [storedRef]);

  const redirectAfterAuth = (user) => {
    if (fromPath) {
      navigate(fromPath, { replace: true });
    } else if (user.role === 'ADMIN') {
      navigate('/admin', { replace: true });
    } else {
      navigate('/my-courses', { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      redirectAfterAuth(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md flex-col justify-center px-4 py-12">
      <Seo title="Log In" path="/login" noIndex />
      <div className="rounded-2xl border border-stone-200 bg-white p-7 shadow-soft sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-limeBorder/70 bg-limehl text-cobalt">
            <PenTool className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-ink/70">
            Log in to open your study library or manage courses.
          </p>
        </div>

        {referralBanner && (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-limeBorder/70 bg-limeSoft px-3.5 py-2.5 text-xs font-medium text-ink">
            <Gift className="h-4 w-4 shrink-0 text-mintDeep" />
            <span>
              Invited by <strong>{referralBanner.referrerName}</strong> — continue with Google or
              sign up to unlock <strong>{referralBanner.discountPercent}% off</strong> your first
              purchase.
            </span>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <GoogleSignInButton
          mode="signin"
          referralCode={storedRef}
          onSuccess={(user) => {
            setError('');
            redirectAfterAuth(user);
          }}
          onError={(msg) => setError(msg)}
        />

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-stone-200" />
          <span className="text-xs font-medium text-stone-400">or sign in with email</span>
          <div className="h-px flex-1 bg-stone-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">Email Address</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-cobalt focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-cobalt focus:outline-none"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
            <LogIn className="h-4 w-4" />
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/70">
          New to NotesForge?{' '}
          <Link to="/register" className="font-semibold text-cobalt underline hover:text-cobaltDark">
            Create student account
          </Link>
        </p>

        <div className="mt-6 rounded-xl border border-stone-200 bg-paper p-3 text-xs text-ink/70">
          <p className="font-bold text-ink">Demo Seed Credentials</p>
          <p className="mt-1 font-mono text-[11px]">Student: student@notesforge.dev / Student@123456</p>
          <p className="font-mono text-[11px]">Admin: admin@notesforge.dev / Admin@123456</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
