/* ============================================================================
 * PREVIOUS PDF LIST SECTION CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  FileText,
  Lock,
  Search,
  Users,
  X,
} from 'lucide-react';
import PdfCard from './PdfCard';
import Loader from './common/Loader';
import { categoryLabel, formatINR } from '../utils/format';

const FILTERS = [
  { key: 'ALL', label: 'All Resources' },
  { key: 'HANDWRITTEN_NOTES', label: 'Notes & PYQs' },
  { key: 'ROADMAP', label: 'Roadmaps' },
];

const FlagshipCourseSpotlight = ({ course }) => {
  const buyerCount = Number(course.buyer_count || 0);

  return (
    <Link
      to={`/course/${course.slug}`}
      className="group mt-7 grid overflow-hidden rounded-2xl border border-stone-200 bg-white p-6 text-ink shadow-card transition-all duration-200 hover:border-stone-300 hover:shadow-lift sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10"
    >
      {/ Left Content /}
      <div className="flex flex-col justify-between lg:col-span-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-limeBorder/70 bg-limehl px-3 py-0.5 text-[11px] font-semibold text-ink">
            {course.has_solutions ? '2-PDF Pack • Questions + Solutions' : 'Featured Pack'}
          </span>
          <span className="rounded-full border border-cobalt/20 bg-[#F0EEFB] px-3 py-0.5 text-[11px] font-semibold text-cobalt">
            {categoryLabel(course.category)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-paper px-3 py-0.5 text-[11px] font-medium text-ink/80">
            <Users className="h-3 w-3 text-cobalt" />
            {buyerCount} {buyerCount === 1 ? 'Buyer' : 'Buyers'}
          </span>
        </div>

        <h3 className="mt-4 font-display text-2xl font-bold leading-snug tracking-tight text-ink transition-colors group-hover:text-cobalt sm:text-3xl">
          {course.title}
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-ink/75 sm:text-[15px]">
          {course.short_desc}
        </p>

        {/ Feature Chips /}
        <div className="mt-5 flex flex-wrap gap-2 text-xs text-ink/80">
          {course.page_count && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-paper px-3 py-1.5 font-mono text-[11px] font-medium">
              <FileText className="h-3.5 w-3.5 text-cobalt" />
              {course.has_solutions && course.solution_page_count
                ? `${course.page_count}p Qs + ${course.solution_page_count}p Solutions`
                : `${course.page_count} Pages`}
            </span>
          )}
          {course.has_solutions && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-limeBorder/70 bg-limeSoft px-3 py-1.5 text-[11px] font-semibold text-ink">
              <CheckCircle2 className="h-3.5 w-3.5 text-mintDeep" />
              Answer PDF Included Free
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-paper px-3 py-1.5 text-[11px] font-medium">
            <Lock className="h-3.5 w-3.5 text-ink/60" />
            View-Only Online Reader
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-paper px-3 py-1.5 text-[11px] font-medium">
            <CheckCircle2 className="h-3.5 w-3.5 text-mintDeep" />
            Free 3-Page Preview
          </span>
        </div>

        {/ Price + Action /}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-5 sm:justify-start sm:gap-6">
          <div>
            <span className="block text-[11px] font-medium text-ink/55">One-time unlock</span>
            <span className="font-display text-3xl font-bold text-ink">
              {formatINR(course.price_paise)}
            </span>
          </div>

          <span className="inline-flex items-center gap-2 rounded-xl border border-limeBorder/80 bg-limehl px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition-colors group-hover:bg-limeHover">
            View Details &amp; Preview
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>

      {/ Right Preview Cover /}
      <div className="mt-6 lg:col-span-5 lg:mt-0">
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-paper p-2">
          <img
            src={course.thumbnail_url}
            alt={course.title}
            className="aspect-[16/10] w-full rounded-lg object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>
      </div>
    </Link>
  );
};

export const PdfListSection = ({
  courses,
  loading,
  error,
  activeCategory,
  onCategoryChange,
  searchTerm,
  onSearchChange,
}) => {
  return (
    <div id="catalog">
      {/ Section Header /}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cobalt">
            Study Library
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Browse Resources
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-ink/70 md:text-right">
          Curated notes, solved question banks, and structured career roadmaps ready to study
          online.
        </p>
      </div>

      {/ Filter Tabs + Search Input /}
      <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = activeCategory === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => onCategoryChange(f.key)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border border-limeBorder/80 bg-limehl text-ink shadow-sm'
                    : 'border border-stone-200 bg-white text-ink/75 hover:border-stone-300 hover:text-ink'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notes, PYQs, or roadmaps..."
            className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-10 pr-9 text-xs text-ink shadow-sm placeholder:text-stone-400 focus:border-cobalt focus:outline-none sm:w-72"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-stone-400 hover:bg-stone-100 hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/ Results /}
      {loading ? (
        <Loader label="Loading resources..." />
      ) : error ? (
        <div className="mt-7 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {error}
        </div>
      ) : courses.length === 0 ? (
        <div className="mt-7 flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <FileSearch className="h-9 w-9 text-stone-400" />
          <h3 className="mt-3 font-display text-base font-bold text-ink">
            No matching resources found
          </h3>
          <p className="mt-1 text-sm text-ink/65">
            Try switching category filters or clearing your search query.
          </p>
        </div>
      ) : courses.length === 1 ? (
        <FlagshipCourseSpotlight course={courses[0]} />
      ) : (
        <div
          className={`mt-7 grid gap-6 ${
            courses.length === 2
              ? 'mx-auto max-w-4xl sm:grid-cols-2'
              : 'sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {courses.map((course) => (
            <PdfCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
};

export default PdfListSection;
 * ============================================================================ */

