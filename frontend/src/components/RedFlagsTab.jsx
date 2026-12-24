import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  LocateFixed,
  MessageSquareQuote,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';

const SEVERITY_STYLES = {
  High: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300',
  Medium:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300',
  Low: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/50 dark:text-sky-300',
};

export function RedFlagsTab({
  redFlags = [],
  hindiRedFlags = [],
  explanationLang = 'en',
  severityFilter,
  onChangeSeverityFilter,
  onLocateQuote,
  selectedFlagIds,
  onToggleSelectFlag,
}) {
  const [expandedIds, setExpandedIds] = useState(() => {
    const firstHigh = redFlags.find((f) => f.severity === 'High') || redFlags[0];
    return firstHigh ? new Set([firstHigh.id]) : new Set();
  });
  const [copiedId, setCopiedId] = useState(null);

  const hindiById = new Map((hindiRedFlags || []).map((item) => [item.id, item]));
  const showEnglish = explanationLang === 'en' || explanationLang === 'bilingual';
  const showHindi = explanationLang === 'hi' || explanationLang === 'bilingual';

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCopyRewrite = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const filteredFlags =
    severityFilter === 'All'
      ? redFlags
      : redFlags.filter((flag) => flag.severity === severityFilter);

  const counts = {
    All: redFlags.length,
    High: redFlags.filter((f) => f.severity === 'High').length,
    Medium: redFlags.filter((f) => f.severity === 'Medium').length,
    Low: redFlags.filter((f) => f.severity === 'Low').length,
  };

  return (
    <div className="space-y-4">
      {/* Severity Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'High', 'Medium', 'Low'].map((sev) => {
            const active = severityFilter === sev;
            return (
              <button
                key={sev}
                type="button"
                onClick={() => onChangeSeverityFilter(sev)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                <span>{sev}</span>
                <span className="font-mono text-[10px] opacity-75">{counts[sev]}</span>
              </button>
            );
          })}
        </div>

        {filteredFlags.length > 0 && (
          <button
            type="button"
            onClick={() => {
              if (expandedIds.size === filteredFlags.length) {
                setExpandedIds(new Set());
              } else {
                setExpandedIds(new Set(filteredFlags.map((f) => f.id)));
              }
            }}
            className="text-xs font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            {expandedIds.size === filteredFlags.length ? 'Collapse all' : 'Expand all'}
          </button>
        )}
      </div>

      {/* Cards */}
      {filteredFlags.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-200 p-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          No {severityFilter !== 'All' ? `${severityFilter.toLowerCase()}-severity ` : ''}red flags found.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredFlags.map((flag) => {
            const isOpen = expandedIds.has(flag.id);
            const isSelectedForEmail = selectedFlagIds.has(flag.id);
            const isUnverified =
              flag.verification_status === 'Unverified' || flag.quote_verified === false;
            const hindiEntry = hindiById.get(flag.id);

            return (
              <div
                key={flag.id}
                className="overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors dark:border-zinc-800 dark:bg-zinc-900/40"
              >
                <div className="flex items-start gap-2.5 p-3.5">
                  <input
                    type="checkbox"
                    checked={isSelectedForEmail}
                    onChange={() => onToggleSelectFlag(flag.id)}
                    title="Include in Negotiation Email Generator"
                    className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
                  />

                  <button
                    type="button"
                    onClick={() => toggleExpand(flag.id)}
                    className="flex min-w-0 flex-1 items-start justify-between gap-2 text-left"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                            SEVERITY_STYLES[flag.severity] || SEVERITY_STYLES.Medium
                          }`}
                        >
                          {flag.severity}
                        </span>
                        <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                          {flag.category}
                        </span>
                        {isUnverified && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            Unverified
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {flag.clause_title}
                      </h3>
                    </div>

                    <ChevronDown
                      className={`mt-1 h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden border-t border-zinc-100 dark:border-zinc-800/80"
                    >
                      <div className="space-y-3.5 p-3.5 pt-3 text-xs">
                        {/* Original Verbatim Quote — ALWAYS kept unchanged in original language */}
                        {!isUnverified && flag.verbatim_quote ? (
                          <div className="rounded-lg border border-zinc-200/80 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                              <span className="flex items-center gap-1 text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                                <MessageSquareQuote className="h-3.5 w-3.5" />
                                Original Verbatim Quote (Unchanged)
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onLocateQuote({
                                    quote: flag.verbatim_quote,
                                    position: flag.quote_position,
                                    label: flag.clause_title,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300"
                              >
                                <LocateFixed className="h-3 w-3" />
                                Locate in document
                              </button>
                            </div>
                            <blockquote className="font-mono text-[11px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                              &ldquo;{flag.verbatim_quote}&rdquo;
                            </blockquote>
                          </div>
                        ) : (
                          <div className="rounded-lg border border-amber-200/80 bg-amber-50/70 p-3 text-[11px] text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                            <strong>Unverified:</strong> No verbatim quote in the source text
                            matched this AI-flagged claim, so the unverified quotation was removed.
                          </div>
                        )}

                        {/* Plain-English / Hindi Risk */}
                        <div className="space-y-1.5">
                          <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                            {explanationLang === 'hi'
                              ? 'सरल हिंदी में जोखिम (What this means for you)'
                              : 'What this means for you'}
                          </p>
                          {showEnglish && (
                            <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
                              {flag.plain_english_risk}
                            </p>
                          )}
                          {showHindi && hindiEntry?.plain_hindi_risk && (
                            <p className="leading-relaxed text-indigo-900 dark:text-indigo-200">
                              {hindiEntry.plain_hindi_risk}
                            </p>
                          )}
                        </div>

                        {/* Negotiation Question */}
                        <div className="space-y-1.5 rounded-lg border border-sky-200/70 bg-sky-50/50 p-3 dark:border-sky-900/40 dark:bg-sky-950/20">
                          <p className="flex items-center gap-1 font-semibold text-sky-900 dark:text-sky-200">
                            <Sparkles className="h-3.5 w-3.5" />
                            {explanationLang === 'hi'
                              ? 'बातचीत के लिए सवाल (Negotiation Question)'
                              : 'Practical Negotiation Question'}
                          </p>
                          {showEnglish && (
                            <p className="leading-relaxed text-sky-800 dark:text-sky-300">
                              {flag.negotiation_question}
                            </p>
                          )}
                          {showHindi && hindiEntry?.hindi_negotiation_question && (
                            <p className="leading-relaxed text-sky-950 dark:text-sky-100">
                              {hindiEntry.hindi_negotiation_question}
                            </p>
                          )}
                        </div>

                        {/* Safer Rewrite */}
                        <div className="rounded-lg border border-emerald-200/70 bg-emerald-50/50 p-3 dark:border-emerald-900/40 dark:bg-emerald-950/20">
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1 font-semibold text-emerald-900 dark:text-emerald-200">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Safer Counter-Clause Draft
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyRewrite(flag.id, flag.safer_rewrite)}
                              className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-zinc-900 dark:text-emerald-300"
                            >
                              {copiedId === flag.id ? (
                                <>
                                  <Check className="h-3 w-3" /> Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" /> Copy
                                </>
                              )}
                            </button>
                          </div>
                          <p className="leading-relaxed text-emerald-900 dark:text-emerald-200">
                            &ldquo;{flag.safer_rewrite}&rdquo;
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
