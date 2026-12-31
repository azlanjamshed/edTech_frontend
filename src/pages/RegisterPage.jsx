/* ============================================================================
 * PREVIOUS REGISTER PAGE CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Gift, PenTool, UserPlus } from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { getStoredReferralCode } from '../utils/referral';
import Button from '../components/common/Button';
import GoogleSignInButton from '../components/GoogleSignInButton';
import Seo from '../components/Seo';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState(() => getStoredReferralCode());
  const [referralInfo, setReferralInfo] = useState(null);
  const [referralChecking, setReferralChecking] = useState(false);
  const [referralError, setReferralError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const clean = referralCode.trim().toUpperCase();
    if (!clean) {
      setReferralInfo(null);
      setReferralChecking(false);
      setReferralError('');
      return undefined;
    }
    if (clean.length < 3 || !/^[A-Z0-9]{3,24}$/.test(clean)) {
      setReferralInfo(null);
      setReferralChecking(false);
      setReferralError('Enter a valid registered referral code or leave blank.');
      return undefined;
    }

    let ignore = false;
    setReferralChecking(true);
    setReferralError('');
    setReferralInfo(null);

    const timer = setTimeout(() => {
      apiClient
        .get(ENDPOINTS.REFERRALS.VALIDATE(clean))
        .then((res) => {
          if (!ignore) {
            setReferralInfo(res.data.data);
            setReferralError('');
          }
        })
        .catch((err) => {
          if (!ignore) {
            setReferralInfo(null);
            setReferralError(err.message || 'Referral code not found.');
          }
        })
        .finally(() => {
          if (!ignore) setReferralChecking(false);
        });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [referralCode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanRef = referralCode.trim().toUpperCase();
    if (cleanRef && !referralInfo?.valid) {
      setError(
        referralError ||
          'Invalid referral code. Enter a registered user code or leave the field blank.'
      );
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password, cleanRef);
      navigate('/my-courses', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md flex-col justify-center px-4 py-12">
      <Seo title="Create Student Account" path="/register" noIndex />
      <div className="rounded-2xl border border-stone-200 bg-white p-7 shadow-soft sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-limeBorder/70 bg-limehl text-cobalt">
            <PenTool className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink">
            Create Student Account
          </h1>
          <p className="mt-1 text-sm text-ink/70">
            Keep all your purchased notes, practice sets, and roadmaps in one protected portal.
          </p>
        </div>

        {referralInfo && (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-limeBorder/70 bg-limeSoft px-3.5 py-2.5 text-xs font-medium text-ink">
            <Gift className="h-4 w-4 shrink-0 text-mintDeep" />
            <span>
              Invited by <strong>{referralInfo.referrerName}</strong> — you&rsquo;ll get{' '}
              <strong>{referralInfo.discountPercent}% off</strong> your first eligible purchase!
            </span>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <GoogleSignInButton
          mode="signup"
          referralCode={referralInfo?.referralCode || ''}
          onSuccess={(user) => {
            setError('');
            navigate(user.role === 'ADMIN' ? '/admin' : '/my-courses', { replace: true });
          }}
          onError={(msg) => setError(msg)}
        />

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-stone-200" />
          <span className="text-xs font-medium text-stone-400">or sign up with email</span>
          <div className="h-px flex-1 bg-stone-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">Full Name</label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-cobalt focus:outline-none"
            />
          </div>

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
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-cobalt focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center justify-between text-sm font-semibold text-ink">
              <span>Referral Code</span>
              <span className="text-xs font-normal text-stone-400">Optional</span>
            </label>
            <input
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              placeholder="e.g., AARAV4K9"
              maxLength={24}
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 font-mono text-sm uppercase text-ink placeholder:text-stone-400 focus:border-cobalt focus:outline-none"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
            <UserPlus className="h-4 w-4" />
            {loading ? 'Creating account...' : 'Create Free Account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/70">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-cobalt underline hover:text-cobaltDark">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
 * ============================================================================ */

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Gift, UserPlus } from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { getStoredReferralCode } from '../utils/referral';
import Button from '../components/common/Button';
import GoogleSignInButton from '../components/GoogleSignInButton';
import Seo from '../components/Seo';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState(() => getStoredReferralCode());
  const [referralInfo, setReferralInfo] = useState(null);
  const [referralChecking, setReferralChecking] = useState(false);
  const [referralError, setReferralError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const clean = referralCode.trim().toUpperCase();
    if (!clean) {
      setReferralInfo(null);
      setReferralChecking(false);
      setReferralError('');
      return undefined;
    }
    if (clean.length < 3 || !/^[A-Z0-9]{3,24}$/.test(clean)) {
      setReferralInfo(null);
      setReferralChecking(false);
      setReferralError('Enter a valid registered referral code or leave blank.');
      return undefined;
    }

    let ignore = false;
    setReferralChecking(true);
    setReferralError('');
    setReferralInfo(null);

    const timer = setTimeout(() => {
      apiClient
        .get(ENDPOINTS.REFERRALS.VALIDATE(clean))
        .then((res) => {
          if (!ignore) {
            setReferralInfo(res.data.data);
            setReferralError('');
          }
        })
        .catch((err) => {
          if (!ignore) {
            setReferralInfo(null);
            setReferralError(err.message || 'Referral code not found.');
          }
        })
        .finally(() => {
          if (!ignore) setReferralChecking(false);
        });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [referralCode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanRef = referralCode.trim().toUpperCase();
    if (cleanRef && !referralInfo?.valid) {
      setError(
        referralError ||
          'Invalid referral code. Enter a registered user code or leave the field blank.'
      );
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password, cleanRef);
      navigate('/my-courses', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="orbital-hero-canvas flex min-h-[80vh] flex-col justify-center px-4 py-12">
      <Seo title="Create Student Account" path="/register" noIndex />
      <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_14px_40px_-18px_rgba(5,12,108,0.14)] sm:p-9">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#050C6C] text-white shadow-sm">
            <span
              className="pointer-events-none absolute -right-2 -top-2 h-7 w-7 rounded-full bg-[#0099FF]"
              aria-hidden="true"
            />
            <BookOpen className="relative z-10 h-5 w-5" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-[#050C6C]">
            Create student account
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Keep all your purchased notes, practice sets, and roadmaps in one protected portal.
          </p>
        </div>

        {referralInfo && (
          <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-[#BAE6FD] bg-[#F0F8FF] px-4 py-3 text-xs font-medium text-[#050C6C]">
            <Gift className="h-4 w-4 shrink-0 text-[#0B66D1]" />
            <span>
              Invited by <strong>{referralInfo.referrerName}</strong> — you&rsquo;ll get{' '}
              <strong>{referralInfo.discountPercent}% off</strong> your first eligible purchase!
            </span>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <GoogleSignInButton
          mode="signup"
          referralCode={referralInfo?.referralCode || ''}
          onSuccess={(user) => {
            setError('');
            navigate(user.role === 'ADMIN' ? '/admin' : '/my-courses', { replace: true });
          }}
          onError={(msg) => setError(msg)}
        />

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium text-slate-400">or sign up with email</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Full Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              className="w-full rounded-full border border-slate-200 bg-[#F8FAFD] px-5 py-2.5 text-sm font-medium text-[#050C6C] placeholder:text-slate-400 focus:border-[#0099FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Email Address
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-full border border-slate-200 bg-[#F8FAFD] px-5 py-2.5 text-sm font-medium text-[#050C6C] placeholder:text-slate-400 focus:border-[#0099FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-full border border-slate-200 bg-[#F8FAFD] px-5 py-2.5 text-sm font-medium text-[#050C6C] placeholder:text-slate-400 focus:border-[#0099FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
              <span>Referral Code</span>
              <span className="font-normal normal-case text-slate-400">Optional</span>
            </label>
            <input
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              placeholder="e.g., AARAV4K9"
              maxLength={24}
              className={`w-full rounded-full border bg-[#F8FAFD] px-5 py-2.5 font-mono text-sm uppercase text-[#050C6C] placeholder:text-slate-400 focus:bg-white focus:outline-none ${
                referralError
                  ? 'border-rose-300 focus:border-rose-500'
                  : referralInfo?.valid
                  ? 'border-emerald-300 focus:border-emerald-500'
                  : 'border-slate-200 focus:border-[#0099FF]'
              }`}
            />
            {referralChecking && (
              <p className="mt-1.5 px-2 text-[11px] font-medium text-slate-500">
                Checking referral code...
              </p>
            )}
            {!referralChecking && referralError && (
              <p className="mt-1.5 px-2 text-[11px] font-bold text-rose-600">{referralError}</p>
            )}
          </div>

          <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
            <UserPlus className="h-4 w-4" />
            {loading ? 'Creating account...' : 'Create free account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#0B66D1] underline hover:text-[#050C6C]">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
