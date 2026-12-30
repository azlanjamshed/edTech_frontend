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
