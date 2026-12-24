import {
  AlertTriangle,
  ArrowLeftRight,
  FileUp,
  History,
  Loader2,
  Scale,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  analyzePastedText,
  analyzeSampleContract,
  analyzeUploadedFile,
  fetchHistory,
  fetchHistoryItem,
} from '../services/api.js';
import { buildOfferComparisonRows } from '../utils/offerCompareUtils.js';

const SEVERITY_BADGE = {
  High: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300',
  Medium:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300',
  Low: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/50 dark:text-sky-300',
  None: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300',
};

function OfferInputCard({
  slotLabel,
  record,
  onSetRecord,
  activeRecord,
  historyItems,
  samples,
}) {
  const [pasteText, setPasteText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyzePaste = async () => {
    setError('');
    if (pasteText.trim().length < 30) {
      setError('Paste at least 30 characters of offer letter text.');
      return;
    }
    setLoading(true);
    try {
      const res = await analyzePastedText({
        contractText: pasteText.trim(),
        title: `${slotLabel} Offer Letter`,
        analyzeWithoutSaving: true,
      });
      onSetRecord(res);
    } catch (err) {
      setError(err?.message || 'Could not analyze offer letter.');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setLoading(true);
    try {
      const res = await analyzeUploadedFile({
        file,
        title: file.name,
        analyzeWithoutSaving: true,
      });
      onSetRecord(res);
    } catch (err) {
      setError(err?.message || 'Could not analyze uploaded file.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = async (sampleId) => {
    if (!sampleId) return;
    setError('');
    setLoading(true);
    try {
      const res = await analyzeSampleContract({
        sampleId,
        analyzeWithoutSaving: true,
      });
      onSetRecord(res);
    } catch (err) {
      setError(err?.message || 'Could not analyze demo contract.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadHistory = async (id) => {
    if (!id) return;
    setError('');
    setLoading(true);
    try {
      const data = await fetchHistoryItem(id);
      if (data?.item) {
        onSetRecord({
          title: data.item.title,
          sourceType: data.item.sourceType,
          contractText: data.item.contractText,
          analysis: data.item.analysis,
          meta: data.item.meta,
        });
      }
    } catch (err) {
      setError(err?.message || 'Could not load saved history item.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#11141B]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
            {slotLabel}
          </span>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {record ? record.title || record.analysis.document_type : 'Select or paste an offer letter'}
          </h3>
        </div>
        {record && (
          <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-xs font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
            Score {record.analysis.overall_risk_score}/100
          </span>
        )}
      </div>

      {/* Quick loaders */}
      <div className="flex flex-wrap gap-2">
        {activeRecord && (
          <button
            type="button"
            disabled={loading}
            onClick={() => onSetRecord(activeRecord)}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          >
            <Sparkles className="h-3 w-3 text-indigo-500" />
            Use Active Analysis
          </button>
        )}

        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          <FileUp className="h-3 w-3" />
          Upload PDF/TXT
          <input
            type="file"
            accept=".pdf,.txt,.png,.jpg,.jpeg,.webp"
            className="hidden"
            onChange={handleUploadFile}
          />
        </label>

        {samples.length > 0 && (
          <select
            defaultValue=""
            disabled={loading}
            onChange={(e) => {
              handleLoadSample(e.target.value);
              e.target.value = '';
            }}
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          >
            <option value="" disabled>
              Load Fictional Demo...
            </option>
            {samples.map((s) => (
              <option key={s.id} value={s.id}>
                {s.shortTitle || s.title}
              </option>
            ))}
          </select>
        )}

        {historyItems.length > 0 && (
          <select
            defaultValue=""
            disabled={loading}
            onChange={(e) => {
              handleLoadHistory(e.target.value);
              e.target.value = '';
            }}
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          >
            <option value="" disabled>
              Load Saved History...
            </option>
            {historyItems.map((h) => (
              <option key={h.id} value={h.id}>
                {h.title} ({h.overallRiskScore}/100)
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Paste box */}
      <div className="space-y-2">
        <textarea
          rows={4}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder={`Paste ${slotLabel} offer letter text here to analyze without saving...`}
          className="custom-scrollbar w-full rounded-lg border border-zinc-200 bg-zinc-50/60 p-2.5 font-mono text-[11px] text-zinc-900 placeholder:font-sans placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-100"
        />
        <div className="flex items-center justify-between gap-2">
          {error ? (
            <span className="text-[11px] text-rose-600 dark:text-rose-400">{error}</span>
          ) : (
            <span className="text-[11px] text-zinc-400">PII masked automatically</span>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={handleAnalyzePaste}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Analyze {slotLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function OfferCompareView({ activeRecord, samples = [], authState }) {
  const [offerA, setOfferA] = useState(() => activeRecord || null);
  const [offerB, setOfferB] = useState(null);
  const [historyItems, setHistoryItems] = useState([]);

  useEffect(() => {
    if (!offerA && activeRecord) {
      setOfferA(activeRecord);
    }
  }, [activeRecord, offerA]);

  useEffect(() => {
    if (authState?.status !== 'signed_in') return;
    fetchHistory(20)
      .then((res) => setHistoryItems(res.items || []))
      .catch(() => {});
  }, [authState?.status]);

  const comparisonRows = useMemo(
    () => buildOfferComparisonRows(offerA, offerB),
    [offerA, offerB]
  );

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            <ArrowLeftRight className="h-5 w-5 text-indigo-500" />
            Compare Two Offer Letters Side by Side
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Compare pay, service bond, notice period, non-compete, and IP assignment between two
            offers using verified clause citations.
          </p>
        </div>
      </div>

      {/* Offer A & Offer B Selectors */}
      <div className="grid gap-5 lg:grid-cols-2">
        <OfferInputCard
          slotLabel="Offer A"
          record={offerA}
          onSetRecord={setOfferA}
          activeRecord={activeRecord}
          historyItems={historyItems}
          samples={samples}
        />
        <OfferInputCard
          slotLabel="Offer B"
          record={offerB}
          onSetRecord={setOfferB}
          activeRecord={activeRecord}
          historyItems={historyItems}
          samples={samples}
        />
      </div>

      {/* Side-by-Side Comparison Matrix */}
      <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-[#11141B]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 px-4 py-3.5 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-indigo-500" />
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Clause-by-Clause Offer Matrix
            </h2>
          </div>
          <span className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            <Scale className="h-3.5 w-3.5" />
            India note: Post-employment non-competes are generally void under Sec. 27 Contract Act; ask a lawyer.
          </span>
        </div>

        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
          {comparisonRows.map((row) => (
            <div key={row.key} className="grid gap-4 p-4 lg:grid-cols-12">
              <div className="lg:col-span-2">
                <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                  {row.label}
                </p>
              </div>

              {[
                { label: 'Offer A', data: row.a },
                { label: 'Offer B', data: row.b },
              ].map((side) => (
                <div
                  key={side.label}
                  className="rounded-xl border border-zinc-200/70 bg-zinc-50/60 p-3.5 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-900/40"
                >
                  {!side.data ? (
                    <p className="text-xs italic text-zinc-400">
                      Load or analyze {side.label} above to compare {row.label.toLowerCase()}.
                    </p>
                  ) : (
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-zinc-500">
                          {side.label}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {side.data.isUnverified && (
                            <span className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                              <AlertTriangle className="h-2.5 w-2.5" />
                              Unverified
                            </span>
                          )}
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                              SEVERITY_BADGE[side.data.highestSeverity] || SEVERITY_BADGE.None
                            }`}
                          >
                            {side.data.highestSeverity === 'None'
                              ? 'No Red Flag'
                              : `${side.data.highestSeverity} Risk`}
                          </span>
                        </div>
                      </div>

                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {side.data.summaryValue}
                      </p>

                      {side.data.riskNote && (
                        <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {side.data.riskNote}
                        </p>
                      )}

                      {side.data.quote && (
                        <blockquote className="border-l-2 border-zinc-300 pl-2.5 font-mono text-[11px] text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
                          &ldquo;{side.data.quote}&rdquo;
                        </blockquote>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
