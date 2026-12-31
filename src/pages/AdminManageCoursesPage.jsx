/* ============================================================================
 * PREVIOUS ADMIN MANAGE COURSES PAGE CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud } from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import AdminSidebar from '../components/admin/AdminSidebar';
import CourseTable from '../components/admin/CourseTable';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import Seo from '../components/Seo';

export const AdminManageCoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [includeArchived, setIncludeArchived] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchCourses = async (showArchived = includeArchived) => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get(ENDPOINTS.ADMIN.COURSES, {
        params: { includeArchived: showArchived ? 'true' : 'false' },
      });
      setCourses(res.data.data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses(includeArchived);
  }, [includeArchived]);

  const handleTogglePublish = async (course) => {
    setBusyId(course.id);
    setMessage('');
    setError('');
    try {
      const fd = new FormData();
      fd.append('is_published', String(!course.is_published));
      await apiClient.patch(ENDPOINTS.ADMIN.COURSE_BY_ID(course.id), fd);
      setMessage(`${course.title} is now ${!course.is_published ? 'Published' : 'set to Draft'}.`);
      await fetchCourses();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleArchive = async (course) => {
    const confirmed = window.confirm(
      `Archive "${course.title}"? Existing students keep access, and it will be hidden from the storefront.`
    );
    if (!confirmed) return;

    setBusyId(course.id);
    setMessage('');
    setError('');
    try {
      await apiClient.delete(ENDPOINTS.ADMIN.COURSE_BY_ID(course.id));
      setMessage(`${course.title} has been archived.`);
      await fetchCourses();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdate = async (id, formData) => {
    setMessage('');
    setError('');
    try {
      await apiClient.patch(ENDPOINTS.ADMIN.COURSE_BY_ID(id), formData);
      setMessage('Course updated successfully.');
      await fetchCourses();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row">
      <Seo title="Admin — Manage Courses" noIndex />
      <AdminSidebar />
      <main className="flex-1 p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-3xl font-bold text-ink">Manage Courses</h1>
            <p className="mt-1 text-sm text-ink/70">Edit pricing, toggle draft/published visibility, replace private PDFs, or archive courses.</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-ink">
              <input type="checkbox" checked={includeArchived} onChange={(e) => setIncludeArchived(e.target.checked)} className="h-3.5 w-3.5 rounded border-stone-300 text-cobalt" />
              Show Archived
            </label>
            <Link to="/admin/upload"><Button variant="primary" size="sm"><UploadCloud className="h-4 w-4" />Upload Course</Button></Link>
          </div>
        </div>
        {message && <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{message}</div>}
        {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}
        <div className="mt-6">
          {loading ? <Loader label="Loading courses..." /> : <CourseTable courses={courses} busyId={busyId} onTogglePublish={handleTogglePublish} onArchive={handleArchive} onUpdate={handleUpdate} />}
        </div>
      </main>
    </div>
  );
};

export default AdminManageCoursesPage;
 * ============================================================================ */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud } from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import AdminSidebar from '../components/admin/AdminSidebar';
import CourseTable from '../components/admin/CourseTable';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import Seo from '../components/Seo';

export const AdminManageCoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [includeArchived, setIncludeArchived] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchCourses = async (showArchived = includeArchived) => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get(ENDPOINTS.ADMIN.COURSES, {
        params: { includeArchived: showArchived ? 'true' : 'false' },
      });
      setCourses(res.data.data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses(includeArchived);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [includeArchived]);

  const handleTogglePublish = async (course) => {
    setBusyId(course.id);
    setMessage('');
    setError('');
    try {
      const fd = new FormData();
      fd.append('is_published', String(!course.is_published));
      await apiClient.patch(ENDPOINTS.ADMIN.COURSE_BY_ID(course.id), fd);
      setMessage(
        `${course.title} is now ${!course.is_published ? 'Published' : 'set to Draft'}.`
      );
      await fetchCourses();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleArchive = async (course) => {
    const confirmed = window.confirm(
      `Archive "${course.title}"? Existing students keep access, and it will be hidden from the storefront.`
    );
    if (!confirmed) return;

    setBusyId(course.id);
    setMessage('');
    setError('');
    try {
      await apiClient.delete(ENDPOINTS.ADMIN.COURSE_BY_ID(course.id));
      setMessage(`${course.title} has been archived.`);
      await fetchCourses();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdate = async (id, formData) => {
    setMessage('');
    setError('');
    try {
      await apiClient.patch(ENDPOINTS.ADMIN.COURSE_BY_ID(id), formData);
      setMessage('Course updated successfully.');
      await fetchCourses();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row">
      <Seo title="Admin — Manage Courses" noIndex />
      <AdminSidebar />

      <main className="flex-1 p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#050C6C]">
              Manage Courses
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Edit pricing, toggle draft/published visibility, replace private PDFs, or archive
              courses.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#050C6C] shadow-sm">
              <input
                type="checkbox"
                checked={includeArchived}
                onChange={(e) => setIncludeArchived(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-[#0B66D1]"
              />
              Show Archived
            </label>
            <Link to="/admin/upload">
              <Button variant="primary" size="sm">
                <UploadCloud className="h-4 w-4" />
                Upload course
              </Button>
            </Link>
          </div>
        </div>

        {message && (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="mt-6">
          {loading ? (
            <Loader label="Loading courses..." />
          ) : (
            <CourseTable
              courses={courses}
              busyId={busyId}
              onTogglePublish={handleTogglePublish}
              onArchive={handleArchive}
              onUpdate={handleUpdate}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminManageCoursesPage;
