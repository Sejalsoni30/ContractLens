import { Info } from 'lucide-react';

export function FooterDisclaimer() {
  return (
    <footer className="no-print border-t border-zinc-200/80 bg-white/60 py-4 dark:border-zinc-800/80 dark:bg-[#0B0D12]/60">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
        <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          <Info className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
          <span>AI-generated analysis for informational purposes only — not legal advice.</span>
        </p>
        <p className="text-[11px] text-zinc-500 dark:text-zinc-500">
          ContractLens · Verbatim citation verification · Always consult a qualified lawyer for binding legal decisions.
        </p>
      </div>
    </footer>
  );
}
