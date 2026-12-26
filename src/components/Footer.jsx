import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, PenTool } from 'lucide-react';

export const Footer = () => (
  <footer className="border-t border-slate-200 bg-white">
    <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
      <div>
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-amber-300">
            <PenTool className="h-3.5 w-3.5" />
          </span>
          <span className="font-serif text-base font-bold text-ink">NotesForge</span>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
          <Lock className="h-3 w-3 text-emerald-600" />
          All full PDFs are stored privately and served via 5-minute signed student URLs.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
        <a href="/#catalog" className="hover:text-ink">
          Catalog
        </a>
        <Link to="/my-courses" className="hover:text-ink">
          My Courses
        </Link>
        <Link to="/login" className="hover:text-ink">
          Login
        </Link>
        <span className="text-slate-400">© {new Date().getFullYear()} NotesForge</span>
      </div>
    </div>
  </footer>
);

export default Footer;
