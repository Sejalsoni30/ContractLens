import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Languages,
  Lock,
  Scale,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';

const PREVIEW_SCENARIOS = [
  {
    id: 'fresher-swe-offer',
    tabLabel: 'Fresher SWE Offer',
    docType: 'Employment Offer Letter',
    verdict: 'High Risk — Negotiate First',
    severity: 'High',
    clauseTitle: '24-Month Service Bond & ₹2.5L Penalty',
    formulaBadge: '18 × 1.4x = +25 pts',
    verbatimSnippet:
      '...irrevocably agrees to serve the Company continuously for a minimum lock-in period of twenty-four (24) months... shall immediately pay the Company INR 2,50,000 as liquidated damages...',
    plainEnglish:
      'Locks you in for 2 years with a ₹2,50,000 exit penalty even if terminated for underperformance; may also delay relieving letters.',
    hindiLine:
      '2 साल से पहले नौकरी छोड़ने पर ₹2,50,000 का जुर्माना और रिलीविंग लेटर रुकने का जोखिम।',
    legalNote:
      'In India, service bonds can be enforceable depending on actual training cost terms; ask a lawyer.',
  },
  {
    id: 'freelance-web-dev',
    tabLabel: 'Freelance Web Dev',
    docType: 'Independent Contractor Agreement',
    verdict: 'High Risk — Negotiate First',
    severity: 'High',
    clauseTitle: 'Uncapped Revisions & Net-60 Hold',
    formulaBadge: '18 × 1.15x = +21 pts',
    verbatimSnippet:
      '...Contractor shall perform unlimited revisions, redesigns, and feature adjustments at no additional charge until Client grants final written sign-off in Client\'s sole and subjective satisfaction.',
    plainEnglish:
      'Lets the client demand endless free redesigns while withholding payment indefinitely without late fees or a kill fee.',
    hindiLine:
      'बिना अतिरिक्त शुल्क के अनगिनत बदलाव करवाने और भुगतान अनिश्चित समय तक रोके रखने का जोखिम।',
    legalNote:
      'Cap revisions (e.g., 2–3 rounds) and tie milestones to objective acceptance criteria.',
  },
  {
    id: 'residential-rental',
    tabLabel: 'Residential Lease',
    docType: 'Residential Leave & License',
    verdict: 'High Risk — Negotiate First',
    severity: 'High',
    clauseTitle: '6-Month Deposit Deduction Trap',
    formulaBadge: '18 × 1.15x = +21 pts',
    verbatimSnippet:
      '...Landlord may deduct from the Security Deposit, at the Landlord\'s sole and unchallengeable discretion, charges for full apartment repainting, deep polishing... normal wear and tear...',
    plainEnglish:
      'Allows arbitrary deductions from a ₹1,92,000 deposit for normal wear and tear without itemized vendor receipts or a refund deadline.',
    hindiLine:
      'सामान्य टूट-फूट और पेंटिंग के नाम पर ₹1,92,000 की सिक्योरिटी डिपॉज़िट से मनमानी कटौती का खतरा।',
    legalNote:
      'Request a 15–30 day deposit refund timeline and itemized invoices excluding normal wear and tear.',
  },
];

