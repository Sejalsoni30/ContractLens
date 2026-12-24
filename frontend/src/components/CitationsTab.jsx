import { Check, CheckCircle2, Copy, LocateFixed } from 'lucide-react';
import { useState } from 'react';

export function CitationsTab({ citations = [], onLocateQuote }) {
  const [copiedAll, setCopiedAll] = useState(false);

  const handleCopyAll = async () => {
    const text = citations
      .map(
        (c) =>
          `[${c.index}] "${c.quote}" (Verified verbatim${
            Number.isInteger(c.start_index) ? ` @ ${c.start_index}-${c.end_index}` : ''
          }) — ${(c.referenced_by || []).join('; ')}`
      )
      .join('\n\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Indexed audit trail of verified verbatim excerpts matched in the contract text.
        </p>
        {citations.length > 0 && (
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {copiedAll ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedAll ? 'Copied All' : 'Copy All'}
          </button>
        )}
      </div>

      {citations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-200 p-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          No verified verbatim citations matched in the document.
        </div>
      ) : (
        <div className="space-y-2.5">
          {citations.map((cit) => (
            <div
              key={cit.index}
              className="rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                    [{cit.index}]
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified verbatim
                  </span>
                  {Number.isInteger(cit.start_index) && (
                    <span className="font-mono text-[10px] text-zinc-400">
                      chars {cit.start_index}–{cit.end_index}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onLocateQuote({
                      quote: cit.quote,
                      position:
                        Number.isInteger(cit.start_index) && Number.isInteger(cit.end_index)
                          ? { start: cit.start_index, end: cit.end_index }
                          : null,
                      label: `Citation [${cit.index}]`,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300"
                >
                  <LocateFixed className="h-3 w-3" />
                  Locate
                </button>
              </div>

              <blockquote className="font-mono text-[11px] leading-relaxed text-zinc-800 dark:text-zinc-200">
                &ldquo;{cit.quote}&rdquo;
              </blockquote>

              {cit.referenced_by?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {cit.referenced_by.map((ref) => (
                    <span
                      key={ref}
                      className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                    >
                      {ref}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
