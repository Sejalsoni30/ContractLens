import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, GripVertical, Sparkles } from 'lucide-react';
import { useRef, useState } from 'react';

const LENS_DEMOS = [
  {
    id: 'fresher-swe-offer',
    tab: 'Offer Letter',
    clauseHeading: 'Clause 3 · Mandatory Service Bond',
    weightTag: 'High Risk · +25 pts',
    rawPrefix:
      'In consideration of onboarding orientation, the Employee irrevocably agrees to serve continuously for a ',
    rawHighlight:
      'minimum lock-in period of twenty-four (24) months... failing which the Employee shall immediately pay INR 2,50,000 as liquidated damages',
    rawSuffix: ', and the Company may withhold relieving letters and final salary dues.',
    plainEnglish:
      '2-year lock-in with a ₹2,50,000 exit penalty even if terminated; risks holding back your experience letter.',
    hindiSummary:
      '24 महीने से पहले छोड़ने पर ₹2,50,000 जुर्माना और रिलीविंग लेटर रुकने का खतरा।',
    saferDraft:
      'Limit training recovery to documented external costs, prorated over 6 months, without withholding experience letters.',
  },
  {
    id: 'freelance-web-dev',
    tab: 'Freelance',
    clauseHeading: 'Clause 1 · Revisions & Payment Hold',
    weightTag: 'High Risk · +21 pts',
    rawPrefix:
      'Contractor agrees to design and deploy the web application and ',
    rawHighlight:
      'shall perform unlimited revisions, redesigns, and feature adjustments at no additional charge until Client grants final sign-off in Client’s sole satisfaction',
    rawSuffix: ', payable Net-60 after unconditional approval with zero kill fee.',
    plainEnglish:
      'Allows endless free scope changes and lets the client delay payment indefinitely with no cancellation fee.',
    hindiSummary:
      'असीमित बदलाव (revisions) बिना अतिरिक्त भुगतान के, और पेमेंट अनिश्चित समय तक अटकने का जोखिम।',
    saferDraft:
      'Include up to 2 revision rounds per milestone, Net-15 payment terms, and a 25% kill fee on convenience cancellation.',
  },
  {
    id: 'residential-rental',
    tab: 'Rental Lease',
    clauseHeading: 'Clause 3 · Security Deposit Deductions',
    weightTag: 'High Risk · +21 pts',
    rawPrefix:
      'Tenant has paid an interest-free Security Deposit of INR 1,92,000. Upon vacation, the Landlord ',
    rawHighlight:
      'may deduct at Landlord’s sole and unchallengeable discretion charges for repainting, polishing, and normal wear and tear without itemized invoices',
    rawSuffix: ', with no binding deadline for refunding the balance.',
    plainEnglish:
      'Lets the landlord cut money from your 6-month deposit for normal aging without bills or a return timeline.',
    hindiSummary:
      'सामान्य टूट-फूट के नाम पर ₹1,92,000 डिपॉज़िट से बिना बिल के मनमानी कटौती और वापसी की समय-सीमा नहीं।',
    saferDraft:
      'Exclude normal wear and tear, require itemized repair receipts, and mandate refund within 15 days of handover.',
  },
];

