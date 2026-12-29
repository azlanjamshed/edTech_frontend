import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, LogOut, Menu, User, Wallet, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/format';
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
    `rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors ${
      isActive
        ? 'bg-limeSoft text-ink font-semibold'
        : 'text-ink/70 hover:bg-stone-100 hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Left: Brand + Primary Links */}
        <div className="flex items-center gap-8">
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-limeBorder/80 bg-limehl text-cobalt transition-transform group-hover:scale-105">
              <BookOpen className="h-4 w-4 stroke-[2.2]" />
            </span>
            <span className="font-display text-base font-bold tracking-tight text-ink">
              Notes<span className="text-cobalt">Forge</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <a
              href="/#catalog"
              className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-ink/70 transition-colors hover:bg-stone-100 hover:text-ink"
            >
              Resources
            </a>
            <a
              href="/#try-pyq"
              className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-ink/70 transition-colors hover:bg-stone-100 hover:text-ink"
            >
              Practice
            </a>
            <a
              href="/#how-it-works"
              className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-ink/70 transition-colors hover:bg-stone-100 hover:text-ink"
            >
              How It Works
            </a>
          </nav>
        </div>

        {/* Right: Portal Links + Auth Controls */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated && !isAdmin && (
            <>
              <NavLink to="/my-courses" className={navLinkClass}>
                My Library
              </NavLink>
              <a
                href="/my-courses#referrals"
                className="rounded-lg px-3 py-1.5 text-[13px] font-semibold text-cobalt transition-colors hover:bg-[#F0EEFB]"
              >
                Refer &amp; Earn
              </a>
            </>
          )}

          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin Console
            </NavLink>
          )}

          {isAuthenticated ? (
            <div className="flex items-center gap-2 border-l border-stone-200 pl-3">
              {!isAdmin && Number(user.referral_credits_paise || 0) > 0 && (
                <a
                  href="/my-courses#referrals"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-limeBorder/80 bg-limeSoft px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-limehl"
                  title="Referral Wallet Credits"
                >
                  <Wallet className="h-3.5 w-3.5 text-mintDeep" />
                  {formatINR(user.referral_credits_paise)}
                </a>
              )}
              <Link
                to={isAdmin ? '/admin' : '/my-courses'}
                className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white py-1 pl-1.5 pr-3 text-xs font-semibold text-ink transition-colors hover:border-stone-300 hover:bg-stone-50"
              >
                <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-md bg-[#F0EEFB] text-cobalt">
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-3.5 w-3.5" />
                  )}
                </span>
                <span className="max-w-[120px] truncate">{user.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink/60 transition-colors hover:bg-stone-100 hover:text-ink"
                title="Log out"
                aria-label="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-xl px-3.5 py-2 text-[13px] font-semibold text-ink/80 transition-colors hover:bg-stone-100 hover:text-ink"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-xl border border-limeBorder/80 bg-limehl px-4 py-2 text-[13px] font-semibold text-ink shadow-sm transition-colors hover:bg-limeHover"
              >
                Get Started
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-ink md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-stone-100"
            >
              Home
            </Link>
            <a
              href="/#catalog"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-stone-100"
            >
              Resources
            </a>
            <a
              href="/#try-pyq"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-stone-100"
            >
              Practice
            </a>
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-stone-100"
            >
              How It Works
            </a>
            {isAuthenticated && !isAdmin && (
              <>
                <Link
                  to="/my-courses"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-stone-100"
                >
                  My Library
                </Link>
                <a
                  href="/my-courses#referrals"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-cobalt hover:bg-[#F0EEFB]"
                >
                  Refer &amp; Earn
                </a>
              </>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-cobalt hover:bg-[#F0EEFB]"
              >
                Admin Console
              </Link>
            )}
            <div className="my-2 border-t border-stone-200" />
            {isAuthenticated ? (
              <>
                <div className="px-3 py-1 text-xs text-ink/65">
                  Signed in as <strong className="text-ink">{user.name}</strong>
                </div>
                <Button variant="secondary" onClick={handleLogout} className="mt-1 w-full justify-center">
                  <LogOut className="h-4 w-4" /> Log out
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" className="w-full">
                    Log in
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Get Started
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
