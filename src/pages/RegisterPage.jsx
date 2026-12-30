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
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const clean = referralCode.trim().toUpperCase();
    if (clean.length < 3) {
      setReferralInfo(null);
      return undefined;
    }
    let ignore = false;
    const timer = setTimeout(() => {
      apiClient
        .get(ENDPOINTS.REFERRALS.VALIDATE(clean))
        .then((res) => {
          if (!ignore) setReferralInfo(res.data.data);
        })
        .catch(() => {
          if (!ignore) setReferralInfo(null);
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
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password, referralCode.trim());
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
          referralCode={referralCode.trim()}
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
