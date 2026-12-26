import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  Lock,
  Map,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import { categoryLabel, formatINR } from '../utils/format';

export const CourseDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState('');

  useEffect(() => {
    let ignore = false;
    const fetchDetail = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await apiClient.get(ENDPOINTS.PDFS.BY_SLUG(slug));
        if (!ignore) {
          setCourse(res.data.data.course);
          setIsEnrolled(Boolean(res.data.data.isEnrolled));
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchDetail();
    return () => {
      ignore = true;
    };
  }, [slug, isAuthenticated]);

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/course/${slug}` } } });
      return;
    }

    setBuying(true);
    setBuyError('');
    try {
      const res = await apiClient.post(ENDPOINTS.ORDERS.CREATE, { pdfId: course.id });
      const { orderId } = res.data.data;
      navigate(`/payment/${orderId}`);
    } catch (err) {
      setBuyError(err.message);
    } finally {
      setBuying(false);
    }
  };

  if (loading) return <Loader fullScreen label="Loading course details..." />;

  if (error || !course) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-2xl font-bold text-ink">Course not found</h1>
        <p className="mt-2 text-sm text-slate-600">{error || 'This PDF may have been archived.'}</p>
        <Link to="/" className="mt-6 inline-block">
          <Button variant="primary">Back to Catalog</Button>
        </Link>
      </div>
    );
  }

  const isRoadmap = course.category === 'ROADMAP';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all notes &amp; roadmaps
      </Link>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Cover & Details */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
            <img
              src={course.thumbnail_url}
              alt={course.title}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge tone={isRoadmap ? 'emerald' : 'amber'}>
                {isRoadmap ? <Map className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />}
                {categoryLabel(course.category)}
              </Badge>
              {course.page_count && (
                <Badge tone="slate">
                  <FileText className="h-3 w-3" />
                  {course.page_count} Pages
                </Badge>
              )}
              <Badge tone="blue">
                <Lock className="h-3 w-3" />
                Private Student PDF
              </Badge>
            </div>

            <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-ink sm:text-4xl">
              {course.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">{course.short_desc}</p>

            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                What&rsquo;s Inside This PDF
              </h2>
              <div className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-700">
                {course.full_desc}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sticky Purchase Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-lift sm:p-7">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  One-time payment
                </p>
                <p className="mt-1 text-4xl font-extrabold text-ink">
                  {formatINR(course.price_paise)}
                </p>
              </div>
              {isEnrolled && <Badge tone="emerald">Owned</Badge>}
            </div>

            {buyError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {buyError}
              </div>
            )}

            <div className="mt-6 space-y-3">
              {isEnrolled ? (
                <Link to="/my-courses" className="block">
                  <Button variant="success" size="lg" className="w-full">
                    <CheckCircle2 className="h-5 w-5" />
                    Open in My Courses
                  </Button>
                </Link>
              ) : (
                <Button
                  variant="primary"
                  size="lg"
                  loading={buying}
                  onClick={handleBuyNow}
                  className="w-full"
                >
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  {buying ? 'Creating order...' : `Buy Now — ${formatINR(course.price_paise)}`}
                </Button>
              )}

              {course.preview_url && (
                <a
                  href={course.preview_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button variant="secondary" size="md" className="w-full">
                    <ExternalLink className="h-4 w-4" />
                    View Free Watermarked Sample
                  </Button>
                </a>
              )}
            </div>

            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>Instant unlock inside your personal My Courses portal</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <span>Served via expiring 5-minute pre-signed private URLs</span>
              </div>
              <div className="flex items-start gap-2.5">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>Printable, high-resolution PDF format</span>
              </div>
            </div>

            {!isAuthenticated && !isEnrolled && (
              <p className="mt-5 rounded-xl bg-amber-50 px-3.5 py-2.5 text-center text-xs text-amber-900">
                You&rsquo;ll be prompted to sign in or create a free student account before checkout.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailPage;
