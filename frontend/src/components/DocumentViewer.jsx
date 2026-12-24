import { AlertCircle, CheckCircle2, FileText, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findQuoteRange(contractText, queryText) {
  if (!contractText || !queryText) return null;
  const trimmed = queryText.trim();
  if (!trimmed) return null;

  const exactIdx = contractText.indexOf(trimmed);
  if (exactIdx !== -1) {
    return { start: exactIdx, end: exactIdx + trimmed.length };
  }

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;

  const pattern = tokens
    .map((token) =>
      escapeRegex(token)
        .replace(/["“”]/g, '["“”]')
        .replace(/['‘’]/g, "['‘’]")
        .replace(/[-–—]/g, '[-–—]')
    )
    .join('\\s+');

  try {
    const regex = new RegExp(pattern, 'm');
    const match = contractText.match(regex);
    if (match && typeof match.index === 'number') {
      return { start: match.index, end: match.index + match[0].length };
    }
  } catch {
    return null;
  }

  return null;
}

export function DocumentViewer({ contractText, activeHighlight, onClearHighlight }) {
  const [searchTerm, setSearchTerm] = useState('');
  const highlightRef = useRef(null);

  const highlightRange = useMemo(() => {
    const pos = activeHighlight?.position;
    if (
      pos &&
      Number.isInteger(pos.start) &&
      Number.isInteger(pos.end) &&
      pos.start >= 0 &&
      pos.end > pos.start &&
      pos.end <= contractText.length
    ) {
      return { start: pos.start, end: pos.end };
    }

    if (!activeHighlight?.quote) return null;
    return findQuoteRange(contractText, activeHighlight.quote);
  }, [contractText, activeHighlight]);

  const searchRange = useMemo(() => {
    if (!searchTerm.trim() || highlightRange) return null;
    const idx = contractText.toLowerCase().indexOf(searchTerm.trim().toLowerCase());
    if (idx === -1) return null;
    return { start: idx, end: idx + searchTerm.trim().length };
  }, [contractText, searchTerm, highlightRange]);

  const effectiveRange = highlightRange || searchRange;

  useEffect(() => {
    if (effectiveRange && highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [effectiveRange, activeHighlight?.nonce]);

  const renderedContent = useMemo(() => {
    if (!effectiveRange) {
      return <span>{contractText}</span>;
    }

    const before = contractText.slice(0, effectiveRange.start);
    const match = contractText.slice(effectiveRange.start, effectiveRange.end);
    const after = contractText.slice(effectiveRange.end);

    return (
      <>
        <span>{before}</span>
        <mark
          ref={highlightRef}
          className="rounded-sm bg-amber-200/90 px-0.5 py-0.5 text-zinc-950 ring-2 ring-amber-400/80 dark:bg-amber-400/30 dark:text-amber-50 dark:ring-amber-400/60"
        >
          {match}
        </mark>
        <span>{after}</span>
      </>
    );
  }, [contractText, effectiveRange]);

  return (
    <section className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-[#11141B]">
      {/* Viewer Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 px-4 py-3 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-zinc-500" />
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Source Document
          </h2>
          <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
            {contractText.length.toLocaleString()} chars
          </span>
        </div>

        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              if (activeHighlight) onClearHighlight?.();
              setSearchTerm(e.target.value);
            }}
            placeholder="Find in contract..."
            className="w-44 rounded-lg border border-zinc-200 bg-zinc-50 py-1 pr-7 pl-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none sm:w-52 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2 text-zinc-400 hover:text-zinc-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Active citation banner */}
      {activeHighlight && (
        <div
          className={`flex items-center justify-between gap-2 border-b px-4 py-2 text-xs ${
            highlightRange
              ? 'border-amber-200 bg-amber-50/80 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200'
              : 'border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
          }`}
        >
          <div className="flex min-w-0 items-center gap-1.5">
            {highlightRange ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            )}
            <span className="truncate font-medium">
              {highlightRange
                ? `Highlighted (${highlightRange.start}–${highlightRange.end}): ${activeHighlight.label}`
                : `Unverified / no matched position (${activeHighlight.label})`}
            </span>
          </div>
          <button
            type="button"
            onClick={onClearHighlight}
            className="shrink-0 text-[11px] font-medium underline underline-offset-2 hover:opacity-80"
          >
            Clear
          </button>
        </div>
      )}

      {/* Document body */}
      <div className="custom-scrollbar max-h-[540px] overflow-y-auto p-4 sm:p-5 lg:max-h-[680px]">
        <pre className="font-mono text-xs leading-6 whitespace-pre-wrap break-words text-zinc-800 dark:text-zinc-200">
          {renderedContent}
        </pre>
      </div>
    </section>
  );
}
