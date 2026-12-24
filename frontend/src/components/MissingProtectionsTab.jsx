import { Info } from 'lucide-react';

export function MissingProtectionsTab({
  missingProtections = [],
  selectedMissing,
  onToggleSelectMissing,
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2 rounded-xl border border-sky-200/80 bg-sky-50/70 p-3 text-xs text-sky-900 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
        <p>
          These safeguards appear absent or unclear in the current text. An omitted clause is{' '}
          <strong>not</strong> proof that a protection is legally required; check items below to
          include clarification requests in your negotiation email.
        </p>
      </div>

      {missingProtections.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-200 p-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          No obvious missing protections were flagged.
        </div>
      ) : (
        <div className="space-y-2">
          {missingProtections.map((item) => {
            const checked = selectedMissing.has(item);
            return (
              <label
                key={item}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-xs transition-colors ${
                  checked
                    ? 'border-indigo-300 bg-indigo-50/50 dark:border-indigo-800/70 dark:bg-indigo-950/20'
                    : 'border-zinc-200 bg-white hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:bg-zinc-900/70'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleSelectMissing(item)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
                />
                <span className="leading-relaxed text-zinc-800 dark:text-zinc-200">{item}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
