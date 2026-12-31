/* ============================================================================
 * PREVIOUS LEGAL LAYOUT CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, FileText, Mail, ShieldCheck } from 'lucide-react';
import { LEGAL_INFO } from '../config/legal';

export const LegalLayout = ({
  activeTab,
  title,
  subtitle,
  intro,
  sections = [],
  children,
}) => {
  const isPrivacy = activeTab === 'privacy';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-ink/70 transition-colors hover:text-cobalt"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Home
      </Link>

      {/ Header Banner /}
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-card sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-limeBorder/80 bg-limeSoft px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-limeDark">
            {isPrivacy ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <FileText className="h-3.5 w-3.5" />
            )}
            Legal &amp; Compliance
          </span>

          {/ Page Switcher /}
          <div className="inline-flex rounded-xl border border-stone-200 bg-elevated p-1 text-xs font-semibold">
            <Link
              to="/privacy-policy"
              className={`rounded-lg px-3.5 py-1.5 transition-all ${
                isPrivacy
                  ? 'bg-ink text-white shadow-sm'
                  : 'text-ink/70 hover:text-ink'
              }`}
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms-and-conditions"
              className={`rounded-lg px-3.5 py-1.5 transition-all ${
                !isPrivacy
                  ? 'bg-ink text-white shadow-sm'
                  : 'text-ink/70 hover:text-ink'
              }`}
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>

        <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/70 sm:text-base">
          {subtitle}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-stone-100 pt-5 text-xs font-medium text-ink/70">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-cobalt" />
            Effective Date: <strong className="text-ink">{LEGAL_INFO.effectiveDate}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-cobalt" />
            Platform: <strong className="text-ink">{LEGAL_INFO.brandName}</strong>
          </span>
          <a
            href={`mailto:${LEGAL_INFO.supportEmail}`}
            className="inline-flex items-center gap-1.5 hover:text-cobalt"
          >
            <Mail className="h-3.5 w-3.5 text-cobalt" />
            Contact: <strong className="text-ink">{LEGAL_INFO.supportEmail}</strong>
          </a>
        </div>
      </div>

      {/ Main Content + Sticky TOC /}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-4 xl:col-span-3">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-card lg:sticky lg:top-24">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">
              On This Page
            </p>
            <nav className="mt-3 space-y-1">
              {sections.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="block rounded-lg px-2.5 py-2 text-xs font-medium text-ink/75 transition-colors hover:bg-elevated hover:text-cobalt"
                >
                  {sec.label}
                </a>
              ))}
            </nav>

            <div className="mt-5 border-t border-stone-100 pt-4 text-xs text-ink/65">
              <p className="font-semibold text-ink">Need help?</p>
              <p className="mt-1 leading-relaxed">
                Reach us at{' '}
                <a
                  href={`mailto:${LEGAL_INFO.supportEmail}`}
                  className="font-semibold text-cobalt underline underline-offset-2"
                >
                  {LEGAL_INFO.supportEmail}
                </a>
              </p>
            </div>
          </div>
        </aside>

        <article className="space-y-6 lg:col-span-8 xl:col-span-9">
          {intro && (
            <div className="rounded-2xl border border-stone-200 bg-elevated/70 p-5 text-sm leading-relaxed text-ink/85 sm:p-6">
              {intro}
            </div>
          )}

          {children}

          {/ Cross-link footer card /}
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-card sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-ink/50">
                Related Document
              </p>
              <p className="mt-1 text-sm font-bold text-ink">
                {isPrivacy ? 'Terms & Conditions' : 'Privacy Policy'}
              </p>
            </div>
            <Link
              to={isPrivacy ? '/terms-and-conditions' : '/privacy-policy'}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-cobalt"
            >
              Read {isPrivacy ? 'Terms & Conditions' : 'Privacy Policy'}
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
};

export const LegalSection = ({ id, number, title, children }) => (
  <section
    id={id}
    className="scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-6 shadow-card sm:p-7"
  >
    <h2 className="flex items-baseline gap-2.5 font-display text-lg font-bold text-ink sm:text-xl">
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-limeSoft text-xs font-bold text-limeDark">
        {number}
      </span>
      <span>{title}</span>
    </h2>
    <div className="mt-4 space-y-3 text-sm leading-7 text-ink/80">{children}</div>
  </section>
);

export default LegalLayout;
 * ============================================================================ */

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, FileText, Mail, ShieldCheck } from 'lucide-react';
import { LEGAL_INFO } from '../config/legal';

