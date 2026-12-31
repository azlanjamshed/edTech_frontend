/* ============================================================================
 * PREVIOUS HOME PAGE CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, CreditCard, Gift, Lock } from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import HeroSection from '../components/HeroSection';
import PdfListSection from '../components/PdfListSection';
import InteractivePyqTeaser from '../components/InteractivePyqTeaser';
import Seo from '../components/Seo';

const HOW_STEPS = [
  {
    step: '01',
    title: 'Preview Before You Buy',
    desc: 'Read free watermarked sample pages right in the browser and try live practice questions first.',
    icon: BookOpen,
  },
  {
    step: '02',
    title: 'Quick Checkout or Credits',
    desc: 'Pay securely via Razorpay UPI/Cards or apply your Referral Wallet Credits for instant access.',
    icon: CreditCard,
  },
  {
    step: '03',
    title: 'Distraction-Free Reader',
    desc: 'Study in Paper, Warm Sepia, or Night mode with automatic page-progress saving.',
    icon: Lock,
  },
  {
    step: '04',
    title: 'Refer & Earn ₹30 Credits',
    desc: 'Share your invite link with classmates—they save 15% and you earn ₹30 per buyer.',
    icon: Gift,
  },
];

export const HomePage = () => {
  const [courses, setCourses] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalBuyers, setTotalBuyers] = useState(0);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (activeCategory !== 'ALL') params.category = activeCategory;
        if (searchTerm.trim()) params.search = searchTerm.trim();

        const res = await apiClient.get(ENDPOINTS.PDFS.LIST, { params });
        if (!ignore) {
          const items = res.data.data.items || [];
          setCourses(items);
          if (activeCategory === 'ALL' && !searchTerm.trim()) {
            setTotalCount(items.length);
            setTotalBuyers(
              items.reduce((sum, item) => sum + Number(item.buyer_count || 0), 0)
            );
          }
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 150);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [activeCategory, searchTerm]);

  const flagshipSlug = courses[0]?.slug || '';

  const homeJsonLd = useMemo(() => {
    const origin =
      (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '') ||
      (typeof window !== 'undefined' ? window.location.origin : 'https://notesforge.dev');

    const schemas = [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'NotesForge',
        url: origin,
        logo: `${origin}/favicon.svg`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'NotesForge',
        url: origin,
        description:
          'Curated engineering study notes, solved PYQ packs, and career roadmaps inside a focused online reading studio.',
      },
    ];

    if (courses.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'NotesForge Study Resources',
        itemListElement: courses.map((course, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${origin}/course/${course.slug}`,
          name: course.title,
        })),
      });
    }

    return schemas;
  }, [courses]);

  return (
    <div>
      <Seo
        title="NotesForge — Study Notes, Solved PYQs & Tech Career Roadmaps"
        description="Master engineering exams, coding interviews, and CS core subjects with NotesForge. High-yield study notes, solved PYQ packs with step-by-step solutions, and structured career roadmaps."
        path="/"
        jsonLd={homeJsonLd}
      />
      <HeroSection courseCount={totalCount || courses.length} totalBuyers={totalBuyers} />

      {/ Main Resources Catalog /}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-14">
        <PdfListSection
          courses={courses}
          loading={loading}
          error={error}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />
      </section>

      {/ Live Interactive Practice Sandbox + Study Tracks /}
      <InteractivePyqTeaser flagshipSlug={flagshipSlug} />

      {/ How It Works /}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cobalt">
              How It Works
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Simple from preview to daily study
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-ink/65 sm:text-right">
            Every study pack unlocks immediately in your personal library with progress tracking and
            eye-friendly reading modes.
          </p>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_STEPS.map(({ step, title, desc, icon: Icon }) => (
            <div
              key={step}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-card transition-all hover:border-stone-300 hover:shadow-soft"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-limeBorder/60 bg-limeSoft text-mintDeep">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="font-mono text-xs font-semibold text-ink/40">{step}</span>
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-ink">{title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink/70">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
 * ============================================================================ */

import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, CreditCard, Gift, Lock } from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import HeroSection from '../components/HeroSection';
import PdfListSection from '../components/PdfListSection';
import InteractivePyqTeaser from '../components/InteractivePyqTeaser';
import Seo from '../components/Seo';

