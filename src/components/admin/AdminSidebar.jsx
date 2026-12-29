import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { ArrowLeft, BookCopy, LayoutDashboard, UploadCloud } from 'lucide-react';

const LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/courses', label: 'Manage Courses', icon: BookCopy },
  { to: '/admin/upload', label: 'Upload Course', icon: UploadCloud },
];

export const AdminSidebar = () => {
  return (
    <aside className="w-full shrink-0 border-b border-stone-300 bg-white lg:min-h-[calc(100vh-4rem)] lg:w-64 lg:border-b-0 lg:border-r">
      <div className="p-4 sm:p-5">
        <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">
          Admin Console
        </p>
        <nav className="flex flex-row gap-1.5 overflow-x-auto lg:flex-col">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'border border-limeBorder/80 bg-limehl text-ink shadow-sm'
                    : 'text-ink/75 hover:bg-stone-100 hover:text-ink'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-6 hidden border-t border-stone-200 pt-4 lg:block">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-ink/65 hover:bg-stone-100 hover:text-cobalt"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
