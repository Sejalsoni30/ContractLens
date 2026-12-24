import { Sparkles } from 'lucide-react';

export function ExecutiveSummaryCard({
  bullets = [],
  hindiBullets = [],
  explanationLang = 'en',
}) {
  const showEnglish = explanationLang === 'en' || explanationLang === 'bilingual';
  const showHindi =
    (explanationLang === 'hi' || explanationLang === 'bilingual') &&
    Array.isArray(hindiBullets) &&
    hindiBullets.length === bullets.length;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs sm:p-5 dark:border-zinc-800 dark:bg-[#11141B]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Executive Summary (
            {explanationLang === 'hi'
              ? 'सरल हिंदी'
              : explanationLang === 'bilingual'
                ? 'Plain English + हिंदी'
                : 'Plain English'}
            )
          </h2>
        </div>
      </div>

      <div className="grid gap-2.5 md:grid-cols-2">
        {bullets.map((point, index) => {
          const hindiPoint = showHindi ? hindiBullets[index] : null;
          return (
            <div
              key={index}
              className="flex items-start gap-2.5 rounded-lg border border-zinc-100 bg-zinc-50/80 p-3 text-xs leading-relaxed text-zinc-700 dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:text-zinc-300"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {index + 1}
              </span>
              <div className="space-y-1.5">
                {showEnglish && <p>{point}</p>}
                {hindiPoint && (
                  <p className="text-indigo-900 dark:text-indigo-200">{hindiPoint}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
