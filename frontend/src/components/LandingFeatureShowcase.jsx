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
    <section className="mx-auto max-w-[1360px] px-3 py-6 sm:px-5 sm:py-8">
      <div className="rounded-[28px] border border-[#cdc3b4] bg-[#f8f4ee] px-5 py-10 sm:rounded-[36px] sm:px-9 sm:py-12 dark:border-[#2e2e33] dark:bg-[#151518]">
        <div className="grid gap-6 md:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <div
              key={item.index}
              className="sv-outline-card group relative min-h-[210px] px-6 pt-16 pb-7"
            >
              {/* Notched Wireframe Outline SVG (Security Valley .cards .outline motif) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 360 240"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <path
                  d="M 68 2 H 340 Q 358 2 358 20 V 220 Q 358 238 340 238 H 20 Q 2 238 2 220 V 62 Q 2 50 14 50 H 50 Q 62 50 62 38 V 14 Q 62 2 74 2 Z"
                  vectorEffect="non-scaling-stroke"
                  strokeWidth="1.35"
                  className="sv-outline-path stroke-[#1c1c1d] dark:stroke-[#3e3e44]"
                />
              </svg>

              {/* Corner Index Badge */}
              <span className="absolute top-0 left-0 grid h-[48px] w-[58px] place-items-center font-mono text-xs font-semibold text-[#0d0d0c] transition-colors group-hover:text-[#c2560a] dark:text-zinc-200 dark:group-hover:text-[#ff8a1f]">
                {item.index}
              </span>

              <div className="relative z-10 space-y-2.5">
                <h3 className="text-base font-semibold tracking-tight text-[#0d0d0c] transition-colors group-hover:text-[#1d0c00] dark:text-zinc-100 dark:group-hover:text-[#1d0c00]">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#5c5955] transition-colors group-hover:text-[#2a1504] dark:text-zinc-400 dark:group-hover:text-[#1d0c00]">
                  {item.body}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#d6cdc0] pt-6 text-xs dark:border-[#2c2c32]">
          <p className="text-[#5c5955] dark:text-zinc-400">
            Supports `.pdf`, `.txt`, and photo/scan OCR with editable text review before analysis.
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onJumpToAnalyzer}
              className="cursor-pointer font-semibold text-[#0d0d0c] underline-offset-4 hover:text-[#c2560a] hover:underline dark:text-zinc-100 dark:hover:text-[#ff8a1f]"
            >
              Back to upload
            </button>
            <button
              type="button"
              onClick={onOpenOfferCompare}
              className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#c2560a] transition-colors hover:text-[#0d0d0c] dark:text-[#ff9a3c] dark:hover:text-white"
            >
              Compare two offers <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
