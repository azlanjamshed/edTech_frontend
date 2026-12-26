import React from 'react';
import { ArrowDownRight, FileText, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import Button from './common/Button';

export const HeroSection = ({ courseCount = 0 }) => {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 notebook-grid">
      <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-amber-200/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-blue-100/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-900">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            Revision-ready handwritten PDFs &amp; step-by-step roadmaps
          </div>

          <h1 className="font-serif text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-[56px]">
            Stop drowning in messy tabs. Learn with{' '}
            <span className="marker-underline">crisp notes</span> that stick.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Curated handwritten notes and week-by-week career roadmaps crafted for fast revision.
            Buy once, unlock instantly inside your private <strong>My Courses</strong> portal with
            secure 5-minute signed PDF links.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a href="#catalog">
              <Button variant="primary" size="lg">
                Explore {courseCount > 0 ? `${courseCount} ` : ''}Notes &amp; Roadmaps
                <ArrowDownRight className="h-4 w-4" />
              </Button>
            </a>
            <a href="#how-it-works">
              <Button variant="secondary" size="lg">
                How Access Works
              </Button>
            </a>
          </div>

          <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-200/80 pt-6">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <FileText className="h-3.5 w-3.5 text-amber-600" />
                Format
              </div>
              <p className="mt-1 text-sm font-bold text-ink">High-Res PDF</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Lock className="h-3.5 w-3.5 text-blue-600" />
                Security
              </div>
              <p className="mt-1 text-sm font-bold text-ink">Student-Only</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Access
              </div>
              <p className="mt-1 text-sm font-bold text-ink">Lifetime Portal</p>
            </div>
          </div>
        </div>

        {/* Visual preview stack */}
        <div className="relative hidden lg:col-span-5 lg:block">
          <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute -right-4 top-6 h-full w-full rotate-3 rounded-3xl border border-slate-200 bg-amber-100/70" />
            <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-lift">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                  Sample Sheet
                </span>
                <span className="font-mono text-xs text-slate-400">Page 14 / 112</span>
              </div>
              <h3 className="mt-4 font-serif text-xl font-bold text-ink">
                Sliding Window Pattern
              </h3>
              <div className="mt-4 space-y-2.5 rounded-2xl border border-slate-100 bg-paper p-4 font-mono text-xs text-slate-700">
                <p className="font-semibold text-amber-800">// 1. Expand right pointer</p>
                <p>windowSum += nums[right];</p>
                <p className="pt-1 font-semibold text-amber-800">// 2. Shrink while invalid</p>
                <p>while (windowSum &gt; k) &#123;</p>
                <p className="pl-4">windowSum -= nums[left++];</p>
                <p>&#125;</p>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                <span>Time Complexity: O(N)</span>
                <span>Space: O(1)</span>
              </div>
              <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Protected via 5-minute pre-signed private URLs
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
