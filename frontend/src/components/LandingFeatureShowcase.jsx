import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  Briefcase,
  Building2,
  Calculator,
  CalendarClock,
  CheckCircle2,
  Code2,
  Download,
  FileSearch,
  Languages,
  Lock,
  ScanText,
  UserCheck,
} from 'lucide-react';

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Extract & Review OCR',
    desc: 'Parses .pdf, .txt, and photo scans (.png/.jpg/.webp) with Tesseract.js OCR and lets you edit text before analysis.',
    icon: ScanText,
  },
  {
    step: '02',
    title: 'Mask Sensitive PII',
    desc: 'Automatically masks Aadhaar, PAN, phone, and bank account numbers before text ever reaches Gemini or Firestore.',
    icon: Lock,
  },
  {
    step: '03',
    title: 'Verify Every Quote',
    desc: 'Checks every quote across spaces and line breaks, strips unverified claims as "Unverified", and highlights exact offsets.',
    icon: CheckCircle2,
  },
  {
    step: '04',
    title: 'Score & Negotiate',
    desc: 'Computes deterministic clause weights in code, calculates exit-date risk, and drafts counter-clauses & emails.',
    icon: Calculator,
  },
];

const PERSONAS = [
  {
    id: 'fresher-swe-offer',
    role: 'Students & Freshers',
    title: 'Job Offer & Internship Letters',
    icon: Briefcase,
    traps: [
      '2-year service bonds & ₹2,50,000 exit penalties',
      'Pan-India non-competes (Sec. 27 Indian Contract Act)',
      'Personal-time / weekend IP capture & unpaid overtime',
    ],
  },
  {
    id: 'freelance-web-dev',
    role: 'Freelancers & Agencies',
    title: 'Client & Contractor Agreements',
    icon: Code2,
    traps: [
      'Unlimited revisions until subjective client sign-off',
      'Net-60 payment holds with zero kill fee on cancellation',
      'Broad work-made-for-hire absorbing background tools',
    ],
  },
  {
    id: 'residential-rental',
    role: 'Tenants & Families',
    title: 'Rental & Leave-and-License Leases',
    icon: Building2,
    traps: [
      '10% auto-escalation & 60-day postal auto-renewal traps',
      '6-month security deposit deductions for normal wear & tear',
      'Unilateral landlord entry & structural repair shifting',
    ],
  },
];

const CAPABILITIES = [
  {
    title: 'Deterministic Risk Scoring',
    desc: 'Scores are computed transparently in backend code (severity × category multiplier) with a line-by-line breakdown table—never opaque guesswork.',
    icon: Calculator,
  },
  {
    title: '"What If I Leave?" Calculator',
    desc: 'Pick any exit date to inspect notice period, bond penalty, and deposit at risk linked straight to verified source clauses.',
    icon: CalendarClock,
  },
  {
    title: 'Side-by-Side Offer Comparison',
    desc: 'Compare two offer letters across Pay, Bond, Notice, Non-Compete, and IP—plus Benchmark Mode for external AI notes.',
    icon: ArrowLeftRight,
  },
  {
    title: 'Plain English & हिंदी (Hindi)',
    desc: 'Toggle summaries and clause risks between English, Devanagari Hindi, or bilingual view while keeping original quotes untouched.',
    icon: Languages,
  },
  {
    title: 'Private Anonymous Sessions',
    desc: 'Firebase Anonymous Auth tokens isolate saved history strictly per user UID, with a 1-click "Analyze without saving" mode.',
    icon: UserCheck,
  },
  {
    title: 'Audit-Ready Exports',
    desc: 'Download structured Markdown (.md) reports, print clean PDFs via window.print(), and copy tailored negotiation emails.',
    icon: Download,
  },
];

export function LandingFeatureShowcase({
  onSelectPersonaDemo,
  onJumpToAnalyzer,
  onOpenOfferCompare,
  isBusy,
}) {
  return (
    <div className="border-t border-zinc-200/80 bg-white/70 dark:border-zinc-800/80 dark:bg-[#0D1017]/80">
      <div className="mx-auto max-w-[1440px] space-y-16 px-4 py-14 sm:px-6 sm:py-16">
        {/* 1. 4-Step Verification Pipeline */}
        <section className="space-y-6">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
              Trust &amp; Verification Pipeline
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
              Built to prevent AI hallucinations on legal text.
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Every uploaded document passes through privacy masking, untrusted-data framing, and
              deterministic substring matching before reaching your dashboard.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PIPELINE_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-[#11141B]"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                      <Icon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-zinc-400">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. Who It Protects */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                Real-World Coverage
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
                Built for everyday signers across India &amp; globally.
              </h2>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {PERSONAS.map((persona) => {
              const Icon = persona.icon;
              return (
                <div
                  key={persona.id}
                  className="flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-[#11141B]"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
                          {persona.role}
                        </p>
                        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {persona.title}
                        </h3>
                      </div>
                    </div>

                    <ul className="mt-4 space-y-2">
                      {persona.traps.map((trap) => (
                        <li
                          key={trap}
                          className="flex items-start gap-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                          <span>{trap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onSelectPersonaDemo?.(persona.id)}
                    className="mt-5 inline-flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-medium text-zinc-800 transition-colors hover:border-indigo-300 hover:bg-indigo-50/60 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-200 dark:hover:border-indigo-800"
                  >
                    <span>Analyze Fictional Sample</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Engineering Capabilities Bento */}
        <section className="space-y-6">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-semibold tracking-wider text-sky-600 uppercase dark:text-sky-400">
              Platform Capabilities
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
              Everything you need from upload to negotiation.
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="rounded-2xl border border-zinc-200/90 bg-zinc-50/60 p-5 dark:border-zinc-800 dark:bg-[#11141B]"
                >
                  <Icon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {cap.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {cap.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Final CTA Banner */}
        <section className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-zinc-200 bg-zinc-900 p-6 text-white shadow-sm sm:flex-row sm:items-center sm:p-8 dark:border-zinc-800 dark:bg-[#141824]">
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              Ready to inspect your contract in plain English?
            </h2>
            <p className="text-xs text-zinc-300 sm:text-sm">
              Upload a PDF/photo, test a fictional sample in 1 click, or compare two job offers side
              by side.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onJumpToAnalyzer}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-100"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              Go to Analyzer
            </button>
            <button
              type="button"
              onClick={onOpenOfferCompare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/80 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              <FileSearch className="h-3.5 w-3.5" />
              Compare Two Offers
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
