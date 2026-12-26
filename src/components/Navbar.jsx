import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, LayoutDashboard, LogOut, Menu, PenTool, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from './common/Button';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-ink' : 'text-slate-600 hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-amber-300 shadow-sm transition-transform group-hover:scale-105">
            <PenTool className="h-4.5 w-4.5" />
          </div>
          <div className="leading-tight">
            <span className="font-serif text-lg font-bold tracking-tight text-ink">
              NotesForge
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:block">
              Notes &amp; Roadmaps
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          <a href="/#catalog" className="text-sm font-medium text-slate-600 hover:text-ink">
            Browse PDFs
          </a>
          {isAuthenticated && !isAdmin && (
            <NavLink to="/my-courses" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4" />
                My Courses
              </span>
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5 text-amber-700 font-semibold">
                <LayoutDashboard className="h-4 w-4" />
                Admin Panel
              </span>
            </NavLink>
          )}

          <div className="h-5 w-px bg-slate-200" />

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Link
                to={isAdmin ? '/admin' : '/profile'}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-slate-50"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                  <User className="h-3 w-3" />
                </span>
                <span className="max-w-[120px] truncate">{user.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-ink"
                title="Log out"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-ink md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <a
              href="/#catalog"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Browse PDFs
            </a>
            {isAuthenticated && !isAdmin && (
              <Link
                to="/my-courses"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                My Courses
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-50"
              >
                Admin Panel
              </Link>
            )}
            <div className="my-1 border-t border-slate-100" />
            {isAuthenticated ? (
              <>
                <div className="px-3 py-1 text-xs text-slate-500">
                  Signed in as <strong className="text-ink">{user.name}</strong> ({user.role})
                </div>
                <Button variant="secondary" onClick={handleLogout} className="w-full justify-center">
                  <LogOut className="h-4 w-4" /> Log out
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" className="w-full">
                    Log in
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Sign up
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
