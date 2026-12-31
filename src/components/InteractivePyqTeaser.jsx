/* ============================================================================
 * PREVIOUS INTERACTIVE PYQ TEASER CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import OrbitalPillButton from './common/OrbitalPill';
import Button from './common/Button';

const SAMPLE_QUESTIONS = [
  {
    id: 'q49',
    code: 'Q1',
    section: 'Linear Algebra',
    type: 'NAT',
    level: '2M',
    prompt:
      'Find the largest eigenvalue of the 4 × 4 matrix M whose every entry is equal to 2.',
    answer: '8',
    explanation:
      'Every row is identical, so rank(M) = 1. A 4 × 4 rank-1 matrix has three eigenvalues equal to 0, and the single non-zero eigenvalue equals trace(M) = 2 + 2 + 2 + 2 = 8.',
  },
  {
    id: 'q39',
    code: 'Q2',
    section: 'Matrices & Proofs',
    type: 'MCQ',
    level: '1M',
    prompt:
      'Let A be any real 5 × 5 skew-symmetric matrix (Aᵀ = −A). Which statement is ALWAYS true?',
    options: [
      { key: 'A', text: 'det(A) = 1' },
      { key: 'B', text: 'det(A) = 0' },
      { key: 'C', text: 'All eigenvalues of A are real and non-zero' },
      { key: 'D', text: 'A is always invertible' },
    ],
    answer: 'B',
    explanation:
      'det(A) = det(Aᵀ) = det(−A) = (−1)⁵ det(A) = −det(A) ⇒ 2·det(A) = 0 ⇒ det(A) = 0 for every odd-order real skew-symmetric matrix.',
  },
  {
    id: 'q81',
    code: 'Q3',
    section: 'Probability',
    type: 'MCQ',
    level: '1M',
    prompt:
      'Let A and B be two independent events with P(A) = 0.4 and P(B) = 0.5. What is P(A ∪ B)?',
    options: [
      { key: 'A', text: '0.9' },
      { key: 'B', text: '0.7' },
      { key: 'C', text: '0.2' },
      { key: 'D', text: '0.8' },
    ],
    answer: 'B',
    explanation:
      'Since A and B are independent, P(A ∩ B) = P(A)·P(B) = 0.4 × 0.5 = 0.2. Therefore, P(A ∪ B) = 0.4 + 0.5 − 0.2 = 0.7.',
  },
];

const TRACK_COVERAGE = [
  {
    name: 'Engineering Mathematics & Logic',
    detail: 'Discrete Math, Linear Algebra, Calculus, Probability',
    pct: 95,
    bar: 'bg-cobalt',
  },
  {
    name: 'DSA & Coding Interviews',
    detail: 'Patterns, Dry Runs, Complexity Sheets & Graphs',
    pct: 86,
    bar: 'bg-limeBorder',
  },
  {
    name: 'CS Core Subjects',
    detail: 'Operating Systems, DBMS, Networks & System Design',
    pct: 80,
    bar: 'bg-skyaccent',
  },
  {
    name: 'Developer Career Roadmaps',
    detail: 'Full-Stack Web, AI/ML & Project Milestones',
    pct: 76,
    bar: 'bg-stone-500',
  },
];

export const InteractivePyqTeaser = ({ flagshipSlug }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const [showSolution, setShowSolution] = useState({});

  const q = SAMPLE_QUESTIONS[activeIdx];
  const userVal = answers[q.id] ?? '';
  const verdict = checked[q.id];
  const solvedCount = Object.values(checked).filter((v) => v === 'correct').length;

  const handleSelectOption = (key) => {
    setAnswers((prev) => ({ ...prev, [q.id]: key }));
    setChecked((prev) => ({
      ...prev,
      [q.id]: key === q.answer ? 'correct' : 'wrong',
    }));
  };

  const handleCheckNat = (e) => {
    e.preventDefault();
    const cleaned = String(userVal).trim();
    if (!cleaned) return;
    const isCorrect = Number(cleaned) === Number(q.answer);
    setChecked((prev) => ({
      ...prev,
      [q.id]: isCorrect ? 'correct' : 'wrong',
    }));
  };

  const resetQuestion = () => {
    setAnswers((prev) => ({ ...prev, [q.id]: '' }));
    setChecked((prev) => {
      const next = { ...prev };
      delete next[q.id];
      return next;
    });
    setShowSolution((prev) => ({ ...prev, [q.id]: false }));
  };

  return (
    <section id="try-pyq" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/ Left: Live Interactive Practice Sandbox /}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 text-ink shadow-card sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-limeBorder/70 bg-limeSoft px-3 py-0.5 text-[11px] font-semibold text-ink">
                <BookOpen className="h-3.5 w-3.5 text-mintDeep" />
                Interactive Practice
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">
                Try 3 sample questions right here
              </h2>
            </div>

            <div className="rounded-xl border border-stone-200 bg-paper px-3.5 py-2 text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/55">Score</p>
              <p className="font-display text-base font-bold text-cobalt">
                {solvedCount} / {SAMPLE_QUESTIONS.length}
              </p>
            </div>
          </div>

          {/ Question Switcher Tabs /}
          <div className="mt-5 flex flex-wrap gap-2">
            {SAMPLE_QUESTIONS.map((item, idx) => {
              const status = checked[item.id];
              const active = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                    active
                      ? 'border border-limeBorder/80 bg-limehl text-ink shadow-sm'
                      : 'border border-stone-200 bg-paper text-ink/75 hover:border-stone-300 hover:text-ink'
                  }`}
                >
                  <span>{item.code}</span>
                  <span className="opacity-65">&bull; {item.type}</span>
                  {status === 'correct' && <CheckCircle2 className="h-3.5 w-3.5 text-mintDeep" />}
                  {status === 'wrong' && <XCircle className="h-3.5 w-3.5 text-rose-600" />}
                </button>
              );
            })}
          </div>

          {/ Active Question Box /}
          <div className="mt-5 rounded-xl border border-stone-200 bg-paper p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-semibold text-cobalt">
                {q.code} &bull; {q.section}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="rounded-md border border-stone-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-ink">
                  {q.type}
                </span>
                <span className="rounded-md border border-limeBorder/70 bg-limeSoft px-2 py-0.5 font-mono text-[11px] font-semibold text-ink">
                  {q.level}
                </span>
              </div>
            </div>

            <p className="mt-3 text-sm font-semibold leading-relaxed text-ink sm:text-[15px]">
              {q.prompt}
            </p>

            {q.type === 'MCQ' ? (
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const isSelected = userVal === opt.key;
                  const isRight = verdict && opt.key === q.answer;
                  const isWrongSelected = verdict === 'wrong' && isSelected;

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleSelectOption(opt.key)}
                      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-all ${
                        isRight
                          ? 'border-limeBorder bg-limeSoft text-ink'
                          : isWrongSelected
                          ? 'border-rose-300 bg-rose-50 text-rose-900'
                          : isSelected
                          ? 'border-cobalt bg-[#F0EEFB] text-ink'
                          : 'border-stone-200 bg-white text-ink hover:border-stone-400'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold ${
                          isRight
                            ? 'bg-limehl text-ink'
                            : isWrongSelected
                            ? 'bg-rose-500 text-white'
                            : 'bg-stone-100 text-ink'
                        }`}
                      >
                        {opt.key}
                      </span>
                      <span className="leading-snug">{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <form onSubmit={handleCheckNat} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="number"
                  step="any"
                  value={userVal}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="Enter exact numerical answer..."
                  className="flex-1 rounded-xl border border-stone-200 bg-white px-4 py-2.5 font-mono text-sm text-ink focus:border-cobalt focus:outline-none"
                />
                <Button type="submit" variant="primary" size="md">
                  Check Answer
                </Button>
              </form>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-3.5">
              <div className="text-xs font-medium">
                {verdict === 'correct' && (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-mintDeep">
                    <CheckCircle2 className="h-4 w-4" />
                    Correct! Exact answer: {q.answer}
                  </span>
                )}
                {verdict === 'wrong' && (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-rose-600">
                    <XCircle className="h-4 w-4" />
                    Not quite — retry or inspect the derivation.
                  </span>
                )}
                {!verdict && (
                  <span className="inline-flex items-center gap-1.5 text-ink/60">
                    <HelpCircle className="h-3.5 w-3.5" />
                    Select an answer to check instantly
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {verdict && (
                  <button
                    type="button"
                    onClick={resetQuestion}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-ink/70 hover:bg-stone-200/70 hover:text-ink"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Retry
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setShowSolution((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1 text-xs font-semibold text-ink transition-colors hover:border-stone-300 hover:bg-stone-50"
                >
                  <Eye className="h-3.5 w-3.5 text-cobalt" />
                  {showSolution[q.id] ? 'Hide Solution' : 'View Solution'}
                </button>
              </div>
            </div>

            {showSolution[q.id] && (
              <div className="animate-fade-in-scale mt-3 rounded-xl border border-stone-200 bg-white p-3.5 text-xs leading-relaxed text-ink">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cobalt">
                  Step-by-Step Solution (Answer: {q.answer})
                </p>
                <p className="mt-1">{q.explanation}</p>
              </div>
            )}
          </div>
        </div>

        {/ Right: Study Tracks Panel /}
        <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 text-ink shadow-card sm:p-8 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-cobalt/20 bg-[#F0EEFB] px-3 py-0.5 text-[11px] font-semibold text-cobalt">
                Study Tracks
              </span>
              <span className="font-mono text-[11px] font-medium text-ink/55">
                All Engineering Prep
              </span>
            </div>

            <h3 className="mt-3 font-display text-xl font-bold leading-snug text-ink sm:text-2xl">
              Built for exams, coursework &amp; tech interviews
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink/70">
              Concise explanations, clean formulas, and practical walkthroughs organized so you
              spend time understanding instead of searching.
            </p>

            <div className="mt-6 space-y-4">
              {TRACK_COVERAGE.map((sec) => (
                <div key={sec.name}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-semibold text-ink">{sec.name}</span>
                    <span className="font-mono text-[11px] font-medium text-cobalt">Core</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className={`h-full rounded-full ${sec.bar}`}
                      style={{ width: `${sec.pct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-ink/65">{sec.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-7 border-t border-stone-200 pt-5">
            {flagshipSlug ? (
              <Link
                to={`/course/${flagshipSlug}`}
                className="group flex w-full items-center justify-between rounded-xl border border-limeBorder/80 bg-limehl px-4 py-3 text-sm font-semibold text-ink shadow-sm transition-colors hover:bg-limeHover"
              >
                <span>Open Featured Study Pack</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <a
                href="#catalog"
                className="group flex w-full items-center justify-between rounded-xl border border-limeBorder/80 bg-limehl px-4 py-3 text-sm font-semibold text-ink shadow-sm transition-colors hover:bg-limeHover"
              >
                <span>Browse All Resources</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default InteractivePyqTeaser;
 * ============================================================================ */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';

