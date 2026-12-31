import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Loader2,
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
import Button from './common/Button';
import { readSavedProgress, saveProgress } from '../utils/readerProgress';

export { readSavedProgress };

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

const THEMES = [
  {
    key: 'default',
    label: 'Paper',
    icon: Sun,
    canvasClass: 'reader-canvas-crisp',
    stageBg: 'bg-[#EEF3F9]',
    pageBorder: 'border-slate-200/90 shadow-[0_10px_32px_-12px_rgba(5,12,108,0.16)]',
    pageCaption: 'text-slate-500',
    noticePill: 'border-slate-300/70 bg-white/85 text-slate-600 shadow-sm',
  },
  {
    key: 'sepia',
    label: 'Sepia',
    icon: Coffee,
    canvasClass: 'reader-canvas-sepia',
    stageBg: 'bg-[#EAE0CE]',
    pageBorder: 'border-[#D7C7AB] shadow-[0_10px_28px_-12px_rgba(68,51,22,0.22)]',
    pageCaption: 'text-[#6E5C42]',
    noticePill: 'border-[#D7C7AB] bg-[#F6EFE2]/90 text-[#5C4B33]',
  },
  {
    key: 'night',
    label: 'Night',
    icon: Moon,
    canvasClass: 'reader-canvas-night',
    stageBg: 'bg-[#09112A]',
    pageBorder: 'border-white/10 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.55)]',
    pageCaption: 'text-slate-400',
    noticePill: 'border-white/10 bg-white/5 text-slate-300',
  },
];

// Max backing-store pixel budget (~10MP) keeps mobile Safari/Chrome rock-solid while ultra-sharp
const MAX_CANVAS_PIXELS = 10_000_000;

