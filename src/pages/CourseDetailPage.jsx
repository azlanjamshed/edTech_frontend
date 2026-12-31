/* ============================================================================
 * PREVIOUS COURSE DETAIL PAGE CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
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
import Seo from '../components/Seo';
import { categoryLabel, formatINR } from '../utils/format';

const SecurePdfViewer = lazy(() => import('../components/SecurePdfViewer'));

export const CourseDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, refreshUser } = useAuth();

  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [referralCheckout, setReferralCheckout] = useState(null);
  const [useCredits, setUseCredits] = useState(true);
  const [referralInput, setReferralInput] = useState(() => getStoredReferralCode());
  const [validatedReferral, setValidatedReferral] = useState(null);
  const [referralValidating, setReferralValidating] = useState(false);
  const [referralError, setReferralError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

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

  // Strictly validate typed referral code against registered users in DB before applying any discount
  useEffect(() => {
    if (!isAuthenticated || isEnrolled || !referralCheckout?.canEnterReferralCode) {
      setValidatedReferral(null);
      setReferralValidating(false);
      setReferralError('');
      return undefined;
    }

    const clean = referralInput.trim().toUpperCase();
    if (!clean) {
      setValidatedReferral(null);
      setReferralValidating(false);
      setReferralError('');
      return undefined;
    }

    if (clean.length < 3 || !/^[A-Z0-9]{3,24}$/.test(clean)) {
      setValidatedReferral(null);
      setReferralValidating(false);
      setReferralError('Enter a valid registered referral code (letters and numbers only).');
      return undefined;
    }

    if (user?.referral_code && clean === user.referral_code.toUpperCase()) {
      setValidatedReferral(null);
      setReferralValidating(false);
      setReferralError('You cannot use your own referral code.');
      return undefined;
    }

    let ignore = false;
    setReferralValidating(true);
    setReferralError('');
    setValidatedReferral(null);

    const timer = setTimeout(() => {
      apiClient
        .get(ENDPOINTS.REFERRALS.VALIDATE(clean))
        .then((res) => {
          if (!ignore) {
            setValidatedReferral(res.data.data);
            setReferralError('');
          }
        })
        .catch((err) => {
          if (!ignore) {
            setValidatedReferral(null);
            setReferralError(err.message || 'Referral code not found.');
          }
        })
        .finally(() => {
          if (!ignore) setReferralValidating(false);
        });
    }, 300);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [
    referralInput,
    isAuthenticated,
    isEnrolled,
    referralCheckout?.canEnterReferralCode,
    user?.referral_code,
  ]);

  const originalPaise = Number(course?.price_paise || 0);
  const walletPaise = Number(referralCheckout?.walletBalancePaise || 0);
  const hasDiscount =
    Boolean(
      referralCheckout?.firstPurchaseDiscountEligible ||
        (referralCheckout?.canEnterReferralCode && Boolean(validatedReferral?.valid))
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
      const trimmedRef = referralInput.trim().toUpperCase();
      if (referralCheckout?.canEnterReferralCode && trimmedRef) {
        if (referralValidating) {
          setBuyError('Please wait while we verify your referral code.');
          setBuying(false);
          return;
        }
        if (!validatedReferral?.valid) {
          setBuyError(
            referralError ||
              'Invalid referral code. Enter a registered user code or clear the field to continue.'
          );
          setBuying(false);
          return;
        }
      }

      const payload = {
        pdfId: course.id,
        useCredits: Boolean(useCredits && walletPaise > 0),
      };
      if (referralCheckout?.canEnterReferralCode && validatedReferral?.referralCode) {
        payload.referralCode = validatedReferral.referralCode;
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

  const isRoadmap = course?.category === 'ROADMAP';
  const buyerCount = Number(course?.buyer_count || 0);

  const courseFaqs = useMemo(() => {
    if (!course) return [];
    return [
      {
        q: course.has_solutions
          ? 'Are step-by-step solutions included with this pack?'
          : 'What format is this study material delivered in?',
        a: course.has_solutions
          ? `Yes. One purchase unlocks BOTH the ${course.page_count || ''}-page Questions Workbook PDF and the ${course.solution_page_count || ''}-page Complete Solutions PDF inside your NotesForge library, with a 1-click switcher right inside the reader.`
          : 'You get instant access to the full high-resolution PDF inside your personal NotesForge online reader immediately after checkout.',
      },
      {
        q: 'Can I read this clearly on my mobile phone or tablet?',
        a: 'Yes. The NotesForge reader automatically fits pages to your mobile or tablet screen with supersampled high-DPI clarity, double-tap zoom, Paper/Sepia/Night reading modes, and automatic page-progress saving.',
      },
      {
        q: 'Can I preview sample pages before buying?',
        a: 'Yes. Click "Preview Free Sample Pages" on this page to inspect watermarked sample pages right inside the browser before making a purchase.',
      },
      {
        q: 'How soon do I get access after paying via Razorpay?',
        a: 'Access is granted instantly upon Razorpay UPI, Card, or Netbanking confirmation. Open My Library anytime from your account to resume studying.',
      },
    ];
  }, [course]);

  const courseJsonLd = useMemo(() => {
    if (!course) return null;
    const origin =
      (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '') ||
      (typeof window !== 'undefined' ? window.location.origin : 'https://notesforge.dev');
    const url = `${origin}/course/${course.slug}`;
    const priceInr = (Number(course.price_paise || 0) / 100).toFixed(2);

    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: course.title,
        description: course.short_desc,
        image: course.thumbnail_url,
        url,
        brand: { '@type': 'Brand', name: 'NotesForge' },
        offers: {
          '@type': 'Offer',
          url,
          priceCurrency: 'INR',
          price: priceInr,
          availability: 'https://schema.org/InStock',
          seller: { '@type': 'Organization', name: 'NotesForge' },
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: course.title, item: url },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: courseFaqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ];
  }, [course, courseFaqs]);

  if (loading) return <Loader fullScreen label="Loading course details..." />;

  if (error || !course) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <Seo title="Course Not Found" noIndex />
        <h1 className="font-display text-2xl font-bold text-ink">Course not found</h1>
        <p className="mt-2 text-sm text-ink/70">{error || 'This PDF may have been archived.'}</p>
        <Link to="/" className="mt-6 inline-block">
          <Button variant="primary">Back to Catalog</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Seo title={course.title} description={course.short_desc} path={`/course/${course.slug}`} image={course.thumbnail_url} type="product" jsonLd={courseJsonLd} />
      <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink/75 transition-colors hover:text-cobalt">
        <ArrowLeft className="h-4 w-4" /> Back to all resources
      </Link>
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white p-2 shadow-card">
            <img src={course.thumbnail_url} alt={course.title} fetchPriority="high" className="aspect-[16/10] w-full rounded-xl object-cover" />
          </div>
          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge tone={isRoadmap ? 'blue' : 'violet'}>{isRoadmap ? <Map className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />}{categoryLabel(course.category)}</Badge>
              {course.has_solutions && <Badge tone="lime"><CheckCircle2 className="h-3 w-3 text-mintDeep" />2-PDF Pack: Questions + Solutions</Badge>}
              {course.page_count && <Badge tone="slate"><FileText className="h-3 w-3" />{course.has_solutions && course.solution_page_count ? `${course.page_count}p Qs + ${course.solution_page_count}p Solutions` : `${course.page_count} Pages`}</Badge>}
              <Badge tone="emerald"><Users className="h-3 w-3" />{buyerCount} {buyerCount === 1 ? 'Buyer' : 'Buyers'}</Badge>
              <Badge tone="blue"><Lock className="h-3 w-3" />Private Student PDF</Badge>
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">{course.title}</h1>
            <p className="mt-3 text-base leading-relaxed text-ink/75">{course.short_desc}</p>
            {course.has_solutions && (
              <div className="mt-7 rounded-2xl border border-limeBorder/70 bg-limeSoft/60 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">Included in This Pack (2 Protected PDFs)</h2>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-mintDeep border border-limeBorder/70">1 Purchase Unlocks Both</span>
                </div>
                <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-xl border border-stone-200 bg-white p-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0EEFB] text-cobalt"><FileText className="h-4 w-4" /></span>
                    <div><p className="text-xs font-bold text-ink">1. Questions Workbook PDF</p><p className="mt-0.5 text-[11px] text-ink/65">{course.page_count ? `${course.page_count} pages • ` : ''}Exam-style MCQ &amp; NAT set</p></div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-stone-200 bg-white p-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-limeSoft text-mintDeep"><CheckCircle2 className="h-4 w-4" /></span>
                    <div><p className="text-xs font-bold text-ink">2. Complete Solutions PDF</p><p className="mt-0.5 text-[11px] text-ink/65">{course.solution_page_count ? `${course.solution_page_count} pages • ` : ''}Step-by-step answers &amp; key</p></div>
                  </div>
                </div>
              </div>
            )}
            <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-card">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-cobalt">What&rsquo;s Inside This Pack</h2>
              <div className="mt-4 whitespace-pre-line text-sm leading-7 text-ink/85">{course.full_desc}</div>
            </div>
            <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-card">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-cobalt">Frequently Asked Questions</h2>
              <div className="mt-4 divide-y divide-stone-200">
                {courseFaqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.q} className="py-3.5 first:pt-0 last:pb-0">
                      <button type="button" onClick={() => setOpenFaq(isOpen ? -1 : idx)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-ink hover:text-cobalt">
                        <span>{faq.q}</span>
                        <ChevronDown className={`h-4 w-4 shrink-0 text-ink/50 transition-transform ${isOpen ? 'rotate-180 text-cobalt' : ''}`} />
                      </button>
                      {isOpen && <p className="mt-2 text-xs leading-relaxed text-ink/75 sm:text-sm">{faq.a}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6 shadow-card sm:p-7">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink/60">One-time payment</p>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <p className="font-display text-4xl font-extrabold text-ink">{formatINR(isAuthenticated && !isEnrolled ? finalPayablePaise : originalPaise)}</p>
                  {isAuthenticated && !isEnrolled && finalPayablePaise < originalPaise && <span className="text-base font-semibold text-stone-400 line-through">{formatINR(originalPaise)}</span>}
                </div>
              </div>
              {isEnrolled ? <Badge tone="emerald">Owned</Badge> : <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-200/80 px-3 py-1 text-xs font-semibold text-ink"><Users className="h-3.5 w-3.5 text-cobalt" />{buyerCount} enrolled</span>}
            </div>
            {isAuthenticated && !isEnrolled && referralCheckout && (
              <div className="mt-4 space-y-2.5">
                {referralCheckout.firstPurchaseDiscountEligible && discountPaise > 0 && (
                  <div className="flex items-center justify-between rounded-xl border border-limeBorder/70 bg-limeSoft px-3.5 py-2 text-xs font-semibold text-ink">
                    <span className="flex items-center gap-1.5"><Gift className="h-3.5 w-3.5 text-mintDeep" />Referral discount ({referralCheckout.discountPercent}% off)</span>
                    <strong>-{formatINR(discountPaise)}</strong>
                  </div>
                )}
                {referralCheckout.canEnterReferralCode && (
                  <div className="rounded-xl border border-stone-200 bg-paper p-3">
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-ink/60">Have a friend&rsquo;s referral code? (Optional)</label>
                    <input type="text" value={referralInput} onChange={(e) => setReferralInput(e.target.value.toUpperCase())} placeholder="ENTER CODE" maxLength={24} className="w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 font-mono text-xs uppercase text-ink placeholder:text-stone-400 focus:border-cobalt focus:outline-none" />
                  </div>
                )}
                {walletPaise > 0 && (
                  <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-limeBorder/70 bg-limeSoft px-3.5 py-2.5 text-xs font-semibold text-ink">
                    <span className="flex items-center gap-2"><input type="checkbox" checked={useCredits} onChange={(e) => setUseCredits(e.target.checked)} className="h-3.5 w-3.5 rounded border-limeBorder text-cobalt focus:ring-cobalt" /><Wallet className="h-3.5 w-3.5 text-mintDeep" /><span>Use Referral Credits (Balance: <strong>{formatINR(walletPaise)}</strong>)</span></span>
                    {appliedCreditsPaise > 0 && <strong className="text-mintDeep">-{formatINR(appliedCreditsPaise)}</strong>}
                  </label>
                )}
              </div>
            )}
            {buyError && <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">{buyError}</div>}
            <div className="mt-6 space-y-3">
              {isEnrolled ? (course.has_solutions ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <Button variant="primary" size="md" onClick={() => navigate(`/reader/${course.id}`, { state: { title: course.title, hasSolutions: true } })} className="w-full"><BookOpen className="h-4 w-4" />Read Questions</Button>
                  <Button variant="secondary" size="md" onClick={() => navigate(`/reader/${course.id}?doc=solutions`, { state: { title: course.title, hasSolutions: true } })} className="w-full"><CheckCircle2 className="h-4 w-4 text-mintDeep" />Read Solutions</Button>
                </div>
              ) : (
                <Link to="/my-courses" className="block"><Button variant="primary" size="lg" className="w-full"><CheckCircle2 className="h-5 w-5" />Open in My Library</Button></Link>
              )) : (
                <Button variant="primary" size="lg" loading={buying} onClick={handleBuyNow} className="w-full"><Lock className="h-4 w-4" />{buying ? 'Preparing unlock...' : isAuthenticated && finalPayablePaise === 0 ? 'Unlock Now with Wallet Credits' : `Buy Now — ${formatINR(isAuthenticated ? finalPayablePaise : originalPaise)}`}</Button>
              )}
              {course.preview_url && <Button variant="secondary" size="md" onClick={() => setPreviewOpen(true)} className="w-full"><Eye className="h-4 w-4" />Preview Free Sample Pages</Button>}
            </div>
            <div className="mt-6 space-y-3 border-t border-stone-200 pt-5 text-sm text-ink/75">
              <div className="flex items-start gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-limeDark" /><span>{course.has_solutions ? 'Instant unlock of BOTH Questions & Solutions PDFs in your library' : 'Instant unlock inside your personal My Library portal'}</span></div>
              <div className="flex items-start gap-2.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" /><span>Personalized watermark inside our view-only protected reader</span></div>
              <div className="flex items-start gap-2.5"><FileText className="mt-0.5 h-4 w-4 shrink-0 text-skyaccent" /><span>Paper, Sepia &amp; Night reading modes with auto-resume progress</span></div>
            </div>
            {!isAuthenticated && !isEnrolled && <p className="mt-5 rounded-xl border border-limeBorder/70 bg-limeSoft px-3.5 py-2.5 text-center text-xs font-medium text-ink">You&rsquo;ll be prompted to sign in or create a free student account before checkout.</p>}
          </div>
        </div>
      </div>
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-1.5 backdrop-blur-sm sm:p-6" onClick={(e) => { if (e.target === e.currentTarget) setPreviewOpen(false); }}>
          <Suspense fallback={<Loader label="Opening sample preview..." />}>
            <SecurePdfViewer isModal streamUrl={ENDPOINTS.PDFS.PREVIEW(course.slug)} title={`${course.title} — Free Sample`} watermarkText="FREE SAMPLE PREVIEW • NOTESFORGE" badgeLabel="Free Watermarked Sample • View-Only" onClose={() => setPreviewOpen(false)} />
          </Suspense>
        </div>
      )}
    </div>
  );
};

export default CourseDetailPage;
 * ============================================================================ */