const SAMPLE_QUESTIONS = [
  {
    id: 'q49',
    code: 'Q1',
    section: 'Linear Algebra',
    type: 'NAT',
    level: '2M',
    prompt:
      'Find the largest eigenvalue of the 4 × 4 matrix M whose every entry is equal to 2.',
    answer: '8',
    explanation:
      'Every row is identical, so rank(M) = 1. A 4 × 4 rank-1 matrix has three eigenvalues equal to 0, and the single non-zero eigenvalue equals trace(M) = 2 + 2 + 2 + 2 = 8.',
  },
  {
    id: 'q39',
    code: 'Q2',
    section: 'Matrices & Proofs',
    type: 'MCQ',
    level: '1M',
    prompt:
      'Let A be any real 5 × 5 skew-symmetric matrix (Aᵀ = −A). Which statement is ALWAYS true?',
    options: [
      { key: 'A', text: 'det(A) = 1' },
      { key: 'B', text: 'det(A) = 0' },
      { key: 'C', text: 'All eigenvalues of A are real and non-zero' },
      { key: 'D', text: 'A is always invertible' },
    ],
    answer: 'B',
    explanation:
      'det(A) = det(Aᵀ) = det(−A) = (−1)⁵ det(A) = −det(A) ⇒ 2·det(A) = 0 ⇒ det(A) = 0 for every odd-order real skew-symmetric matrix.',
  },
  {
    id: 'q81',
    code: 'Q3',
    section: 'Probability',
    type: 'MCQ',
    level: '1M',
    prompt:
      'Let A and B be two independent events with P(A) = 0.4 and P(B) = 0.5. What is P(A ∪ B)?',
    options: [
      { key: 'A', text: '0.9' },
      { key: 'B', text: '0.7' },
      { key: 'C', text: '0.2' },
      { key: 'D', text: '0.8' },
    ],
    answer: 'B',
    explanation:
      'Since A and B are independent, P(A ∩ B) = P(A)·P(B) = 0.4 × 0.5 = 0.2. Therefore, P(A ∪ B) = 0.4 + 0.5 − 0.2 = 0.7.',
  },
];

