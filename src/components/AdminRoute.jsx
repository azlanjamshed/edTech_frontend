import React from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Loader from './common/Loader';
import Button from './common/Button';

export const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader fullScreen label="Verifying admin access..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-ink">Admin Access Required</h1>
        <p className="mt-2 text-sm text-slate-600">
          This portal is restricted to platform administrators. Students can access purchased
          PDFs inside My Courses.
        </p>
        <div className="mt-6 flex gap-3">
          <Link to="/my-courses">
            <Button variant="primary">Go to My Courses</Button>
          </Link>
          <Link to="/">
            <Button variant="secondary">Back Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return children;
};

export default AdminRoute;
