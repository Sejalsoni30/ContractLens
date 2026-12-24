import { ArrowRight, Briefcase, Building2, Code2, Sparkles } from 'lucide-react';

const ICON_MAP = {
  'fresher-swe-offer': Briefcase,
  'freelance-web-dev': Code2,
  'residential-rental': Building2,
};

export function SampleContractsStrip({ samples, onSelectSample, disabled }) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            One-Click Demo Contracts
          </h2>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
            Fictional Examples
          </span>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Analyze a realistic sample contract instantly without uploading a file
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {samples.map((sample) => {
          const Icon = ICON_MAP[sample.id] || Briefcase;
          return (
            <button
              key={sample.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectSample(sample.id)}
              className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 text-left shadow-2xs transition-all hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-[#11141B] dark:hover:border-zinc-700"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800/80 dark:text-zinc-400">
                    Fictional Sample
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400">
                    {sample.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    {sample.category} · {sample.jurisdictionHint}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {(sample.riskHighlightsPreview || []).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-zinc-200/80 bg-zinc-50 px-2 py-0.5 text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs font-medium text-indigo-600 dark:border-zinc-800/80 dark:text-indigo-400">
                <span>Analyze Demo Contract</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
