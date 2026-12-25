import { motion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

const STEPS = [
  'Extracting document text...',
  'Scanning for hidden traps...',
  'Verifying verbatim citations...',
  'Generating negotiation tips...',
];

export function AnalysisLoadingStepper({ sourceLabel }) {
  const [activeStep, setActiveStep] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      const diff = Date.now() - start;
      setElapsedMs(diff);
      if (diff > 5200) {
        setActiveStep(3);
      } else if (diff > 3100) {
        setActiveStep(2);
      } else if (diff > 1100) {
        setActiveStep(1);
      } else {
        setActiveStep(0);
      }
    }, 150);
    return () => clearInterval(timer);
  }, []);

  const progressPct = Math.min(95, ((activeStep + 1) / STEPS.length) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto my-10 max-w-xl rounded-[32px] border border-[#cdc3b4] bg-[#f8f4ee]/95 p-6 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.22)] backdrop-blur-md sm:p-8 dark:border-[#2e2e34] dark:bg-[#151518]/95"
    >
      <div className="mb-5 flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111112] px-3 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#ff8a1f] uppercase">
            <Loader2 className="h-3 w-3 animate-spin" />
            Analyzing Contract
          </span>
          <h2 className="mt-2.5 text-lg font-semibold tracking-tight text-[#0d0d0c] dark:text-zinc-50">
            {sourceLabel || 'Processing your document'}
          </h2>
        </div>
        <span className="rounded-full border border-[#d6cdc0] bg-[#fcfaf6] px-3 py-1 font-mono text-xs font-medium text-[#5c5955] dark:border-[#2e2e34] dark:bg-[#1c1c20] dark:text-zinc-400">
          {(elapsedMs / 1000).toFixed(1)}s
        </span>
      </div>

      {/* Animated orange progress track */}
      <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-[#e4dccf] dark:bg-[#27272c]">
        <motion.div
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full bg-[#ff8a1f]"
        />
      </div>

      <div className="space-y-2.5">
        {STEPS.map((label, idx) => {
          const isCompleted = idx < activeStep;
          const isActive = idx === activeStep;
          return (
            <motion.div
              key={label}
              initial={{ opacity: 0.5, x: -6 }}
              animate={{ opacity: idx <= activeStep ? 1 : 0.45, x: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={`flex items-center gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                isActive
                  ? 'border-[#ff8a1f]/70 bg-[#ff8a1f]/12 dark:border-[#ff8a1f]/50 dark:bg-[#ff8a1f]/10'
                  : isCompleted
                    ? 'border-emerald-300/80 bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-950/25'
                    : 'border-[#dfd6c8] bg-[#fcfaf6]/70 dark:border-[#2a2a30] dark:bg-[#1a1a1e]/60'
              }`}
            >
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  isCompleted
                    ? 'bg-emerald-500 text-white'
                    : isActive
                      ? 'bg-[#111112] text-[#ff8a1f]'
                      : 'bg-[#e5ddd0] text-[#5c5955] dark:bg-zinc-800 dark:text-zinc-400'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5" />
                ) : isActive ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <span className="font-mono text-[11px] font-medium">{idx + 1}</span>
                )}
              </div>
              <span
                className={`text-sm font-medium ${
                  isActive
                    ? 'text-[#0d0d0c] dark:text-[#ffe1c2]'
                    : isCompleted
                      ? 'text-emerald-900 dark:text-emerald-200'
                      : 'text-[#6b655c] dark:text-zinc-400'
                }`}
              >
                {label}
              </span>
            </motion.div>
          );
        })}
      </div>

      <p className="mt-5 text-center text-xs text-[#6b655c] dark:text-zinc-400">
        Every extracted claim is checked verbatim against your source contract text.
      </p>
    </motion.div>
  );
}
