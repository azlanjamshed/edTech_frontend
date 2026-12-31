/* ============================================================================
 * PREVIOUS REFERRAL DASHBOARD CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Gift,
  IndianRupee,
  Share2,
  Ticket,
  UserCheck,
  Users,
} from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import Badge from './common/Badge';
import Button from './common/Button';
import { formatDate, formatINR } from '../utils/format';

export const ReferralDashboard = () => {
  const { refreshUser } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedField, setCopiedField] = useState('');

  const [applyInput, setApplyInput] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyMsg, setApplyMsg] = useState('');
  const [applyErr, setApplyErr] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get(ENDPOINTS.REFERRALS.ME);
      setData(res.data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleCopy = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(''), 2000);
    } catch {
      // Fallback
    }
  };

  const handleApplyCode = async (e) => {
    e.preventDefault();
    if (!applyInput.trim()) return;
    setApplying(true);
    setApplyMsg('');
    setApplyErr('');
    try {
      const res = await apiClient.post(ENDPOINTS.REFERRALS.APPLY, {
        referralCode: applyInput.trim(),
      });
      setApplyMsg(res.data.message);
      setApplyInput('');
      await Promise.all([loadDashboard(), refreshUser()]);
    } catch (err) {
      setApplyErr(err.message);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <section id="referrals" className="mt-12 rounded-[28px] border border-stone-300 bg-white p-6 shadow-card">
        <p className="text-sm text-ink/60">Loading your referral dashboard...</p>
      </section>
    );
  }

  if (error || !data) {
    return (
      <section id="referrals" className="mt-12 rounded-[28px] border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
        {error || 'Unable to load referral dashboard.'}
      </section>
    );
  }

  const whatsappText = encodeURIComponent(
    `Check out NotesForge for high-yield study notes, practice PYQs & career roadmaps! Use my link to get ${data.friendDiscountPercent}% off your first purchase: ${data.shareUrl}`
  );

  return (
    <section id="referrals" className="mt-12 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-card">
      <div className="border-b border-stone-200 bg-gradient-to-r from-limeSoft/80 via-white to-[#F5F4FC] px-6 py-6 sm:px-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-limeBorder/70 bg-limehl px-3 py-0.5 text-[11px] font-semibold text-ink">
              <Gift className="h-3 w-3" /> Refer &amp; Earn Wallet Credits
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-bold text-ink">
              Invite Friends, Earn {formatINR(data.rewardPerReferralPaise)} Each
            </h2>
            <p className="mt-1 max-w-xl text-sm text-ink/80">
              Your friend gets <strong className="text-cobalt">{data.friendDiscountPercent}% off</strong>{' '}
              their first eligible purchase, and you receive{' '}
              <strong className="text-cobalt">{formatINR(data.rewardPerReferralPaise)} wallet credit</strong>{' '}
              automatically when they unlock any PDF.
            </p>
          </div>
          <div className="shrink-0 rounded-2xl border border-cobalt/25 bg-white px-5 py-3.5 text-left shadow-sm sm:text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-cobalt">Available Wallet Credits</p>
            <p className="mt-0.5 font-display text-2xl font-extrabold text-ink">{formatINR(data.walletBalancePaise)}</p>
            <p className="text-[11px] text-ink/65">Redeemable on any PDF at checkout</p>
          </div>
        </div>
      </div>
      <div className="p-6 sm:p-7">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-stone-300 bg-paper p-4 lg:col-span-8">
            <p className="text-xs font-bold uppercase tracking-wider text-ink/60">Your Personal Invite Link</p>
            <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
              <input type="text" readOnly value={data.shareUrl} className="flex-1 rounded-xl border border-stone-300 bg-white px-3.5 py-2 font-mono text-xs text-ink focus:outline-none" />
              <div className="flex gap-2">
                <Button variant="primary" size="sm" onClick={() => handleCopy(data.shareUrl, 'link')}>
                  {copiedField === 'link' ? <><Check className="h-3.5 w-3.5" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy Link</>}
                </Button>
                <a href={`https://wa.me/?text=${whatsappText}`} target="_blank" rel="noopener noreferrer">
                  <Button variant="secondary" size="sm"><Share2 className="h-3.5 w-3.5" /> WhatsApp</Button>
                </a>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-between rounded-2xl border border-stone-300 bg-paper p-4 lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-wider text-ink/60">Referral Code</p>
            <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-stone-300 bg-white px-3.5 py-2">
              <span className="font-mono text-sm font-bold tracking-wider text-cobalt">{data.referralCode}</span>
              <button onClick={() => handleCopy(data.referralCode, 'code')} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-ink/75 hover:bg-stone-100 hover:text-ink">
                {copiedField === 'code' ? <><Check className="h-3.5 w-3.5 text-limeDark" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy</>}
              </button>
            </div>
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-2xl border border-stone-300 bg-white px-4 py-3.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cobalt/12 text-cobalt"><Users className="h-4 w-4" /></span>
            <div><p className="text-[11px] font-semibold uppercase tracking-wider text-ink/55">Friends Signed Up</p><p className="font-display text-lg font-extrabold text-ink">{data.stats.totalInvited}</p></div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-limeSoft text-mintDeep"><UserCheck className="h-4 w-4" /></span>
            <div><p className="text-[11px] font-semibold uppercase tracking-wider text-ink/55">Rewarded Referrals</p><p className="font-display text-lg font-extrabold text-ink">{data.stats.successfulReferrals}</p></div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-stone-300 bg-white px-4 py-3.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-skyaccent"><IndianRupee className="h-4 w-4" /></span>
            <div><p className="text-[11px] font-semibold uppercase tracking-wider text-ink/55">Total Earned</p><p className="font-display text-lg font-extrabold text-limeDark">{formatINR(data.stats.totalEarnedPaise)}</p></div>
          </div>
        </div>
        {data.canApplyReferralCode && (
          <form onSubmit={handleApplyCode} className="mt-5 rounded-2xl border border-dashed border-stone-400 bg-paper p-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                <Ticket className="h-4 w-4 text-cobalt" />
                Have a friend&rsquo;s referral code? Apply it before your first purchase for {data.friendDiscountPercent}% off.
              </div>
              <div className="flex gap-2">
                <input type="text" value={applyInput} onChange={(e) => setApplyInput(e.target.value.toUpperCase())} placeholder="ENTER CODE" maxLength={24} className="w-36 rounded-xl border border-stone-300 bg-white px-3 py-1.5 font-mono text-xs uppercase text-ink placeholder:text-stone-400 focus:border-cobalt focus:outline-none" />
                <Button type="submit" variant="secondary" size="sm" loading={applying}>Apply</Button>
              </div>
            </div>
            {applyMsg && <p className="mt-2 text-xs font-medium text-limeDark">{applyMsg}</p>}
            {applyErr && <p className="mt-2 text-xs font-medium text-rose-600">{applyErr}</p>}
          </form>
        )}
        {data.referredByName && <p className="mt-4 text-xs text-ink/65">You joined using <strong className="text-ink">{data.referredByName}</strong>&rsquo;s referral invite.</p>}
        <div className="mt-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink/55">Referral Activity</h3>
          {data.referrals.length === 0 ? (
            <div className="mt-3 rounded-2xl border border-stone-200 bg-paper px-4 py-6 text-center text-xs text-ink/65">No referrals yet. Share your link in your college WhatsApp or Telegram study group to start earning credits!</div>
          ) : (
            <div className="mt-3 overflow-x-auto rounded-2xl border border-stone-300">
              <table className="w-full min-w-[480px] text-left text-xs">
                <thead className="border-b border-stone-200 bg-paper text-[11px] font-bold uppercase tracking-wider text-ink/60">
                  <tr><th className="px-4 py-2.5">Friend</th><th className="px-4 py-2.5">Joined</th><th className="px-4 py-2.5">Status</th><th className="px-4 py-2.5 text-right">Reward</th></tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {data.referrals.map((ref) => (
                    <tr key={ref.id}>
                      <td className="px-4 py-3"><p className="font-semibold text-ink">{ref.friendName}</p><p className="text-[11px] text-stone-400">{ref.friendEmailMasked}</p></td>
                      <td className="px-4 py-3 text-ink/65">{formatDate(ref.createdAt)}</td>
                      <td className="px-4 py-3"><Badge tone={ref.status === 'REWARDED' ? 'emerald' : 'slate'}>{ref.status === 'REWARDED' ? 'Purchased • Rewarded' : 'Signed Up'}</Badge></td>
                      <td className="px-4 py-3 text-right font-bold text-limeDark">{ref.rewardPaise > 0 ? `+${formatINR(ref.rewardPaise)}` : 'Pending'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ReferralDashboard;
 * ============================================================================ */

