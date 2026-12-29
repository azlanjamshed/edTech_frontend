import React, { useState } from 'react';
import { CheckCircle2, FileText, Image as ImageIcon, Lock, UploadCloud } from 'lucide-react';
import Button from '../common/Button';

const FileDropZone = ({
  label,
  hint,
  accept,
  file,
  onSelect,
  icon: Icon,
  required = false,
  badgeText,
}) => {
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) onSelect(dropped);
  };

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="text-sm font-semibold text-ink">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
        {badgeText && (
          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink/70">
            {badgeText}
          </span>
        )}
      </div>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
          dragging
            ? 'border-cobalt bg-cobalt/5'
            : file
            ? 'border-limeDark bg-limehl/15'
            : 'border-stone-300 bg-paper hover:border-cobalt/60 hover:bg-white'
        }`}
      >
        <input
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => onSelect(e.target.files?.[0] || null)}
        />
        {file ? (
          <>
            <CheckCircle2 className="h-7 w-7 text-limeDark" />
            <p className="mt-2 max-w-full truncate text-xs font-bold text-ink">{file.name}</p>
            <p className="mt-0.5 text-[11px] text-ink/60">
              {(file.size / (1024 * 1024)).toFixed(2)} MB • Click to replace
            </p>
          </>
        ) : (
          <>
            <Icon className="h-7 w-7 text-stone-400" />
            <p className="mt-2 text-xs font-semibold text-ink">
              Drop file here or <span className="text-cobalt underline">browse</span>
            </p>
            <p className="mt-0.5 text-[11px] text-ink/60">{hint}</p>
          </>
        )}
      </label>
    </div>
  );
};

export const CourseUploadForm = ({ onSubmit, submitting = false, error = '' }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('HANDWRITTEN_NOTES');
  const [priceRupees, setPriceRupees] = useState('199');
  const [pageCount, setPageCount] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [thumbnail, setThumbnail] = useState(null);
  const [preview, setPreview] = useState(null);
  const [pdf, setPdf] = useState(null);
  const [solutionPdf, setSolutionPdf] = useState(null);
  const [localError, setLocalError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');

    if (!thumbnail) {
      setLocalError('Please select a cover thumbnail image.');
      return;
    }
    if (!pdf) {
      setLocalError('Please upload the full paid PDF file.');
      return;
    }

    const rupeesNum = Number(priceRupees);
    if (!Number.isFinite(rupeesNum) || rupeesNum < 0) {
      setLocalError('Enter a valid price in INR.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('category', category);
    formData.append('price_paise', String(Math.round(rupeesNum * 100)));
    if (pageCount) formData.append('page_count', String(pageCount));
    formData.append('short_desc', shortDesc.trim());
    formData.append('full_desc', fullDesc.trim());
    formData.append('is_published', String(isPublished));
    formData.append('thumbnail', thumbnail);
    if (preview) formData.append('preview', preview);
    formData.append('pdf', pdf);
    if (solutionPdf) formData.append('solution_pdf', solutionPdf);

    onSubmit(formData);
  };

  const displayError = localError || error;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {displayError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {displayError}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="mb-1.5 block text-sm font-semibold text-ink">
            Course Title <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            minLength={3}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., DSA Complete Handwritten Notes"
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-cobalt focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-ink">
            Category <span className="text-rose-500">*</span>
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-ink focus:border-cobalt focus:outline-none"
          >
            <option value="HANDWRITTEN_NOTES">Handwritten Notes &amp; PYQs</option>
            <option value="ROADMAP">Career Roadmap</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              Price (₹ INR) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              required
              min="0"
              step="1"
              value={priceRupees}
              onChange={(e) => setPriceRupees(e.target.value)}
              placeholder="199"
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-cobalt focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">Page Count</label>
            <input
              type="number"
              min="1"
              value={pageCount}
              onChange={(e) => setPageCount(e.target.value)}
              placeholder="Auto-detected"
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-cobalt focus:outline-none"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="mb-1.5 block text-sm font-semibold text-ink">
            Short Description <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            minLength={10}
            maxLength={400}
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            placeholder="Crisp one-line summary shown on storefront cards..."
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-cobalt focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1.5 block text-sm font-semibold text-ink">
            Full Description &amp; Table of Contents <span className="text-rose-500">*</span>
          </label>
          <textarea
            required
            minLength={20}
            rows={5}
            value={fullDesc}
            onChange={(e) => setFullDesc(e.target.value)}
            placeholder="Explain what topics are covered, diagrams included, and who this PDF is for..."
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-stone-400 focus:border-cobalt focus:outline-none"
          />
        </div>
      </div>

      {/* File uploads */}
      <div className="grid gap-4 border-t border-stone-200 pt-6 md:grid-cols-2">
        <FileDropZone
          label="Cover Thumbnail"
          badgeText="Public"
          hint="JPEG, PNG, or WebP (max 5MB)"
          accept="image/jpeg,image/png,image/webp"
          file={thumbnail}
          onSelect={setThumbnail}
          icon={ImageIcon}
          required
        />
        <FileDropZone
          label="Sample Preview PDF"
          badgeText="Auto if blank"
          hint="Auto-generates 3-page watermarked sample if skipped (max 20MB)"
          accept="application/pdf"
          file={preview}
          onSelect={setPreview}
          icon={FileText}
        />
        <FileDropZone
          label="Full Paid PDF (Questions / Notes)"
          badgeText="Private Bucket"
          hint="Student-only full PDF (max 100MB)"
          accept="application/pdf"
          file={pdf}
          onSelect={setPdf}
          icon={Lock}
          required
        />
        <FileDropZone
          label="Bundled Solutions / Answer PDF"
          badgeText="Optional • Private"
          hint="Unlocked automatically alongside the main PDF (max 100MB)"
          accept="application/pdf"
          file={solutionPdf}
          onSelect={setSolutionPdf}
          icon={CheckCircle2}
        />
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-paper px-5 py-4 sm:flex-row sm:items-center">
        <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="h-4 w-4 rounded border-stone-300 text-cobalt focus:ring-cobalt"
          />
          Publish immediately to the public storefront
        </label>

        <Button type="submit" variant="primary" size="lg" loading={submitting}>
          <UploadCloud className="h-4 w-4" />
          {submitting ? 'Uploading...' : 'Create & Upload Course'}
        </Button>
      </div>
    </form>
  );
};

export default CourseUploadForm;