const TRACK_COVERAGE = [
  {
    name: 'Engineering Mathematics & Logic',
    detail: 'Discrete Math, Linear Algebra, Calculus, Probability',
    pct: 95,
    bar: 'bg-[#0B66D1]',
  },
  {
    name: 'DSA & Coding Interviews',
    detail: 'Patterns, Dry Runs, Complexity Sheets & Graphs',
    pct: 86,
    bar: 'bg-[#6366F1]',
  },
  {
    name: 'CS Core Subjects',
    detail: 'Operating Systems, DBMS, Networks & System Design',
    pct: 80,
    bar: 'bg-[#0099FF]',
  },
  {
    name: 'Developer Career Roadmaps',
    detail: 'Full-Stack Web, AI/ML & Project Milestones',
    pct: 76,
    bar: 'bg-[#10B981]',
  },
];

export const InteractivePyqTeaser = ({ flagshipSlug }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const [showSolution, setShowSolution] = useState({});

  const q = SAMPLE_QUESTIONS[activeIdx];
  const userVal = answers[q.id] ?? '';
  const verdict = checked[q.id];
  const solvedCount = Object.values(checked).filter((v) => v === 'correct').length;

  const handleSelectOption = (key) => {
    setAnswers((prev) => ({ ...prev, [q.id]: key }));
    setChecked((prev) => ({
      ...prev,
      [q.id]: key === q.answer ? 'correct' : 'wrong',
    }));
  };

  const handleCheckNat = (e) => {
    e.preventDefault();
    const cleaned = String(userVal).trim();
    if (!cleaned) return;
    const isCorrect = Number(cleaned) === Number(q.answer);
    setChecked((prev) => ({
      ...prev,
      [q.id]: isCorrect ? 'correct' : 'wrong',
    }));
  };

  const resetQuestion = () => {
    setAnswers((prev) => ({ ...prev, [q.id]: '' }));
    setChecked((prev) => {
      const next = { ...prev };
      delete next[q.id];
      return next;
    });
    setShowSolution((prev) => ({ ...prev, [q.id]: false }));
  };

  return (
    <section id="try-pyq" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20 sm:px-6">
      {/* Centered Editorial Section Header */}
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#F0F8FF] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0B66D1]">
          <BookOpen className="h-3.5 w-3.5" />
          Interactive Practice
        </span>
        <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#050C6C] sm:text-4xl">
          Test yourself with <span className="text-[#0B66D1]">live questions</span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Try 3 sample exam problems right in your browser with instant checking and step-by-step
          derivations.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        {/* Left: Interactive Practice Card */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 text-[#050C6C] shadow-[0_10px_34px_-16px_rgba(5,12,108,0.1)] sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Pill Question Switcher */}
            <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-slate-200/80 bg-[#F8FAFD] p-1">
              {SAMPLE_QUESTIONS.map((item, idx) => {
                const status = checked[item.id];
                const active = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-xs font-bold transition-all ${
                      active
                        ? 'bg-[#050C6C] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-[#050C6C]'
                    }`}
                  >
                    <span>{item.code}</span>
                    <span className="opacity-70">&bull; {item.type}</span>
                    {status === 'correct' && (
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${active ? 'text-emerald-300' : 'text-emerald-600'}`}
                      />
                    )}
                    {status === 'wrong' && (
                      <XCircle
                        className={`h-3.5 w-3.5 ${active ? 'text-rose-300' : 'text-rose-600'}`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-[#BAE6FD] bg-[#F0F8FF] px-4 py-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Score
              </span>
              <span className="font-display text-sm font-extrabold text-[#0B66D1]">
                {solvedCount} / {SAMPLE_QUESTIONS.length}
              </span>
            </div>
          </div>

          {/* Active Question Box */}
          <div className="mt-6 rounded-2xl border border-slate-200/80 bg-[#F8FAFD] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-[#0B66D1]">
                {q.code} &bull; {q.section}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#050C6C]">
                  {q.type}
                </span>
                <span className="rounded-full border border-[#BAE6FD] bg-[#EBF5FF] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0B66D1]">
                  {q.level}
                </span>
              </div>
            </div>

            <p className="mt-4 text-sm font-semibold leading-relaxed text-[#050C6C] sm:text-[15px]">
              {q.prompt}
            </p>

            {q.type === 'MCQ' ? (
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const isSelected = userVal === opt.key;
                  const isRight = verdict && opt.key === q.answer;
                  const isWrongSelected = verdict === 'wrong' && isSelected;

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleSelectOption(opt.key)}
                      className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-left text-xs font-semibold transition-all ${
                        isRight
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                          : isWrongSelected
                          ? 'border-rose-300 bg-rose-50 text-rose-900'
                          : isSelected
                          ? 'border-[#0099FF] bg-[#EBF5FF] text-[#050C6C]'
                          : 'border-slate-200 bg-white text-[#050C6C] hover:border-[#0099FF]/70 hover:bg-[#F0F8FF]/60'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                          isRight
                            ? 'bg-emerald-500 text-white'
                            : isWrongSelected
                            ? 'bg-rose-500 text-white'
                            : 'bg-[#EBF5FF] text-[#0B66D1]'
                        }`}
                      >
                        {opt.key}
                      </span>
                      <span className="leading-snug">{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <form onSubmit={handleCheckNat} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="number"
                  step="any"
                  value={userVal}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="Enter exact numerical answer..."
                  className="flex-1 rounded-full border border-slate-200 bg-white px-5 py-2.5 font-mono text-sm text-[#050C6C] placeholder:text-slate-400 focus:border-[#0099FF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-full bg-[#0099FF] px-7 text-sm font-bold text-[#050C6C] shadow-[0_6px_18px_-8px_rgba(0,153,255,0.6)] transition-colors hover:bg-[#008CEB]"
                >
                  Check answer
                </button>
              </form>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4">
              <div className="text-xs font-semibold">
                {verdict === 'correct' && (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Correct! Exact answer: {q.answer}
                  </span>
                )}
                {verdict === 'wrong' && (
                  <span className="inline-flex items-center gap-1.5 text-rose-600">
                    <XCircle className="h-4 w-4" />
                    Not quite — retry or inspect the derivation.
                  </span>
                )}
                {!verdict && (
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
                    <HelpCircle className="h-3.5 w-3.5" />
                    Select an answer to check instantly
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {verdict && (
                  <button
                    type="button"
                    onClick={resetQuestion}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white hover:text-[#050C6C]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Retry
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setShowSolution((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#0099FF] bg-white px-4 py-1.5 text-xs font-bold text-[#050C6C] transition-colors hover:bg-[#F0F8FF]"
                >
                  <Eye className="h-3.5 w-3.5 text-[#0B66D1]" />
                  {showSolution[q.id] ? 'Hide solution' : 'View solution'}
                </button>
              </div>
            </div>

            {showSolution[q.id] && (
              <div className="animate-fade-in-scale mt-4 rounded-2xl border border-[#BAE6FD] bg-white p-4 text-xs leading-relaxed text-slate-700">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0B66D1]">
                  Step-by-Step Solution (Answer: {q.answer})
                </p>
                <p className="mt-1.5">{q.explanation}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Study Tracks Panel */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 text-[#050C6C] shadow-[0_10px_34px_-16px_rgba(5,12,108,0.1)] sm:p-8 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-[#BAE6FD] bg-[#F0F8FF] px-3 py-1 text-[11px] font-bold text-[#0B66D1]">
                Study Tracks
              </span>
              <span className="font-mono text-[11px] font-semibold text-slate-400">
                All Engineering Prep
              </span>
            </div>

            <h3 className="mt-4 font-display text-2xl font-extrabold leading-snug text-[#050C6C]">
              Built for exams, coursework &amp; tech interviews
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Concise explanations, clean formulas, and practical walkthroughs organized so you
              spend time understanding instead of searching.
            </p>

            <div className="mt-7 space-y-4">
              {TRACK_COVERAGE.map((sec) => (
                <div key={sec.name}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-bold text-[#050C6C]">{sec.name}</span>
                    <span className="font-mono text-[11px] font-bold text-[#0B66D1]">
                      {sec.pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${sec.bar}`}
                      style={{ width: `${sec.pct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">{sec.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-5">
            {flagshipSlug ? (
              <Link
                to={`/course/${flagshipSlug}`}
                className="flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#0099FF] px-6 text-sm font-bold text-[#050C6C] shadow-[0_8px_22px_-10px_rgba(0,153,255,0.65)] transition-colors hover:bg-[#008CEB]"
              >
                Open featured study pack
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <a
                href="#catalog"
                className="flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#0099FF] px-6 text-sm font-bold text-[#050C6C] shadow-[0_8px_22px_-10px_rgba(0,153,255,0.65)] transition-colors hover:bg-[#008CEB]"
              >
                Browse all resources
                <ArrowRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default InteractivePyqTeaser;
