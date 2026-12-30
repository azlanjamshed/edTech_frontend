import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  FileText,
  Gift,
  Lock,
  Map,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { clearStoredReferralCode, getStoredReferralCode } from '../utils/referral';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import SecurePdfViewer from '../components/SecurePdfViewer';
import { categoryLabel, formatINR } from '../utils/format';

export const CourseDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, refreshUser } = useAuth();

  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [referralCheckout, setReferralCheckout] = useState(null);
  const [useCredits, setUseCredits] = useState(true);
  const [referralInput, setReferralInput] = useState(() => getStoredReferralCode());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);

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
          setReferralCheckout(res.data.data.referralCheckout || null);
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

  const originalPaise = Number(course?.price_paise || 0);
  const walletPaise = Number(referralCheckout?.walletBalancePaise || 0);
  const hasDiscount =
    Boolean(
      referralCheckout?.firstPurchaseDiscountEligible ||
        (referralCheckout?.canEnterReferralCode && referralInput.trim().length >= 3)
    ) &&
    Number(referralCheckout?.discountPercent || 0) > 0 &&
    originalPaise > 100;

  const discountPaise = hasDiscount
    ? Math.min(
        Math.floor((originalPaise * Number(referralCheckout.discountPercent)) / 100),
        originalPaise - 100
      )
    : 0;
  const afterDiscountPaise = Math.max(0, originalPaise - discountPaise);

  let appliedCreditsPaise = 0;
  if (useCredits && walletPaise > 0 && afterDiscountPaise > 0) {
    if (walletPaise >= afterDiscountPaise) {
      appliedCreditsPaise = afterDiscountPaise;
    } else if (afterDiscountPaise - walletPaise >= 100) {
      appliedCreditsPaise = walletPaise;
    } else if (afterDiscountPaise > 100) {
      appliedCreditsPaise = afterDiscountPaise - 100;
    }
  }
  const finalPayablePaise = Math.max(0, afterDiscountPaise - appliedCreditsPaise);

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/course/${slug}` } } });
      return;
    }

    setBuying(true);
    setBuyError('');
    try {
      const payload = {
        pdfId: course.id,
        useCredits: Boolean(useCredits && walletPaise > 0),
      };
      if (referralCheckout?.canEnterReferralCode && referralInput.trim()) {
        payload.referralCode = referralInput.trim();
      }

      const res = await apiClient.post(ENDPOINTS.ORDERS.CREATE, payload);
      const { orderId, instantUnlocked } = res.data.data;

      if (payload.referralCode) {
        clearStoredReferralCode();
      }

      if (instantUnlocked) {
        await refreshUser();
        navigate('/my-courses', {
          state: { justPurchased: course.title },
        });
        return;
      }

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
        <h1 className="font-display text-2xl font-bold text-ink">Course not found</h1>
        <p className="mt-2 text-sm text-ink/70">{error || 'This PDF may have been archived.'}</p>
        <Link to="/" className="mt-6 inline-block">
          <Button variant="primary">Back to Catalog</Button>
        </Link>
      </div>
    );
  }

  const isRoadmap = course.category === 'ROADMAP';
  const buyerCount = Number(course.buyer_count || 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink/75 transition-colors hover:text-cobalt"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all resources
      </Link>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Cover & Details */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white p-2 shadow-card">
            <img
              src={course.thumbnail_url}
              alt={course.title}
              className="aspect-[16/10] w-full rounded-xl object-cover"
            />
          </div>

          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge tone={isRoadmap ? 'blue' : 'violet'}>
                {isRoadmap ? <Map className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />}
                {categoryLabel(course.category)}
              </Badge>
              {course.has_solutions && (
                <Badge tone="lime">
                  <CheckCircle2 className="h-3 w-3 text-mintDeep" />
                  2-PDF Pack: Questions + Solutions
                </Badge>
              )}
              {course.page_count && (
                <Badge tone="slate">
                  <FileText className="h-3 w-3" />
                  {course.has_solutions && course.solution_page_count
                    ? `${course.page_count}p Qs + ${course.solution_page_count}p Solutions`
                    : `${course.page_count} Pages`}
                </Badge>
              )}
              <Badge tone="emerald">
                <Users className="h-3 w-3" />
                {buyerCount} {buyerCount === 1 ? 'Buyer' : 'Buyers'}
              </Badge>
              <Badge tone="blue">
                <Lock className="h-3 w-3" />
                Private Student PDF
              </Badge>
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
              {course.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink/75">{course.short_desc}</p>

            {course.has_solutions && (
              <div className="mt-7 rounded-2xl border border-limeBorder/70 bg-limeSoft/60 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                    Included in This Pack (2 Protected PDFs)
                  </h2>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-mintDeep border border-limeBorder/70">
                    1 Purchase Unlocks Both
                  </span>
                </div>
                <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-xl border border-stone-200 bg-white p-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0EEFB] text-cobalt">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-ink">1. Questions Workbook PDF</p>
                      <p className="mt-0.5 text-[11px] text-ink/65">
                        {course.page_count ? `${course.page_count} pages • ` : ''}Exam-style MCQ &amp; NAT set
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-stone-200 bg-white p-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-limeSoft text-mintDeep">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-ink">2. Complete Solutions PDF</p>
                      <p className="mt-0.5 text-[11px] text-ink/65">
                        {course.solution_page_count ? `${course.solution_page_count} pages • ` : ''}Step-by-step answers &amp; key
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-card">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-cobalt">
                What&rsquo;s Inside This Pack
              </h2>
              <div className="mt-4 whitespace-pre-line text-sm leading-7 text-ink/85">
                {course.full_desc}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sticky Purchase Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6 shadow-card sm:p-7">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink/60">
                  One-time payment
                </p>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <p className="font-display text-4xl font-extrabold text-ink">
                    {formatINR(isAuthenticated && !isEnrolled ? finalPayablePaise : originalPaise)}
                  </p>
                  {isAuthenticated && !isEnrolled && finalPayablePaise < originalPaise && (
                    <span className="text-base font-semibold text-stone-400 line-through">
                      {formatINR(originalPaise)}
                    </span>
                  )}
                </div>
              </div>
              {isEnrolled ? (
                <Badge tone="emerald">Owned</Badge>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-200/80 px-3 py-1 text-xs font-semibold text-ink">
                  <Users className="h-3.5 w-3.5 text-cobalt" />
                  {buyerCount} enrolled
                </span>
              )}
            </div>

            {isAuthenticated && !isEnrolled && referralCheckout && (
              <div className="mt-4 space-y-2.5">
                {referralCheckout.firstPurchaseDiscountEligible && discountPaise > 0 && (
                  <div className="flex items-center justify-between rounded-xl border border-limeBorder/70 bg-limeSoft px-3.5 py-2 text-xs font-semibold text-ink">
                    <span className="flex items-center gap-1.5">
                      <Gift className="h-3.5 w-3.5 text-mintDeep" />
                      Referral discount ({referralCheckout.discountPercent}% off)
                    </span>
                    <strong>-{formatINR(discountPaise)}</strong>
                  </div>
                )}

                {referralCheckout.canEnterReferralCode && (
                  <div className="rounded-xl border border-stone-200 bg-paper p-3">
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-ink/60">
                      Have a friend&rsquo;s referral code? (Optional)
                    </label>
                    <input
                      type="text"
                      value={referralInput}
                      onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
                      placeholder="ENTER CODE"
                      maxLength={24}
                      className="w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 font-mono text-xs uppercase text-ink placeholder:text-stone-400 focus:border-cobalt focus:outline-none"
                    />
                  </div>
                )}

                {walletPaise > 0 && (
                  <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-limeBorder/70 bg-limeSoft px-3.5 py-2.5 text-xs font-semibold text-ink">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={useCredits}
                        onChange={(e) => setUseCredits(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-limeBorder text-cobalt focus:ring-cobalt"
                      />
                      <Wallet className="h-3.5 w-3.5 text-mintDeep" />
                      <span>
                        Use Referral Credits (Balance: <strong>{formatINR(walletPaise)}</strong>)
                      </span>
                    </span>
                    {appliedCreditsPaise > 0 && (
                      <strong className="text-mintDeep">-{formatINR(appliedCreditsPaise)}</strong>
                    )}
                  </label>
                )}
              </div>
            )}

            {buyError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {buyError}
              </div>
            )}

            <div className="mt-6 space-y-3">
              {isEnrolled ? (
                course.has_solutions ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() =>
                        navigate(`/reader/${course.id}`, {
                          state: { title: course.title, hasSolutions: true },
                        })
                      }
                      className="w-full"
                    >
                      <BookOpen className="h-4 w-4" />
                      Read Questions
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() =>
                        navigate(`/reader/${course.id}?doc=solutions`, {
                          state: { title: course.title, hasSolutions: true },
                        })
                      }
                      className="w-full"
                    >
                      <CheckCircle2 className="h-4 w-4 text-mintDeep" />
                      Read Solutions
                    </Button>
                  </div>
                ) : (
                  <Link to="/my-courses" className="block">
                    <Button variant="primary" size="lg" className="w-full">
                      <CheckCircle2 className="h-5 w-5" />
                      Open in My Library
                    </Button>
                  </Link>
                )
              ) : (
                <Button
                  variant="primary"
                  size="lg"
                  loading={buying}
                  onClick={handleBuyNow}
                  className="w-full"
                >
                  <Lock className="h-4 w-4" />
                  {buying
                    ? 'Preparing unlock...'
                    : isAuthenticated && finalPayablePaise === 0
                    ? 'Unlock Now with Wallet Credits'
                    : `Buy Now — ${formatINR(
                        isAuthenticated ? finalPayablePaise : originalPaise
                      )}`}
                </Button>
              )}

              {course.preview_url && (
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setPreviewOpen(true)}
                  className="w-full"
                >
                  <Eye className="h-4 w-4" />
                  Preview Free Sample Pages
                </Button>
              )}
            </div>

            <div className="mt-6 space-y-3 border-t border-stone-200 pt-5 text-sm text-ink/75">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-limeDark" />
                <span>
                  {course.has_solutions
                    ? 'Instant unlock of BOTH Questions & Solutions PDFs in your library'
                    : 'Instant unlock inside your personal My Library portal'}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" />
                <span>Personalized watermark inside our view-only protected reader</span>
              </div>
              <div className="flex items-start gap-2.5">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-skyaccent" />
                <span>Paper, Sepia &amp; Night reading modes with auto-resume progress</span>
              </div>
            </div>

            {!isAuthenticated && !isEnrolled && (
              <p className="mt-5 rounded-xl border border-limeBorder/70 bg-limeSoft px-3.5 py-2.5 text-center text-xs font-medium text-ink">
                You&rsquo;ll be prompted to sign in or create a free student account before checkout.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* View-Only Sample Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-1.5 backdrop-blur-sm sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewOpen(false);
          }}
        >
          <SecurePdfViewer
            isModal
            streamUrl={ENDPOINTS.PDFS.PREVIEW(course.slug)}
            title={`${course.title} — Free Sample`}
            watermarkText="FREE SAMPLE PREVIEW • NOTESFORGE"
            badgeLabel="Free Watermarked Sample • View-Only"
            onClose={() => setPreviewOpen(false)}
          />
        </div>
      )}
    </div>
  );
};

export default CourseDetailPage;
