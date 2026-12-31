/* ============================================================================
 * PREVIOUS MY COURSES PAGE CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle2, Eye, Lock, Mail, User } from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import ReferralDashboard from '../components/ReferralDashboard';
import Seo from '../components/Seo';
import { readSavedProgress } from '../utils/readerProgress';
import { categoryLabel, formatDate, formatINR } from '../utils/format';

export const MyCoursesPage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const justPurchased = location.state?.justPurchased;

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    const fetchMyCourses = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await apiClient.get(ENDPOINTS.STUDENT.MY_COURSES);
        if (!ignore) setCourses(res.data.data.items || []);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchMyCourses();
    return () => {
      ignore = true;
    };
  }, []);

  const handleOpenReader = (course, doc = 'questions') => {
    const query = doc === 'solutions' ? '?doc=solutions' : '';
    navigate(`/reader/${course.pdf_id}${query}`, {
      state: {
        title: course.title,
        hasSolutions: Boolean(course.has_solutions),
      },
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Seo title="My Library" path="/my-courses" noIndex />
      {/ Student Profile Header /}
      <div className="flex flex-col justify-between gap-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-card sm:flex-row sm:items-center sm:p-7">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-limeBorder/70 bg-limehl text-ink">
            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-6 w-6" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-ink">{user?.name}</h1>
              <Badge tone="violet">{user?.role}</Badge>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/70">
              <Mail className="h-3.5 w-3.5" />
              {user?.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 border-t border-stone-200 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-ink/55">
              Purchased PDFs
            </p>
            <p className="font-display text-2xl font-extrabold text-ink">{courses.length}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-ink/55">
              Wallet Credits
            </p>
            <p className="font-display text-2xl font-extrabold text-limeDark">
              {formatINR(user?.referral_credits_paise || 0)}
            </p>
          </div>
          <Link to="/">
            <Button variant="secondary" size="sm">
              Browse More
            </Button>
          </Link>
        </div>
      </div>

      {justPurchased && (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-limeBorder/70 bg-limeSoft px-5 py-4 text-sm font-medium text-ink">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-mintDeep" />
          <span>
            Payment confirmed! <strong>{justPurchased}</strong> is now unlocked in your library
            below.
          </span>
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-ink">My Library</h2>
        <span className="hidden items-center gap-1.5 text-xs font-medium text-ink/70 sm:inline-flex">
          <Lock className="h-3.5 w-3.5 text-limeDark" />
          View-only protected online reader &bull; No downloads
        </span>
      </div>

      {loading ? (
        <Loader label="Loading your purchased courses..." />
      ) : courses.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <BookOpen className="h-10 w-10 text-stone-400" />
          <h3 className="mt-3 font-display text-lg font-bold text-ink">Your library is empty</h3>
          <p className="mt-1 max-w-sm text-sm text-ink/65">
            Once you unlock any notes pack, PYQ workbook, or roadmap, it will appear here inside
            your private reading studio.
          </p>
          <Link to="/" className="mt-6">
            <Button variant="primary">Explore Resources</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const saved = readSavedProgress(course.pdf_id);
            const savedSol = course.has_solutions
              ? readSavedProgress(`${course.pdf_id}_solutions`)
              : null;
            const progressPct = saved
              ? Math.min(100, Math.round((saved.page / saved.numPages) * 100))
              : 0;

            return (
              <div
                key={course.enrollment_id}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-card transition-all hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-lift"
              >
                <img
                  src={course.thumbnail_url}
                  alt={course.title}
                  className="aspect-[16/10] w-full border-b border-stone-200 object-cover"
                />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={course.category === 'ROADMAP' ? 'blue' : 'violet'}>
                        {categoryLabel(course.category)}
                      </Badge>
                      {course.has_solutions && (
                        <Badge tone="lime">2-PDF Pack</Badge>
                      )}
                    </div>
                    <span className="text-[11px] text-ink/55">
                      Unlocked {formatDate(course.granted_at)}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold leading-snug text-ink">
                    {course.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-ink/75">
                    {course.short_desc}
                  </p>

                  {saved && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-[11px] font-semibold">
                        <span className="text-cobalt">
                          Questions: Page {saved.page} / {saved.numPages}
                        </span>
                        <span className="font-mono text-ink/65">{progressPct}%</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                        <div
                          className="h-full rounded-full bg-limeBorder"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {savedSol && (
                    <p className="mt-2 text-[11px] font-medium text-ink/65">
                      Solutions last read: <strong className="text-ink">Page {savedSol.page}/{savedSol.numPages}</strong>
                    </p>
                  )}

                  <div className="mt-4 flex items-center justify-between text-[11px] text-ink/65">
                    <span>
                      {course.has_solutions && course.page_count && course.solution_page_count
                        ? `${course.page_count}p Qs + ${course.solution_page_count}p Solutions`
                        : course.page_count
                        ? `${course.page_count} pages`
                        : 'PDF Edition'}
                    </span>
                    <span className="font-semibold text-ink">
                      Paid {formatINR(course.paid_amount_paise ?? course.price_paise)}
                    </span>
                  </div>

                  <div className="mt-4 border-t border-stone-200 pt-4">
                    {course.has_solutions ? (
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleOpenReader(course, 'questions')}
                          className="w-full"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Questions PDF
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleOpenReader(course, 'solutions')}
                          className="w-full"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-mintDeep" />
                          Solutions PDF
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleOpenReader(course, 'questions')}
                        className="w-full"
                      >
                        <Eye className="h-4 w-4" />
                        {saved && saved.page > 1
                          ? `Resume at Page ${saved.page}`
                          : 'Read PDF Online'}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/ Student Referral Program Dashboard /}
      <ReferralDashboard />
    </div>
  );
};

export default MyCoursesPage;
 * ============================================================================ */

