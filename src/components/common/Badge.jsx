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
