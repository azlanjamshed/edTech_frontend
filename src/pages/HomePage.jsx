import React, { useEffect, useState } from 'react';
import { BookOpen, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import HeroSection from '../components/HeroSection';
import PdfListSection from '../components/PdfListSection';

const HOW_STEPS = [
  {
    step: '01',
    title: 'Pick Your Notes or Roadmap',
    desc: 'Preview the cover, page count, syllabus breakdown, and watermarked sample PDF before buying.',
    icon: BookOpen,
  },
  {
    step: '02',
    title: 'Quick Secure Checkout',
    desc: 'Complete payment in seconds via Razorpay (UPI, Cards, Netbanking & Wallets).',
    icon: CreditCard,
  },
  {
    step: '03',
    title: 'Unlock in My Courses',
    desc: 'Ownership is recorded in PostgreSQL enrollments. Every click generates a private 5-minute signed PDF URL.',
    icon: Lock,
  },
];

export const HomePage = () => {
  const [courses, setCourses] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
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

  return (
    <div>
      <HeroSection courseCount={totalCount || courses.length} />

      <PdfListSection
        courses={courses}
        loading={loading}
        error={error}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      {/* How Access Works */}
      <section id="how-it-works" className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
              Built for Security &amp; Focus
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-bold text-ink">
              Student-Only Private Access
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {HOW_STEPS.map(({ step, title, desc, icon: Icon }) => (
              <div
                key={step}
                className="rounded-2xl border border-slate-200 bg-paper p-6 transition-shadow hover:shadow-card"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-amber-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-400">{step}</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-6 py-5 sm:flex-row">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-6 w-6 shrink-0 text-emerald-700" />
              <p className="text-sm font-medium text-emerald-950">
                <strong>Zero public links:</strong> Full PDFs live in private storage and expire
                automatically 5 minutes after generation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
