import { ArrowRight } from 'lucide-react';

const HIGHLIGHTS = [
  {
    index: '01',
    title: 'Zero-hallucination citations',
    body: 'Every claim is checked character-by-character against your text. Unmatched quotes are removed and flagged Unverified; missing clauses are never guessed.',
  },
  {
    index: '02',
    title: 'Privacy & deterministic weights',
    body: 'Aadhaar, PAN, phone, and bank accounts are masked before AI or Firestore storage. Risk scores follow documented clause multipliers you can audit.',
  },
  {
    index: '03',
    title: 'Exit math, offer compare & हिंदी',
    body: 'Simulate notice, bond, and deposit exposure by exit date, compare two job offers side by side, or switch explanations to Devanagari Hindi.',
  },
];

export function LandingFeatureShowcase({ onJumpToAnalyzer, onOpenOfferCompare }) {
  return (
    <section className="border-t border-zinc-200/70 bg-white dark:border-zinc-800/70 dark:bg-[#09090B]">
      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 sm:py-14">
        <div className="grid gap-8 md:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <div key={item.index} className="space-y-2">
              <span className="font-mono text-[11px] font-medium text-zinc-400">
                {item.index}
              </span>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {item.title}
              </h3>
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {item.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200/70 pt-6 text-xs dark:border-zinc-800/70">
          <p className="text-zinc-500 dark:text-zinc-400">
            Supports `.pdf`, `.txt`, and photo/scan OCR with editable text review before analysis.
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onJumpToAnalyzer}
              className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100"
            >
              Back to upload
            </button>
            <button
              type="button"
              onClick={onOpenOfferCompare}
              className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              Compare two offers <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
