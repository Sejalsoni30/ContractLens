import { Calculator, ChevronDown, Scale } from 'lucide-react';
import { useState } from 'react';

export function ScoreBreakdownCard({ scoreBreakdown }) {
  const [expanded, setExpanded] = useState(true);

  if (!scoreBreakdown) return null;

  const {
    methodology,
    severity_weights: severityWeights = {},
    flags_subtotal: flagsSubtotal = 0,
    missing_protections_count: missingCount = 0,
    missing_protections_points: missingPoints = 0,
    raw_total: rawTotal = 0,
    final_score: finalScore = 0,
    capped_at: cappedAt = 100,
    items = [],
  } = scoreBreakdown;

  return (
    <section className="rounded-xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-[#11141B]">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left sm:px-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Calculator className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Deterministic Risk Score Breakdown
          </h2>
          <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            Raw {rawTotal} → Final {finalScore}/{cappedAt}
          </span>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
            expanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-zinc-100 px-4 py-4 sm:px-5 dark:border-zinc-800/80">
          <div className="flex flex-col justify-between gap-2 rounded-lg border border-zinc-100 bg-zinc-50/80 p-3 text-xs text-zinc-600 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
            <span className="flex items-start gap-2">
              <Scale className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
              <span>{methodology}</span>
            </span>
            <span className="shrink-0 font-mono text-[11px] text-zinc-500">
              Base: High={severityWeights.High ?? 18} · Med={severityWeights.Medium ?? 10} · Low=
              {severityWeights.Low ?? 4}
            </span>
          </div>

          {items.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 text-[11px] text-zinc-500 uppercase dark:border-zinc-800 dark:text-zinc-400">
                    <th className="py-2 pr-3 font-semibold">Flagged Clause</th>
                    <th className="px-3 py-2 font-semibold">Weighted Category</th>
                    <th className="px-3 py-2 font-semibold">Severity</th>
                    <th className="px-3 py-2 font-semibold">Formula</th>
                    <th className="py-2 pl-3 text-right font-semibold">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  {items.map((item) => (
                    <tr key={item.flag_id} className="text-zinc-700 dark:text-zinc-300">
                      <td className="py-2 pr-3 font-medium text-zinc-900 dark:text-zinc-100">
                        {item.clause_title}
                        {item.verification_status === 'Unverified' && (
                          <span className="ml-2 rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                            Unverified
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                        {item.matched_category}
                      </td>
                      <td className="px-3 py-2">{item.severity}</td>
                      <td className="px-3 py-2 font-mono text-[11px] text-zinc-500">
                        {item.base_points} × {item.category_weight}x
                      </td>
                      <td className="py-2 pl-3 text-right font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                        +{item.points}
                      </td>
                    </tr>
                  ))}
                  {missingPoints > 0 && (
                    <tr className="text-zinc-600 dark:text-zinc-400">
                      <td className="py-2 pr-3 font-medium">
                        Missing Protections Adjustment ({missingCount} items)
                      </td>
                      <td className="px-3 py-2">Omitted Safeguards</td>
                      <td className="px-3 py-2">—</td>
                      <td className="px-3 py-2 font-mono text-[11px]">
                        min(10, {missingCount} × 2)
                      </td>
                      <td className="py-2 pl-3 text-right font-mono font-semibold">
                        +{missingPoints}
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t border-zinc-200 font-semibold text-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
                    <td colSpan={4} className="py-2.5 pr-3">
                      Total Weighted Score (Flags: {flagsSubtotal} + Missing: {missingPoints} = Raw{' '}
                      {rawTotal}, capped at {cappedAt})
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono text-sm">{finalScore} / 100</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              No red flags were scored. Missing protections adjustment: +{missingPoints} pts →{' '}
              <strong>{finalScore} / 100</strong>.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
