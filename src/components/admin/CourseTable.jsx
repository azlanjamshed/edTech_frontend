import React, { useState } from 'react';
import { Archive, Edit3, Eye, EyeOff, X } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { categoryLabel, formatINR } from '../../utils/format';

export const CourseTable = ({ courses, onTogglePublish, onArchive, onUpdate, busyId }) => {
  const [editing, setEditing] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editPages, setEditPages] = useState('');
  const [editShortDesc, setEditShortDesc] = useState('');
  const [editPdf, setEditPdf] = useState(null);
  const [editSolutionPdf, setEditSolutionPdf] = useState(null);
  const [saving, setSaving] = useState(false);

  const openEdit = (course) => {
    setEditing(course);
    setEditTitle(course.title);
    setEditPrice(String(course.price_paise / 100));
    setEditPages(course.page_count ? String(course.page_count) : '');
    setEditShortDesc(course.short_desc);
    setEditPdf(null);
    setEditSolutionPdf(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', editTitle.trim());
      fd.append('price_paise', String(Math.round(Number(editPrice) * 100)));
      if (editPages) fd.append('page_count', editPages);
      fd.append('short_desc', editShortDesc.trim());
      if (editPdf) fd.append('pdf', editPdf);
      if (editSolutionPdf) fd.append('solution_pdf', editSolutionPdf);
      await onUpdate(editing.id, fd);
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-stone-300 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-stone-200 bg-paper text-xs font-bold uppercase tracking-wider text-ink/60">
              <tr>
                <th className="px-5 py-3.5">Course</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Sales</th>
                <th className="px-4 py-3.5">Revenue</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {courses.map((course) => (
                <tr key={course.id} className="transition-colors hover:bg-paper/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={course.thumbnail_url}
                        alt=""
                        className="h-11 w-16 shrink-0 rounded-lg border border-stone-200 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-bold text-ink">{course.title}</p>
                        <p className="truncate text-xs text-ink/60">
                          /{course.slug}{' '}
                          {course.page_count ? `• ${course.page_count}p` : ''}
                          {course.has_solutions
                            ? ` + ${course.solution_page_count || ''}p Solutions`
                            : ''}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <Badge tone={course.category === 'ROADMAP' ? 'blue' : 'violet'}>
                      {categoryLabel(course.category)}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 font-bold text-ink">
                    {formatINR(course.price_paise)}
                  </td>
                  <td className="px-4 py-4 text-ink/75">{course.enrolled_count}</td>
                  <td className="px-4 py-4 font-semibold text-limeDark">
                    {formatINR(course.revenue_paise)}
                  </td>
                  <td className="px-4 py-4">
                    {course.is_archived ? (
                      <Badge tone="red">Archived</Badge>
                    ) : course.is_published ? (
                      <Badge tone="emerald">Published</Badge>
                    ) : (
                      <Badge tone="slate">Draft</Badge>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => openEdit(course)}
                        className="rounded-lg border border-stone-300 bg-white p-2 text-ink/75 hover:border-cobalt hover:text-cobalt"
                        title="Edit course or replace PDF"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      {!course.is_archived && (
                        <>
                          <button
                            disabled={busyId === course.id}
                            onClick={() => onTogglePublish(course)}
                            className="rounded-lg border border-stone-300 bg-white p-2 text-ink/75 hover:border-cobalt hover:text-cobalt disabled:opacity-50"
                            title={course.is_published ? 'Unpublish (move to Draft)' : 'Publish'}
                          >
                            {course.is_published ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            disabled={busyId === course.id}
                            onClick={() => onArchive(course)}
                            className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                            title="Archive (soft-delete)"
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {courses.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-ink/55">
                    No courses uploaded yet. Click &ldquo;Upload Course&rdquo; to add your first PDF.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-stone-300 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-ink">Edit Course</h3>
              <button
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-ink/60 hover:bg-stone-100 hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Title</label>
                <input
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-ink focus:border-cobalt focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Price (₹ INR)
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-ink focus:border-cobalt focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Pages</label>
                  <input
                    type="number"
                    min="1"
                    value={editPages}
                    onChange={(e) => setEditPages(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-ink focus:border-cobalt focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Short Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={editShortDesc}
                  onChange={(e) => setEditShortDesc(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-ink focus:border-cobalt focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Replace Main Private PDF (optional)
                </label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setEditPdf(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-ink/75 file:mr-3 file:rounded-lg file:border-0 file:bg-stone-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-ink hover:file:bg-stone-200"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  {editing.has_solutions
                    ? 'Replace Bundled Solutions PDF (optional)'
                    : 'Attach Bundled Solutions PDF (optional)'}
                </label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setEditSolutionPdf(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-ink/75 file:mr-3 file:rounded-lg file:border-0 file:bg-limeSoft file:px-3 file:py-2 file:text-xs file:font-semibold file:text-ink hover:file:bg-limehl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={saving}>
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default CourseTable;
