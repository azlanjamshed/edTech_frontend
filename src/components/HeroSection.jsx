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
      {/* Subtle top-left light green decorative circle */}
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
          {/* Left: Clear Value Proposition & Direct Actions */}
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

            {/* Primary & Secondary Actions */}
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

            {/* Clean Trust Metrics */}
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

          {/* Right: Interactive Subject Preview Card */}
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

              {/* Easy Subject Tabs */}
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

              {/* Clean Concept Preview */}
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

        {/* Clean 4-Pillar Trust Strip */}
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
