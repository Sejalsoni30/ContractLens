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
  const [lensPercent, setLensPercent] = useState(56);
  const [isDragging, setIsDragging] = useState(false);
  const surfaceRef = useRef(null);

  const demo = LENS_DEMOS[selectedIdx];
  const isXrayActive = lensPercent > 28;

  const updateLensFromClientX = (clientX) => {
    if (!surfaceRef.current) return;
    const rect = surfaceRef.current.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(4, Math.min(96, Math.round(raw)));
    setLensPercent(clamped);
  };

  const handleToggleNotchSwitch = () => {
    setLensPercent((prev) => (prev > 28 ? 8 : 88));
  };

  return (
    <section className="mx-auto max-w-[1360px] px-3 pt-4 pb-6 sm:px-5 sm:pt-5">
      {/* Outer charcoal/obsidian frame — pairs with corner notches on the inner paper sheet */}
      <div className="relative rounded-[34px] bg-[#1c1c1d] p-2.5 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.45)] sm:rounded-[46px] sm:p-3.5 dark:bg-[#070708] dark:ring-1 dark:ring-white/10">
        {/* Inner Notched Paper Sheet */}
        <div className="sv-dot-grid relative rounded-[26px] bg-[#f8f4ee]/95 text-[#44413d] backdrop-blur-xs sm:rounded-[38px] dark:bg-[#151518]/95 dark:text-[#d0d0d2]">
          {/* TOP-LEFT NOTCH */}
          <div className="absolute -top-px -left-px z-20 flex h-10 items-center gap-2 rounded-br-[24px] bg-[#1c1c1d] pr-4 pl-3.5 text-white sm:h-11 sm:rounded-br-[28px] sm:pr-5 sm:pl-4 dark:bg-[#070708]">
            <span
              className={`h-2 w-2 rounded-full transition-colors ${
                isXrayActive ? 'sv-pulse-glow bg-[#ff8a1f]' : 'bg-[#d9431f]'
              }`}
            />
            <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-zinc-200 uppercase sm:text-[11px]">
              Clause Lens · Verified
            </span>
            {/* Inverted fillet corner 1 (right of notch) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 26 26"
              className="pointer-events-none absolute top-0 left-[calc(100%-0.5px)] h-[22px] w-[22px] fill-[#1c1c1d] sm:h-[26px] sm:w-[26px] dark:fill-[#070708]"
            >
              <path d="M 0 0 H 26 A 26 26 0 0 0 0 26 Z" />
            </svg>
            {/* Inverted fillet corner 2 (below notch) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 26 26"
              className="pointer-events-none absolute top-[calc(100%-0.5px)] left-0 h-[22px] w-[22px] fill-[#1c1c1d] sm:h-[26px] sm:w-[26px] dark:fill-[#070708]"
            >
              <path d="M 0 0 H 26 A 26 26 0 0 0 0 26 Z" />
            </svg>
          </div>

          {/* TOP-RIGHT NOTCH */}
          <div className="absolute -top-px -right-px z-20 hidden h-11 items-center gap-2 rounded-bl-[26px] bg-[#1c1c1d] pr-4 pl-5 font-mono text-[11px] tracking-[0.1em] text-zinc-300 uppercase sm:flex dark:bg-[#070708]">
            <span className="text-[#ff8a1f]">0{selectedIdx + 1}</span>
            <span className="text-zinc-500">/</span>
            <span>0{LENS_DEMOS.length} · India + Global</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 26 26"
              className="pointer-events-none absolute top-0 right-[calc(100%-0.5px)] h-[26px] w-[26px] fill-[#1c1c1d] dark:fill-[#070708]"
            >
              <path d="M 26 0 H 0 A 26 26 0 0 1 26 26 Z" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 26 26"
              className="pointer-events-none absolute top-[calc(100%-0.5px)] right-0 h-[26px] w-[26px] fill-[#1c1c1d] dark:fill-[#070708]"
            >
              <path d="M 26 0 H 0 A 26 26 0 0 1 26 26 Z" />
            </svg>
          </div>

          {/* BOTTOM-RIGHT NOTCH WITH TACTILE SWITCH (Security Valley Signature) */}
          <div className="absolute -right-px -bottom-px z-20 flex h-13 items-center gap-3 rounded-tl-[26px] bg-[#1c1c1d] pr-3.5 pl-5 text-white sm:h-[60px] sm:rounded-tl-[30px] sm:pr-5 sm:pl-7 dark:bg-[#070708]">
            <svg
              aria-hidden="true"
              viewBox="0 0 30 30"
              className="pointer-events-none absolute right-[calc(100%-0.5px)] bottom-0 h-[26px] w-[26px] fill-[#1c1c1d] sm:h-[30px] sm:w-[30px] dark:fill-[#070708]"
            >
              <path d="M 30 30 H 0 A 30 30 0 0 0 30 0 Z" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 30 30"
              className="pointer-events-none absolute right-0 bottom-[calc(100%-0.5px)] h-[26px] w-[26px] fill-[#1c1c1d] sm:h-[30px] sm:w-[30px] dark:fill-[#070708]"
            >
              <path d="M 30 30 H 0 A 30 30 0 0 0 30 0 Z" />
            </svg>

            <span className="whitespace-nowrap font-mono text-[11px] font-medium tracking-wide text-zinc-200 sm:text-xs">
              {isXrayActive ? 'X-Ray Lens' : 'Unchecked Fine Print'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={isXrayActive}
              aria-label="Toggle between unchecked raw contract text and X-Ray clause breakdown"
              onClick={handleToggleNotchSwitch}
              className="sv-switch"
            >
              <span className="sv-switch-knob" />
            </button>
          </div>

          {/* MAIN HERO GRID */}
          <div className="grid items-center gap-10 px-5 pt-16 pb-20 sm:px-9 sm:pt-20 sm:pb-24 lg:grid-cols-12 lg:gap-12 lg:px-12 lg:pt-20 lg:pb-20">
            {/* Left Column: Kinetic Display Copy (Content Preserved) */}
            <div className="space-y-6 lg:col-span-5">
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#c2560a] uppercase dark:text-[#ff9a3c]">
                ContractLens · Plain-English Clause Intelligence
              </p>

              <h1 className="text-[2.45rem] leading-[1.01] font-medium tracking-[-0.038em] text-[#0d0d0c] sm:text-5xl xl:text-[3.45rem] dark:text-[#f6f6f7]">
                <span className="sv-rise">
                  <span>Read between</span>
                </span>
                <span className="sv-rise sv-rise-delay">
                  <span className="inline-flex items-center gap-2.5">
                    <motion.svg
                      viewBox="0 0 36 30"
                      aria-hidden="true"
                      whileHover={{ y: -2, scale: 1.05 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                      className="inline-block h-[0.78em] w-[0.94em] shrink-0 overflow-visible"
                    >
                      <path
                        d="M3 18.5 18 25.5 33 18.5 18 11.5Z"
                        className="fill-[#e6dfd4] stroke-[#0d0d0c] dark:fill-[#27272c] dark:stroke-[#f6f6f7]"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M3 13.5 18 20.5 33 13.5 18 6.5Z"
                        fill="#ff8a1f"
                        className="stroke-[#0d0d0c] dark:stroke-[#0b0b0d]"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M3 8.5 18 15.5 33 8.5 18 1.5Z"
                        className="fill-[#fbf9f6] stroke-[#0d0d0c] dark:fill-[#f4f1ea] dark:stroke-[#0b0b0d]"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </motion.svg>
                    <span>the lines.</span>
                  </span>
                </span>
              </h1>

              <p className="max-w-md border-t border-[#1c1c1d]/20 pt-4 text-sm leading-relaxed text-[#44413d] sm:text-[15px] dark:border-white/15 dark:text-zinc-300">
                Upload any offer letter, freelance agreement, or rental lease. Spot hidden traps
                with substring-verified quotes, weighted risk breakdowns, and safer rewrites in
                English and हिंदी.
              </p>

              {/* Tactile Capsule Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onJumpToAnalyzer}
                  style={{ '--sv-sweep-bg': '#ff8a1f' }}
                  className="sv-sweep group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#111112] bg-[#111112] py-1.5 pr-4 pl-1.5 text-sm font-semibold text-[#ff8a1f] transition-colors hover:border-[#ff8a1f] hover:text-[#1d0c00] dark:border-[#ff8a1f]/40 dark:bg-[#0d0d0f]"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ff8a1f] text-[#111112] transition-colors group-hover:bg-[#111112] group-hover:text-white">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </span>
                  <span>Analyze a contract</span>
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onRunQuickDemo?.(demo.id)}
                  style={{ '--sv-sweep-bg': '#111112' }}
                  className="sv-sweep group inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#111112] bg-transparent px-4 py-2 text-sm font-semibold text-[#0d0d0c] transition-colors hover:text-[#ff8a1f] disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-500 dark:text-zinc-100 dark:hover:border-[#ff8a1f]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#c2560a] transition-colors group-hover:text-[#ff8a1f] dark:text-[#ff8a1f]" />
                  <span>Run demo</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenOfferCompare}
                  className="group inline-flex cursor-pointer items-center gap-2 px-1 py-2 text-xs font-semibold text-[#44413d] transition-colors hover:text-[#c2560a] dark:text-zinc-300 dark:hover:text-[#ff8a1f]"
                >
                  <span>Compare offers</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111112] text-white transition-colors group-hover:bg-[#ff8a1f] group-hover:text-[#1d0c00] dark:bg-zinc-800">
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </button>
              </div>
            </div>

            {/* Right Column: Interactive Clause Flow Pipeline + Draggable X-Ray Lens */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              {/* Animated Signal Verification Telemetry Strip (Security Valley Node Flow) */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-[20px] border border-[#cdc3b4] bg-[#fcfaf6]/92 px-3.5 py-2.5 backdrop-blur-xs dark:border-[#2e2e33] dark:bg-[#1c1c20]/92">
                <div className="flex items-center gap-2 overflow-x-auto font-mono text-[10px] tracking-wider uppercase">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold transition-colors ${
                      isXrayActive
                        ? 'bg-[#111112] text-[#ff8a1f]'
                        : 'bg-[#b2341a] text-white'
                    }`}
                  >
                    {isXrayActive ? 'PII Mask' : 'Raw Input'}
                  </span>
                  <svg viewBox="0 0 36 10" className="h-2.5 w-8 shrink-0 overflow-visible" aria-hidden="true">
                    <line
                      x1="0"
                      y1="5"
                      x2="36"
                      y2="5"
                      stroke={isXrayActive ? '#ff8a1f' : '#c8452a'}
                      strokeWidth="2"
                      className={isXrayActive ? 'sv-flow-line' : 'opacity-40'}
                    />
                    {isXrayActive && (
                      <circle cx="3" cy="5" r="2.3" fill="#ff8a1f" className="sv-packet-dot" />
                    )}
                  </svg>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-semibold transition-colors ${
                      isXrayActive
                        ? 'border-[#111112]/20 bg-[#f8f4ee] text-[#0d0d0c] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100'
                        : 'border-[#b2341a]/40 text-[#b2341a] dark:text-[#ff7a59]'
                    }`}
                  >
                    Quote Match
                  </span>
                  <svg viewBox="0 0 36 10" className="h-2.5 w-8 shrink-0 overflow-visible" aria-hidden="true">
                    <line
                      x1="0"
                      y1="5"
                      x2="36"
                      y2="5"
                      stroke={isXrayActive ? '#ff8a1f' : '#c8452a'}
                      strokeWidth="2"
                      className={isXrayActive ? 'sv-flow-line' : 'opacity-40'}
                    />
                    {isXrayActive && (
                      <circle
                        cx="3"
                        cy="5"
                        r="2.3"
                        fill="#ff8a1f"
                        style={{ animationDelay: '0.65s' }}
                        className="sv-packet-dot"
                      />
                    )}
                  </svg>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold transition-colors ${
                      isXrayActive
                        ? 'bg-[#ff8a1f] text-[#1d0c00]'
                        : 'border border-dashed border-[#b2341a]/60 text-[#b2341a] dark:text-[#ff7a59]'
                    }`}
                  >
                    Safer Draft
                  </span>
                </div>

                <div className="rounded-full bg-[#111112] px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-[#ff8a1f] uppercase">
                  {demo.weightTag}
                </div>
              </div>

              {/* Tactile Interactive X-Ray Window */}
              <div
                className={`overflow-hidden rounded-[26px] border transition-colors duration-300 ${
                  isXrayActive
                    ? 'border-[#c4b9a8] bg-[#fcfaf6] shadow-[0_22px_50px_-24px_rgba(17,17,18,0.26)] dark:border-[#323238] dark:bg-[#19191d]'
                    : 'border-[#c8452a]/70 bg-[#fff5f2] shadow-[0_22px_50px_-24px_rgba(178,52,26,0.3)] dark:border-[#8f2914] dark:bg-[#1f1311]'
                }`}
              >
                {/* Scenario & Lens Mode Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dfd6c8] bg-[#f4efe7] px-4 py-2.5 dark:border-[#2c2c32] dark:bg-[#121215]">
                  <div className="flex items-center gap-1 rounded-full bg-[#e9e1d4]/70 p-0.5 dark:bg-[#1b1b1f]">
                    {LENS_DEMOS.map((item, idx) => {
                      const active = selectedIdx === idx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedIdx(idx)}
                          className={`relative z-10 cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                            active
                              ? 'text-[#ff8a1f] dark:text-[#1d0c00]'
                              : 'text-[#5c5955] hover:text-[#0d0d0c] dark:text-zinc-400 dark:hover:text-white'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="sv-hero-demo-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 -z-10 rounded-full bg-[#111112] dark:bg-[#ff8a1f]"
                            />
                          )}
                          {item.tab}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1 font-mono text-[10px] text-[#5c5955] dark:text-zinc-400">
                    <button
                      type="button"
                      onClick={() => setLensPercent(10)}
                      className={`cursor-pointer rounded-full px-2 py-0.5 transition-colors hover:bg-black/5 dark:hover:bg-white/10 ${
                        lensPercent <= 20
                          ? 'bg-[#b2341a] font-semibold text-white'
                          : ''
                      }`}
                    >
                      Raw
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setLensPercent(56)}
                      className={`cursor-pointer rounded-full px-2 py-0.5 transition-colors hover:bg-black/5 dark:hover:bg-white/10 ${
                        lensPercent > 20 && lensPercent < 85
                          ? 'bg-[#ff8a1f]/20 font-semibold text-[#b0460c] dark:text-[#ff9a3c]'
                          : ''
                      }`}
                    >
                      X-Ray Split
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setLensPercent(94)}
                      className={`cursor-pointer rounded-full px-2 py-0.5 transition-colors hover:bg-black/5 dark:hover:bg-white/10 ${
                        lensPercent >= 85
                          ? 'bg-[#111112] font-semibold text-[#ff8a1f]'
                          : ''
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
                  className="relative min-h-[295px] cursor-ew-resize select-none touch-none sm:min-h-[275px]"
                >
                  {/* Layer A: Raw Contract Fine Print */}
                  <div
                    className={`space-y-4 p-5 sm:p-6 ${
                      !isXrayActive ? 'sv-node-wobble' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#5c5955] dark:text-zinc-400">
                      <span className="font-mono uppercase">{demo.clauseHeading}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          isXrayActive
                            ? 'text-[#5c5955] dark:text-zinc-400'
                            : 'bg-[#d9431f] text-white'
                        }`}
                      >
                        RAW FINE PRINT
                      </span>
                    </div>

                    <p className="font-mono text-xs leading-7 text-[#5c5955] dark:text-zinc-400">
                      {demo.rawPrefix}
                      <span
                        className={
                          isXrayActive
                            ? 'text-[#0d0d0c] dark:text-zinc-200'
                            : 'underline decoration-[#d9431f] decoration-wavy underline-offset-4 text-[#8f2914] dark:text-[#ff9c84]'
                        }
                      >
                        {demo.rawHighlight}
                      </span>
                      {demo.rawSuffix}
                    </p>

                    <div className="border-t border-dashed border-[#d6cdc0] pt-3 font-mono text-[11px] text-[#7a7369] dark:border-zinc-800 dark:text-zinc-500">
                      Drag the vertical lens handle left or right to inspect plain-English risk &amp;
                      counter-clause suggestions.
                    </div>
                  </div>

                  {/* Layer B: ContractLens Decoded Overlay */}
                  <div
                    style={{ clipPath: `inset(0 ${100 - lensPercent}% 0 0)` }}
                    className={`absolute inset-0 bg-[#fcfaf6] p-5 sm:p-6 dark:bg-[#19191d] ${
                      isDragging
                        ? ''
                        : 'transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono font-semibold text-[#c2560a] uppercase dark:text-[#ff9a3c]">
                          {demo.clauseHeading}
                        </span>
                        <span className="rounded-full bg-[#111112] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#ff8a1f]">
                          {demo.weightTag}
                        </span>
                      </div>

                      <p className="font-mono text-xs leading-7 text-[#6b655c] dark:text-zinc-400">
                        {demo.rawPrefix}
                        <mark className="rounded-xs bg-[#ff8a1f]/35 px-1 py-0.5 font-medium text-[#1d0c00] dark:bg-[#ff8a1f]/30 dark:text-[#ffe1c2]">
                          {demo.rawHighlight}
                        </mark>
                        {demo.rawSuffix}
                      </p>

                      <div className="grid gap-3 border-t border-[#e2d9cb] pt-3 sm:grid-cols-2 dark:border-[#2e2e34]">
                        <div>
                          <p className="font-mono text-[10px] font-semibold tracking-wider text-[#5c5955] uppercase dark:text-zinc-400">
                            Plain English + हिंदी
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#0d0d0c] dark:text-zinc-100">
                            {demo.plainEnglish}
                          </p>
                          <p className="mt-1 text-[11px] leading-relaxed text-[#c2560a] dark:text-[#ff9a3c]">
                            {demo.hindiSummary}
                          </p>
                        </div>

                        <div>
                          <p className="font-mono text-[10px] font-semibold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                            Safer Counter-Clause
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#36332f] dark:text-zinc-300">
                            &ldquo;{demo.saferDraft}&rdquo;
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Vertical Draggable Lens Divider Line & Handle */}
                  <div
                    style={{ left: `${lensPercent}%` }}
                    className={`pointer-events-none absolute inset-y-0 z-10 -translate-x-1/2 ${
                      isDragging
                        ? ''
                        : 'transition-[left] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
                    }`}
                  >
                    <div className="h-full w-0.5 bg-[#ff8a1f] shadow-[0_0_16px_rgba(255,138,31,0.7)]" />
                    <div className="sv-pulse-glow absolute top-1/2 left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#ff8a1f] bg-[#111112] text-[#ff8a1f] shadow-md">
                      <GripVertical className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>

                {/* Range Slider + Bottom Action */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#dfd6c8] bg-[#f4efe7] px-4 py-2.5 dark:border-[#2c2c32] dark:bg-[#121215]">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="range"
                      min={4}
                      max={96}
                      value={lensPercent}
                      aria-label="Slide X-Ray Clause Lens"
                      onChange={(e) => setLensPercent(Number(e.target.value))}
                      className="h-1 w-24 cursor-pointer accent-[#ff8a1f] sm:w-32"
                    />
                    <span className="font-mono text-[11px] text-[#6b655c] dark:text-zinc-400">
                      Fictional sample preview · Drag lens
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onRunQuickDemo?.(demo.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#c2560a] transition-colors hover:text-[#111112] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#ff9a3c] dark:hover:text-white"
                  >
                    <span>Analyze full {demo.tab.toLowerCase()}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
