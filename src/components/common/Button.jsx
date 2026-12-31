/* ============================================================================
 * PREVIOUS BUTTON CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React from 'react';

const VARIANTS = {
  primary:
    'bg-limehl text-ink hover:bg-limeHover border border-limeBorder/80 font-semibold shadow-sm focus-visible:ring-limeBorder',
  violet:
    'bg-cobalt text-white hover:bg-cobaltDark shadow-sm focus-visible:ring-cobalt',
  secondary:
    'bg-white text-ink border border-stone-200 hover:border-stone-400 hover:bg-stone-50 shadow-sm focus-visible:ring-cobalt',
  lime: 'bg-limehl text-ink hover:bg-limeHover border border-limeBorder/80 font-semibold shadow-sm focus-visible:ring-limeBorder',
  amber: 'bg-amber-100 text-ink border border-amber-300 hover:bg-amber-200 font-semibold focus-visible:ring-amber-400',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500',
  ghost: 'text-ink/80 hover:bg-stone-100 hover:text-ink focus-visible:ring-stone-400',
  success:
    'bg-limehl text-ink hover:bg-limeHover border border-limeBorder/80 font-semibold shadow-sm focus-visible:ring-limeBorder',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-sm sm:text-[15px]',
};

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold tracking-tight transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
};

export default Button;
 * ============================================================================ */

import React from 'react';

const VARIANTS = {
  primary:
    'bg-[#0099FF] text-[#050C6C] hover:bg-[#008CEB] font-bold shadow-[0_6px_18px_-8px_rgba(0,153,255,0.6)] focus-visible:ring-[#0099FF]',
  violet:
    'bg-[#050C6C] text-white hover:bg-[#0B47B8] font-bold shadow-sm focus-visible:ring-[#0B66D1]',
  secondary:
    'bg-white text-[#050C6C] border-[1.5px] border-[#0099FF] hover:bg-[#F0F8FF] font-bold shadow-sm focus-visible:ring-[#0099FF]',
  lime:
    'bg-[#0099FF] text-[#050C6C] hover:bg-[#008CEB] font-bold shadow-sm focus-visible:ring-[#0099FF]',
  amber:
    'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 font-bold focus-visible:ring-amber-400',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 font-bold focus-visible:ring-rose-500',
  ghost:
    'text-slate-600 hover:bg-[#EBF5FF] hover:text-[#050C6C] font-semibold focus-visible:ring-[#0099FF]',
  success:
    'bg-emerald-500 text-white hover:bg-emerald-600 font-bold shadow-sm focus-visible:ring-emerald-500',
};

const SIZES = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-2.5 text-sm',
  lg: 'px-7 py-3 text-sm sm:text-[15px]',
};

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-full tracking-tight transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8FAFD] disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
};

export default Button;