const HOW_STEPS = [
  {
    step: '01',
    title: 'Preview Before You Buy',
    desc: 'Read free watermarked sample pages right in the browser and try live practice questions first.',
    icon: BookOpen,
    accent: 'bg-[#EBF4FF] text-[#0B66D1]',
  },
  {
    step: '02',
    title: 'Quick Checkout or Credits',
    desc: 'Pay securely via Razorpay UPI/Cards or apply your Referral Wallet Credits for instant access.',
    icon: CreditCard,
    accent: 'bg-[#EEF2FF] text-[#4F46E5]',
  },
  {
    step: '03',
    title: 'Distraction-Free Reader',
    desc: 'Study in Paper, Warm Sepia, or Night mode with automatic page-progress saving.',
    icon: Lock,
    accent: 'bg-[#E8F8F2] text-[#059669]',
  },
  {
    step: '04',
    title: 'Refer & Earn ₹30 Credits',
    desc: 'Share your invite link with classmates—they save 15% and you earn ₹30 per buyer.',
    icon: Gift,
    accent: 'bg-[#FEF3C7] text-[#D97706]',
  },
];

export const HomePage = () => {
  const [courses, setCourses] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalBuyers, setTotalBuyers] = useState(0);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (activeCategory !== 'ALL') params.category = activeCategory;
        if (searchTerm.trim()) params.search = searchTerm.trim();

        const res = await apiClient.get(ENDPOINTS.PDFS.LIST, { params });
        if (!ignore) {
          const items = res.data.data.items || [];
          setCourses(items);
          if (activeCategory === 'ALL' && !searchTerm.trim()) {
            setTotalCount(items.length);
            setTotalBuyers(
              items.reduce((sum, item) => sum + Number(item.buyer_count || 0), 0)
            );
          }
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 150);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [activeCategory, searchTerm]);

  const flagshipSlug = courses[0]?.slug || '';

  const homeJsonLd = useMemo(() => {
    const origin =
      (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '') ||
      (typeof window !== 'undefined' ? window.location.origin : 'https://notesforge.dev');

    const schemas = [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'NotesForge',
        url: origin,
        logo: `${origin}/favicon.svg`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'NotesForge',
        url: origin,
        description:
          'Curated engineering study notes, solved PYQ packs, and career roadmaps inside a focused online reading studio.',
      },
    ];

    if (courses.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'NotesForge Study Resources',
        itemListElement: courses.map((course, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${origin}/course/${course.slug}`,
          name: course.title,
        })),
      });
    }

    return schemas;
  }, [courses]);

  return (
    <div className="bg-[#F8FAFD]">
      <Seo
        title="NotesForge — Study Notes, Solved PYQs & Tech Career Roadmaps"
        description="Master engineering exams, coding interviews, and CS core subjects with NotesForge. High-yield study notes, solved PYQ packs with step-by-step solutions, and structured career roadmaps."
        path="/"
        jsonLd={homeJsonLd}
      />

      {/* Redesigned Orbital Hero */}
      <HeroSection courseCount={totalCount || courses.length} totalBuyers={totalBuyers} />

      {/* Main Resources Catalog */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
        <PdfListSection
          courses={courses}
          loading={loading}
          error={error}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />
      </section>

      {/* Live Interactive Practice Sandbox + Study Tracks */}
      <InteractivePyqTeaser flagshipSlug={flagshipSlug} />

      {/* How It Works — Clean Orbital Card Band */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 pb-20 pt-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#BAE6FD] bg-[#F0F8FF] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0B66D1]">
            How It Works
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#050C6C] sm:text-4xl">
            From preview to daily study, effortlessly
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Every study pack unlocks immediately in your personal library with progress tracking and
            eye-friendly reading modes.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_STEPS.map(({ step, title, desc, icon: Icon, accent }) => (
            <div
              key={step}
              className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_-12px_rgba(5,12,108,0.08)] transition-all duration-200 hover:-translate-y-1 hover:border-[#BAE6FD] hover:shadow-[0_14px_32px_-12px_rgba(11,102,209,0.16)]"
            >
              <div className="flex items-center justify-between">
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${accent}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs font-bold text-slate-300 transition-colors group-hover:text-[#0099FF]">
                  {step}
                </span>
              </div>
              <h3 className="mt-5 font-display text-base font-bold text-[#050C6C]">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
