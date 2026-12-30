import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Scan,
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
  { key: 'default', label: 'Paper', icon: Sun, canvasClass: 'reader-canvas-crisp' },
  { key: 'sepia', label: 'Sepia', icon: Coffee, canvasClass: 'reader-canvas-sepia' },
  { key: 'night', label: 'Night', icon: Moon, canvasClass: 'reader-canvas-night' },
];

// Max backing-store pixel budget (~10MP) keeps mobile Safari/Chrome rock-solid while ultra-sharp
const MAX_CANVAS_PIXELS = 10_000_000;

const PdfPageCanvas = ({
  pdfDoc,
  pageNumber,
  scale,
  basePageSize,
  watermarkText,
  canvasFilterClass,
  onVisible,
  onDoubleTap,
}) => {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);
  const lastTapRef = useRef(0);
  const [shouldRender, setShouldRender] = useState(pageNumber <= 3);
  const [rendered, setRendered] = useState(false);

  const estimatedWidth = Math.max(240, Math.round((basePageSize?.width || 595) * scale));
  const estimatedHeight = Math.max(320, Math.round((basePageSize?.height || 842) * scale));

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return undefined;

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldRender(true);
        }
      },
      { rootMargin: '900px 0px' }
    );
    loadObserver.observe(el);

    const activeObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onVisible?.(pageNumber);
        }
      },
      { threshold: 0.35 }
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

        const cssViewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas) return;

        // High-DPI supersampling: guarantees razor-sharp LaTeX math even on small mobile screens
        const deviceDpr = Math.min(window.devicePixelRatio || 1, 3);
        const minBackingScale = Math.max(deviceDpr, 2.25 / Math.max(scale, 0.35));
        let outputScale = Math.min(Math.max(deviceDpr, minBackingScale), 3.75);

        // Enforce mobile canvas memory ceiling cleanly
        const rawPixels = cssViewport.width * cssViewport.height * outputScale * outputScale;
        if (rawPixels > MAX_CANVAS_PIXELS) {
          outputScale = Math.sqrt(MAX_CANVAS_PIXELS / (cssViewport.width * cssViewport.height));
        }

        const targetWidth = Math.max(1, Math.floor(cssViewport.width * outputScale));
        const targetHeight = Math.max(1, Math.floor(cssViewport.height * outputScale));

        // Render offscreen first so resizing/zooming never flashes blank white
        const bufferCanvas = document.createElement('canvas');
        bufferCanvas.width = targetWidth;
        bufferCanvas.height = targetHeight;
        const bufferCtx = bufferCanvas.getContext('2d', { alpha: false });
        bufferCtx.fillStyle = '#ffffff';
        bufferCtx.fillRect(0, 0, targetWidth, targetHeight);

        const renderParams = {
          canvas: bufferCanvas,
          canvasContext: bufferCtx,
          viewport: cssViewport,
          transform: outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined,
        };

        const task = page.render(renderParams);
        renderTaskRef.current = task;
        await task.promise;
        if (cancelled || !canvasRef.current) return;

        const liveCanvas = canvasRef.current;
        liveCanvas.width = targetWidth;
        liveCanvas.height = targetHeight;
        liveCanvas.style.width = `${Math.floor(cssViewport.width)}px`;
        liveCanvas.style.height = `${Math.floor(cssViewport.height)}px`;
        const liveCtx = liveCanvas.getContext('2d', { alpha: false });
        liveCtx.drawImage(bufferCanvas, 0, 0);

        setRendered(true);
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

  const handleTouchEnd = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      onDoubleTap?.();
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  return (
    <div
      ref={wrapperRef}
      id={`secure-pdf-page-${pageNumber}`}
      onContextMenu={(e) => e.preventDefault()}
      onDoubleClick={onDoubleTap}
      onTouchEnd={handleTouchEnd}
      className="relative mx-auto flex flex-col items-center select-none"
    >
      <div
        className="relative overflow-hidden rounded-lg border border-white/10 bg-white shadow-xl sm:rounded-2xl sm:shadow-2xl"
        style={{
          minWidth: `${estimatedWidth}px`,
          minHeight: rendered ? undefined : `${estimatedHeight}px`,
        }}
      >
        <canvas
          ref={canvasRef}
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          className={`pointer-events-none block transition-[filter] duration-200 ${canvasFilterClass} ${
            rendered ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {!rendered && (
          <div className="absolute inset-0 flex items-center justify-center bg-stone-100 text-xs font-medium text-stone-400">
            Rendering page {pageNumber}...
          </div>
        )}

        {/* Subtle anti-copy overlay (gentle opacity so fine math text stays ultra-legible) */}
        <div
          onContextMenu={(e) => e.preventDefault()}
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
        >
          {watermarkText && (
            <span className="-rotate-[30deg] whitespace-nowrap font-mono text-xs font-semibold tracking-widest text-slate-900/[0.045] sm:text-base">
              {watermarkText}
            </span>
          )}
        </div>
      </div>

      <span className="mt-1.5 font-mono text-[11px] font-medium text-stone-400">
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
  const scrollAreaRef = useRef(null);

  const [pdfDoc, setPdfDoc] = useState(null);
  const [basePageSize, setBasePageSize] = useState({ width: 595, height: 842 });
  const [containerWidth, setContainerWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [resolvedTitle, setResolvedTitle] = useState(title);

  // zoomMultiplier = 1.0 means exact Fit-to-Width for current screen size
  const [zoomMultiplier, setZoomMultiplier] = useState(1);
  const [theme, setTheme] = useState('default');
  const [resumedNotice, setResumedNotice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeTheme = THEMES.find((t) => t.key === theme) || THEMES[0];

  // Track exact available viewport width for automatic responsive fit-to-width on resize / orientation change
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return undefined;

    const updateWidth = () => {
      if (el.clientWidth > 0) {
        setContainerWidth(el.clientWidth);
      }
    };

    updateWidth();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Ideal base scale that fills mobile screens edge-to-edge and caps desktop comfortably at 860px
  const fitWidthScale = useMemo(() => {
    const isSmallScreen = containerWidth < 640;
    const horizontalPadding = isSmallScreen ? 16 : 48;
    const maxReadableWidth = isSmallScreen ? containerWidth - horizontalPadding : 860;
    const targetWidth = Math.max(260, Math.min(containerWidth - horizontalPadding, maxReadableWidth));
    const pageW = basePageSize?.width || 595;
    return Number(Math.max(0.42, Math.min(1.85, targetWidth / pageW)).toFixed(3));
  }, [containerWidth, basePageSize]);

  const effectiveScale = useMemo(
    () => Number(Math.max(0.4, Math.min(2.8, fitWidthScale * zoomMultiplier)).toFixed(3)),
    [fitWidthScale, zoomMultiplier]
  );

  const isFitWidth = Math.abs(zoomMultiplier - 1) < 0.02;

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

  // Block Save/Print/View Source & enable clean keyboard shortcuts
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
        setZoomMultiplier((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))));
      } else if (e.key === '-') {
        setZoomMultiplier((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))));
      } else if (e.key === '0') {
        setZoomMultiplier(1);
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

        // Measure first page natural dimensions for exact responsive fit-to-width
        try {
          const firstPage = await doc.getPage(1);
          const naturalViewport = firstPage.getViewport({ scale: 1 });
          if (!cancelled && naturalViewport.width > 0 && naturalViewport.height > 0) {
            setBasePageSize({
              width: naturalViewport.width,
              height: naturalViewport.height,
            });
          }
        } catch {
          // Keep A4 fallback
        }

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

  const zoomIn = () => setZoomMultiplier((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))));
  const zoomOut = () => setZoomMultiplier((z) => Math.max(0.7, Number((z - 0.2).toFixed(2))));
  const fitToScreen = () => setZoomMultiplier(1);
  const handleDoubleTapZoom = useCallback(() => {
    setZoomMultiplier((z) => (Math.abs(z - 1) < 0.05 ? 1.45 : 1));
  }, []);

  const cycleTheme = () => {
    const idx = THEMES.findIndex((t) => t.key === theme);
    const next = THEMES[(idx + 1) % THEMES.length];
    setTheme(next.key);
  };

  const readPct = numPages > 0 ? Math.round((currentPage / numPages) * 100) : 0;
  const ActiveThemeIcon = activeTheme.icon;

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      className={`secure-pdf-reader flex flex-col bg-[#16161B] text-white select-none ${
        isModal
          ? 'h-[94dvh] w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 shadow-2xl sm:h-[90vh] sm:rounded-[26px]'
          : 'min-h-[100dvh] w-full'
      }`}
    >
      {/* Top Reading Progress Rail */}
      <div className="h-[3px] w-full shrink-0 bg-white/10">
        <div
          className="h-full bg-gradient-to-r from-cobalt via-[#625FF8] to-limehl transition-all duration-300"
          style={{ width: `${readPct}%` }}
        />
      </div>

      {/* Responsive Studio Toolbar */}
      <header className="sticky top-0 z-30 shrink-0 border-b border-white/10 bg-[#1B1B22]/95 px-2.5 py-2 backdrop-blur-md sm:px-4 sm:py-2.5">
        <div className="flex items-center justify-between gap-2">
          {/* Left: Back + Title */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-stone-200 transition-colors hover:border-limehl/60 hover:bg-white/10 hover:text-white sm:px-3.5"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden xs:inline sm:inline">Back</span>
              </button>
            )}
            <div className="min-w-0">
              <h1 className="truncate font-display text-xs font-bold text-white sm:text-sm md:text-base">
                {resolvedTitle}
              </h1>
              <p className="flex items-center gap-1.5 text-[10px] font-medium text-limehl sm:text-[11px]">
                <Lock className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                <span className="truncate">{badgeLabel}</span>
                {numPages > 0 && (
                  <span className="shrink-0 font-mono text-stone-400">&bull; {readPct}%</span>
                )}
              </p>
            </div>
          </div>

          {/* Right: Desktop full controls + Mobile quick theme/close */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Desktop/Tablet Pack Switcher */}
            {headerControls && <div className="hidden sm:block">{headerControls}</div>}

            {/* Mobile single-tap Reading Mode toggle (Paper / Sepia / Night) */}
            <button
              type="button"
              onClick={cycleTheme}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-stone-200 hover:bg-white/10 md:hidden"
              title={`Reading mode: ${activeTheme.label} (tap to switch)`}
            >
              <ActiveThemeIcon className="h-3.5 w-3.5 text-limehl" />
              <span className="hidden sm:inline">{activeTheme.label}</span>
            </button>

            {/* Desktop Reading Comfort Mode Switcher */}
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

            {/* Desktop Page Jump & Prev/Next */}
            {numPages > 0 && (
              <div className="hidden items-center gap-1 rounded-full border border-white/15 bg-white/5 px-1.5 py-1 sm:flex">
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

            {/* Desktop Zoom + Fit-Width Controls */}
            <div className="hidden items-center gap-0.5 rounded-full border border-white/15 bg-white/5 px-1.5 py-1 sm:flex">
              <button
                onClick={zoomOut}
                className="rounded-full p-1 text-stone-300 hover:bg-white/10 hover:text-white"
                title="Zoom out (-)"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={fitToScreen}
                className={`min-w-[46px] rounded-full px-1.5 py-0.5 text-center font-mono text-xs font-semibold transition-colors ${
                  isFitWidth
                    ? 'text-limehl'
                    : 'text-stone-200 hover:bg-white/10 hover:text-white'
                }`}
                title="Fit to screen width (0)"
              >
                {isFitWidth ? 'Fit' : `${Math.round(zoomMultiplier * 100)}%`}
              </button>
              <button
                onClick={zoomIn}
                className="rounded-full p-1 text-stone-300 hover:bg-white/10 hover:text-white"
                title="Zoom in (+)"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>

            {!isModal && (
              <button
                onClick={toggleFullscreen}
                className="hidden rounded-full border border-white/15 bg-white/5 p-2 text-stone-300 hover:bg-white/10 hover:text-white lg:inline-flex"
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
                className="inline-flex rounded-full border border-white/15 bg-white/10 p-1.5 text-stone-200 hover:bg-white/20 hover:text-white sm:p-2"
                title="Close preview (Esc)"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Secondary Strip: Questions | Solutions Switcher when bundled */}
        {headerControls && (
          <div className="mt-2 flex items-center justify-center border-t border-white/10 pt-2 sm:hidden">
            {headerControls}
          </div>
        )}
      </header>

      {/* Scrollable High-Clarity Canvas Area (supports horizontal pan when zoomed in) */}
      <div
        ref={scrollAreaRef}
        className="flex-1 overflow-auto px-2 py-3 sm:px-6 sm:py-6"
        style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-x pan-y' }}
      >
        {loading ? (
          <div className="flex min-h-[55vh] flex-col items-center justify-center">
            <Loader label="Rendering high-clarity pages..." />
          </div>
        ) : error ? (
          <div className="mx-auto my-12 max-w-md rounded-2xl border border-red-500/30 bg-red-950/50 p-6 text-center">
            <p className="text-sm font-semibold text-red-200">{error}</p>
            {onBack && (
              <Button variant="secondary" size="sm" onClick={onBack} className="mt-4">
                Back to My Library
              </Button>
            )}
          </div>
        ) : (
          <div className="mx-auto flex w-fit min-w-full flex-col items-center gap-4 pb-20 sm:gap-6 sm:pb-10">
            <div className="flex flex-wrap items-center justify-center gap-2 px-1">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-medium text-stone-300 sm:text-[11px]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-limehl" />
                <span className="sm:hidden">
                  Double-tap page to zoom &bull; View-only protected
                </span>
                <span className="hidden sm:inline">
                  High-Clarity Protected Reader &bull; Downloading &amp; printing disabled &bull;
                  Use &larr;/&rarr; keys or double-click to zoom
                </span>
              </div>

              {resumedNotice > 1 && (
                <div className="animate-fade-in-scale inline-flex items-center gap-1.5 rounded-full bg-cobalt px-3 py-1 text-[11px] font-semibold text-white">
                  Resumed at Page {resumedNotice}
                </div>
              )}
            </div>

            {Array.from({ length: numPages }, (_, idx) => (
              <PdfPageCanvas
                key={idx + 1}
                pdfDoc={pdfDoc}
                pageNumber={idx + 1}
                scale={effectiveScale}
                basePageSize={basePageSize}
                watermarkText={watermarkText}
                canvasFilterClass={activeTheme.canvasClass}
                onVisible={setCurrentPage}
                onDoubleTap={handleDoubleTapZoom}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumb-Friendly Bottom Control Dock for Mobile Screens */}
      {!loading && !error && numPages > 0 && (
        <div className="sticky bottom-0 z-30 flex items-center justify-between gap-2 border-t border-white/10 bg-[#1B1B22]/95 px-3 py-2 backdrop-blur-md sm:hidden">
          {/* Page Navigation */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => scrollToPage(currentPage - 1)}
              disabled={currentPage <= 1}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-stone-200 active:bg-white/15 disabled:opacity-35"
              aria-label="Previous page"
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
                className="w-9 rounded-lg bg-white/10 py-1 text-center font-mono text-xs font-bold text-white focus:bg-white/20 focus:outline-none"
                aria-label="Jump to page"
              />
              <span className="font-mono text-xs text-stone-400">/ {numPages}</span>
            </form>
            <button
              onClick={() => scrollToPage(currentPage + 1)}
              disabled={currentPage >= numPages}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-stone-200 active:bg-white/15 disabled:opacity-35"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Mobile Zoom & Fit-Width */}
          <div className="flex items-center gap-1">
            <button
              onClick={zoomOut}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-stone-200 active:bg-white/15"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={fitToScreen}
              className={`inline-flex h-9 items-center gap-1 rounded-full border px-2.5 font-mono text-[11px] font-bold transition-colors ${
                isFitWidth
                  ? 'border-limehl/50 bg-limehl/15 text-limehl'
                  : 'border-white/15 bg-white/5 text-stone-200 active:bg-white/15'
              }`}
              aria-label="Fit to screen width"
            >
              <Scan className="h-3.5 w-3.5" />
              {isFitWidth ? 'Fit' : `${Math.round(zoomMultiplier * 100)}%`}
            </button>
            <button
              onClick={zoomIn}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-stone-200 active:bg-white/15"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SecurePdfViewer;
