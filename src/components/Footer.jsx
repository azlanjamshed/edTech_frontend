/* ============================================================================
 * PREVIOUS FOOTER CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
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

      <nav
        aria-label="Footer navigation"
        className="flex flex-wrap items-center gap-5 font-medium text-ink/80"
      >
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
      </nav>

      <div className="text-ink/55">&copy; {new Date().getFullYear()} NotesForge</div>
    </div>
  </footer>
);

export default Footer;
 * ============================================================================ */

import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Lock, Mail } from 'lucide-react';
import { LEGAL_INFO } from '../config/legal';

export const Footer = () => (
  <footer className="relative overflow-hidden border-t border-slate-200/80 bg-white">
    {/* Subtle dotted orbital decoration echoing the hero */}
    <svg
      viewBox="0 0 600 180"
      fill="none"
      className="pointer-events-none absolute -right-16 top-0 hidden h-44 w-[520px] opacity-70 lg:block"
      aria-hidden="true"
    >
      <path
        d="M 40 160 C 180 20, 400 10, 560 95"
        stroke="#CBD5E1"
        strokeWidth="1.5"
        strokeDasharray="2 7"
        strokeLinecap="round"
      />
    </svg>

    <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-12 sm:px-6 sm:pt-14">
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
        {/* Brand Column */}
        <div className="lg:col-span-5">
          <Link to="/" className="group inline-flex items-center gap-2.5">
            <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#050C6C] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
              <span
                className="pointer-events-none absolute -right-2 -top-2 h-6 w-6 rounded-full bg-[#0099FF]"
                aria-hidden="true"
              />
              <BookOpen className="relative z-10 h-4 w-4 stroke-[2.2]" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-[#050C6C]">
              Notes<span className="text-[#0B66D1]">Forge</span>
            </span>
          </Link>

          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
            Handwritten notes, solved PYQs, and career roadmaps inside a focused, distraction-free
            online study library.
          </p>

          <a
            href={`mailto:${LEGAL_INFO.supportEmail}`}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#BAE6FD] bg-[#F0F8FF] px-3.5 py-1.5 text-xs font-bold text-[#0B66D1] transition-colors hover:bg-[#E1F1FF]"
          >
            <Mail className="h-3.5 w-3.5" />
            {LEGAL_INFO.supportEmail}
          </a>
        </div>

        {/* Navigation Columns */}
        <nav
          aria-label="Footer navigation"
          className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#050C6C]">
              Explore
            </p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-slate-600">
              <li>
                <a href="/#catalog" className="transition-colors hover:text-[#0B66D1]">
                  Resources
                </a>
              </li>
              <li>
                <a href="/#try-pyq" className="transition-colors hover:text-[#0B66D1]">
                  Practice
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="transition-colors hover:text-[#0B66D1]">
                  How It Works
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#050C6C]">
              Account
            </p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-slate-600">
              <li>
                <Link to="/my-courses" className="transition-colors hover:text-[#0B66D1]">
                  My Library
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition-colors hover:text-[#0B66D1]">
                  Log in
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-[#0B66D1]">
                  Create account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#050C6C]">
              Legal
            </p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-slate-600">
              <li>
                <Link to="/privacy-policy" className="transition-colors hover:text-[#0B66D1]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms-and-conditions"
                  className="transition-colors hover:text-[#0B66D1]"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      {/* Bottom Legal Bar */}
      <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
        <p className="font-medium">&copy; {new Date().getFullYear()} NotesForge. All rights reserved.</p>
        <p className="inline-flex items-center gap-1.5 font-medium">
          <Lock className="h-3.5 w-3.5 text-[#0B66D1]" />
          Protected online study reader &bull; Secure payments via Razorpay
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
