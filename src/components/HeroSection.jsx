/* ============================================================================
 * PREVIOUS HERO SECTION CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  FileText,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PREVIEW_TABS = [
  {
    key: 'math',
    label: 'Engg Math',
    tag: 'High-Yield PYQs',
    formula: 'det(A − λI) = 0  ⇒  Σλᵢ = tr(A)',
    note: 'Discrete Math, Linear Algebra, Calculus & Probability',
    highlight: 'Step-by-step solved problems & quick formula sheets',
  },
  {
    key: 'dsa',
    label: 'DSA',
    tag: 'Interview Prep',
    formula: 'dp[i] = max(dp[i−1], val[i] + dp[i−2])',
    note: 'Arrays, Trees, Graphs, Dynamic Programming & Patterns',
    highlight: 'Dry-run walkthroughs and complexity breakdowns',
  },
  {
    key: 'core',
    label: 'CS Core',
    tag: 'Exams & Roles',
    formula: 'ACID • Deadlocks • Paging • Indexing',
    note: 'Operating Systems, DBMS, Networks & System Design',
    highlight: 'Concise diagrams built for fast exam & interview review',
  },
  {
    key: 'roadmaps',
    label: 'Roadmaps',
    tag: 'Step-by-Step',
    formula: 'Foundations → Projects → Production',
    note: 'Full-Stack Web, AI/ML & Engineering Career Plans',
    highlight: 'Week-by-week checklists with curated milestones',
  },
];

const STUDY_PILLARS = [
  {
    icon: BookOpen,
    label: 'Structured Notes',
    sub: 'Clear, revision-first formatting',
  },
  {
    icon: CheckCircle2,
    label: 'Interactive Practice',
    sub: 'Instant answer check & derivations',
  },
  {
    icon: ShieldCheck,
    label: 'Protected Reader',
    sub: 'Paper, Sepia & Night study modes',
  },
  {
    icon: BookmarkCheck,
    label: 'Auto-Resume',
    sub: 'Picks up right where you left off',
  },
];

export const HeroSection = ({ courseCount = 0, totalBuyers = 0 }) => {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const currentTab = PREVIEW_TABS[activeTab];

  return (
    <section className="studio-wave-bg relative overflow-hidden border-b border-stone-200/80 pb-12 pt-10 sm:pb-14 sm:pt-14">
      {/ Subtle top-left light green decorative circle /}
      <div
        className="pointer-events-none absolute -left-10 -top-10 h-44 w-44 rounded-full bg-limehl/65 blur-2xl sm:-left-6 sm:-top-6 sm:h-56 sm:w-56"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-6 top-6 hidden h-9 w-9 rounded-full border border-limeBorder/70 bg-limehl shadow-sm sm:block lg:left-10"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/ Left: Clear Value Proposition & Direct Actions /}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-limeBorder/70 bg-limeSoft px-3.5 py-1 text-xs font-semibold text-ink">
              <span className="h-2 w-2 rounded-full bg-mintDeep" />
              <span>Focused Study Notes, Practice Sets &amp; Career Roadmaps</span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[54px]">
              Level up your{' '}
              <span className="inline-flex items-center gap-2">
                <span>learning</span>
                <span
                  className="inline-flex h-9 w-14 items-center justify-center rounded-full border border-limeBorder/80 bg-limehl text-ink align-middle sm:h-11 sm:w-16"
                  aria-hidden="true"
                >
                  <ArrowRight className="h-4 w-4 stroke-[2.5] sm:h-5 sm:w-5" />
                </span>
              </span>{' '}
              with focused <span className="text-cobalt">study packs.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/75 sm:text-base">
              Master engineering subjects, coding interviews, competitive exams, and developer
              roadmaps inside one calm, distraction-free reading workspace.
            </p>

            {/ Primary & Secondary Actions /}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 rounded-xl border border-limeBorder/80 bg-limehl px-5 py-3 text-sm font-semibold text-ink shadow-sm transition-colors hover:bg-limeHover"
              >
                Browse Resources
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#try-pyq"
                className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-ink shadow-sm transition-colors hover:border-stone-400 hover:bg-stone-50"
              >
                Try Free Practice
              </a>
              <Link
                to={isAuthenticated ? '/my-courses' : '/register'}
                className="inline-flex items-center px-3 py-3 text-sm font-semibold text-cobalt transition-colors hover:text-cobaltDark hover:underline"
              >
                {isAuthenticated ? 'Open My Library' : 'Create Free Account'}
              </Link>
            </div>

            {/ Clean Trust Metrics /}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-stone-200/90 pt-5 text-xs font-medium text-ink/70">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-cobalt" />
                <strong className="font-semibold text-ink">
                  {totalBuyers > 0 ? `${totalBuyers}+` : 'Verified'}
                </strong>{' '}
                active learners
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-mintDeep" />
                <strong className="font-semibold text-ink">
                  {courseCount > 0 ? `${courseCount}` : 'Curated'}
                </strong>{' '}
                {courseCount === 1 ? 'study pack' : 'study packs'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-ink/60" />
                Free 3-page preview before buying
              </span>
            </div>
          </div>

          {/ Right: Interactive Subject Preview Card /}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-card sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-limeSoft px-2.5 py-1 text-[11px] font-semibold text-ink border border-limeBorder/60">
                  Interactive Preview
                </span>
                <span className="font-mono text-[11px] font-semibold text-cobalt">
                  {currentTab.tag}
                </span>
              </div>

              {/ Easy Subject Tabs /}
              <div className="mt-4 grid grid-cols-4 gap-1 rounded-xl border border-stone-200 bg-paper p-1">
                {PREVIEW_TABS.map((tab, idx) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(idx)}
                    className={`rounded-lg py-1.5 text-[11px] font-semibold transition-colors ${
                      activeTab === idx
                        ? 'bg-limehl text-ink shadow-sm'
                        : 'text-ink/65 hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/ Clean Concept Preview /}
              <div className="mt-4 rounded-xl border border-stone-200/90 bg-paper p-4">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-semibold uppercase tracking-wider text-cobalt">
                    Concept Snapshot
                  </span>
                  <span className="text-ink/55">Study Reader</span>
                </div>
                <p className="mt-2.5 overflow-x-auto whitespace-nowrap rounded-lg border border-stone-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-ink sm:text-[13px]">
                  {currentTab.formula}
                </p>
                <p className="mt-2.5 text-xs font-medium text-ink/80">{currentTab.note}</p>
                <p className="mt-1 text-[11px] text-ink/60">{currentTab.highlight}</p>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-ink/75">
                  <CheckCircle2 className="h-4 w-4 text-mintDeep" />
                  Read online anytime
                </span>
                <a
                  href="#catalog"
                  className="inline-flex items-center gap-1 font-semibold text-cobalt hover:underline"
                >
                  View catalog <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/ Clean 4-Pillar Trust Strip /}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 lg:grid-cols-4">
          {STUDY_PILLARS.map(({ icon: Icon, label, sub }) => (
            <div
              key={label}
              className="flex items-start gap-3 rounded-xl border border-stone-200/90 bg-white px-4 py-3.5 shadow-sm"
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-limeSoft text-mintDeep">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-ink">{label}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-ink/60">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
 * ============================================================================ */