const PdfPageCanvas = ({
  pdfDoc,
  scrollRootRef,
  pageNumber,
  scale,
  basePageSize,
  watermarkText,
  activeTheme,
  onVisible,
  onDoubleTap,
}) => {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);
  const lastTapRef = useRef(0);
  const touchStartPosRef = useRef(null);
  const [shouldRender, setShouldRender] = useState(pageNumber <= 3);
  const [rendered, setRendered] = useState(false);

  const estimatedWidth = Math.max(240, Math.round((basePageSize?.width || 595) * scale));
  const estimatedHeight = Math.max(320, Math.round((basePageSize?.height || 842) * scale));

  useEffect(() => {
    const el = wrapperRef.current;
    const root = scrollRootRef?.current || null;
    if (!el) return undefined;

    // Pre-render nearby pages before they enter the viewport
    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldRender(true);
        }
      },
      { root, rootMargin: '900px 0px' }
    );
    loadObserver.observe(el);

    // Center-band observer works accurately even when a single page is taller than the screen
    const activeObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onVisible?.(pageNumber);
        }
      },
      { root, rootMargin: '-42% 0px -50% 0px', threshold: 0 }
    );
    activeObserver.observe(el);

    return () => {
      loadObserver.disconnect();
      activeObserver.disconnect();
    };
  }, [pageNumber, onVisible, scrollRootRef]);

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

  // Ignore touch drag gestures so normal scrolling never triggers accidental zoom
  const handleTouchStart = (e) => {
    const t = e.touches?.[0];
    if (t) touchStartPosRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    const t = e.changedTouches?.[0];
    const start = touchStartPosRef.current;
    touchStartPosRef.current = null;
    if (t && start) {
      const dist = Math.hypot(t.clientX - start.x, t.clientY - start.y);
      if (dist > 10) return;
    }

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
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative mx-auto flex flex-col items-center select-none"
    >
      <div
        className={`relative overflow-hidden rounded-xl border bg-white transition-shadow duration-200 sm:rounded-2xl ${activeTheme.pageBorder}`}
        style={{
          minWidth: `${estimatedWidth}px`,
          minHeight: rendered ? undefined : `${estimatedHeight}px`,
        }}
      >
        <canvas
          ref={canvasRef}
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          className={`pointer-events-none block transition-[filter] duration-200 ${activeTheme.canvasClass} ${
            rendered ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {!rendered && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-50 text-xs font-semibold text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-[#0B66D1]" />
            <span>Rendering page {pageNumber}...</span>
          </div>
        )}

        {/* Subtle anti-copy watermark overlay */}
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

      <span className={`mt-2 font-mono text-[11px] font-semibold ${activeTheme.pageCaption}`}>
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

  // Track exact available viewport width for automatic responsive fit-to-width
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

  useEffect(() => {
    setPageInput(String(currentPage));
    if (progressId && numPages > 0) {
      saveProgress(progressId, currentPage, numPages);
    }
  }, [currentPage, numPages, progressId]);

  // Block Save/Print/View Source & enable keyboard navigation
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
      setResumedNotice(0);
      if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTop = 0;
      }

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
      className={`secure-pdf-reader flex flex-col overflow-hidden select-none transition-colors duration-200 ${activeTheme.stageBg} ${
        isModal
          ? 'h-[94dvh] w-full max-w-5xl rounded-2xl border border-slate-200/80 shadow-2xl sm:h-[90vh] sm:rounded-3xl'
          : 'h-[100dvh] w-full'
      }`}
    >
      {/* Top Progress Rail (Sky → Royal Blue) */}
      <div className="h-[3px] w-full shrink-0 bg-[#050C6C]/20">
        <div
          className="h-full bg-gradient-to-r from-[#0B66D1] via-[#0099FF] to-[#38BDF8] transition-all duration-300"
          style={{ width: `${readPct}%` }}
        />
      </div>

      {/* Cohesive Deep-Navy Studio Toolbar */}
      <header className="z-30 shrink-0 border-b border-white/10 bg-[#071038]/95 px-2.5 py-2 text-white backdrop-blur-md sm:px-4 sm:py-2.5">
        <div className="flex items-center justify-between gap-2">
          {/* Left: Back + Title */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:border-[#0099FF] hover:bg-white/15"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Library</span>
              </button>
            )}
            <div className="min-w-0">
              <h1 className="truncate font-display text-xs font-bold text-white sm:text-sm md:text-[15px]">
                {resolvedTitle}
              </h1>
              <p className="flex items-center gap-1.5 text-[10px] font-semibold text-[#7DD3FC] sm:text-[11px]">
                <Lock className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                <span className="truncate">{badgeLabel}</span>
                {numPages > 0 && (
                  <span className="shrink-0 font-mono text-slate-300">&bull; {readPct}%</span>
                )}
              </p>
            </div>
          </div>

          {/* Right: Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Desktop Pack Switcher (Questions | Solutions) */}
            {headerControls && <div className="hidden sm:block">{headerControls}</div>}

            {/* Mobile Reading Mode Cycle */}
            <button
              type="button"
              onClick={cycleTheme}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-white/15 md:hidden"
              title={`Reading mode: ${activeTheme.label} (tap to switch)`}
            >
              <ActiveThemeIcon className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span className="hidden sm:inline">{activeTheme.label}</span>
            </button>

            {/* Desktop Reading Mode Pills */}
            <div className="hidden items-center gap-0.5 rounded-full border border-white/15 bg-white/10 p-0.5 md:flex">
              {THEMES.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTheme(key)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all ${
                    theme === key
                      ? 'bg-[#0099FF] text-[#050C6C] shadow-sm'
                      : 'text-slate-200 hover:text-white'
                  }`}
                  title={`${label} reading mode`}
                >
                  <Icon className="h-3 w-3" />
                  {label}
                </button>
              ))}
            </div>

            {/* Desktop Page Navigation */}
            {numPages > 0 && (
              <div className="hidden items-center gap-1 rounded-full border border-white/15 bg-white/10 px-1.5 py-1 sm:flex">
                <button
                  type="button"
                  onClick={() => scrollToPage(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="rounded-full p-1 text-slate-200 hover:bg-white/15 hover:text-white disabled:opacity-35"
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
                    className="w-8 rounded-md bg-white/15 py-0.5 text-center font-mono text-xs font-bold text-white focus:bg-white/25 focus:outline-none"
                    aria-label="Current page"
                  />
                  <span className="font-mono text-xs text-slate-300">/ {numPages}</span>
                </form>
                <button
                  type="button"
                  onClick={() => scrollToPage(currentPage + 1)}
                  disabled={currentPage >= numPages}
                  className="rounded-full p-1 text-slate-200 hover:bg-white/15 hover:text-white disabled:opacity-35"
                  title="Next page (Right Arrow)"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Desktop Zoom + Fit Width */}
            <div className="hidden items-center gap-0.5 rounded-full border border-white/15 bg-white/10 px-1.5 py-1 sm:flex">
              <button
                type="button"
                onClick={zoomOut}
                className="rounded-full p-1 text-slate-200 hover:bg-white/15 hover:text-white"
                title="Zoom out (-)"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={fitToScreen}
                className={`min-w-[44px] rounded-full px-1.5 py-0.5 text-center font-mono text-xs font-bold transition-colors ${
                  isFitWidth
                    ? 'text-[#38BDF8]'
                    : 'text-slate-100 hover:bg-white/15 hover:text-white'
                }`}
                title="Fit to screen width (0)"
              >
                {isFitWidth ? 'Fit' : `${Math.round(zoomMultiplier * 100)}%`}
              </button>
              <button
                type="button"
                onClick={zoomIn}
                className="rounded-full p-1 text-slate-200 hover:bg-white/15 hover:text-white"
                title="Zoom in (+)"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>

            {!isModal && (
              <button
                type="button"
                onClick={toggleFullscreen}
                className="hidden rounded-full border border-white/15 bg-white/10 p-2 text-slate-200 hover:bg-white/15 hover:text-white lg:inline-flex"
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
                type="button"
                onClick={onClose}
                className="inline-flex rounded-full border border-white/15 bg-white/10 p-1.5 text-white hover:bg-white/20 sm:p-2"
                title="Close preview (Esc)"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Secondary Strip: Questions | Solutions Switcher */}
        {headerControls && (
          <div className="mt-2 flex items-center justify-center border-t border-white/10 pt-2 sm:hidden">
            {headerControls}
          </div>
        )}
      </header>

      {/* Independent Scrollable Reading Stage */}
      <div
        ref={scrollAreaRef}
        className="flex-1 overflow-auto px-2 py-4 sm:px-6 sm:py-7"
        style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-x pan-y' }}
      >
        {loading ? (
          <div className="mx-auto flex min-h-[55vh] max-w-2xl flex-col items-center justify-center gap-4 px-4">
            <div className="w-full max-w-[460px] rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-md">
              <div className="flex flex-col items-center justify-center gap-3 py-16">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EBF5FF] text-[#0B66D1]">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </span>
                <p className="font-display text-sm font-bold text-[#050C6C]">
                  Preparing high-clarity pages...
                </p>
                <p className="text-xs text-slate-500">
                  Verifying your protected student session
                </p>
              </div>
            </div>
          </div>
        ) : error ? (
          <div className="mx-auto my-12 max-w-md rounded-3xl border border-rose-200 bg-white p-7 text-center shadow-lg">
            <p className="text-sm font-bold text-rose-700">{error}</p>
            {onBack && (
              <Button variant="primary" size="sm" onClick={onBack} className="mt-5">
                Back to My Library
              </Button>
            )}
          </div>
        ) : (
          <div className="mx-auto flex w-fit min-w-full flex-col items-center gap-5 pb-12 sm:gap-7">
            <div className="flex flex-wrap items-center justify-center gap-2 px-1">
              <div
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[10px] font-semibold sm:text-[11px] ${activeTheme.noticePill}`}
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0B66D1]" />
                <span className="sm:hidden">
                  Double-tap to zoom &bull; View-only protected
                </span>
                <span className="hidden sm:inline">
                  Protected Online Reader &bull; Downloading &amp; printing disabled &bull;
                  &larr;/&rarr; keys or double-click to zoom
                </span>
              </div>

              {resumedNotice > 1 && (
                <div className="animate-fade-in-scale inline-flex items-center gap-1.5 rounded-full bg-[#0099FF] px-3.5 py-1 text-[11px] font-bold text-[#050C6C] shadow-sm">
                  Resumed at Page {resumedNotice}
                </div>
              )}
            </div>

            {Array.from({ length: numPages }, (_, idx) => (
              <PdfPageCanvas
                key={`${streamUrl}-${idx + 1}`}
                pdfDoc={pdfDoc}
                scrollRootRef={scrollAreaRef}
                pageNumber={idx + 1}
                scale={effectiveScale}
                basePageSize={basePageSize}
                watermarkText={watermarkText}
                activeTheme={activeTheme}
                onVisible={setCurrentPage}
                onDoubleTap={handleDoubleTapZoom}
              />
            ))}
          </div>
        )}
      </div>

      {/* Mobile Bottom Dock */}
      {!loading && !error && numPages > 0 && (
        <div className="z-30 flex shrink-0 items-center justify-between gap-2 border-t border-white/10 bg-[#071038]/95 px-3 py-2 text-white backdrop-blur-md sm:hidden">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollToPage(currentPage - 1)}
              disabled={currentPage <= 1}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white active:bg-white/20 disabled:opacity-35"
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
                className="w-9 rounded-lg bg-white/15 py-1 text-center font-mono text-xs font-bold text-white focus:bg-white/25 focus:outline-none"
                aria-label="Jump to page"
              />
              <span className="font-mono text-xs text-slate-300">/ {numPages}</span>
            </form>
            <button
              type="button"
              onClick={() => scrollToPage(currentPage + 1)}
              disabled={currentPage >= numPages}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white active:bg-white/20 disabled:opacity-35"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={zoomOut}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white active:bg-white/20"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={fitToScreen}
              className={`inline-flex h-9 items-center gap-1 rounded-full border px-2.5 font-mono text-[11px] font-bold transition-colors ${
                isFitWidth
                  ? 'border-[#0099FF] bg-[#0099FF] text-[#050C6C]'
                  : 'border-white/15 bg-white/10 text-white active:bg-white/20'
              }`}
              aria-label="Fit to screen width"
            >
              <Scan className="h-3.5 w-3.5" />
              {isFitWidth ? 'Fit' : `${Math.round(zoomMultiplier * 100)}%`}
            </button>
            <button
              type="button"
              onClick={zoomIn}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white active:bg-white/20"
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
