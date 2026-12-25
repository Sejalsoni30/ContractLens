import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export function SampleContractsStrip({ samples, onSelectSample, disabled }) {
  return (
    <section className="space-y-3.5 pt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-[#d6cdc0] pt-5 dark:border-[#2c2c32]">
        <h3 className="font-mono text-xs font-semibold tracking-wider text-[#5c5955] uppercase dark:text-zinc-400">
          Or test a fictional sample contract
        </h3>
        <span className="font-mono text-[11px] text-[#7a7369] dark:text-zinc-500">
          Illustrative examples · No file upload needed
        </span>
      </div>

      <div className="grid gap-3.5 md:grid-cols-3">
        {samples.map((sample, idx) => (
          <motion.button
            key={sample.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelectSample(sample.id)}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            whileHover={disabled ? undefined : { y: -3 }}
            transition={{ duration: 0.4, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
            className="group relative flex cursor-pointer flex-col justify-between rounded-[26px] border border-[#cdc3b4] bg-[#fcfaf6]/95 p-5 text-left transition-colors duration-300 hover:border-[#111112] hover:bg-[#111112] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#2e2e34] dark:bg-[#1b1b1f]/95 dark:hover:border-[#ff8a1f] dark:hover:bg-[#111113]"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-medium tracking-wider text-[#c2560a] uppercase transition-colors group-hover:text-[#ff8a1f] dark:text-[#ff9a3c]">
                  0{idx + 1} · {sample.jurisdictionHint}
                </span>
                <span className="rounded-full border border-[#dfd6c8] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#6b655c] transition-colors group-hover:border-zinc-700 group-hover:text-zinc-300 dark:border-zinc-700 dark:text-zinc-400">
                  Fictional
                </span>
              </div>
              <p className="text-sm font-semibold text-[#0d0d0c] transition-colors group-hover:text-white dark:text-zinc-100">
                {sample.title}
              </p>
              <p className="text-xs leading-relaxed text-[#5c5955] transition-colors group-hover:text-zinc-300 dark:text-zinc-400">
                {sample.summaryTag}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#e5ddd0] pt-3 text-xs font-semibold text-[#0d0d0c] transition-colors group-hover:border-zinc-800 group-hover:text-[#ff8a1f] dark:border-[#2a2a30] dark:text-zinc-200 dark:group-hover:text-[#ff8a1f]">
              <span>Analyze sample</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111112] text-white transition-colors group-hover:bg-[#ff8a1f] group-hover:text-[#1d0c00] dark:bg-zinc-800">
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
