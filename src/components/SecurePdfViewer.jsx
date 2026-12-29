import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Lock,
  Maximize2,
  Minimize2,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import apiClient from '../api/apiClient';
import Loader from './common/Loader';
import Button from './common/Button';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

const progressKey = (id) => `notesforge_reader_progress_${id}`;

export const readSavedProgress = (id) => {
  if (!id) return null;
  try {
    const raw = localStorage.getItem(progressKey(id));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Number.isFinite(parsed.page) && Number.isFinite(parsed.numPages)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

const saveProgress = (id, page, numPages) => {
  if (!id || !page || !numPages) return;
  try {
    localStorage.setItem(
      progressKey(id),
      JSON.stringify({ page, numPages, updatedAt: Date.now() })
    );
  } catch {
    // Ignore storage errors
  }
};

const THEMES = [
  { key: 'default', label: 'Paper', icon: Sun, canvasClass: '' },
  { key: 'sepia', label: 'Sepia', icon: Coffee, canvasClass: 'reader-canvas-sepia' },
  { key: 'night', label: 'Night', icon: Moon, canvasClass: 'reader-canvas-night' },
];

const PdfPageCanvas = ({
  pdfDoc,
  pageNumber,
  scale,
  watermarkText,
  canvasFilterClass,
  onVisible,
}) => {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);
  const [shouldRender, setShouldRender] = useState(pageNumber <= 3);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return undefined;

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldRender(true);
        }
      },
      { rootMargin: '700px 0px' }
    );
    loadObserver.observe(el);

    const activeObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onVisible?.(pageNumber);
        }
      },
      { threshold: 0.45 }
    );
    activeObserver.observe(el);

    return () => {
      loadObserver.disconnect();
      activeObserver.disconnect();
    };
  }, [pageNumber, onVisible]);

  useEffect(() => {
    if (!shouldRender || !pdfDoc || !canvasRef.current) return undefined;

    let cancelled = false;

    const renderPage = async () => {
      try {
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
        }
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d', { alpha: false });
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const renderParams = {
          canvas,
          canvasContext: ctx,
          viewport,
          ...(dpr !== 1 ? { transform: [dpr, 0, 0, dpr, 0, 0] } : {}),
        };

        const task = page.render(renderParams);
        renderTaskRef.current = task;
        await task.promise;
        if (!cancelled) setRendered(true);
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error(`Failed rendering page ${pageNumber}:`, err);
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // Ignore cancellation errors
        }
      }
    };
  }, [pdfDoc, pageNumber, scale, shouldRender]);

  return (
    <div
      ref={wrapperRef}
      id={`secure-pdf-page-${pageNumber}`}
      onContextMenu={(e) => e.preventDefault()}
      className="relative mx-auto flex flex-col items-center select-none"
    >
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl">
        <canvas
          ref={canvasRef}
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          className={`pointer-events-none block transition-[filter] duration-200 ${canvasFilterClass}`}
        />

        {!rendered && (
          <div className="flex h-[760px] w-[595px] max-w-[92vw] items-center justify-center bg-stone-100 text-xs font-medium text-stone-400">
            Rendering page {pageNumber}...
          </div>
        )}

        {/* Protective anti-copy translucent overlay */}
        <div
          onContextMenu={(e) => e.preventDefault()}
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
        >
          {watermarkText && (
            <span className="-rotate-[30deg] whitespace-nowrap font-mono text-sm font-bold tracking-widest text-slate-900/[0.06] sm:text-lg">
              {watermarkText}
            </span>
          )}
        </div>
      </div>

      <span className="mt-2 font-mono text-[11px] font-medium text-stone-400">
        Page {pageNumber}
      </span>
    </div>
  );
};

