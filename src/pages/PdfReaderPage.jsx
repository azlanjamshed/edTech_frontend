/* ============================================================================
 * PREVIOUS PDF READER PAGE CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BookOpen, CheckCircle2 } from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import SecurePdfViewer from '../components/SecurePdfViewer';
import Seo from '../components/Seo';

export const PdfReaderPage = () => {
  const { pdfId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const activeDoc = searchParams.get('doc') === 'solutions' ? 'solutions' : 'questions';

  const [baseTitle, setBaseTitle] = useState(
    location.state?.title || 'Protected Study Material'
  );
  const [hasSolutions, setHasSolutions] = useState(
    Boolean(location.state?.hasSolutions || activeDoc === 'solutions')
  );

  // Hydrate pack metadata on direct refresh so the Questions/Solutions switcher stays available
  useEffect(() => {
    if (location.state?.hasSolutions !== undefined && location.state?.title) {
      return undefined;
    }
    let ignore = false;
    apiClient
      .get(ENDPOINTS.STUDENT.MY_COURSES)
      .then((res) => {
        if (ignore) return;
        const match = (res.data?.data?.items || []).find((c) => c.pdf_id === pdfId);
        if (match) {
          setBaseTitle(match.title);
          setHasSolutions(Boolean(match.has_solutions));
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [pdfId, location.state?.hasSolutions, location.state?.title]);

  const handleSwitchDoc = (nextDoc) => {
    if (nextDoc === activeDoc) return;
    if (nextDoc === 'solutions') {
      setSearchParams({ doc: 'solutions' }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const docSwitcher = hasSolutions ? (
    <div className="flex items-center gap-0.5 rounded-full border border-white/15 bg-white/5 p-0.5">
      <button
        type="button"
        onClick={() => handleSwitchDoc('questions')}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
          activeDoc === 'questions'
            ? 'bg-limehl text-ink shadow-sm'
            : 'text-stone-300 hover:text-white'
        }`}
      >
        <BookOpen className="h-3 w-3" />
        Questions
      </button>
      <button
        type="button"
        onClick={() => handleSwitchDoc('solutions')}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
          activeDoc === 'solutions'
            ? 'bg-limehl text-ink shadow-sm'
            : 'text-stone-300 hover:text-white'
        }`}
      >
        <CheckCircle2 className="h-3 w-3" />
        Solutions
      </button>
    </div>
  ) : null;

  return (
    <>
      <Seo
        title={activeDoc === 'solutions' ? `${baseTitle} — Solutions` : baseTitle}
        noIndex
      />
      <SecurePdfViewer
      streamUrl={ENDPOINTS.STUDENT.STREAM(pdfId, activeDoc)}
      progressId={activeDoc === 'solutions' ? `${pdfId}_solutions` : pdfId}
      title={activeDoc === 'solutions' ? `${baseTitle} — Solutions` : baseTitle}
      watermarkText={user?.email ? `${user.email} • NotesForge` : 'NotesForge Protected'}
      badgeLabel={
        activeDoc === 'solutions'
          ? 'Bundled Solutions PDF • View-Only'
          : 'Licensed Student Copy • View-Only'
      }
      headerControls={docSwitcher}
      onBack={() => navigate('/my-courses')}
    />
    </>
  );
};

export default PdfReaderPage;
 * ============================================================================ */

import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BookOpen, CheckCircle2 } from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import SecurePdfViewer from '../components/SecurePdfViewer';
import Seo from '../components/Seo';

export const PdfReaderPage = () => {
  const { pdfId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const activeDoc = searchParams.get('doc') === 'solutions' ? 'solutions' : 'questions';

  const [baseTitle, setBaseTitle] = useState(
    location.state?.title || 'Protected Study Material'
  );
  const [hasSolutions, setHasSolutions] = useState(
    Boolean(location.state?.hasSolutions || activeDoc === 'solutions')
  );

  // Hydrate pack metadata on direct refresh so the Questions/Solutions switcher stays available
  useEffect(() => {
    if (location.state?.hasSolutions !== undefined && location.state?.title) {
      return undefined;
    }
    let ignore = false;
    apiClient
      .get(ENDPOINTS.STUDENT.MY_COURSES)
      .then((res) => {
        if (ignore) return;
        const match = (res.data?.data?.items || []).find((c) => c.pdf_id === pdfId);
        if (match) {
          setBaseTitle(match.title);
          setHasSolutions(Boolean(match.has_solutions));
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [pdfId, location.state?.hasSolutions, location.state?.title]);

  const handleSwitchDoc = (nextDoc) => {
    if (nextDoc === activeDoc) return;
    if (nextDoc === 'solutions') {
      setSearchParams({ doc: 'solutions' }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const docSwitcher = hasSolutions ? (
    <div className="flex items-center gap-0.5 rounded-full border border-white/15 bg-white/10 p-0.5">
      <button
        type="button"
        onClick={() => handleSwitchDoc('questions')}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-all ${
          activeDoc === 'questions'
            ? 'bg-[#0099FF] text-[#050C6C] shadow-sm'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        <BookOpen className="h-3 w-3" />
        Questions
      </button>
      <button
        type="button"
        onClick={() => handleSwitchDoc('solutions')}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-all ${
          activeDoc === 'solutions'
            ? 'bg-[#0099FF] text-[#050C6C] shadow-sm'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        <CheckCircle2 className="h-3 w-3" />
        Solutions
      </button>
    </div>
  ) : null;

  return (
    <>
      <Seo
        title={activeDoc === 'solutions' ? `${baseTitle} — Solutions` : baseTitle}
        noIndex
      />
      <SecurePdfViewer
        streamUrl={ENDPOINTS.STUDENT.STREAM(pdfId, activeDoc)}
        progressId={activeDoc === 'solutions' ? `${pdfId}_solutions` : pdfId}
        title={activeDoc === 'solutions' ? `${baseTitle} — Solutions` : baseTitle}
        watermarkText={user?.email ? `${user.email} • NotesForge` : 'NotesForge Protected'}
        badgeLabel={
          activeDoc === 'solutions'
            ? 'Bundled Solutions PDF • View-Only'
            : 'Licensed Student Copy • View-Only'
        }
        headerControls={docSwitcher}
        onBack={() => navigate('/my-courses')}
      />
    </>
  );
};

export default PdfReaderPage;
