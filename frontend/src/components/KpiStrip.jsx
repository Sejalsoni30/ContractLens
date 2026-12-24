import { motion } from 'framer-motion';
import { AlertOctagon, AlertTriangle, CheckCircle2, FileCheck2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';

function getScoreTheme(score, verdict) {
  if (verdict === 'High Risk — Negotiate First' || score >= 65) {
    return {
      stroke: '#e11d48', // rose-600
      track: 'stroke-rose-100 dark:stroke-rose-950/60',
      badge:
        'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200',
      icon: ShieldAlert,
      text: 'text-rose-600 dark:text-rose-400',
    };
  }
  if (verdict === 'Review Carefully' || score >= 31) {
    return {
      stroke: '#d97706', // amber-600
      track: 'stroke-amber-100 dark:stroke-amber-950/60',
      badge:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200',
      icon: AlertTriangle,
      text: 'text-amber-600 dark:text-amber-400',
    };
  }
  return {
    stroke: '#059669', // emerald-600
    track: 'stroke-emerald-100 dark:stroke-emerald-950/60',
    badge:
      'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200',
    icon: ShieldCheck,
    text: 'text-emerald-600 dark:text-emerald-400',
  };
}

export function KpiStrip({ analysis, meta, onQuickFilterSeverity }) {
  const score = Math.max(0, Math.min(100, analysis.overall_risk_score || 0));
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let rafId;
    const start = performance.now();
    const duration = 650;
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(score * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [score]);

  const theme = getScoreTheme(score, analysis.risk_verdict);
  const VerdictIcon = theme.icon;

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  const highCount = analysis.red_flags.filter((f) => f.severity === 'High').length;
  const mediumCount = analysis.red_flags.filter((f) => f.severity === 'Medium').length;
  const lowCount = analysis.red_flags.filter((f) => f.severity === 'Low').length;
  const verifiedCitations = analysis.citations.filter((c) => c.verified).length;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
      {/* Risk Score + Verdict */}
      <div className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs sm:col-span-2 lg:col-span-5 dark:border-zinc-800 dark:bg-[#11141B]">
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
          <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
            <circle
              cx="40"
              cy="40"
              r={radius}
              fill="none"
              strokeWidth="7"
              className={theme.track}
            />
            <motion.circle
              cx="40"
              cy="40"
              r={radius}
              fill="none"
              stroke={theme.stroke}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-xl font-bold tabular-nums ${theme.text}`}>{displayScore}</span>
            <span className="text-[10px] font-medium text-zinc-400">/ 100</span>
          </div>
        </div>

        <div className="min-w-0 space-y-1.5">
          <p className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
            Overall Risk Verdict
          </p>
          <div
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${theme.badge}`}
          >
            <VerdictIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{analysis.risk_verdict}</span>
          </div>
          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
            Detected type: <span className="font-medium text-zinc-800 dark:text-zinc-200">{analysis.document_type}</span>
          </p>
        </div>
      </div>

      {/* Red Flags by Severity */}
      <div className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs lg:col-span-4 dark:border-zinc-800 dark:bg-[#11141B]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
            Red Flags by Severity
          </span>
          <span className="font-mono text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {analysis.red_flags.length} total
          </span>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onQuickFilterSeverity?.('High')}
            className="flex flex-col rounded-lg border border-rose-200/80 bg-rose-50/70 px-2.5 py-2 text-left transition-colors hover:bg-rose-100/70 dark:border-rose-900/50 dark:bg-rose-950/30 dark:hover:bg-rose-950/50"
          >
            <span className="flex items-center gap-1 text-[11px] font-medium text-rose-700 dark:text-rose-300">
              <AlertOctagon className="h-3 w-3" /> High
            </span>
            <span className="mt-0.5 text-lg font-bold tabular-nums text-rose-900 dark:text-rose-100">
              {highCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onQuickFilterSeverity?.('Medium')}
            className="flex flex-col rounded-lg border border-amber-200/80 bg-amber-50/70 px-2.5 py-2 text-left transition-colors hover:bg-amber-100/70 dark:border-amber-900/50 dark:bg-amber-950/30 dark:hover:bg-amber-950/50"
          >
            <span className="flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-3 w-3" /> Medium
            </span>
            <span className="mt-0.5 text-lg font-bold tabular-nums text-amber-900 dark:text-amber-100">
              {mediumCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onQuickFilterSeverity?.('Low')}
            className="flex flex-col rounded-lg border border-sky-200/80 bg-sky-50/70 px-2.5 py-2 text-left transition-colors hover:bg-sky-100/70 dark:border-sky-900/50 dark:bg-sky-950/30 dark:hover:bg-sky-950/50"
          >
            <span className="flex items-center gap-1 text-[11px] font-medium text-sky-700 dark:text-sky-300">
              <CheckCircle2 className="h-3 w-3" /> Low
            </span>
            <span className="mt-0.5 text-lg font-bold tabular-nums text-sky-900 dark:text-sky-100">
              {lowCount}
            </span>
          </button>
        </div>
      </div>

      {/* Key Facts & Citations */}
      <div className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs lg:col-span-3 dark:border-zinc-800 dark:bg-[#11141B]">
        <span className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
          Facts &amp; Verification
        </span>
        <div className="mt-2.5 grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Key Facts</p>
            <p className="mt-0.5 text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
              {analysis.key_facts.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Citations</p>
            <p className="mt-0.5 flex items-baseline gap-1 text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
              {verifiedCitations}
              <span className="text-xs font-normal text-zinc-400">/ {analysis.citations.length}</span>
            </p>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-zinc-100 pt-2 text-[11px] text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
          <span className="flex items-center gap-1">
            <FileCheck2 className="h-3 w-3 text-emerald-500" />
            Verbatim checked
          </span>
          {meta?.responseTimeMs ? (
            <span className="font-mono">{(meta.responseTimeMs / 1000).toFixed(2)}s</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
