/**
 * usePDFs.js — PDF document management hook.
 * Talks to /api/pdf/* endpoints on the backend.
 */

import { useState, useCallback } from 'react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

export function usePDFs(authHeaders) {
  const [pdfs, setPdfs]         = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [error, setError]       = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const fetchPDFs = useCallback(async () => {
    setLoadingList(true);
    setError(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/pdf/list`, { headers: authHeaders });
      if (!res.ok) throw new Error(`Failed to load PDFs: ${res.status}`);
      setPdfs(await res.json());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingList(false);
    }
  }, [authHeaders]);

  const uploadPDF = useCallback(async (file) => {
    setUploading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch(`${BACKEND_URL}/api/pdf/upload`, {
        method:  'POST',
        headers: authHeaders,   // no Content-Type — browser sets multipart boundary
        body:    form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setSuccessMsg(`✅ "${data.filename}" uploaded — ${data.pages} pages, ${data.text_chars.toLocaleString()} chars extracted`);
      await fetchPDFs();
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  }, [authHeaders, fetchPDFs]);

  const deletePDF = useCallback(async (docId) => {
    setError(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/pdf/${docId}`, {
        method:  'DELETE',
        headers: authHeaders,
      });
      if (!res.ok) throw new Error('Delete failed');
      setPdfs(prev => prev.filter(p => p.id !== docId));
    } catch (e) {
      setError(e.message);
    }
  }, [authHeaders]);

  return { pdfs, uploading, loadingList, error, successMsg, fetchPDFs, uploadPDF, deletePDF };
}
