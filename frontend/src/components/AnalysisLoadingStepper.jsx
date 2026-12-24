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

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto my-10 max-w-xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-[#11141B]"
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            <Loader2 className="h-3 w-3 animate-spin" />
            Analyzing Contract
          </span>
          <h2 className="mt-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {sourceLabel || 'Processing your document'}
          </h2>
        </div>
        <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
          {(elapsedMs / 1000).toFixed(1)}s
        </span>
      </div>

      <div className="space-y-3">
        {STEPS.map((label, idx) => {
          const isCompleted = idx < activeStep;
          const isActive = idx === activeStep;
          return (
            <motion.div
              key={label}
              initial={{ opacity: 0.5, x: -4 }}
              animate={{ opacity: idx <= activeStep ? 1 : 0.45, x: 0 }}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
                isActive
                  ? 'border-indigo-300 bg-indigo-50/70 dark:border-indigo-800/80 dark:bg-indigo-950/30'
                  : isCompleted
                    ? 'border-emerald-200/80 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                    : 'border-zinc-200/70 bg-zinc-50/50 dark:border-zinc-800/70 dark:bg-zinc-900/40'
              }`}
            >
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  isCompleted
                    ? 'bg-emerald-500 text-white'
                    : isActive
                      ? 'bg-indigo-600 text-white'
                      : 'bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5" />
                ) : isActive ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <span className="text-[11px] font-medium">{idx + 1}</span>
                )}
              </div>
              <span
                className={`text-sm font-medium ${
                  isActive
                    ? 'text-indigo-950 dark:text-indigo-100'
                    : isCompleted
                      ? 'text-emerald-900 dark:text-emerald-200'
                      : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {label}
              </span>
            </motion.div>
          );
        })}
      </div>

      <p className="mt-5 text-center text-xs text-zinc-500 dark:text-zinc-400">
        Every extracted claim is checked verbatim against your source contract text.
      </p>
    </motion.div>
  );
}
