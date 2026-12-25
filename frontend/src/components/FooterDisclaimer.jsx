import { FileCheck2, Info, Settings, Shield } from 'lucide-react';

export function FooterDisclaimer({ onOpenModal }) {
  return (
    <footer className="no-print border-t border-zinc-200/70 bg-white/70 py-4 dark:border-zinc-800/70 dark:bg-[#09090B]/80">
      <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-3 px-4 text-center sm:px-6 lg:flex-row lg:text-left">
        <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          <Info className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
          <span>AI-generated analysis for informational purposes only — not legal advice.</span>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => onOpenModal?.('settings')}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <Settings className="h-3 w-3" />
            Settings
          </button>
          <span className="text-zinc-300 dark:text-zinc-700">·</span>
          <button
            type="button"
            onClick={() => onOpenModal?.('privacy')}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <Shield className="h-3 w-3" />
            Privacy Policy
          </button>
          <span className="text-zinc-300 dark:text-zinc-700">·</span>
          <button
            type="button"
            onClick={() => onOpenModal?.('terms')}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <FileCheck2 className="h-3 w-3" />
            Terms &amp; Conditions
          </button>
        </div>
      </div>
    </footer>
  );
}
