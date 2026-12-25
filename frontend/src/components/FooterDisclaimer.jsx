import { FileCheck2, Info, Settings, Shield } from 'lucide-react';

export function FooterDisclaimer({ onOpenModal }) {
  return (
    <footer className="no-print border-t border-[#d6cdc0] bg-[#f8f4ee]/85 py-5 dark:border-[#28282d] dark:bg-[#111113]/90">
      <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-3 px-4 text-center sm:px-6 lg:flex-row lg:text-left">
        <p className="flex items-center gap-2 text-xs font-medium text-[#44413d] dark:text-zinc-300">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#c2560a] dark:text-[#ff8a1f]" />
          <span>AI-generated analysis for informational purposes only — not legal advice.</span>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => onOpenModal?.('settings')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-[#5c5955] transition-colors hover:bg-[#111112] hover:text-[#ff8a1f] dark:text-zinc-400 dark:hover:bg-[#1f1f24] dark:hover:text-[#ff8a1f]"
          >
            <Settings className="h-3 w-3" />
            Settings
          </button>
          <span className="text-[#bfb5a6] dark:text-zinc-700">·</span>
          <button
            type="button"
            onClick={() => onOpenModal?.('privacy')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-[#5c5955] transition-colors hover:bg-[#111112] hover:text-[#ff8a1f] dark:text-zinc-400 dark:hover:bg-[#1f1f24] dark:hover:text-[#ff8a1f]"
          >
            <Shield className="h-3 w-3" />
            Privacy Policy
          </button>
          <span className="text-[#bfb5a6] dark:text-zinc-700">·</span>
          <button
            type="button"
            onClick={() => onOpenModal?.('terms')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-[#5c5955] transition-colors hover:bg-[#111112] hover:text-[#ff8a1f] dark:text-zinc-400 dark:hover:bg-[#1f1f24] dark:hover:text-[#ff8a1f]"
          >
            <FileCheck2 className="h-3 w-3" />
            Terms &amp; Conditions
          </button>
        </div>
      </div>
    </footer>
  );
}