import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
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
import Seo from '../components/Seo';
import { categoryLabel, formatINR } from '../utils/format';

const SecurePdfViewer = lazy(() => import('../components/SecurePdfViewer'));

export const CourseDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, refreshUser } = useAuth();

  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [referralCheckout, setReferralCheckout] = useState(null);
  const [useCredits, setUseCredits] = useState(true);
  const [referralInput, setReferralInput] = useState(() => getStoredReferralCode());
  const [validatedReferral, setValidatedReferral] = useState(null);
  const [referralValidating, setReferralValidating] = useState(false);
  const [referralError, setReferralError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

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

  // Strictly validate typed referral code against registered users in DB before applying any discount
  useEffect(() => {
    if (!isAuthenticated || isEnrolled || !referralCheckout?.canEnterReferralCode) {
      setValidatedReferral(null);
      setReferralValidating(false);
      setReferralError('');
      return undefined;
    }

    const clean = referralInput.trim().toUpperCase();
    if (!clean) {
      setValidatedReferral(null);
      setReferralValidating(false);
      setReferralError('');
      return undefined;
    }

    if (clean.length < 3 || !/^[A-Z0-9]{3,24}$/.test(clean)) {
      setValidatedReferral(null);
      setReferralValidating(false);
      setReferralError('Enter a valid registered referral code (letters and numbers only).');
      return undefined;
    }

    if (user?.referral_code && clean === user.referral_code.toUpperCase()) {
      setValidatedReferral(null);
      setReferralValidating(false);
      setReferralError('You cannot use your own referral code.');
      return undefined;
    }

    let ignore = false;
    setReferralValidating(true);
    setReferralError('');
    setValidatedReferral(null);

    const timer = setTimeout(() => {
      apiClient
        .get(ENDPOINTS.REFERRALS.VALIDATE(clean))
        .then((res) => {
          if (!ignore) {
            setValidatedReferral(res.data.data);
            setReferralError('');
          }
        })
        .catch((err) => {
          if (!ignore) {
            setValidatedReferral(null);
            setReferralError(err.message || 'Referral code not found.');
          }
        })
        .finally(() => {
          if (!ignore) setReferralValidating(false);
        });
    }, 300);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [
    referralInput,
    isAuthenticated,
    isEnrolled,
    referralCheckout?.canEnterReferralCode,
    user?.referral_code,
  ]);

  const originalPaise = Number(course?.price_paise || 0);
  const walletPaise = Number(referralCheckout?.walletBalancePaise || 0);
  const hasDiscount =
    Boolean(
      referralCheckout?.firstPurchaseDiscountEligible ||
        (referralCheckout?.canEnterReferralCode && Boolean(validatedReferral?.valid))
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
      const trimmedRef = referralInput.trim().toUpperCase();
      if (referralCheckout?.canEnterReferralCode && trimmedRef) {
        if (referralValidating) {
          setBuyError('Please wait while we verify your referral code.');
          setBuying(false);
          return;
        }
        if (!validatedReferral?.valid) {
          setBuyError(
            referralError ||
              'Invalid referral code. Enter a registered user code or clear the field to continue.'
          );
          setBuying(false);
          return;
        }
      }

      const payload = {
        pdfId: course.id,
        useCredits: Boolean(useCredits && walletPaise > 0),
      };
      if (referralCheckout?.canEnterReferralCode && validatedReferral?.referralCode) {
        payload.referralCode = validatedReferral.referralCode;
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

  const isRoadmap = course?.category === 'ROADMAP';
  const buyerCount = Number(course?.buyer_count || 0);

  const courseFaqs = useMemo(() => {
    if (!course) return [];
    return [
      {
        q: course.has_solutions
          ? 'Are step-by-step solutions included with this pack?'
          : 'What format is this study material delivered in?',
        a: course.has_solutions
          ? `Yes. One purchase unlocks BOTH the ${course.page_count || ''}-page Questions Workbook PDF and the ${course.solution_page_count || ''}-page Complete Solutions PDF inside your NotesForge library, with a 1-click switcher right inside the reader.`
          : 'You get instant access to the full high-resolution PDF inside your personal NotesForge online reader immediately after checkout.',
      },
      {
        q: 'Can I read this clearly on my mobile phone or tablet?',
        a: 'Yes. The NotesForge reader automatically fits pages to your mobile or tablet screen with supersampled high-DPI clarity, double-tap zoom, Paper/Sepia/Night reading modes, and automatic page-progress saving.',
      },
      {
        q: 'Can I preview sample pages before buying?',
        a: 'Yes. Click "Preview Free Sample Pages" on this page to inspect watermarked sample pages right inside the browser before making a purchase.',
      },
      {
        q: 'How soon do I get access after paying via Razorpay?',
        a: 'Access is granted instantly upon Razorpay UPI, Card, or Netbanking confirmation. Open My Library anytime from your account to resume studying.',
      },
    ];
  }, [course]);

  const courseJsonLd = useMemo(() => {
    if (!course) return null;
    const origin =
      (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '') ||
      (typeof window !== 'undefined' ? window.location.origin : 'https://notesforge.dev');
    const url = `${origin}/course/${course.slug}`;
    const priceInr = (Number(course.price_paise || 0) / 100).toFixed(2);

    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: course.title,
        description: course.short_desc,
        image: course.thumbnail_url,
        url,
        brand: {
          '@type': 'Brand',
          name: 'NotesForge',
        },
        offers: {
          '@type': 'Offer',
          url,
          priceCurrency: 'INR',
          price: priceInr,
          availability: 'https://schema.org/InStock',
          seller: {
            '@type': 'Organization',
            name: 'NotesForge',
          },
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${origin}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: course.title,
            item: url,
          },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: courseFaqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ];
  }, [course, courseFaqs]);

  if (loading) return <Loader fullScreen label="Loading course details..." />;

  if (error || !course) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <Seo title="Course Not Found" noIndex />
        <h1 className="font-display text-2xl font-extrabold text-[#050C6C]">Course not found</h1>
        <p className="mt-2 text-sm text-slate-600">{error || 'This PDF may have been archived.'}</p>
        <Link to="/" className="mt-6 inline-block">
          <Button variant="primary">Back to Catalog</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <Seo
        title={course.title}
        description={course.short_desc}
        path={`/course/${course.slug}`}
        image={course.thumbnail_url}
        type="product"
        jsonLd={courseJsonLd}
      />
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 transition-colors hover:text-[#0B66D1]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all resources
      </Link>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Cover & Details */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-2.5 shadow-[0_10px_34px_-16px_rgba(5,12,108,0.1)]">
            <img
              src={course.thumbnail_url}
              alt={course.title}
              fetchPriority="high"
              className="aspect-[16/10] w-full rounded-2xl object-cover"
            />
          </div>

          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={isRoadmap ? 'emerald' : 'blue'}>
                {isRoadmap ? <Map className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />}
                {categoryLabel(course.category)}
              </Badge>
              {course.has_solutions && (
                <Badge tone="emerald">
                  <CheckCircle2 className="h-3 w-3" />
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
              <Badge tone="violet">
                <Users className="h-3 w-3" />
                {buyerCount} {buyerCount === 1 ? 'Buyer' : 'Buyers'}
              </Badge>
              <Badge tone="blue">
                <Lock className="h-3 w-3" />
                Private Student PDF
              </Badge>
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-[#050C6C] sm:text-4xl">
              {course.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">{course.short_desc}</p>

            {course.has_solutions && (
              <div className="mt-7 rounded-3xl border border-[#BAE6FD] bg-[#F0F8FF]/80 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0B66D1]">
                    Included in This Pack (2 Protected PDFs)
                  </h2>
                  <span className="rounded-full border border-emerald-200 bg-white px-3 py-0.5 text-[11px] font-bold text-emerald-700">
                    1 Purchase Unlocks Both
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EBF5FF] text-[#0B66D1]">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#050C6C]">1. Questions Workbook PDF</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {course.page_count ? `${course.page_count} pages • ` : ''}Exam-style MCQ &amp; NAT set
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#050C6C]">2. Complete Solutions PDF</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {course.solution_page_count ? `${course.solution_page_count} pages • ` : ''}Step-by-step answers &amp; key
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_-12px_rgba(5,12,108,0.08)] sm:p-7">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0B66D1]">
                What&rsquo;s Inside This Pack
              </h2>
              <div className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-700">
                {course.full_desc}
              </div>
            </div>

            {/* Frequently Asked Questions */}
            <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_-12px_rgba(5,12,108,0.08)] sm:p-7">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0B66D1]">
                Frequently Asked Questions
              </h2>
              <div className="mt-4 divide-y divide-slate-100">
                {courseFaqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.q} className="py-3.5 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 text-left text-sm font-bold text-[#050C6C] hover:text-[#0B66D1]"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                            isOpen ? 'rotate-180 text-[#0B66D1]' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sticky Purchase Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_14px_40px_-18px_rgba(5,12,108,0.14)] sm:p-7">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  One-time payment
                </p>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <p className="font-display text-4xl font-extrabold text-[#050C6C]">
                    {formatINR(isAuthenticated && !isEnrolled ? finalPayablePaise : originalPaise)}
                  </p>
                  {isAuthenticated && !isEnrolled && finalPayablePaise < originalPaise && (
                    <span className="text-base font-semibold text-slate-400 line-through">
                      {formatINR(originalPaise)}
                    </span>
                  )}
                </div>
              </div>
              {isEnrolled ? (
                <Badge tone="emerald">Owned</Badge>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#F8FAFD] px-3 py-1 text-xs font-bold text-[#050C6C]">
                  <Users className="h-3.5 w-3.5 text-[#0B66D1]" />
                  {buyerCount} enrolled
                </span>
              )}
            </div>

            {isAuthenticated && !isEnrolled && referralCheckout && (
              <div className="mt-4 space-y-2.5">
                {(referralCheckout.firstPurchaseDiscountEligible || validatedReferral?.valid) &&
                  discountPaise > 0 && (
                    <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                      <span className="flex items-center gap-1.5">
                        <Gift className="h-3.5 w-3.5" />
                        {validatedReferral?.referrerName
                          ? `Referral from ${validatedReferral.referrerName} (${referralCheckout.discountPercent}% off)`
                          : `Referral discount (${referralCheckout.discountPercent}% off)`}
                      </span>
                      <strong>-{formatINR(discountPaise)}</strong>
                    </div>
                  )}

                {referralCheckout.canEnterReferralCode && (
                  <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFD] p-3.5">
                    <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Have a friend&rsquo;s referral code? (Optional)
                    </label>
                    <input
                      type="text"
                      value={referralInput}
                      onChange={(e) => {
                        setBuyError('');
                        setReferralInput(e.target.value.toUpperCase());
                      }}
                      placeholder="ENTER CODE"
                      maxLength={24}
                      className={`w-full rounded-full border bg-white px-4 py-2 font-mono text-xs uppercase text-[#050C6C] placeholder:text-slate-400 focus:outline-none ${
                        referralError
                          ? 'border-rose-300 focus:border-rose-500'
                          : validatedReferral?.valid
                          ? 'border-emerald-300 focus:border-emerald-500'
                          : 'border-slate-200 focus:border-[#0099FF]'
                      }`}
                    />
                    {referralValidating && (
                      <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                        Checking referral code...
                      </p>
                    )}
                    {!referralValidating && validatedReferral?.valid && (
                      <p className="mt-1.5 text-[11px] font-bold text-emerald-700">
                        Verified code from {validatedReferral.referrerName} &mdash;{' '}
                        {validatedReferral.discountPercent}% off applied!
                      </p>
                    )}
                    {!referralValidating && referralError && (
                      <p className="mt-1.5 text-[11px] font-bold text-rose-600">
                        {referralError}
                      </p>
                    )}
                  </div>
                )}

                {walletPaise > 0 && (
                  <label className="flex cursor-pointer items-center justify-between gap-2 rounded-2xl border border-[#BAE6FD] bg-[#F0F8FF] px-4 py-2.5 text-xs font-bold text-[#050C6C]">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={useCredits}
                        onChange={(e) => setUseCredits(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-[#BAE6FD] text-[#0B66D1] focus:ring-[#0099FF]"
                      />
                      <Wallet className="h-3.5 w-3.5 text-[#0B66D1]" />
                      <span>
                        Use Wallet Credits (<strong>{formatINR(walletPaise)}</strong>)
                      </span>
                    </span>
                    {appliedCreditsPaise > 0 && (
                      <strong className="text-emerald-700">-{formatINR(appliedCreditsPaise)}</strong>
                    )}
                  </label>
                )}
              </div>
            )}

            {buyError && (
              <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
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
                      Questions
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
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Solutions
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
                    ? 'Unlock now with credits'
                    : `Buy now — ${formatINR(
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
                  Preview free sample pages
                </Button>
              )}
            </div>

            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  {course.has_solutions
                    ? 'Instant unlock of BOTH Questions & Solutions PDFs in your library'
                    : 'Instant unlock inside your personal My Library portal'}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B66D1]" />
                <span>Personalized watermark inside our view-only protected reader</span>
              </div>
              <div className="flex items-start gap-2.5">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                <span>Paper, Sepia &amp; Night reading modes with auto-resume progress</span>
              </div>
            </div>

            {!isAuthenticated && !isEnrolled && (
              <p className="mt-5 rounded-2xl border border-[#BAE6FD] bg-[#F0F8FF] px-4 py-3 text-center text-xs font-semibold text-[#050C6C]">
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
          <Suspense fallback={<Loader label="Opening sample preview..." />}>
            <SecurePdfViewer
              isModal
              streamUrl={ENDPOINTS.PDFS.PREVIEW(course.slug)}
              title={`${course.title} — Free Sample`}
              watermarkText="FREE SAMPLE PREVIEW • NOTESFORGE"
              badgeLabel="Free Watermarked Sample • View-Only"
              onClose={() => setPreviewOpen(false)}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
};

export default CourseDetailPage;
