const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status, code = 'API_ERROR', details = undefined) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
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
  const res = await fetch(`${API_BASE_URL}/api/health`);
  return parseResponse(res);
}

export async function fetchSamples() {
  const res = await fetch(`${API_BASE_URL}/api/samples`);
  return parseResponse(res);
}

export async function analyzeUploadedFile({ file, title, saveToHistory = true }) {
  const formData = new FormData();
  formData.append('file', file);
  if (title) formData.append('title', title);
  formData.append('saveToHistory', String(saveToHistory));

  const res = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse(res);
}

export async function analyzePastedText({ contractText, title, saveToHistory = true }) {
  const res = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contractText, title, saveToHistory }),
  });
  return parseResponse(res);
}

export async function analyzeSampleContract({ sampleId, saveToHistory = true }) {
  const res = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sampleId, saveToHistory }),
  });
  return parseResponse(res);
}

export async function fetchHistory(limit = 30) {
  const res = await fetch(`${API_BASE_URL}/api/history?limit=${encodeURIComponent(limit)}`);
  return parseResponse(res);
}

export async function fetchHistoryItem(id) {
  const res = await fetch(`${API_BASE_URL}/api/history/${encodeURIComponent(id)}`);
  return parseResponse(res);
}

export async function saveHistoryItem(payload) {
  const res = await fetch(`${API_BASE_URL}/api/history`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function deleteHistoryItem(id) {
  const res = await fetch(`${API_BASE_URL}/api/history/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return parseResponse(res);
}
