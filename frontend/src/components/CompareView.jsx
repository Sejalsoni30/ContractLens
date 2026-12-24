import { ArrowRight, Clock, FileCheck, GitCompare, Info, ListChecks, Quote } from 'lucide-react';
import { useMemo, useState } from 'react';
import { analyzeExternalOutputStructure } from '../utils/compareUtils.js';

export function CompareView({ activeRecord, onGoToAnalyze }) {
  const [externalLabel, setExternalLabel] = useState('External AI / Model Notes');
  const [externalText, setExternalText] = useState('');
  const [externalLatencySec, setExternalLatencySec] = useState('');

  const externalStats = useMemo(() => analyzeExternalOutputStructure(externalText), [externalText]);

  const clAnalysis = activeRecord?.analysis;
  const clMeta = activeRecord?.meta;

  const clCitationCount = clAnalysis?.citations?.length ?? 0;
  const clFactsCount = clAnalysis?.key_facts?.length ?? 0;
  const clResponseTimeLabel = clMeta?.responseTimeMs
    ? `${(clMeta.responseTimeMs / 1000).toFixed(2)}s`
    : 'Not recorded';

  const parsedExtLatency = Number.parseFloat(externalLatencySec);
  const extResponseTimeLabel =
    externalLatencySec.trim() !== '' && Number.isFinite(parsedExtLatency) && parsedExtLatency >= 0
      ? `${parsedExtLatency.toFixed(2)}s`
      : 'Not provided';

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            <GitCompare className="h-5 w-5 text-indigo-500" />
            Benchmark / Model Notes
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Compare ContractLens&rsquo;s structured output side-by-side against pasted notes from an
            external AI tool.
          </p>
        </div>

        {!clAnalysis && (
          <button
            type="button"
            onClick={onGoToAnalyze}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Analyze a Contract First <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Accuracy / Neutrality Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <p>
          <strong>Evaluation Note:</strong> This comparison measures structural traceability signals
          (citation count, extracted key-fact count, and response time) on the current inputs. It{' '}
          <strong>does not</strong> imply or verify the legal accuracy or completeness of external
          output or ContractLens output.
        </p>
      </div>

      {/* Metric Comparison Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#11141B]">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <Quote className="h-3.5 w-3.5 text-indigo-500" />
            Citation / Quote Count
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-900/60">
              <p className="text-[11px] text-zinc-500">ContractLens</p>
              <p className="mt-0.5 text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                {clAnalysis ? clCitationCount : '—'}
              </p>
            </div>
            <div className="rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-900/60">
              <p className="truncate text-[11px] text-zinc-500">{externalLabel || 'External AI'}</p>
              <p className="mt-0.5 text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                {externalText.trim() ? externalStats.citationCount : '—'}
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
            External count detects quoted snippets (&ldquo;...&rdquo;) and [n] citations heuristically.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#11141B]">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <ListChecks className="h-3.5 w-3.5 text-indigo-500" />
            Key Facts Count
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-900/60">
              <p className="text-[11px] text-zinc-500">ContractLens</p>
              <p className="mt-0.5 text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                {clAnalysis ? clFactsCount : '—'}
              </p>
            </div>
            <div className="rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-900/60">
              <p className="truncate text-[11px] text-zinc-500">{externalLabel || 'External AI'}</p>
              <p className="mt-0.5 text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                {externalText.trim() ? externalStats.keyFactsCount : '—'}
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
            External count detects structured key-value bullets and table rows.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#11141B]">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <Clock className="h-3.5 w-3.5 text-indigo-500" />
            Response Time
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-900/60">
              <p className="text-[11px] text-zinc-500">ContractLens</p>
              <p className="mt-0.5 font-mono text-lg font-bold text-zinc-900 dark:text-zinc-50">
                {clAnalysis ? clResponseTimeLabel : '—'}
              </p>
            </div>
            <div className="rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-900/60">
              <p className="truncate text-[11px] text-zinc-500">{externalLabel || 'External AI'}</p>
              <p className="mt-0.5 font-mono text-lg font-bold text-zinc-900 dark:text-zinc-50">
                {extResponseTimeLabel}
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
            Enter your observed external timing below if measured.
          </p>
        </div>
      </div>

      {/* Side-by-Side Panes */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Left: ContractLens Output */}
        <section className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#11141B]">
          <div className="flex items-center justify-between border-b border-zinc-200/80 px-4 py-3 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <FileCheck className="h-4 w-4 text-emerald-500" />
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                ContractLens Structured Output
              </h2>
            </div>
            {clAnalysis && (
              <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                Score {clAnalysis.overall_risk_score}/100 · {clAnalysis.risk_verdict}
              </span>
            )}
          </div>

          <div className="custom-scrollbar max-h-[560px] flex-1 overflow-y-auto p-4 text-xs">
            {!clAnalysis ? (
              <div className="flex h-64 flex-col items-center justify-center text-center text-zinc-500">
                <p>No active ContractLens analysis loaded yet.</p>
                <button
                  type="button"
                  onClick={onGoToAnalyze}
                  className="mt-3 rounded-lg border border-zinc-200 px-3 py-1.5 font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  Run an Analysis or Sample Demo
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <h3 className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
                    Executive Summary
                  </h3>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-zinc-700 dark:text-zinc-300">
                    {clAnalysis.executive_summary.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
                    Key Facts ({clAnalysis.key_facts.length})
                  </h3>
                  <div className="mt-1.5 space-y-1.5">
                    {clAnalysis.key_facts.map((fact, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-zinc-100 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/50"
                      >
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                          {fact.label}:
                        </span>{' '}
                        <span className="text-zinc-700 dark:text-zinc-300">{fact.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
                    Red Flags ({clAnalysis.red_flags.length})
                  </h3>
                  <div className="mt-1.5 space-y-2">
                    {clAnalysis.red_flags.map((flag) => (
                      <div
                        key={flag.id}
                        className="rounded-lg border border-zinc-200/80 p-2.5 dark:border-zinc-800"
                      >
                        <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                          [{flag.severity}] {flag.clause_title}
                        </p>
                        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                          {flag.plain_english_risk}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
                    Verified Citations ({clAnalysis.citations.filter((c) => c.verified).length} /{' '}
                    {clAnalysis.citations.length})
                  </h3>
                  <ol className="mt-1.5 list-decimal space-y-1 pl-4 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                    {clAnalysis.citations.map((cit) => (
                      <li key={cit.index}>&ldquo;{cit.quote}&rdquo;</li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right: External AI Output */}
        <section className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#11141B]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 px-4 py-3 dark:border-zinc-800">
            <input
              type="text"
              value={externalLabel}
              onChange={(e) => setExternalLabel(e.target.value)}
              aria-label="External AI platform name"
              className="w-56 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-semibold text-zinc-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <div className="flex items-center gap-2">
              <label className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Observed time (s):
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="e.g. 4.2"
                value={externalLatencySec}
                onChange={(e) => setExternalLatencySec(e.target.value)}
                className="w-24 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 font-mono text-xs text-zinc-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <textarea
              rows={20}
              value={externalText}
              onChange={(e) => setExternalText(e.target.value)}
              placeholder="Paste output from an external AI tool (such as ChatGPT, Claude, Irys, or another model) to compare citation density, extracted fact structure, and response timing side-by-side..."
              className="custom-scrollbar w-full flex-1 rounded-xl border border-zinc-200 bg-zinc-50/50 p-3.5 font-mono text-xs leading-relaxed text-zinc-800 placeholder:font-sans placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-200"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