export function LandingHero({
  onJumpToAnalyzer,
  onRunQuickDemo,
  onOpenOfferCompare,
  isBusy,
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [lensPercent, setLensPercent] = useState(54);
  const [isDragging, setIsDragging] = useState(false);
  const surfaceRef = useRef(null);

  const demo = LENS_DEMOS[selectedIdx];

  const updateLensFromClientX = (clientX) => {
    if (!surfaceRef.current) return;
    const rect = surfaceRef.current.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(4, Math.min(96, Math.round(raw)));
    setLensPercent(clamped);
  };

  return (
    <section className="border-b border-zinc-200/70 bg-white dark:border-zinc-800/70 dark:bg-[#09090B]">
      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Minimalist Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6 lg:col-span-5"
          >
            <p className="font-mono text-[11px] font-medium tracking-widest text-zinc-500 uppercase dark:text-zinc-400">
              ContractLens · Plain-English Clause Intelligence
            </p>

            <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl sm:leading-[1.08] dark:text-zinc-50">
              Read between the lines.
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              Upload any offer letter, freelance agreement, or rental lease. Spot hidden traps
              with substring-verified quotes, weighted risk breakdowns, and safer rewrites in
              English and हिंदी.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onJumpToAnalyzer}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Analyze a contract
                <ArrowDown className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => onRunQuickDemo?.(demo.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                Run demo
              </button>

              <button
                type="button"
                onClick={onOpenOfferCompare}
                className="inline-flex items-center gap-1 px-2 py-2 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Compare offers
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>

          {/* Interactive Draggable X-Ray Clause Lens */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.06 }}
            className="lg:col-span-7"
          >
            <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-50/70 dark:border-zinc-800 dark:bg-[#111114]">
              {/* Top Minimal Control Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/70 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-[#141418]">
                <div className="flex items-center gap-1">
                  {LENS_DEMOS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        selectedIdx === idx
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                          : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {item.tab}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 font-mono text-[10px] text-zinc-500">
                  <button
                    type="button"
                    onClick={() => setLensPercent(10)}
                    className={`rounded px-1.5 py-0.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
                      lensPercent <= 20 ? 'font-semibold text-zinc-900 dark:text-zinc-100' : ''
                    }`}
                  >
                    Raw
                  </button>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => setLensPercent(54)}
                    className={`rounded px-1.5 py-0.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
                      lensPercent > 20 && lensPercent < 85
                        ? 'font-semibold text-indigo-600 dark:text-indigo-400'
                        : ''
                    }`}
                  >
                    X-Ray Split
                  </button>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => setLensPercent(94)}
                    className={`rounded px-1.5 py-0.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
                      lensPercent >= 85 ? 'font-semibold text-zinc-900 dark:text-zinc-100' : ''
                    }`}
                  >
                    Decoded
                  </button>
                </div>
              </div>

              {/* Draggable Split Surface */}
              <div
                ref={surfaceRef}
                onPointerDown={(e) => {
                  setIsDragging(true);
                  e.currentTarget.setPointerCapture(e.pointerId);
                  updateLensFromClientX(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (isDragging) updateLensFromClientX(e.clientX);
                }}
                onPointerUp={() => setIsDragging(false)}
                onPointerCancel={() => setIsDragging(false)}
                className="relative min-h-[290px] cursor-ew-resize select-none touch-none sm:min-h-[270px]"
              >
                {/* Layer A: Raw Contract Fine Print (Visible on RIGHT of slider or full background) */}
                <div className="space-y-4 p-5 sm:p-6">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="font-mono uppercase">{demo.clauseHeading}</span>
                    <span className="font-mono">RAW FINE PRINT</span>
                  </div>

                  <p className="font-mono text-xs leading-7 text-zinc-500 dark:text-zinc-400">
                    {demo.rawPrefix}
                    <span className="text-zinc-700 dark:text-zinc-300">{demo.rawHighlight}</span>
                    {demo.rawSuffix}
                  </p>

                  <div className="border-t border-dashed border-zinc-200 pt-3 font-mono text-[11px] text-zinc-400 dark:border-zinc-800">
                    Drag the vertical lens handle left or right to inspect plain-English risk &amp;
                    counter-clause suggestions.
                  </div>
                </div>

                {/* Layer B: ContractLens Decoded Overlay (Clipped by lensPercent from left) */}
                <div
                  style={{ clipPath: `inset(0 ${100 - lensPercent}% 0 0)` }}
                  className="absolute inset-0 bg-white p-5 sm:p-6 dark:bg-[#141418]"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-medium text-indigo-600 uppercase dark:text-indigo-400">
                        {demo.clauseHeading}
                      </span>
                      <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                        {demo.weightTag}
                      </span>
                    </div>

                    <p className="font-mono text-xs leading-7 text-zinc-400 dark:text-zinc-500">
                      {demo.rawPrefix}
                      <mark className="rounded-xs bg-amber-200/80 px-1 py-0.5 text-zinc-950 dark:bg-amber-400/25 dark:text-amber-100">
                        {demo.rawHighlight}
                      </mark>
                      {demo.rawSuffix}
                    </p>

                    <div className="grid gap-3 border-t border-zinc-200/80 pt-3 sm:grid-cols-2 dark:border-zinc-800">
                      <div>
                        <p className="font-mono text-[10px] font-semibold tracking-wide text-zinc-400 uppercase">
                          Plain English + हिंदी
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
                          {demo.plainEnglish}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-indigo-700 dark:text-indigo-300">
                          {demo.hindiSummary}
                        </p>
                      </div>

                      <div>
                        <p className="font-mono text-[10px] font-semibold tracking-wide text-emerald-600 uppercase dark:text-emerald-400">
                          Safer Counter-Clause
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                          &ldquo;{demo.saferDraft}&rdquo;
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Vertical Draggable Lens Divider Line & Handle */}
                <div
                  style={{ left: `${lensPercent}%` }}
                  className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
                >
                  <div className="h-full w-px bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.55)]" />
                  <div className="absolute top-1/2 left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-indigo-500 bg-white text-indigo-600 shadow-sm dark:bg-zinc-900 dark:text-indigo-400">
                    <GripVertical className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>

              {/* Accessible Range Slider + Bottom Action */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/70 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-[#141418]">
                <div className="flex items-center gap-2.5">
                  <input
                    type="range"
                    min={4}
                    max={96}
                    value={lensPercent}
                    aria-label="Slide X-Ray Clause Lens"
                    onChange={(e) => setLensPercent(Number(e.target.value))}
                    className="h-1 w-24 cursor-pointer accent-indigo-600 sm:w-32"
                  />
                  <span className="text-[11px] text-zinc-400">
                    Fictional sample preview · Drag lens
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onRunQuickDemo?.(demo.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 disabled:opacity-50 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Analyze full {demo.tab.toLowerCase()}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
