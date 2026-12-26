import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Map } from 'lucide-react';
import Badge from './common/Badge';
import { categoryLabel, formatINR } from '../utils/format';

export const PdfCard = ({ course }) => {
  const isRoadmap = course.category === 'ROADMAP';

  return (
    <Link
      to={`/course/${course.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lift"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-slate-100 bg-slate-50">
        <img
          src={course.thumbnail_url}
          alt={course.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <Badge tone={isRoadmap ? 'emerald' : 'amber'}>
            {isRoadmap ? <Map className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />}
            {categoryLabel(course.category)}
          </Badge>
          {course.page_count && (
            <span className="font-mono text-[11px] font-medium text-slate-500">
              {course.page_count} pages
            </span>
          )}
        </div>

        <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-ink group-hover:text-blue-700 transition-colors">
          {course.title}
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
          {course.short_desc}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              One-time
            </span>
            <span className="text-lg font-extrabold text-ink">
              {formatINR(course.price_paise)}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors group-hover:bg-blue-700">
            View Details
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default PdfCard;
