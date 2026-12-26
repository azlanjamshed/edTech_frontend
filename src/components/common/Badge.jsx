import React from 'react';

const TONES = {
  ink: 'bg-slate-900 text-white',
  amber: 'bg-amber-100 text-amber-900 border border-amber-200',
  emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  blue: 'bg-blue-50 text-blue-700 border border-blue-200',
  red: 'bg-red-50 text-red-700 border border-red-200',
  slate: 'bg-slate-100 text-slate-700 border border-slate-200',
};

export const Badge = ({ children, tone = 'slate', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${TONES[tone] || TONES.slate} ${className}`}
  >
    {children}
  </span>
);

export default Badge;