export const LegalLayout = ({
  activeTab,
  title,
  subtitle,
  intro,
  sections = [],
  children,
}) => {
  const isPrivacy = activeTab === 'privacy';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 transition-colors hover:text-[#0B66D1]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Home
      </Link>

      {/* Header Banner */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_34px_-16px_rgba(5,12,108,0.1)] sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#F0F8FF] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0B66D1]">
            {isPrivacy ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <FileText className="h-3.5 w-3.5" />
            )}
            Legal &amp; Compliance
          </span>

          {/* Page Switcher */}
          <div className="inline-flex rounded-full border border-slate-200/80 bg-[#F8FAFD] p-1 text-xs font-bold">
            <Link
              to="/privacy-policy"
              className={`rounded-full px-4 py-1.5 transition-all ${
                isPrivacy
                  ? 'bg-[#050C6C] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#050C6C]'
              }`}
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms-and-conditions"
              className={`rounded-full px-4 py-1.5 transition-all ${
                !isPrivacy
                  ? 'bg-[#050C6C] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#050C6C]'
              }`}
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>

        <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-[#050C6C] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {subtitle}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 pt-5 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#0B66D1]" />
            Effective Date: <strong className="text-[#050C6C]">{LEGAL_INFO.effectiveDate}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0B66D1]" />
            Platform: <strong className="text-[#050C6C]">{LEGAL_INFO.brandName}</strong>
          </span>
          <a
            href={`mailto:${LEGAL_INFO.supportEmail}`}
            className="inline-flex items-center gap-1.5 hover:text-[#0B66D1]"
          >
            <Mail className="h-3.5 w-3.5 text-[#0B66D1]" />
            Contact: <strong className="text-[#050C6C]">{LEGAL_INFO.supportEmail}</strong>
          </a>
        </div>
      </div>

      {/* Main Content + Sticky TOC */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-4 xl:col-span-3">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_6px_24px_-12px_rgba(5,12,108,0.08)] lg:sticky lg:top-24">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              On This Page
            </p>
            <nav className="mt-3 space-y-1">
              {sections.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="block rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-[#F0F8FF] hover:text-[#0B66D1]"
                >
                  {sec.label}
                </a>
              ))}
            </nav>

            <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <p className="font-bold text-[#050C6C]">Need help?</p>
              <p className="mt-1 leading-relaxed">
                Reach us at{' '}
                <a
                  href={`mailto:${LEGAL_INFO.supportEmail}`}
                  className="font-bold text-[#0B66D1] underline underline-offset-2"
                >
                  {LEGAL_INFO.supportEmail}
                </a>
              </p>
            </div>
          </div>
        </aside>

        <article className="space-y-5 lg:col-span-8 xl:col-span-9">
          {intro && (
            <div className="rounded-3xl border border-[#BAE6FD] bg-[#F0F8FF]/80 p-5 text-sm leading-relaxed text-[#050C6C] sm:p-6">
              {intro}
            </div>
          )}

          {children}

          {/* Cross-link footer card */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_6px_24px_-12px_rgba(5,12,108,0.08)] sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Related Document
              </p>
              <p className="mt-1 text-sm font-extrabold text-[#050C6C]">
                {isPrivacy ? 'Terms & Conditions' : 'Privacy Policy'}
              </p>
            </div>
            <Link
              to={isPrivacy ? '/terms-and-conditions' : '/privacy-policy'}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#0099FF] px-6 text-xs font-bold text-[#050C6C] transition-colors hover:bg-[#008CEB]"
            >
              Read {isPrivacy ? 'Terms & Conditions' : 'Privacy Policy'}
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
};

export const LegalSection = ({ id, number, title, children }) => (
  <section
    id={id}
    className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_-12px_rgba(5,12,108,0.08)] sm:p-7"
  >
    <h2 className="flex items-baseline gap-3 font-display text-lg font-extrabold text-[#050C6C] sm:text-xl">
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EBF5FF] text-xs font-bold text-[#0B66D1]">
        {number}
      </span>
      <span>{title}</span>
    </h2>
    <div className="mt-4 space-y-3 text-sm leading-7 text-slate-700">{children}</div>
  </section>
);

export default LegalLayout;
