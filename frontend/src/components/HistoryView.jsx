import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Database,
  FileText,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { deleteHistoryItem, fetchHistory, fetchHistoryItem } from '../services/api.js';
import { ensureAnonymousUser } from '../services/firebaseAuth.js';

function getScoreBadgeClass(score) {
  if (score >= 65) {
    return 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300';
  }
  if (score >= 31) {
    return 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300';
  }
  return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300';
}

export function HistoryView({ authState, onOpenRecord, onGoToAnalyze }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState(null);
  const [openingId, setOpeningId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setErrorState(null);

    if (authState?.status === 'unconfigured') {
      setErrorState({
        code: 'FIREBASE_CLIENT_UNCONFIGURED',
        message:
          'Firebase client config (VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID) is not configured for Anonymous Auth.',
      });
      setLoading(false);
      return;
    }

    if (authState?.status === 'error' && authState?.error) {
      setErrorState({
        code: 'AUTH_CONFIG_ERROR',
        message: authState.error,
      });
      setLoading(false);
      return;
    }

    try {
      if (authState?.status !== 'signed_in') {
        const authRes = await ensureAnonymousUser();
        if (authRes?.status === 'error') {
          setErrorState({
            code: 'AUTH_CONFIG_ERROR',
            message: authRes.error,
          });
          setLoading(false);
          return;
        }
      }
      const data = await fetchHistory(40);
      setItems(data.items || []);
    } catch (err) {
      setErrorState({
        code: err.code || 'HISTORY_ERROR',
        message: err.message || 'Unable to load saved analyses.',
      });
    } finally {
      setLoading(false);
    }
  }, [authState?.status, authState?.error]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleOpen = async (id) => {
    setOpeningId(id);
    try {
      const data = await fetchHistoryItem(id);
      if (data?.item) {
        onOpenRecord({
          title: data.item.title,
          sourceType: data.item.sourceType,
          isFictionalDemo: data.item.sourceType === 'demo',
          contractText: data.item.contractText,
          analysis: data.item.analysis,
          meta: data.item.meta,
          persistence: { saved: true, id: data.item.id },
        });
      }
    } catch (err) {
      setErrorState({
        code: err.code || 'OPEN_ERROR',
        message: err.message || 'Could not open saved analysis.',
      });
    } finally {
      setOpeningId(null);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteHistoryItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setErrorState({
        code: err.code || 'DELETE_ERROR',
        message: err.message || 'Could not delete saved analysis.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            <Database className="h-5 w-5 text-indigo-500" />
            Private Saved History
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
            Scoped strictly to your Firebase Anonymous Auth session UID (binary uploads &amp; raw PII
            are never stored).
          </p>
        </div>

        <button
          type="button"
          onClick={loadHistory}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-zinc-200 bg-white py-16 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-[#11141B]">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading your analyses from Firestore...
        </div>
      ) : errorState ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 dark:border-amber-900/50 dark:bg-amber-950/30">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="space-y-2 text-sm text-amber-900 dark:text-amber-200">
              <p className="font-semibold">
                {errorState.code === 'FIRESTORE_NOT_CONFIGURED' ||
                errorState.code === 'FIREBASE_CLIENT_UNCONFIGURED'
                  ? 'Firebase Auth & History Not Configured'
                  : errorState.code === 'AUTH_REQUIRED' || errorState.code === 'INVALID_AUTH_TOKEN'
                    ? 'Anonymous Session Required'
                    : 'History Unavailable'}
              </p>
              <p className="text-xs leading-relaxed opacity-90">{errorState.message}</p>
              <p className="text-xs opacity-80">
                You can still use &ldquo;Analyze without saving&rdquo;, run demo contracts, export
                Markdown, and print PDFs. To enable private per-user history, enable{' '}
                <strong>Anonymous Sign-In</strong> in Firebase Auth, add{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px] dark:bg-amber-900/60">
                  VITE_FIREBASE_*
                </code>{' '}
                in <code className="font-mono text-[11px]">frontend/.env</code>, and configure{' '}
                <code className="font-mono text-[11px]">FIREBASE_*</code> Admin credentials in{' '}
                <code className="font-mono text-[11px]">backend/.env</code>.
              </p>
            </div>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-[#11141B]">
          <FileText className="mx-auto h-8 w-8 text-zinc-400" />
          <h2 className="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">
            No saved analyses for your session yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-zinc-500 dark:text-zinc-400">
            Analyze a contract without checking &ldquo;Analyze without saving&rdquo; to persist your
            private report here. Legacy ownerless records are hidden automatically.
          </p>
          <button
            type="button"
            onClick={onGoToAnalyze}
            className="mt-5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Analyze a Contract
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-300 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-[#11141B] dark:hover:border-zinc-700"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${getScoreBadgeClass(
                      item.overallRiskScore
                    )}`}
                  >
                    Risk {item.overallRiskScore}/100
                  </span>
                  <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {item.documentType}
                  </span>
                  <span className="text-[11px] text-zinc-500 uppercase">{item.sourceType}</span>
                </div>

                <h3 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {item.title}
                </h3>

                <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                  <span>{item.riskVerdict}</span>
                  <span>
                    {item.redFlagCounts?.high || 0} High · {item.redFlagCounts?.medium || 0} Med ·{' '}
                    {item.redFlagCounts?.low || 0} Low
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled={openingId === item.id}
                  onClick={() => handleOpen(item.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  {openingId === item.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  )}
                  Open
                </button>

                {confirmDeleteId === item.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={deletingId === item.id}
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                    >
                      {deletingId === item.id ? 'Deleting...' : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-lg border border-zinc-200 px-2 py-1.5 text-xs text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item.id)}
                    aria-label="Delete saved analysis"
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-rose-900 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
