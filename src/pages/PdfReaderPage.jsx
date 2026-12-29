import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import SecurePdfViewer from '../components/SecurePdfViewer';

export const PdfReaderPage = () => {
  const { pdfId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const initialTitle = location.state?.title || 'Protected Study Material';

  return (
    <SecurePdfViewer
      streamUrl={ENDPOINTS.STUDENT.STREAM(pdfId)}
      progressId={pdfId}
      title={initialTitle}
      watermarkText={user?.email ? `${user.email} • NotesForge` : 'NotesForge Protected'}
      badgeLabel="Licensed Student Copy • View-Only"
      onBack={() => navigate('/my-courses')}
    />
  );
};

export default PdfReaderPage;
