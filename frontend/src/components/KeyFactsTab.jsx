import { Check, Copy, LocateFixed } from 'lucide-react';
import { useState } from 'react';

export function KeyFactsTab({ keyFacts = [], onLocateQuote }) {
  const [copiedAll, setCopiedAll] = useState(false);

  const handleCopyAll = async () => {
    const text = keyFacts
      .map(
        (f) =>
          `${f.label}: ${f.value}${
            f.source_quote ? `\n  Quote: "${f.source_quote}"` : '\n  Quote: Not stated in contract'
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
          Structured terms extracted directly from the contract text.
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
          const isAbsent =
            !fact.source_quote || fact.value.toLowerCase().includes('not stated');

          return (
            <div
              key={`${fact.label}-${idx}`}
              className="rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                  {fact.label}
                </span>
                {fact.source_quote && (
                  <button
                    type="button"
                    onClick={() =>
                      onLocateQuote({
                        quote: fact.source_quote,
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

              {fact.source_quote && (
                <p className="mt-2 border-l-2 border-zinc-200 pl-2.5 font-mono text-[11px] leading-relaxed text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
                  &ldquo;{fact.source_quote}&rdquo;
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
