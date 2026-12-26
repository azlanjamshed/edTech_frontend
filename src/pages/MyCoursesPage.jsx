import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import { categoryLabel, formatDate, formatINR } from '../utils/format';

export const MyCoursesPage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const justPurchased = location.state?.justPurchased;

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeDownloadId, setActiveDownloadId] = useState(null);
  const [linkNotice, setLinkNotice] = useState(null);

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

  const handleOpenPdf = async (course, forceDownload = false) => {
    setActiveDownloadId(course.pdf_id);
    setLinkNotice(null);
    setError('');
    try {
      const res = await apiClient.get(ENDPOINTS.STUDENT.DOWNLOAD(course.pdf_id));
      const { url, expiresInSeconds, title } = res.data.data;
      const targetUrl = forceDownload && url.includes('/downloads/file?') ? `${url}&dl=1` : url;
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      setLinkNotice({
        title,
        minutes: Math.round((expiresInSeconds || 300) / 60),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setActiveDownloadId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Student Profile Header */}
      <div className="flex flex-col justify-between gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:flex-row sm:items-center sm:p-7">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-ink text-amber-300">
            <User className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl font-bold text-ink">{user?.name}</h1>
              <Badge tone="blue">{user?.role}</Badge>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
              <Mail className="h-3.5 w-3.5" />
              {user?.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 border-t border-slate-100 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Purchased PDFs
            </p>
            <p className="text-2xl font-extrabold text-ink">{courses.length}</p>
          </div>
          <Link to="/">
            <Button variant="secondary" size="sm">
              Browse More
            </Button>
          </Link>
        </div>
      </div>

      {justPurchased && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-900">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>
            Payment confirmed! <strong>{justPurchased}</strong> is now unlocked in your library
            below.
          </span>
        </div>
      )}

      {linkNotice && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-5 py-3.5 text-sm text-blue-900">
          <Clock className="h-4 w-4 shrink-0 text-blue-600" />
          <span>
            Opened a secure link for <strong>{linkNotice.title}</strong>. This signed URL expires
            automatically in <strong>{linkNotice.minutes} minutes</strong>.
          </span>
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-serif text-2xl font-bold text-ink">My Library</h2>
        <span className="hidden items-center gap-1.5 text-xs font-medium text-slate-500 sm:inline-flex">
          <Lock className="h-3.5 w-3.5 text-emerald-600" />
          5-minute signed private links on every click
        </span>
      </div>

      {loading ? (
        <Loader label="Loading your purchased courses..." />
      ) : courses.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <BookOpen className="h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-lg font-bold text-ink">Your library is empty</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Once you purchase any handwritten notes pack or roadmap, it will appear here with
            instant secure PDF access.
          </p>
          <Link to="/" className="mt-6">
            <Button variant="primary">Explore Notes &amp; Roadmaps</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <div
              key={course.enrollment_id}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card"
            >
              <img
                src={course.thumbnail_url}
                alt={course.title}
                className="aspect-[16/10] w-full border-b border-slate-100 object-cover"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={course.category === 'ROADMAP' ? 'emerald' : 'amber'}>
                    {categoryLabel(course.category)}
                  </Badge>
                  <span className="text-[11px] text-slate-400">
                    Unlocked {formatDate(course.granted_at)}
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-ink">
                  {course.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600">
                  {course.short_desc}
                </p>

                <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{course.page_count ? `${course.page_count} pages` : 'PDF Edition'}</span>
                  <span className="font-semibold text-ink">
                    Paid {formatINR(course.paid_amount_paise ?? course.price_paise)}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                  <Button
                    variant="primary"
                    size="sm"
                    loading={activeDownloadId === course.pdf_id}
                    onClick={() => handleOpenPdf(course, false)}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open PDF
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={activeDownloadId === course.pdf_id}
                    onClick={() => handleOpenPdf(course, true)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCoursesPage;
