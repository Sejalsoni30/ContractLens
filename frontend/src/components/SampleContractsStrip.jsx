import { ArrowRight } from 'lucide-react';

export function SampleContractsStrip({ samples, onSelectSample, disabled }) {
  return (
    <section className="space-y-3 pt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
          Or test a fictional sample contract
        </h3>
        <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
          Illustrative examples · No file upload needed
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {samples.map((sample) => (
          <button
            key={sample.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelectSample(sample.id)}
            className="group flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-white p-4 text-left transition-colors hover:border-zinc-400 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-[#111114] dark:hover:border-zinc-600"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] text-zinc-400 uppercase">
                  {sample.jurisdictionHint}
                </span>
                <span className="text-[10px] font-medium text-zinc-400">Fictional</span>
              </div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {sample.title}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{sample.summaryTag}</p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-xs font-medium text-zinc-700 group-hover:text-zinc-950 dark:border-zinc-800/80 dark:text-zinc-300 dark:group-hover:text-zinc-100">
              <span>Analyze sample</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