import React from 'react';
import { BookOpen, CheckCircle2, FileText, Users } from 'lucide-react';

/**
 * Circular inline study notebook illustration badge for the headline.
 */
const InlineStudyBubble = () => (
  <span
    className="relative mx-1 inline-flex h-12 w-12 -translate-y-1 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#E8F1FF] shadow-md align-middle sm:mx-2 sm:h-16 sm:w-16 md:h-[72px] md:w-[72px]"
    aria-hidden="true"
  >
    <svg viewBox="0 0 80 80" className="h-full w-full" fill="none">
      <circle cx="40" cy="40" r="40" fill="#DCEBFF" />
      <circle cx="62" cy="18" r="14" fill="#B9D7FF" />
      {/* Desk surface */}
      <rect x="0" y="57" width="80" height="23" fill="#C4DAFF" />
      {/* Notebook card */}
      <rect x="20" y="21" width="40" height="44" rx="6" fill="#FFFFFF" stroke="#083B9A" strokeWidth="2.5" />
      <rect x="28" y="30" width="16" height="4" rx="2" fill="#0EA5E9" />
      <rect x="28" y="39" width="24" height="3" rx="1.5" fill="#94A3B8" />
      <rect x="28" y="46" width="20" height="3" rx="1.5" fill="#94A3B8" />
      <rect x="28" y="53" width="14" height="3" rx="1.5" fill="#CBD5E1" />
      {/* Diagonal pencil */}
      <g transform="translate(49 14) rotate(36)">
        <rect x="0" y="0" width="8" height="28" rx="2" fill="#F59E0B" stroke="#04106B" strokeWidth="2" />
        <path d="M0 26 L4 35 L8 26 Z" fill="#FDE68A" stroke="#04106B" strokeWidth="1.8" />
      </g>
    </svg>
  </span>
);

