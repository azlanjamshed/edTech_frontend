import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import AdminSidebar from '../components/admin/AdminSidebar';
import CourseUploadForm from '../components/admin/CourseUploadForm';
import Seo from '../components/Seo';

export const AdminUploadCoursePage = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (formData) => {
    setSubmitting(true);
    setError('');
    try {
      await apiClient.post(ENDPOINTS.ADMIN.COURSES, formData);
      navigate('/admin/courses');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row">
      <Seo title="Admin — Upload Course" noIndex />
      <AdminSidebar />

      <main className="flex-1 p-5 sm:p-8">
        <div className="max-w-4xl">
          <h1 className="font-display text-3xl font-bold text-ink">Upload New PDF Course</h1>
          <p className="mt-1 text-sm text-ink/70">
            Thumbnails and optional sample previews go to public storage; the full paid PDF is
            saved strictly inside private storage.
          </p>

          <div className="mt-7 rounded-3xl border border-stone-300 bg-white p-6 shadow-card sm:p-8">
            <CourseUploadForm onSubmit={handleUpload} submitting={submitting} error={error} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminUploadCoursePage;