import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  FileText,
  Lock,
  Search,
  Users,
  X,
} from 'lucide-react';
import PdfCard from './PdfCard';
import Loader from './common/Loader';
import { categoryLabel, formatINR } from '../utils/format';

const FILTERS = [
  { key: 'ALL', label: 'All Resources' },
  { key: 'HANDWRITTEN_NOTES', label: 'Notes & PYQs' },
  { key: 'ROADMAP', label: 'Roadmaps' },
];

const FlagshipCourseSpotlight = ({ course }) => {
  const buyerCount = Number(course.buyer_count || 0);

  return (
    <Link
      to={`/course/${course.slug}`}
      className="group mt-9 grid overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 text-[#050C6C] shadow-[0_10px_36px_-16px_rgba(5,12,108,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#BAE6FD] hover:shadow-[0_18px_44px_-16px_rgba(11,102,209,0.2)] sm:p-9 lg:grid-cols-12 lg:items-center lg:gap-10"
    >
      {/* Left Content */}
      <div className="flex flex-col justify-between lg:col-span-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-[#050C6C] px-3 py-1 text-[11px] font-bold text-white">
            {course.has_solutions ? '2-PDF Pack • Questions + Solutions' : 'Featured Pack'}
          </span>
          <span className="rounded-full border border-[#BAE6FD] bg-[#F0F8FF] px-3 py-1 text-[11px] font-bold text-[#0B66D1]">
            {categoryLabel(course.category)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-[#F8FAFD] px-3 py-1 text-[11px] font-semibold text-slate-600">
            <Users className="h-3 w-3 text-[#0B66D1]" />
            {buyerCount} {buyerCount === 1 ? 'Buyer' : 'Buyers'}
          </span>
        </div>

        <h3 className="mt-5 font-display text-2xl font-extrabold leading-snug tracking-tight text-[#050C6C] transition-colors group-hover:text-[#0B66D1] sm:text-3xl">
          {course.title}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
          {course.short_desc}
        </p>

        {/* Feature Chips */}
        <div className="mt-5 flex flex-wrap gap-2 text-xs text-slate-700">
          {course.page_count && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#F8FAFD] px-3.5 py-1.5 font-mono text-[11px] font-semibold">
              <FileText className="h-3.5 w-3.5 text-[#0B66D1]" />
              {course.has_solutions && course.solution_page_count
                ? `${course.page_count}p Qs + ${course.solution_page_count}p Solutions`
                : `${course.page_count} Pages`}
            </span>
          )}
          {course.has_solutions && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-[11px] font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Answer PDF Included Free
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#F8FAFD] px-3.5 py-1.5 text-[11px] font-semibold">
            <Lock className="h-3.5 w-3.5 text-slate-500" />
            View-Only Online Reader
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#F0F8FF] px-3.5 py-1.5 text-[11px] font-bold text-[#0B66D1]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Free 3-Page Preview
          </span>
        </div>

        {/* Price + Signature CTA */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6 sm:justify-start sm:gap-7">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              One-time unlock
            </span>
            <span className="font-display text-3xl font-extrabold text-[#050C6C]">
              {formatINR(course.price_paise)}
            </span>
          </div>

          <span className="inline-flex h-[48px] items-center justify-center gap-2 rounded-full bg-[#0099FF] px-7 text-sm font-bold text-[#050C6C] shadow-[0_8px_22px_-10px_rgba(0,153,255,0.65)] transition-colors group-hover:bg-[#008CEB]">
            View details &amp; preview
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>

      {/* Right Preview Cover */}
      <div className="mt-7 lg:col-span-5 lg:mt-0">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F0F8FF] p-2.5">
          <img
            src={course.thumbnail_url}
            alt={course.title}
            className="aspect-[16/10] w-full rounded-xl object-cover shadow-sm transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>
      </div>
    </Link>
  );
};

export const PdfListSection = ({
  courses,
  loading,
  error,
  activeCategory,
  onCategoryChange,
  searchTerm,
  onSearchChange,
}) => {
  return (
    <div id="catalog" className="scroll-mt-24">
      {/* Centered Editorial Header */}
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full border border-[#BAE6FD] bg-[#F0F8FF] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0B66D1]">
          Study Library
        </span>
        <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#050C6C] sm:text-4xl">
          Browse curated{' '}
          <span className="text-[#0B66D1]">resources</span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Handwritten notes, solved question banks, and structured career roadmaps ready to study
          inside your distraction-free reader.
        </p>
      </div>

      {/* Pill Filter Tabs + Rounded Search Bar */}
      <div className="mt-9 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="inline-flex flex-wrap justify-center gap-1.5 rounded-full border border-slate-200/80 bg-white p-1.5 shadow-[0_4px_16px_-10px_rgba(5,12,108,0.12)]">
          {FILTERS.map((f) => {
            const active = activeCategory === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => onCategoryChange(f.key)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${
                  active
                    ? 'bg-[#050C6C] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-[#F0F8FF] hover:text-[#050C6C]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notes, PYQs, roadmaps..."
            className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-xs font-medium text-[#050C6C] shadow-sm placeholder:text-slate-400 focus:border-[#0099FF] focus:outline-none"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-[#050C6C]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <Loader label="Loading resources..." />
      ) : error ? (
        <div className="mt-9 rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-medium text-rose-700">
          {error}
        </div>
      ) : courses.length === 0 ? (
        <div className="mt-9 flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <FileSearch className="h-10 w-10 text-slate-300" />
          <h3 className="mt-3 font-display text-base font-bold text-[#050C6C]">
            No matching resources found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Try switching category filters or clearing your search query.
          </p>
        </div>
      ) : courses.length === 1 ? (
        <FlagshipCourseSpotlight course={courses[0]} />
      ) : (
        <div
          className={`mt-9 grid gap-6 ${
            courses.length === 2
              ? 'mx-auto max-w-4xl sm:grid-cols-2'
              : 'sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {courses.map((course) => (
            <PdfCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
};

export default PdfListSection;