export const SecurePdfViewer = ({
  streamUrl,
  progressId = '',
  title = 'Protected PDF Reader',
  watermarkText = '',
  badgeLabel = 'View-Only • Protected',
  headerControls = null,
  onBack,
  onClose,
  isModal = false,
}) => {
  const containerRef = useRef(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [resolvedTitle, setResolvedTitle] = useState(title);
  const [scale, setScale] = useState(() => (window.innerWidth < 640 ? 0.65 : 1.15));
  const [theme, setTheme] = useState('default');
  const [resumedNotice, setResumedNotice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeTheme = THEMES.find((t) => t.key === theme) || THEMES[0];

  const scrollToPage = useCallback(
    (targetPage) => {
      const clamped = Math.max(1, Math.min(numPages || 1, targetPage));
      setCurrentPage(clamped);
      setPageInput(String(clamped));
      const el = document.getElementById(`secure-pdf-page-${clamped}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [numPages]
  );

  useEffect(() => {
    setResolvedTitle(title);
  }, [title]);

  // Sync page input & persist reading progress
  useEffect(() => {
    setPageInput(String(currentPage));
    if (progressId && numPages > 0) {
      saveProgress(progressId, currentPage, numPages);
    }
  }, [currentPage, numPages, progressId]);

  // Block Save/Print/View Source & enable clean arrow/zoom keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key?.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (key === 's' || key === 'p' || key === 'u')) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (key === 'escape' && onClose) {
        onClose();
        return;
      }
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      if (e.key === 'ArrowRight' && numPages > 0) {
        scrollToPage(currentPage + 1);
      } else if (e.key === 'ArrowLeft' && numPages > 0) {
        scrollToPage(currentPage - 1);
      } else if (e.key === '+' || e.key === '=') {
        setScale((s) => Math.min(2.2, Number((s + 0.15).toFixed(2))));
      } else if (e.key === '-') {
        setScale((s) => Math.max(0.5, Number((s - 0.15).toFixed(2))));
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose, currentPage, numPages, scrollToPage]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Fetch protected PDF bytes via authenticated Axios client
  useEffect(() => {
    let cancelled = false;
    let loadingTask = null;
    const abortController = new AbortController();

    const destroyTask = () => {
      if (loadingTask && typeof loadingTask.destroy === 'function') {
        Promise.resolve(loadingTask.destroy()).catch(() => {});
      }
      loadingTask = null;
    };

    const loadPdf = async () => {
      setLoading(true);
      setError('');
      setPdfDoc(null);
      setNumPages(0);
      setCurrentPage(1);

      try {
        const res = await apiClient.get(streamUrl, {
          responseType: 'arraybuffer',
          timeout: 60000,
          signal: abortController.signal,
        });

        if (cancelled) return;

        const headerTitle = res.headers?.['x-pdf-title'];
        if (headerTitle) {
          try {
            setResolvedTitle(decodeURIComponent(headerTitle));
          } catch {
            // Keep fallback title
          }
        }

        const bytes = new Uint8Array(res.data);
        loadingTask = pdfjsLib.getDocument({
          data: bytes,
          disableAutoFetch: true,
          disableStream: false,
        });

        const doc = await loadingTask.promise;
        if (cancelled) {
          destroyTask();
          return;
        }

        setPdfDoc(doc);
        setNumPages(doc.numPages);

        // Auto-resume saved page if returning student
        if (progressId) {
          const saved = readSavedProgress(progressId);
          if (saved && saved.page > 1 && saved.page <= doc.numPages) {
            setResumedNotice(saved.page);
            setTimeout(() => {
              const target = document.getElementById(`secure-pdf-page-${saved.page}`);
              if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                setCurrentPage(saved.page);
              }
            }, 350);
            setTimeout(() => setResumedNotice(0), 4000);
          }
        }
      } catch (err) {
        if (cancelled || err?.original?.code === 'ERR_CANCELED') return;
        let message = err.message || 'Unable to load PDF document.';
        if (err.original?.response?.data instanceof ArrayBuffer) {
          try {
            const text = new TextDecoder().decode(err.original.response.data);
            const parsed = JSON.parse(text);
            if (parsed?.message) message = parsed.message;
          } catch {
            // Ignore
          }
        }
        setError(message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPdf();

    return () => {
      cancelled = true;
      abortController.abort();
      destroyTask();
    };
  }, [streamUrl, progressId]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore
    }
  };

  const handlePageSubmit = (e) => {
    e.preventDefault();
    const num = Number(pageInput);
    if (Number.isFinite(num) && num >= 1 && num <= numPages) {
      scrollToPage(num);
    } else {
      setPageInput(String(currentPage));
    }
  };

  const zoomIn = () => setScale((s) => Math.min(2.2, Number((s + 0.15).toFixed(2))));
  const zoomOut = () => setScale((s) => Math.max(0.5, Number((s - 0.15).toFixed(2))));
  const resetZoom = () => setScale(window.innerWidth < 640 ? 0.65 : 1.15);
  const readPct = numPages > 0 ? Math.round((currentPage / numPages) * 100) : 0;

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      className={`secure-pdf-reader flex flex-col bg-[#16161B] text-white select-none ${
        isModal
          ? 'h-[90vh] w-full max-w-5xl overflow-hidden rounded-[26px] border border-white/15 shadow-2xl'
          : 'min-h-screen w-full'
      }`}
    >
      {/* Top Reading Progress Rail */}
      <div className="h-[3px] w-full bg-white/10">
        <div
          className="h-full bg-gradient-to-r from-cobalt via-[#625FF8] to-limehl transition-all duration-300"
          style={{ width: `${readPct}%` }}
        />
      </div>

      {/* Custom View-Only Studio Toolbar */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#1B1B22]/95 px-4 py-3 backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-stone-200 transition-colors hover:border-limehl/60 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          )}
          <div className="min-w-0">
            <h1 className="truncate font-display text-sm font-bold text-white sm:text-base">
              {resolvedTitle}
            </h1>
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-limehl">
              <Lock className="h-3 w-3" />
              <span>{badgeLabel}</span>
              {numPages > 0 && (
                <span className="font-mono text-stone-400">&bull; {readPct}%</span>
              )}
            </p>
          </div>
        </div>

        {/* Navigation, Comfort Theme & Zoom Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {headerControls}

          {/* Reading Comfort Mode Switcher */}
          <div className="hidden items-center gap-0.5 rounded-full border border-white/15 bg-white/5 p-0.5 md:flex">
            {THEMES.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTheme(key)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  theme === key
                    ? 'bg-limehl text-ink shadow-sm'
                    : 'text-stone-300 hover:text-white'
                }`}
                title={`${label} reading mode`}
              >
                <Icon className="h-3 w-3" />
                {label}
              </button>
            ))}
          </div>

          {/* Page Jump & Prev/Next */}
          {numPages > 0 && (
            <div className="flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-1.5 py-1">
              <button
                onClick={() => scrollToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                className="rounded-full p-1 text-stone-300 hover:bg-white/10 hover:text-white disabled:opacity-35"
                title="Previous page (Left Arrow)"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <form onSubmit={handlePageSubmit} className="flex items-center gap-1 px-1">
                <input
                  type="text"
                  inputMode="numeric"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  onBlur={handlePageSubmit}
                  className="w-8 rounded bg-white/10 py-0.5 text-center font-mono text-xs font-semibold text-white focus:bg-white/20 focus:outline-none"
                  aria-label="Current page"
                />
                <span className="font-mono text-xs text-stone-400">/ {numPages}</span>
              </form>
              <button
                onClick={() => scrollToPage(currentPage + 1)}
                disabled={currentPage >= numPages}
                className="rounded-full p-1 text-stone-300 hover:bg-white/10 hover:text-white disabled:opacity-35"
                title="Next page (Right Arrow)"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Zoom Controls */}
          <div className="flex items-center gap-0.5 rounded-full border border-white/15 bg-white/5 px-1.5 py-1">
            <button
              onClick={zoomOut}
              className="rounded-full p-1 text-stone-300 hover:bg-white/10 hover:text-white"
              title="Zoom out (-)"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="min-w-[44px] text-center font-mono text-xs font-semibold text-stone-200">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={zoomIn}
              className="rounded-full p-1 text-stone-300 hover:bg-white/10 hover:text-white"
              title="Zoom in (+)"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              onClick={resetZoom}
              className="rounded-full p-1 text-stone-400 hover:bg-white/10 hover:text-white"
              title="Reset zoom"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {!isModal && (
            <button
              onClick={toggleFullscreen}
              className="hidden rounded-full border border-white/15 bg-white/5 p-2 text-stone-300 hover:bg-white/10 hover:text-white sm:inline-flex"
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
          )}

          {onClose && (
            <button
              onClick={onClose}
              className="inline-flex rounded-full border border-white/15 bg-white/10 p-2 text-stone-200 hover:bg-white/20 hover:text-white"
              title="Close preview (Esc)"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* Canvas Pages Scroll Area */}
      <div className="flex-1 overflow-y-auto px-3 py-6 sm:px-6">
        {loading ? (
          <div className="flex min-h-[55vh] flex-col items-center justify-center">
            <Loader label="Preparing protected pages..." />
          </div>
        ) : error ? (
          <div className="mx-auto my-16 max-w-md rounded-2xl border border-red-500/30 bg-red-950/50 p-6 text-center">
            <p className="text-sm font-semibold text-red-200">{error}</p>
            {onBack && (
              <Button variant="secondary" size="sm" onClick={onBack} className="mt-4">
                Back to My Courses
              </Button>
            )}
          </div>
        ) : (
          <div className="mx-auto flex max-w-5xl flex-col gap-6 pb-10">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-[11px] font-medium text-stone-300">
                <ShieldCheck className="h-3.5 w-3.5 text-limehl" />
                Protected Studio Reader &bull; Downloading &amp; printing disabled &bull; Use
                &larr;/&rarr; keys to flip pages
              </div>

              {resumedNotice > 1 && (
                <div className="animate-fade-in-scale inline-flex items-center gap-1.5 rounded-full bg-cobalt px-3 py-1.5 text-[11px] font-semibold text-white">
                  Resumed at Page {resumedNotice}
                </div>
              )}
            </div>

            {Array.from({ length: numPages }, (_, idx) => (
              <PdfPageCanvas
                key={idx + 1}
                pdfDoc={pdfDoc}
                pageNumber={idx + 1}
                scale={scale}
                watermarkText={watermarkText}
                canvasFilterClass={activeTheme.canvasClass}
                onVisible={setCurrentPage}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SecurePdfViewer;
