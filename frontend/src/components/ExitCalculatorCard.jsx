import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  HelpCircle,
  LocateFixed,
  Scale,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { evaluateExitScenario, resolveGroundedExitTerms } from '../utils/exitCalculatorUtils.js';

function getTodayPlusDaysIso(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function SourceLinkButton({ entry, label, onLocateQuote }) {
  const verified = entry?.quote_verified && entry?.source_quote;
  if (!verified) {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
        {entry?.stated ? 'Unverified / no exact quote' : 'No clause cited'}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        onLocateQuote({
          quote: entry.source_quote,
          position: entry.quote_position,
          label,
        })
      }
      className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300"
    >
      <LocateFixed className="h-3 w-3" />
      Source clause
    </button>
  );
}

export function ExitCalculatorCard({ analysis, onLocateQuote }) {
  const exitTerms = useMemo(() => resolveGroundedExitTerms(analysis), [analysis]);
  const statedStart = exitTerms?.commencement_or_term?.start_date_iso || '';

  const [plannedExitDate, setPlannedExitDate] = useState(() => getTodayPlusDaysIso(30));
  const [userStartDate, setUserStartDate] = useState(statedStart);

  useEffect(() => {
    setUserStartDate(exitTerms?.commencement_or_term?.start_date_iso || '');
    setPlannedExitDate(getTodayPlusDaysIso(30));
  }, [analysis, exitTerms]);

  const scenario = useMemo(
    () =>
      evaluateExitScenario({
        exitTerms,
        plannedExitDateStr: plannedExitDate,
        userStartDateStr: userStartDate,
      }),
    [exitTerms, plannedExitDate, userStartDate]
  );

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-[#11141B]">
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-100 pb-4 lg:flex-row lg:items-end dark:border-zinc-800/80">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <CalendarClock className="h-4 w-4 text-indigo-500" />
            &ldquo;What if I leave?&rdquo; Exit Impact Calculator
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Calculated strictly from terms found in this contract. Missing dates or clauses are
            explicitly flagged rather than guessed.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="exit-start-date"
              className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400"
            >
              {statedStart ? 'Contract Start Date (stated)' : 'Your Joining / Start Date (optional)'}
            </label>
            <input
              id="exit-start-date"
              type="date"
              value={userStartDate}
              onChange={(e) => setUserStartDate(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div>
            <label
              htmlFor="exit-planned-date"
              className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400"
            >
              Planned Exit / Notice Date
            </label>
            <input
              id="exit-planned-date"
              type="date"
              value={plannedExitDate}
              onChange={(e) => setPlannedExitDate(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>
      </div>

      {/* 3 Exit Consequence Cards */}
      <div className="mt-4 grid gap-3.5 md:grid-cols-3">
        {/* 1. Notice Period */}
        <div className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                Notice Period
              </span>
              <SourceLinkButton
                entry={exitTerms.notice_period}
                label="Exit Calculator: Notice Period"
                onLocateQuote={onLocateQuote}
              />
            </div>

            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {scenario.noticeResult.headline}
            </p>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {scenario.noticeResult.detail}
            </p>
          </div>

          {scenario.noticeResult.earliestExitIfNoticeGivenOnDate && (
            <div className="mt-3 rounded-lg border border-sky-200/80 bg-sky-50/70 px-3 py-2 text-[11px] text-sky-900 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-200">
              If notice is given on <strong>{plannedExitDate}</strong>, stated notice ends around{' '}
              <strong>{scenario.noticeResult.earliestExitIfNoticeGivenOnDate}</strong>.
            </div>
          )}
        </div>

        {/* 2. Bond / Lock-in Penalty */}
        <div className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                Bond / Penalty at Risk
              </span>
              <SourceLinkButton
                entry={exitTerms.service_bond}
                label="Exit Calculator: Service Bond"
                onLocateQuote={onLocateQuote}
              />
            </div>

            <div className="flex items-start gap-1.5">
              {scenario.bondResult.status === 'at_risk' ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              ) : scenario.bondResult.status === 'outside_window' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
              )}
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {scenario.bondResult.headline}
              </p>
            </div>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {scenario.bondResult.detail}
            </p>
          </div>

          {exitTerms.service_bond?.stated && (
            <p className="mt-3 flex items-start gap-1.5 border-t border-zinc-200/70 pt-2 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              <Scale className="mt-0.5 h-3 w-3 shrink-0" />
              <span>
                In India, service bonds can be enforceable depending on their terms and reasonable
                actual training costs — ask a qualified lawyer before paying or exiting.
              </span>
            </p>
          )}
        </div>

        {/* 3. Security Deposit / Dues at Risk */}
        <div className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                Deposit / Dues at Risk
              </span>
              <SourceLinkButton
                entry={exitTerms.security_deposit}
                label="Exit Calculator: Deposit / Dues"
                onLocateQuote={onLocateQuote}
              />
            </div>

            <div className="flex items-start gap-1.5">
              {scenario.depositResult.status === 'at_risk' ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
              )}
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {scenario.depositResult.headline}
              </p>
            </div>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {scenario.depositResult.detail}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