import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle2, Eye, Lock, Mail, User } from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import ReferralDashboard from '../components/ReferralDashboard';
import Seo from '../components/Seo';
import { readSavedProgress } from '../utils/readerProgress';
import { categoryLabel, formatDate, formatINR } from '../utils/format';

export const MyCoursesPage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const justPurchased = location.state?.justPurchased;

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    const fetchMyCourses = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await apiClient.get(ENDPOINTS.STUDENT.MY_COURSES);
        if (!ignore) setCourses(res.data.data.items || []);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchMyCourses();
    return () => {
      ignore = true;
    };
  }, []);

  const handleOpenReader = (course, doc = 'questions') => {
    const query = doc === 'solutions' ? '?doc=solutions' : '';
    navigate(`/reader/${course.pdf_id}${query}`, {
      state: {
        title: course.title,
        hasSolutions: Boolean(course.has_solutions),
      },
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <Seo title="My Library" path="/my-courses" noIndex />

      {/* Student Profile Header */}
      <div className="flex flex-col justify-between gap-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_34px_-16px_rgba(5,12,108,0.1)] sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-center gap-4">
          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#BAE6FD] bg-[#050C6C] text-white shadow-sm">
            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-6 w-6" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-extrabold text-[#050C6C]">{user?.name}</h1>
              <Badge tone="blue">{user?.role}</Badge>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
              <Mail className="h-3.5 w-3.5 text-[#0B66D1]" />
              {user?.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 border-t border-slate-100 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Purchased PDFs
            </p>
            <p className="font-display text-2xl font-extrabold text-[#050C6C]">{courses.length}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Wallet Credits
            </p>
            <p className="font-display text-2xl font-extrabold text-[#0B66D1]">
              {formatINR(user?.referral_credits_paise || 0)}
            </p>
          </div>
          <Link to="/">
            <Button variant="secondary" size="sm">
              Browse more
            </Button>
          </Link>
        </div>
      </div>

      {justPurchased && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-950">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>
            Payment confirmed! <strong>{justPurchased}</strong> is now unlocked in your library
            below.
          </span>
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="mt-10 flex items-center justify-between">
        <h2 className="font-display text-2xl font-extrabold text-[#050C6C]">My Library</h2>
        <span className="hidden items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#F0F8FF] px-3.5 py-1 text-xs font-semibold text-[#0B66D1] sm:inline-flex">
          <Lock className="h-3.5 w-3.5" />
          View-only protected online reader &bull; No downloads
        </span>
      </div>

      {loading ? (
        <Loader label="Loading your purchased courses..." />
      ) : courses.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <BookOpen className="h-10 w-10 text-slate-300" />
          <h3 className="mt-3 font-display text-lg font-extrabold text-[#050C6C]">
            Your library is empty
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Once you unlock any notes pack, PYQ workbook, or roadmap, it will appear here inside
            your private reading studio.
          </p>
          <Link to="/" className="mt-6">
            <Button variant="primary">Explore resources</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const saved = readSavedProgress(course.pdf_id);
            const savedSol = course.has_solutions
              ? readSavedProgress(`${course.pdf_id}_solutions`)
              : null;
            const progressPct = saved
              ? Math.min(100, Math.round((saved.page / saved.numPages) * 100))
              : 0;

            return (
              <div
                key={course.enrollment_id}
                className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_6px_24px_-12px_rgba(5,12,108,0.08)] transition-all hover:-translate-y-0.5 hover:border-[#BAE6FD] hover:shadow-[0_14px_34px_-14px_rgba(11,102,209,0.16)]"
              >
                <div className="overflow-hidden border-b border-slate-100 bg-[#F8FAFD] p-2.5 pb-0">
                  <img
                    src={course.thumbnail_url}
                    alt={course.title}
                    className="aspect-[16/10] w-full rounded-2xl object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={course.category === 'ROADMAP' ? 'blue' : 'violet'}>
                        {categoryLabel(course.category)}
                      </Badge>
                      {course.has_solutions && <Badge tone="emerald">2-PDF Pack</Badge>}
                    </div>
                    <span className="text-[11px] text-slate-400">
                      Unlocked {formatDate(course.granted_at)}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-extrabold leading-snug text-[#050C6C]">
                    {course.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600">
                    {course.short_desc}
                  </p>

                  {saved && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="text-[#0B66D1]">
                          Questions: Page {saved.page} / {saved.numPages}
                        </span>
                        <span className="font-mono text-slate-500">{progressPct}%</span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#0099FF]"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {savedSol && (
                    <p className="mt-2 text-[11px] font-medium text-slate-500">
                      Solutions last read:{' '}
                      <strong className="text-[#050C6C]">
                        Page {savedSol.page}/{savedSol.numPages}
                      </strong>
                    </p>
                  )}

                  <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      {course.has_solutions && course.page_count && course.solution_page_count
                        ? `${course.page_count}p Qs + ${course.solution_page_count}p Solutions`
                        : course.page_count
                        ? `${course.page_count} pages`
                        : 'PDF Edition'}
                    </span>
                    <span className="font-bold text-[#050C6C]">
                      Paid {formatINR(course.paid_amount_paise ?? course.price_paise)}
                    </span>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    {course.has_solutions ? (
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleOpenReader(course, 'questions')}
                          className="w-full"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Questions
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleOpenReader(course, 'solutions')}
                          className="w-full"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          Solutions
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleOpenReader(course, 'questions')}
                        className="w-full"
                      >
                        <Eye className="h-4 w-4" />
                        {saved && saved.page > 1
                          ? `Resume at Page ${saved.page}`
                          : 'Read PDF online'}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Student Referral Program Dashboard */}
      <ReferralDashboard />
    </div>
  );
};

export default MyCoursesPage;
