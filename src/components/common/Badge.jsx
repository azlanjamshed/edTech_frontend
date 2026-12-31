/* ============================================================================
 * PREVIOUS BADGE CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React from 'react';

const TONES = {
  ink: 'bg-ink text-white',
  cobalt: 'bg-[#F0EEFB] text-cobalt border border-cobalt/20',
  violet: 'bg-[#F0EEFB] text-cobalt border border-cobalt/20',
  lime: 'bg-limeSoft text-ink border border-limeBorder/70',
  amber: 'bg-amber-50 text-ink border border-amber-200',
  emerald: 'bg-limeSoft text-ink border border-limeBorder/70',
  blue: 'bg-sky-50 text-ink border border-sky-200',
  red: 'bg-rose-50 text-rose-800 border border-rose-200',
  slate: 'bg-stone-100 text-ink/85 border border-stone-200',
};

export const Badge = ({ children, tone = 'slate', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${TONES[tone] || TONES.slate} ${className}`}
  >
    {children}
  </span>
);

export default Badge;
 * ============================================================================ */

import React from 'react';

const TONES = {
  ink: 'bg-[#050C6C] text-white',
  cobalt: 'bg-[#F0F8FF] text-[#0B66D1] border border-[#BAE6FD]',
  violet: 'bg-[#EEF2FF] text-[#4F46E5] border border-indigo-200',
  lime: 'bg-[#EBF5FF] text-[#050C6C] border border-[#BAE6FD]',
  amber: 'bg-amber-50 text-amber-900 border border-amber-200',
  emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  blue: 'bg-[#F0F8FF] text-[#0B66D1] border border-[#BAE6FD]',
  red: 'bg-rose-50 text-rose-700 border border-rose-200',
  slate: 'bg-slate-100 text-slate-700 border border-slate-200',
};

export const Badge = ({ children, tone = 'slate', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-bold tracking-wide ${TONES[tone] || TONES.slate} ${className}`}
  >
    {children}
  </span>
);

export default Badge;
