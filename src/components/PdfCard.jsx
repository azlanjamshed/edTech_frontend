/* ============================================================================
 * PREVIOUS PDF CARD CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, Users } from 'lucide-react';
import { categoryLabel, formatINR } from '../utils/format';

export const PdfCard = ({ course }) => {
  const buyerCount = Number(course.buyer_count || 0);

  return (
    <Link
      to={`/course/${course.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white text-ink shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-lift"
    >
      <div className="overflow-hidden border-b border-stone-100 bg-paper">
        <img
          src={course.thumbnail_url}
          alt={course.title}
          className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-block rounded-full border border-cobalt/20 bg-[#F0EEFB] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cobalt">
              {categoryLabel(course.category)}
            </span>
            {course.has_solutions && (
              <span className="inline-block rounded-full border border-limeBorder/70 bg-limeSoft px-2 py-0.5 text-[10px] font-semibold text-ink">
                + Solutions
              </span>
            )}
          </div>
          <div className="flex items-center gap-2.5 text-xs text-ink/65">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-cobalt" />
              <strong className="font-semibold text-ink">{buyerCount}</strong>
            </span>
            {course.page_count && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                <FileText className="h-3.5 w-3.5 text-ink/50" />
                {course.has_solutions && course.solution_page_count
                  ? `${course.page_count + course.solution_page_count}p`
                  : `${course.page_count}p`}
              </span>
            )}
          </div>
        </div>

        <h3 className="mt-3 font-display text-lg font-bold leading-snug tracking-tight text-ink transition-colors group-hover:text-cobalt">
          {course.title}
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-ink/70">
          {course.short_desc}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
          <span className="font-display text-xl font-bold text-ink">
            {formatINR(course.price_paise)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-limeBorder/80 bg-limehl px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors group-hover:bg-limeHover">
            View Pack
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default PdfCard;
 * ============================================================================ */

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, Users } from 'lucide-react';
import { categoryLabel, formatINR } from '../utils/format';

export const PdfCard = ({ course }) => {
  const buyerCount = Number(course.buyer_count || 0);

  return (
    <Link
      to={`/course/${course.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white text-[#050C6C] shadow-[0_6px_24px_-12px_rgba(5,12,108,0.08)] transition-all duration-200 hover:-translate-y-1 hover:border-[#BAE6FD] hover:shadow-[0_16px_36px_-14px_rgba(11,102,209,0.18)]"
    >
      <div className="overflow-hidden border-b border-slate-100 bg-[#F8FAFD] p-2.5 pb-0">
        <div className="overflow-hidden rounded-2xl">
          <img
            src={course.thumbnail_url}
            alt={course.title}
            className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-block rounded-full border border-[#BAE6FD] bg-[#F0F8FF] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0B66D1]">
              {categoryLabel(course.category)}
            </span>
            {course.has_solutions && (
              <span className="inline-block rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                + Solutions
              </span>
            )}
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#0B66D1]" />
              <strong className="font-bold text-[#050C6C]">{buyerCount}</strong>
            </span>
            {course.page_count && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                <FileText className="h-3.5 w-3.5 text-slate-400" />
                {course.has_solutions && course.solution_page_count
                  ? `${course.page_count + course.solution_page_count}p`
                  : `${course.page_count}p`}
              </span>
            )}
          </div>
        </div>

        <h3 className="mt-3.5 font-display text-lg font-extrabold leading-snug tracking-tight text-[#050C6C] transition-colors group-hover:text-[#0B66D1]">
          {course.title}
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600">
          {course.short_desc}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="font-display text-xl font-extrabold text-[#050C6C]">
            {formatINR(course.price_paise)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#0099FF] bg-white px-4 py-1.5 text-xs font-bold text-[#050C6C] transition-all group-hover:bg-[#0099FF] group-hover:text-[#050C6C]">
            View pack
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default PdfCard;
