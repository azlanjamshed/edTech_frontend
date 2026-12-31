/* ============================================================================
 * PREVIOUS LOADER CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React from 'react';

export const Loader = ({ label = 'Loading...', fullScreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-stone-300 border-t-cobalt" />
      <p className="text-sm font-medium text-stone-600">{label}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">{content}</div>
    );
  }
  return content;
};

export default Loader;
 * ============================================================================ */

import React from 'react';

export const Loader = ({ label = 'Loading...', fullScreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#BAE6FD] border-t-[#0B66D1]" />
      <p className="text-sm font-semibold text-slate-500">{label}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F8FAFD]">
        {content}
      </div>
    );
  }
  return content;
};

export default Loader;
