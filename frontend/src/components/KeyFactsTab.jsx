import { AlertTriangle, Check, Copy, LocateFixed } from 'lucide-react';
import { useState } from 'react';

export function KeyFactsTab({ keyFacts = [], onLocateQuote }) {
  const [copiedAll, setCopiedAll] = useState(false);

  const handleCopyAll = async () => {
    const text = keyFacts
      .map(
        (f) =>
          `${f.label}: ${f.value}${
            f.source_quote
              ? `\n  Verified Quote: "${f.source_quote}"`
              : '\n  Status: Unverified / no verbatim quote matched'
          }`
      )
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Structured terms extracted from the contract text.
        </p>
        <button
          type="button"
          onClick={handleCopyAll}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          {copiedAll ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          {copiedAll ? 'Copied All' : 'Copy All'}
        </button>
      </div>

      <div className="grid gap-2.5">
        {keyFacts.map((fact, idx) => {
          const isAbsent = fact.value.toLowerCase().includes('not stated');
          const isUnverified =
            fact.verification_status === 'Unverified' || fact.quote_verified === false;

          return (
            <div
              key={`${fact.label}-${idx}`}
              className="rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                    {fact.label}
                  </span>
                  {isUnverified && (
                    <span className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                      <AlertTriangle className="h-2.5 w-2.5" />
                      Unverified
                    </span>
                  )}
                </div>
                {fact.source_quote && !isUnverified && (
                  <button
                    type="button"
                    onClick={() =>
                      onLocateQuote({
                        quote: fact.source_quote,
                        position: fact.quote_position,
                        label: `Key Fact: ${fact.label}`,
                      })
                    }
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300"
                  >
                    <LocateFixed className="h-3 w-3" />
                    Locate
                  </button>
                )}
              </div>

              <p
                className={`mt-1 text-sm font-medium ${
                  isAbsent
                    ? 'italic text-zinc-500 dark:text-zinc-400'
                    : 'text-zinc-900 dark:text-zinc-100'
                }`}
              >
                {fact.value}
              </p>

              {fact.source_quote && !isUnverified ? (
                <p className="mt-2 border-l-2 border-zinc-200 pl-2.5 font-mono text-[11px] leading-relaxed text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
                  &ldquo;{fact.source_quote}&rdquo;
                </p>
              ) : (
                <p className="mt-1.5 text-[11px] italic text-zinc-500 dark:text-zinc-400">
                  {isAbsent
                    ? 'Not stated in document.'
                    : 'No verbatim quote matched in document — claim marked Unverified.'}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