/**
 * Playful multi-layered starburst/petal badge inspired by the reference design.
 */
const InlineStarburstBadge = () => (
  <span
    className="animate-petal-sway mx-1 inline-flex h-12 w-12 -translate-y-0.5 items-center justify-center align-middle sm:mx-2 sm:h-16 sm:w-16 md:h-[70px] md:w-[70px]"
    aria-hidden="true"
  >
    <svg viewBox="0 0 80 80" className="h-full w-full" fill="none">
      {/* Outer colorful halo arcs */}
      <rect x="11" y="11" width="58" height="58" rx="20" fill="#FDE047" transform="rotate(14 40 40)" />
      <rect x="11" y="11" width="58" height="58" rx="20" fill="#34D399" transform="rotate(-22 40 40)" opacity="0.88" />
      <rect x="13" y="13" width="54" height="54" rx="18" fill="#FB923C" transform="rotate(42 40 40)" opacity="0.85" />
      {/* Primary soft-indigo rounded cross/petal shape */}
      <path
        d="M40 12C49 12 52 17 55 25C63 28 68 31 68 40C68 49 63 52 55 55C52 63 49 68 40 68C31 68 28 63 25 55C17 52 12 49 12 40C12 31 17 28 25 25C28 17 31 12 40 12Z"
        fill="#6366F1"
      />
      <circle cx="40" cy="40" r="10" fill="#818CF8" opacity="0.55" />
    </svg>
  </span>
);

/**
 * Tilted double-pill cobalt accent mark for the third headline line.
 */
const InlineRibbonMark = () => (
  <span
    className="mx-1 inline-flex h-10 w-16 -translate-y-0.5 items-center justify-center align-middle sm:mx-2 sm:h-12 sm:w-20 md:h-[52px] md:w-[86px]"
    aria-hidden="true"
  >
    <svg viewBox="0 0 92 56" className="h-full w-full" fill="none">
      <rect
        x="8"
        y="8"
        width="74"
        height="22"
        rx="11"
        fill="#0066CC"
        transform="rotate(-9 45 19)"
      />
      <rect
        x="10"
        y="25"
        width="74"
        height="22"
        rx="11"
        fill="#0353B8"
        transform="rotate(-9 47 36)"
      />
    </svg>
  </span>
);

