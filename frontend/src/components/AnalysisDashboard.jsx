import {
  BookmarkCheck,
  BookmarkPlus,
  Download,
  GitCompare,
  Languages,
  Loader2,
  Lock,
  Plus,
  Printer,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { saveHistoryItem, translateAnalysisToHindi } from '../services/api.js';
import { downloadMarkdownReport } from '../utils/exportMarkdown.js';
import { DocumentViewer } from './DocumentViewer.jsx';
import { ExecutiveSummaryCard } from './ExecutiveSummaryCard.jsx';
import { ExitCalculatorCard } from './ExitCalculatorCard.jsx';
import { IntelligenceTabs } from './IntelligenceTabs.jsx';
import { KpiStrip } from './KpiStrip.jsx';
import { NegotiationEmailPanel } from './NegotiationEmailPanel.jsx';
import { ScoreBreakdownCard } from './ScoreBreakdownCard.jsx';

export function AnalysisDashboard({
  record,
  health,
  authState,
  onUpdatePersistence,
  onUpdateAnalysis,
  onNewAnalysis,
  onOpenCompare,
}) {
  const { title, sourceType, isFictionalDemo, contractText, analysis, meta, persistence } = record;

  const [activeTab, setActiveTab] = useState('red-flags');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [activeHighlight, setActiveHighlight] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState('');

  const [explanationLang, setExplanationLang] = useState(() =>
    analysis?.hindi_explanations ? 'bilingual' : 'en'
  );
  const [translatingHindi, setTranslatingHindi] = useState(false);
  const [hindiError, setHindiError] = useState('');

  const [selectedFlagIds, setSelectedFlagIds] = useState(() => {
    const highFlags = analysis.red_flags.filter((f) => f.severity === 'High');
    const defaults = highFlags.length > 0 ? highFlags : analysis.red_flags.slice(0, 2);
    return new Set(defaults.map((f) => f.id));
  });

  const [selectedMissing, setSelectedMissing] = useState(() => new Set());

  useEffect(() => {
    const highFlags = analysis.red_flags.filter((f) => f.severity === 'High');
    const defaults = highFlags.length > 0 ? highFlags : analysis.red_flags.slice(0, 2);
    setSelectedFlagIds(new Set(defaults.map((f) => f.id)));
    setSelectedMissing(new Set());
    setActiveHighlight(null);
    setActiveTab('red-flags');
    setSeverityFilter('All');
    setSaveFeedback('');
    setHindiError('');
    setExplanationLang(analysis?.hindi_explanations ? 'bilingual' : 'en');
  }, [record]);

  const handleSelectLanguage = async (nextLang) => {
    setHindiError('');
    if (nextLang === 'en' || analysis.hindi_explanations) {
      setExplanationLang(nextLang);
      return;
    }

    setTranslatingHindi(true);
    try {
      const res = await translateAnalysisToHindi(analysis);
      if (res?.hindi_explanations) {
        onUpdateAnalysis?.({
          ...analysis,
          hindi_explanations: res.hindi_explanations,
        });
        setExplanationLang(nextLang);
      }
    } catch (err) {
      setHindiError(err?.message || 'Could not generate Hindi explanations.');
    } finally {
      setTranslatingHindi(false);
    }
  };

  const handleLocateQuote = ({ quote, position, label }) => {
    setActiveHighlight({ quote, position: position || null, label, nonce: Date.now() });
  };

  const handleQuickFilterSeverity = (sev) => {
    setActiveTab('red-flags');
    setSeverityFilter(sev);
  };

  const handleToggleSelectFlag = (id) => {
    setSelectedFlagIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectMissing = (item) => {
    setSelectedMissing((prev) => {
      const next = new Set(prev);
      if (next.has(item)) next.delete(item);
      else next.add(item);
      return next;
    });
  };

  const handleManualSave = async () => {
    setSaving(true);
    setSaveFeedback('');
    try {
      const res = await saveHistoryItem({
        title,
        sourceType,
        contractText,
        analysis,
        meta,
      });
      onUpdatePersistence({ saved: true, id: res.item.id });
    } catch (err) {
      setSaveFeedback(err.message || 'Could not save to Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const firestoreAvailable = health?.firestore?.available;
  const authReady = authState?.status === 'signed_in';
  const maskedTotal = meta?.piiMasking?.totalMasked || 0;

  return (
    <div className="no-print mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs xl:flex-row xl:items-center dark:border-zinc-800 dark:bg-[#11141B]">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-lg font-bold text-zinc-900 dark:text-zinc-50">
              {title || analysis.document_type}
            </h1>
            {isFictionalDemo && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                <Sparkles className="h-3 w-3" />
                Fictional Example
              </span>
            )}
            <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 uppercase dark:bg-zinc-800 dark:text-zinc-400">
              {sourceType}
            </span>
            {maskedTotal > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <Lock className="h-3 w-3" />
                {maskedTotal} PII {maskedTotal === 1 ? 'item' : 'items'} masked
              </span>
            )}
          </div>
          {saveFeedback && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{saveFeedback}</p>
          )}
          {hindiError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{hindiError}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Plain-English / Hindi Switcher (keeps original verbatim quotes untouched) */}
          <div className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            <Languages className="ml-1.5 h-3.5 w-3.5 text-indigo-500" />
            {[
              { id: 'en', label: 'English' },
              { id: 'hi', label: 'हिंदी' },
              { id: 'bilingual', label: 'EN + हिंदी' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={translatingHindi}
                onClick={() => handleSelectLanguage(opt.id)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                  explanationLang === opt.id
                    ? 'bg-white text-zinc-900 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
            {translatingHindi && <Loader2 className="mr-1.5 h-3 w-3 animate-spin text-indigo-500" />}
          </div>

          {persistence?.saved ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <BookmarkCheck className="h-3.5 w-3.5" />
              Saved to History
            </span>
          ) : firestoreAvailable && authReady ? (
            <button
              type="button"
              disabled={saving}
              onClick={handleManualSave}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <BookmarkPlus className="h-3.5 w-3.5" />
              )}
              Save to History
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => downloadMarkdownReport(record)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export .md
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>

          <button
            type="button"
            onClick={onOpenCompare}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <GitCompare className="h-3.5 w-3.5" />
            Benchmark
          </button>

          <button
            type="button"
            onClick={onNewAnalysis}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <Plus className="h-3.5 w-3.5" />
            New Analysis
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <KpiStrip
        analysis={analysis}
        meta={meta}
        onQuickFilterSeverity={handleQuickFilterSeverity}
      />

      {/* Deterministic Risk Score Breakdown */}
      <ScoreBreakdownCard scoreBreakdown={analysis.score_breakdown} />

      {/* "What if I leave?" Grounded Exit Calculator */}
      <ExitCalculatorCard analysis={analysis} onLocateQuote={handleLocateQuote} />

      {/* Executive Summary */}
      <ExecutiveSummaryCard
        bullets={analysis.executive_summary}
        hindiBullets={analysis.hindi_explanations?.executive_summary}
        explanationLang={explanationLang}
      />

      {/* Split-Screen Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <DocumentViewer
            contractText={contractText}
            activeHighlight={activeHighlight}
            onClearHighlight={() => setActiveHighlight(null)}
          />
        </div>
        <div className="lg:col-span-7">
          <IntelligenceTabs
            analysis={analysis}
            explanationLang={explanationLang}
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            severityFilter={severityFilter}
            onChangeSeverityFilter={setSeverityFilter}
            onLocateQuote={handleLocateQuote}
            selectedFlagIds={selectedFlagIds}
            onToggleSelectFlag={handleToggleSelectFlag}
            selectedMissing={selectedMissing}
            onToggleSelectMissing={handleToggleSelectMissing}
          />
        </div>
      </div>

      {/* Negotiation Email Generator */}
      <NegotiationEmailPanel
        analysis={analysis}
        selectedFlagIds={selectedFlagIds}
        onToggleSelectFlag={handleToggleSelectFlag}
        selectedMissing={selectedMissing}
      />
    </div>
  );
}
