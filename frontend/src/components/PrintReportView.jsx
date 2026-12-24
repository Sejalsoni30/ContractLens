export function PrintReportView({ record }) {
  if (!record?.analysis) return null;
  const { title, isFictionalDemo, analysis, meta } = record;

  return (
    <div className="print-only hidden bg-white text-zinc-900">
      <div className="border-b border-zinc-300 pb-4">
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-bold text-zinc-950">ContractLens Analysis Report</h1>
          <span className="text-xs text-zinc-500">Generated {new Date().toLocaleString()}</span>
        </div>
        <p className="mt-1 text-sm text-zinc-700">
          {title || analysis.document_type} · <strong>{analysis.document_type}</strong>
          {isFictionalDemo ? ' (Fictional Demo Contract)' : ''}
        </p>
        <div className="mt-3 flex flex-wrap gap-4 text-xs">
          <span>
            <strong>Risk Score:</strong> {analysis.overall_risk_score} / 100
          </span>
          <span>
            <strong>Verdict:</strong> {analysis.risk_verdict}
          </span>
          <span>
            <strong>Red Flags:</strong> {analysis.red_flags.length}
          </span>
          <span>
            <strong>Key Facts:</strong> {analysis.key_facts.length}
          </span>
          {meta?.responseTimeMs ? (
            <span>
              <strong>Response Time:</strong> {(meta.responseTimeMs / 1000).toFixed(2)}s
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-4 rounded border border-zinc-300 bg-zinc-50 p-3 text-xs font-medium text-zinc-800">
        Disclaimer: AI-generated analysis for informational purposes only — not legal advice.
      </div>

      <section className="mt-5">
        <h2 className="border-b border-zinc-200 pb-1 text-base font-bold">Executive Summary</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed">
          {analysis.executive_summary.map((point, idx) => (
            <li key={idx}>{point}</li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="border-b border-zinc-200 pb-1 text-base font-bold">Key Facts</h2>
        <table className="mt-2 w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-300 bg-zinc-100">
              <th className="p-2 font-semibold">Fact</th>
              <th className="p-2 font-semibold">Value</th>
              <th className="p-2 font-semibold">Verbatim Citation</th>
            </tr>
          </thead>
          <tbody>
            {analysis.key_facts.map((fact, idx) => {
              const verified = fact.verification_status !== 'Unverified' && fact.quote_verified !== false;
              return (
                <tr key={idx} className="print-break-avoid border-b border-zinc-200 align-top">
                  <td className="p-2 font-semibold">
                    {fact.label}
                    {!verified && ' (Unverified)'}
                  </td>
                  <td className="p-2">{fact.value}</td>
                  <td className="p-2 font-mono text-[11px] text-zinc-700">
                    {verified && fact.source_quote ? `"${fact.source_quote}"` : 'Unverified / not stated'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="mt-6">
        <h2 className="border-b border-zinc-200 pb-1 text-base font-bold">
          Red Flags ({analysis.red_flags.length})
        </h2>
        <div className="mt-3 space-y-4">
            {analysis.red_flags.map((flag, idx) => {
            const isUnverified = flag.verification_status === 'Unverified' || flag.quote_verified === false;
            return (
              <div key={flag.id || idx} className="print-break-avoid rounded border border-zinc-300 p-3 text-xs">
                <p className="font-bold">
                  [{flag.severity}] {flag.clause_title} ({flag.category})
                  {isUnverified ? ' — Unverified' : ''}
                </p>
                <p className="mt-1.5 font-mono text-[11px] text-zinc-700">
                  Quote:{' '}
                  {!isUnverified && flag.verbatim_quote
                    ? `"${flag.verbatim_quote}"`
                    : 'Unverified (removed)'}
                </p>
                <p className="mt-1.5">
                  <strong>Plain-English Risk:</strong> {flag.plain_english_risk}
                </p>
                <p className="mt-1">
                  <strong>Negotiation Question:</strong> {flag.negotiation_question}
                </p>
                <p className="mt-1">
                  <strong>Safer Counter-Clause:</strong> &ldquo;{flag.safer_rewrite}&rdquo;
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-6 print-break-avoid">
        <h2 className="border-b border-zinc-200 pb-1 text-base font-bold">
          Potentially Missing Protections
        </h2>
        <p className="mt-1 text-[11px] italic text-zinc-600">
          Note: Missing clauses do not prove a safeguard is legally required.
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
          {analysis.missing_protections.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="border-b border-zinc-200 pb-1 text-base font-bold">
          Sources &amp; Verbatim Citations ({analysis.citations.length})
        </h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[11px]">
          {analysis.citations.map((cit) => (
            <li key={cit.index} className="print-break-avoid">
              <span className="font-mono">&ldquo;{cit.quote}&rdquo;</span>{' '}
              <span className="text-zinc-600">
                ({cit.verified ? 'Verified verbatim' : 'Unverified'} — {(cit.referenced_by || []).join(', ')})
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