export const HeroSection = ({ courseCount = 0, totalBuyers = 0 }) => {
  return (
    <section className="orbital-hero-canvas relative overflow-hidden border-b border-slate-200/70">
      {/* Delicate sweeping dotted orbital arc matching the reference composition */}
      <svg
        viewBox="0 0 1440 620"
        fill="none"
        className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Left swooping loop behind floating words */}
        <path
          d="M 275 104 C 350 112, 395 250, 418 395 C 445 270, 520 148, 720 112 C 930 74, 1110 112, 1185 182"
          stroke="#CBD5E1"
          strokeWidth="1.6"
          strokeDasharray="2 7"
          strokeLinecap="round"
        />
        {/* Subtle bottom faint curve */}
        <path
          d="M 180 510 C 460 580, 980 580, 1260 495"
          stroke="#E2E8F0"
          strokeWidth="1.2"
          strokeDasharray="2 8"
          strokeLinecap="round"
        />
      </svg>

      {/* Floating orbital accent words (desktop & tablet) */}
      <span
        className="animate-float-gentle pointer-events-none absolute left-[12%] top-[15%] hidden select-none text-lg font-bold tracking-tight text-[#7C8CEB] md:block lg:left-[17%] lg:text-xl"
        aria-hidden="true"
      >
        We&rsquo;re
      </span>
      <span
        className="animate-float-gentle-delayed pointer-events-none absolute bottom-[30%] left-[21%] hidden select-none text-lg font-bold tracking-tight text-[#7C8CEB] md:block lg:left-[26%] lg:text-xl"
        aria-hidden="true"
      >
        smarter
      </span>
      <span
        className="animate-float-gentle pointer-events-none absolute right-[10%] top-[27%] hidden select-none text-lg font-bold tracking-tight text-[#7C8CEB] md:block lg:right-[16%] lg:text-xl"
        aria-hidden="true"
      >
        faster
      </span>

      <div className="relative mx-auto flex min-h-[540px] max-w-5xl flex-col items-center justify-center px-4 pb-16 pt-20 text-center sm:min-h-[600px] sm:px-6 sm:pb-20 sm:pt-24">
        {/* Oversized Editorial Headline with Inline Playful Marks */}
        <h1 className="font-display text-[40px] font-extrabold leading-[1.12] tracking-[-0.035em] text-[#050C6C] sm:text-[58px] md:text-[72px] lg:text-[78px]">
          <span className="block">
            <span className="bg-gradient-to-r from-[#050C6C] via-[#0B5CC4] to-[#050C6C] bg-clip-text text-transparent">
              Build
            </span>
            ing
            <InlineStudyBubble />a
          </span>

          <span className="mt-1 block">
            brigh
            <span className="text-[#0B66D1]">t</span>
            er
            <InlineStarburstBadge />
            future for
          </span>

          <span className="mt-1 block">
            y
            <span className="text-[#0B66D1]">o</span>
            ung learne
            <span className="text-[#0B66D1]">r</span>
            s,
            <InlineRibbonMark />
            faster
          </span>
        </h1>

        {/* Concise Centered Subheadline */}
        <p className="mt-8 max-w-xl text-base font-medium leading-relaxed text-[#1E2438] sm:mt-10 sm:text-lg">
          Handwritten notes, solved PYQs, and career roadmaps crafted to turn daily revision into
          real exam confidence.
        </p>

        {/* Signature Pill CTAs matching the reference image */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4 sm:mt-10">
          <a
            href="#catalog"
            className="inline-flex h-[54px] items-center justify-center rounded-full bg-[#0099FF] px-9 text-[15px] font-bold text-[#050C6C] shadow-[0_8px_24px_-10px_rgba(0,153,255,0.6)] transition-colors duration-200 hover:bg-[#008CEB]"
          >
            Browse notes
          </a>

          <a
            href="#try-pyq"
            className="inline-flex h-[54px] items-center justify-center rounded-full border-[1.75px] border-[#0099FF] bg-white px-9 text-[15px] font-bold text-[#050C6C] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F0F8FF]"
          >
            Try free practice
          </a>
        </div>

        {/* Subtle airy trust line preserving live stats */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-500 sm:mt-12">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#0B66D1]" />
            <strong className="text-[#050C6C]">
              {totalBuyers > 0 ? `${totalBuyers}+` : 'Verified'}
            </strong>{' '}
            active learners
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-[#0B66D1]" />
            <strong className="text-[#050C6C]">
              {courseCount > 0 ? `${courseCount}` : 'Curated'}
            </strong>{' '}
            {courseCount === 1 ? 'study pack' : 'study packs'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Free 3-page sample preview
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-[#6366F1]" />
            Paper, Sepia &amp; Night reader
          </span>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
