import { getCurrentIdToken } from './firebaseAuth.js';

const RAW_API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
const IS_LOCALHOST =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const API_BASE_URL = RAW_API_BASE_URL || (IS_LOCALHOST ? 'http://localhost:5000' : '');

export class ApiError extends Error {
  constructor(message, status, code = 'API_ERROR', details = undefined) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function getBaseUrl() {
  if (!API_BASE_URL) {
    throw new ApiError(
      'Backend API URL (VITE_API_BASE_URL) is not configured for this deployed site. Deploy backend/ to Render, add VITE_API_BASE_URL in Vercel Environment Variables, set CORS_ORIGIN on Render, and redeploy Vercel.',
      0,
      'API_URL_NOT_CONFIGURED'
    );
  }
  return API_BASE_URL;
}

async function buildAuthHeaders(extra = {}) {
  const token = await getCurrentIdToken();
  return token
    ? {
        ...extra,
        Authorization: `Bearer ${token}`,
      }
    : { ...extra };
}

async function parseResponse(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      `Request failed with status ${response.status}.`;
    const code = payload?.error?.code || 'HTTP_ERROR';
    throw new ApiError(message, response.status, code, payload?.error?.details);
  }

  return payload;
}

export async function fetchHealth() {
  const res = await fetch(`${getBaseUrl()}/api/health`);
  return parseResponse(res);
}

export async function fetchSamples() {
  const res = await fetch(`${getBaseUrl()}/api/samples`);
  return parseResponse(res);
}

export async function extractDocumentText({ file }) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${getBaseUrl()}/api/analyze/extract`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse(res);
}

export async function analyzeUploadedFile({
  file,
  title,
  analyzeWithoutSaving = false,
  includeHindi = false,
}) {
  const formData = new FormData();
  formData.append('file', file);
  if (title) formData.append('title', title);
  formData.append('analyzeWithoutSaving', String(analyzeWithoutSaving));
  formData.append('saveToHistory', String(!analyzeWithoutSaving));
  formData.append('includeHindi', String(includeHindi));

  const headers = await buildAuthHeaders();
  const res = await fetch(`${getBaseUrl()}/api/analyze`, {
    method: 'POST',
    headers,
    body: formData,
  });
  return parseResponse(res);
}

export async function analyzePastedText({
  contractText,
  title,
  analyzeWithoutSaving = false,
  includeHindi = false,
}) {
  const headers = await buildAuthHeaders({ 'Content-Type': 'application/json' });
  const res = await fetch(`${getBaseUrl()}/api/analyze`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      contractText,
      title,
      analyzeWithoutSaving,
      saveToHistory: !analyzeWithoutSaving,
      includeHindi,
    }),
  });
  return parseResponse(res);
}

export async function analyzeSampleContract({
  sampleId,
  analyzeWithoutSaving = false,
  includeHindi = false,
}) {
  const headers = await buildAuthHeaders({ 'Content-Type': 'application/json' });
  const res = await fetch(`${getBaseUrl()}/api/analyze`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      sampleId,
      analyzeWithoutSaving,
      saveToHistory: !analyzeWithoutSaving,
      includeHindi,
    }),
  });
  return parseResponse(res);
}

export async function translateAnalysisToHindi(analysis) {
  const res = await fetch(`${getBaseUrl()}/api/analyze/hindi`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      analysis: {
        executive_summary: analysis.executive_summary,
        red_flags: (analysis.red_flags || []).map((f) => ({
          id: f.id,
          clause_title: f.clause_title,
          plain_english_risk: f.plain_english_risk,
          negotiation_question: f.negotiation_question,
        })),
      },
    }),
  });
  return parseResponse(res);
}

export async function fetchHistory(limit = 30) {
  const headers = await buildAuthHeaders();
  const res = await fetch(`${getBaseUrl()}/api/history?limit=${encodeURIComponent(limit)}`, {
    headers,
  });
  return parseResponse(res);
}

export async function fetchHistoryItem(id) {
  const headers = await buildAuthHeaders();
  const res = await fetch(`${getBaseUrl()}/api/history/${encodeURIComponent(id)}`, {
    headers,
  });
  return parseResponse(res);
}

export async function saveHistoryItem(payload) {
  const headers = await buildAuthHeaders({ 'Content-Type': 'application/json' });
  const res = await fetch(`${getBaseUrl()}/api/history`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function deleteHistoryItem(id) {
  const headers = await buildAuthHeaders();
  const res = await fetch(`${getBaseUrl()}/api/history/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers,
  });
  return parseResponse(res);
}