export function LandingHero({
  onJumpToAnalyzer,
  onRunQuickDemo,
  onOpenOfferCompare,
  isBusy,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = PREVIEW_SCENARIOS[activeIdx];

  return (
    <section className="relative overflow-hidden border-b border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-[#0D1017]">
      {/* Subtle architectural grid + ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(99,102,241,0.12),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(16,185,129,0.08),_transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top_right,_rgba(99,102,241,0.18),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(16,185,129,0.10),_transparent_50%)]"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Hero Copy & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-6 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3 py-1 text-xs font-medium text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Zero-Hallucination Contract Intelligence · India &amp; Global
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight text-zinc-950 sm:text-5xl sm:leading-[1.08] dark:text-zinc-50">
                Don&rsquo;t sign traps{' '}
                <span className="bg-gradient-to-r from-indigo-600 via-sky-600 to-emerald-600 bg-clip-text text-transparent dark:from-indigo-400 dark:via-sky-400 dark:to-emerald-400">
                  hidden in fine print.
                </span>
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
                Turn dense offer letters, freelance agreements, and rental leases into verified
                clause insights—complete with exact verbatim citations, deterministic risk scoring,
                an exit-cost calculator, and safer rewrites in{' '}
                <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
                  Plain English &amp; हिंदी
                </strong>
                .
              </p>
            </div>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onJumpToAnalyzer}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Analyze Your Contract
                <ArrowDown className="h-4 w-4" />
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => onRunQuickDemo?.(active.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm font-semibold text-zinc-800 shadow-2xs transition-all hover:border-indigo-300 hover:bg-indigo-50/40 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-indigo-700 dark:hover:bg-zinc-800"
              >
                <Sparkles className="h-4 w-4 text-indigo-500" />
                Run 1-Click Demo
              </button>

              <button
                type="button"
                onClick={onOpenOfferCompare}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Compare Two Offers
              </button>
            </div>

            {/* Trust Micro-Badges */}
            <div className="grid grid-cols-2 gap-2.5 pt-2 sm:flex sm:flex-wrap sm:gap-3">
              {[
                { icon: CheckCircle2, label: 'Verbatim Quote Verified' },
                { icon: Lock, label: 'Aadhaar & PAN Auto-Masked' },
                { icon: Scale, label: 'Weighted Score Formula' },
                { icon: Languages, label: 'OCR + English & हिंदी' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300"
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    {item.label}
                  </span>
                );
              })}
            </div>
          </motion.div>

          {/* Right Interactive Product Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50/70 shadow-lg dark:border-zinc-800 dark:bg-[#11141B]">
              {/* Preview Top Chrome */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-[#151922]">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-2 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Interactive Clause Preview · Fictional Demo
                  </span>
                </div>

                <div className="flex gap-1">
                  {PREVIEW_SCENARIOS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                        activeIdx === idx
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                          : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {item.tabLabel}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview Body */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3.5 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
                        <ShieldAlert className="h-3 w-3" />
                        {active.severity} Risk
                      </span>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {active.clauseTitle}
                      </span>
                    </div>
                    <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                      {active.formulaBadge}
                    </span>
                  </div>

                  {/* Highlighted Source Quote Snippet */}
                  <div className="rounded-xl border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950/70">
                    <div className="mb-1 flex items-center justify-between text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Matched verbatim in source text
                      </span>
                      <span className="font-mono text-zinc-400">{active.docType}</span>
                    </div>
                    <p className="font-mono text-[11px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                      <mark className="rounded-xs bg-amber-200/75 px-1 py-0.5 text-zinc-950 dark:bg-amber-400/25 dark:text-amber-100">
                        {active.verbatimSnippet}
                      </mark>
                    </p>
                  </div>

                  {/* Plain English + Hindi */}
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-zinc-200/80 bg-white p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900/60">
                      <p className="text-[10px] font-semibold tracking-wide text-zinc-500 uppercase">
                        Plain English
                      </p>
                      <p className="mt-1 leading-relaxed text-zinc-700 dark:text-zinc-300">
                        {active.plainEnglish}
                      </p>
                    </div>
                    <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/50 p-3 text-xs dark:border-indigo-900/50 dark:bg-indigo-950/25">
                      <p className="text-[10px] font-semibold tracking-wide text-indigo-700 uppercase dark:text-indigo-300">
                        सरल हिंदी (Hindi)
                      </p>
                      <p className="mt-1 leading-relaxed text-indigo-950 dark:text-indigo-100">
                        {active.hindiLine}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/80 pt-3 dark:border-zinc-800">
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {active.legalNote}
                    </p>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onRunQuickDemo?.(active.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
                    >
                      Run Full Analysis
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