import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Gift,
  IndianRupee,
  Share2,
  Ticket,
  UserCheck,
  Users,
} from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import Badge from './common/Badge';
import Button from './common/Button';
import { formatDate, formatINR } from '../utils/format';

export const ReferralDashboard = () => {
  const { refreshUser } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedField, setCopiedField] = useState('');

  const [applyInput, setApplyInput] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyMsg, setApplyMsg] = useState('');
  const [applyErr, setApplyErr] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get(ENDPOINTS.REFERRALS.ME);
      setData(res.data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleCopy = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(''), 2000);
    } catch {
      // Fallback
    }
  };

  const handleApplyCode = async (e) => {
    e.preventDefault();
    if (!applyInput.trim()) return;
    setApplying(true);
    setApplyMsg('');
    setApplyErr('');
    try {
      const res = await apiClient.post(ENDPOINTS.REFERRALS.APPLY, {
        referralCode: applyInput.trim(),
      });
      setApplyMsg(res.data.message);
      setApplyInput('');
      await Promise.all([loadDashboard(), refreshUser()]);
    } catch (err) {
      setApplyErr(err.message);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <section
        id="referrals"
        className="mt-14 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_34px_-16px_rgba(5,12,108,0.1)]"
      >
        <p className="text-sm font-medium text-slate-500">Loading your referral dashboard...</p>
      </section>
    );
  }

  if (error || !data) {
    return (
      <section
        id="referrals"
        className="mt-14 rounded-3xl border border-rose-200 bg-rose-50 p-5 text-sm font-medium text-rose-700"
      >
        {error || 'Unable to load referral dashboard.'}
      </section>
    );
  }

  const whatsappText = encodeURIComponent(
    `Check out NotesForge for high-yield study notes, practice PYQs & career roadmaps! Use my link to get ${data.friendDiscountPercent}% off your first purchase: ${data.shareUrl}`
  );

  return (
    <section
      id="referrals"
      className="mt-14 scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_10px_36px_-16px_rgba(5,12,108,0.12)]"
    >
      {/* Top Banner */}
      <div className="border-b border-slate-100 bg-gradient-to-r from-[#F0F8FF] via-white to-[#EEF2FF] px-6 py-7 sm:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0B66D1] shadow-sm">
              <Gift className="h-3.5 w-3.5" />
              Refer &amp; Earn Wallet Credits
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#050C6C] sm:text-3xl">
              Invite Friends, Earn {formatINR(data.rewardPerReferralPaise)} Each
            </h2>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-600">
              Your friend gets{' '}
              <strong className="text-[#0B66D1]">{data.friendDiscountPercent}% off</strong> their
              first eligible purchase, and you receive{' '}
              <strong className="text-[#0B66D1]">
                {formatINR(data.rewardPerReferralPaise)} wallet credit
              </strong>{' '}
              automatically when they unlock any PDF.
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-[#BAE6FD] bg-white px-6 py-4 text-left shadow-sm sm:text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B66D1]">
              Available Wallet Credits
            </p>
            <p className="mt-0.5 font-display text-3xl font-extrabold text-[#050C6C]">
              {formatINR(data.walletBalancePaise)}
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              Redeemable on any PDF at checkout
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8">
        {/* Share Link & Code */}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFD] p-4 sm:p-5 lg:col-span-8">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Your Personal Invite Link
            </p>
            <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                readOnly
                value={data.shareUrl}
                className="flex-1 rounded-full border border-slate-200 bg-white px-4 py-2 font-mono text-xs text-[#050C6C] focus:outline-none"
              />
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleCopy(data.shareUrl, 'link')}
                >
                  {copiedField === 'link' ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy link
                    </>
                  )}
                </Button>
                <a
                  href={`https://wa.me/?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="secondary" size="sm">
                    <Share2 className="h-3.5 w-3.5" />
                    WhatsApp
                  </Button>
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F8FAFD] p-4 sm:p-5 lg:col-span-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Referral Code
            </p>
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5">
              <span className="font-mono text-sm font-extrabold tracking-wider text-[#0B66D1]">
                {data.referralCode}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(data.referralCode, 'code')}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold text-[#050C6C] transition-colors hover:bg-[#F0F8FF] hover:text-[#0B66D1]"
              >
                {copiedField === 'code' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EBF5FF] text-[#0B66D1]">
              <Users className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Friends Signed Up
              </p>
              <p className="font-display text-xl font-extrabold text-[#050C6C]">
                {data.stats.totalInvited}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <UserCheck className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Rewarded Referrals
              </p>
              <p className="font-display text-xl font-extrabold text-[#050C6C]">
                {data.stats.successfulReferrals}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#4F46E5]">
              <IndianRupee className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Total Earned
              </p>
              <p className="font-display text-xl font-extrabold text-[#0B66D1]">
                {formatINR(data.stats.totalEarnedPaise)}
              </p>
            </div>
          </div>
        </div>

        {data.canApplyReferralCode && (
          <form
            onSubmit={handleApplyCode}
            className="mt-5 rounded-2xl border border-dashed border-[#0099FF]/50 bg-[#F0F8FF]/60 p-4 sm:p-5"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-[#050C6C]">
                <Ticket className="h-4 w-4 shrink-0 text-[#0B66D1]" />
                <span>
                  Have a friend&rsquo;s referral code? Apply it before your first purchase for{' '}
                  <strong>{data.friendDiscountPercent}% off</strong>.
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={applyInput}
                  onChange={(e) => setApplyInput(e.target.value.toUpperCase())}
                  placeholder="ENTER CODE"
                  maxLength={24}
                  className="w-36 rounded-full border border-slate-200 bg-white px-4 py-1.5 font-mono text-xs uppercase text-[#050C6C] placeholder:text-slate-400 focus:border-[#0099FF] focus:outline-none"
                />
                <Button type="submit" variant="secondary" size="sm" loading={applying}>
                  Apply
                </Button>
              </div>
            </div>
            {applyMsg && <p className="mt-2 text-xs font-bold text-emerald-700">{applyMsg}</p>}
            {applyErr && <p className="mt-2 text-xs font-bold text-rose-600">{applyErr}</p>}
          </form>
        )}

        {data.referredByName && (
          <p className="mt-4 text-xs font-medium text-slate-500">
            You joined using <strong className="text-[#050C6C]">{data.referredByName}</strong>
            &rsquo;s referral invite.
          </p>
        )}

        {/* Referral Activity Table */}
        <div className="mt-7">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Referral Activity
          </h3>
          {data.referrals.length === 0 ? (
            <div className="mt-3 rounded-2xl border border-slate-200/80 bg-[#F8FAFD] px-5 py-7 text-center text-xs font-medium text-slate-500">
              No referrals yet. Share your link in your college WhatsApp or Telegram study group to
              start earning credits!
            </div>
          ) : (
            <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200/80">
              <table className="w-full min-w-[480px] text-left text-xs">
                <thead className="border-b border-slate-100 bg-[#F8FAFD] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Friend</th>
                    <th className="px-4 py-3">Joined</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Reward</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {data.referrals.map((ref) => (
                    <tr key={ref.id} className="hover:bg-[#F8FAFD]/70">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-[#050C6C]">{ref.friendName}</p>
                        <p className="text-[11px] text-slate-400">{ref.friendEmailMasked}</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">{formatDate(ref.createdAt)}</td>
                      <td className="px-4 py-3.5">
                        <Badge tone={ref.status === 'REWARDED' ? 'emerald' : 'blue'}>
                          {ref.status === 'REWARDED' ? 'Purchased • Rewarded' : 'Signed Up'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right font-extrabold text-[#0B66D1]">
                        {ref.rewardPaise > 0 ? `+${formatINR(ref.rewardPaise)}` : 'Pending'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ReferralDashboard;
