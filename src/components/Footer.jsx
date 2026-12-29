import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export const Footer = () => (
  <footer className="mt-20 border-t border-stone-200 bg-white">
    <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-ink/70 sm:flex-row sm:items-center sm:px-6">
      <div className="flex items-center gap-2 font-semibold text-ink">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-limeBorder/70 bg-limehl text-cobalt">
          <BookOpen className="h-3.5 w-3.5" />
        </span>
        <span>NotesForge &bull; Focused Online Study Library</span>
      </div>

      <div className="flex flex-wrap items-center gap-6 font-medium text-ink/80">
        <a href="/#catalog" className="transition-colors hover:text-cobalt">
          Resources
        </a>
        <a href="/#try-pyq" className="transition-colors hover:text-cobalt">
          Practice
        </a>
        <Link to="/my-courses" className="transition-colors hover:text-cobalt">
          My Library
        </Link>
        <Link to="/privacy-policy" className="transition-colors hover:text-cobalt">
          Privacy Policy
        </Link>
        <Link to="/terms-and-conditions" className="transition-colors hover:text-cobalt">
          Terms &amp; Conditions
        </Link>
        <Link to="/login" className="transition-colors hover:text-cobalt">
          Log in
        </Link>
      </div>

      <div className="text-ink/55">&copy; {new Date().getFullYear()} NotesForge</div>
    </div>
  </footer>
);

export default Footer;
