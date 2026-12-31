/* ============================================================================
 * PREVIOUS NOT FOUND PAGE CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Button from '../components/common/Button';
import Seo from '../components/Seo';

export const NotFoundPage = () => (
  <div className="mx-auto flex min-h-[65vh] max-w-md flex-col items-center justify-center px-4 text-center">
    <Seo title="Page Not Found" noIndex />
    <Compass className="h-12 w-12 text-cobalt" />
    <h1 className="mt-4 font-display text-4xl font-bold text-ink">404</h1>
    <p className="mt-2 text-sm text-ink/70">
      We couldn&rsquo;t find the page you were looking for.
    </p>
    <Link to="/" className="mt-6">
      <Button variant="primary">Back to Home</Button>
    </Link>
  </div>
);

export default NotFoundPage;
 * ============================================================================ */

import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Button from '../components/common/Button';
import Seo from '../components/Seo';

export const NotFoundPage = () => (
  <div className="orbital-hero-canvas flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
    <Seo title="Page Not Found" noIndex />
    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#BAE6FD] bg-[#F0F8FF] text-[#0B66D1] shadow-sm">
      <Compass className="h-8 w-8" />
    </span>
    <h1 className="mt-5 font-display text-5xl font-extrabold tracking-tight text-[#050C6C]">
      404
    </h1>
    <p className="mt-2 max-w-sm text-sm text-slate-600">
      We couldn&rsquo;t find the page you were looking for.
    </p>
    <Link to="/" className="mt-7">
      <Button variant="primary" size="lg">
        Back to Home
      </Button>
    </Link>
  </div>
);

export default NotFoundPage;
