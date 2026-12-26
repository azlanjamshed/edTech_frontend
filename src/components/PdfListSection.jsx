import React from 'react';
import { FileSearch, Search } from 'lucide-react';
import PdfCard from './PdfCard';
import Loader from './common/Loader';

const FILTERS = [
  { key: 'ALL', label: 'All Resources' },
  { key: 'HANDWRITTEN_NOTES', label: 'Handwritten Notes' },
  { key: 'ROADMAP', label: 'Roadmaps' },
];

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
    <section id="catalog" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
            Library Catalog
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Handwritten Notes &amp; Roadmaps
          </h2>
          <p className="mt-2 max-w-lg text-sm text-slate-600">
            Every PDF includes a structured layout, clean diagrams, and instant lifetime access in
            your private student dashboard.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search notes or topics..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-ink placeholder:text-slate-400 focus:border-ink focus:outline-none sm:w-56"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-8 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = activeCategory === f.key;
          return (
            <button
              key={f.key}
              onClick={() => onCategoryChange(f.key)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                active
                  ? 'bg-ink text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-ink'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <Loader label="Loading notes & roadmaps..." />
      ) : error ? (
        <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          {error}
        </div>
      ) : courses.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <FileSearch className="h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-ink">No matching PDFs found</h3>
          <p className="mt-1 text-sm text-slate-500">
            Try switching category tabs or clearing your search query.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <PdfCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </section>
  );
};

export default PdfListSection;
