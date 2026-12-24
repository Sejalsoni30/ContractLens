import { pathToFileURL } from 'node:url';
import { LABELLED_BENCHMARK } from '../src/data/labelledBenchmark.js';
import { getSampleContractById } from '../src/data/sampleContracts.js';
import { locateVerbatimInContract } from '../src/services/citationVerifier.js';
import { analyzeContractWithGemini, isGeminiConfigured } from '../src/services/geminiService.js';

function flagMatchesLabel(flag, expectedClause) {
  const combined = [
    flag.clause_title || '',
    flag.category || '',
    flag.plain_english_risk || '',
    flag.verbatim_quote || '',
  ]
    .join(' ')
    .toLowerCase();

  return expectedClause.keywords.some((kw) => combined.includes(kw.toLowerCase()));
}

export function scoreSampleResult(analysis, sampleText, expectedClauses) {
  const matchedExpectedIds = new Set();
  const unmatchedFlags = [];

  for (const flag of analysis.red_flags || []) {
    const matched = expectedClauses.filter((exp) => flagMatchesLabel(flag, exp));
    if (matched.length > 0) {
      matched.forEach((m) => matchedExpectedIds.add(m.id));
    } else {
      unmatchedFlags.push({
        id: flag.id,
        clause_title: flag.clause_title,
        severity: flag.severity,
      });
    }
  }

  const missedExpected = expectedClauses.filter((exp) => !matchedExpectedIds.has(exp.id));

  // Quote match rate across key_facts, red_flags, and exit_terms
  const quoteChecks = [];
  for (const fact of analysis.key_facts || []) {
    if (fact.source_quote || fact.quote_verified) {
      quoteChecks.push(Boolean(fact.quote_verified));
    } else if (fact.verification_status === 'Unverified' && !fact.value.toLowerCase().includes('not stated')) {
      quoteChecks.push(false);
    }
  }
  for (const flag of analysis.red_flags || []) {
    quoteChecks.push(Boolean(flag.quote_verified));
  }
  if (analysis.exit_terms) {
    for (const term of Object.values(analysis.exit_terms)) {
      if (term?.stated) {
        quoteChecks.push(Boolean(term.quote_verified));
      }
    }
  }

  const verifiedQuotes = quoteChecks.filter(Boolean).length;
  const totalCheckedQuotes = quoteChecks.length;
  const quoteMatchRate =
    totalCheckedQuotes > 0 ? Number(((verifiedQuotes / totalCheckedQuotes) * 100).toFixed(1)) : null;

  return {
    expectedCount: expectedClauses.length,
    caughtCount: matchedExpectedIds.size,
    missedExpected: missedExpected.map((m) => m.label),
    totalFlagged: (analysis.red_flags || []).length,
    falseAlarmsCount: unmatchedFlags.length,
    falseAlarms: unmatchedFlags,
    verifiedQuotes,
    totalCheckedQuotes,
    quoteMatchRate,
  };
}

async function main() {
  console.log('=== ContractLens Hand-Labelled Sample Evaluation ===\n');

  // Verify ground-truth dataset anchors exist verbatim inside sample contracts
  let anchorIntegrityOk = true;
  for (const entry of LABELLED_BENCHMARK) {
    const sample = getSampleContractById(entry.sampleId);
    if (!sample) {
      console.error(`Missing sample contract: ${entry.sampleId}`);
      anchorIntegrityOk = false;
      continue;
    }
    for (const clause of entry.expectedRiskyClauses) {
      const match = locateVerbatimInContract(clause.anchorSubstring, sample.text);
      if (!match.matched) {
        console.error(`Ground-truth anchor missing in ${entry.sampleId}: ${clause.id}`);
        anchorIntegrityOk = false;
      }
    }
  }

  if (!anchorIntegrityOk) {
    process.exit(1);
  }
  console.log(
    `Benchmark dataset integrity verified: ${LABELLED_BENCHMARK.length} contracts, ${LABELLED_BENCHMARK.reduce((s, c) => s + c.expectedRiskyClauses.length, 0)} hand-labelled risky clauses.\n`
  );

  if (!isGeminiConfigured()) {
    console.log('LIVE EVALUATION SKIPPED: GEMINI_API_KEY is not configured in backend/.env.');
    console.log('ContractLens never invents or hardcodes evaluation metrics.');
    console.log(
      'To measure live Risky Clauses Caught, False Alarms, and Quote Match Rate, set GEMINI_API_KEY in backend/.env and run: npm run eval\n'
    );
    return;
  }

  let totalExpected = 0;
  let totalCaught = 0;
  let totalFalseAlarms = 0;
  let totalVerifiedQuotes = 0;
  let totalCheckedQuotes = 0;

  for (const entry of LABELLED_BENCHMARK) {
    const sample = getSampleContractById(entry.sampleId);
    console.log(`Evaluating: ${entry.title} (${entry.sampleId})...`);
    const { analysis, meta } = await analyzeContractWithGemini(sample.text);
    const metrics = scoreSampleResult(analysis, sample.text, entry.expectedRiskyClauses);

    totalExpected += metrics.expectedCount;
    totalCaught += metrics.caughtCount;
    totalFalseAlarms += metrics.falseAlarmsCount;
    totalVerifiedQuotes += metrics.verifiedQuotes;
    totalCheckedQuotes += metrics.totalCheckedQuotes;

    console.log(
      `  Risky Clauses Caught: ${metrics.caughtCount}/${metrics.expectedCount} (${(
        (metrics.caughtCount / metrics.expectedCount) *
        100
      ).toFixed(1)}%)`
    );
    console.log(`  False Alarms (Unmatched Flags): ${metrics.falseAlarmsCount}/${metrics.totalFlagged}`);
    console.log(
      `  Quote Match Rate: ${metrics.verifiedQuotes}/${metrics.totalCheckedQuotes} (${
        metrics.quoteMatchRate ?? 'N/A'
      }%)`
    );
    console.log(`  Score: ${analysis.overall_risk_score}/100 (${analysis.risk_verdict}) in ${meta.responseTimeMs}ms`);
    if (metrics.missedExpected.length > 0) {
      console.log(`  Missed Clauses: ${metrics.missedExpected.join('; ')}`);
    }
    if (metrics.falseAlarms.length > 0) {
      console.log(
        `  Unmatched Flags: ${metrics.falseAlarms.map((f) => `${f.id} (${f.clause_title})`).join('; ')}`
      );
    }
    console.log('');
  }

  console.log('=== Aggregate Live Results ===');
  console.log(
    `Risky Clauses Caught: ${totalCaught}/${totalExpected} (${(
      (totalCaught / totalExpected) *
      100
    ).toFixed(1)}%)`
  );
  console.log(`False Alarms: ${totalFalseAlarms}`);
  console.log(
    `Quote Match Rate: ${totalVerifiedQuotes}/${totalCheckedQuotes} (${(
      totalCheckedQuotes > 0 ? (totalVerifiedQuotes / totalCheckedQuotes) * 100 : 0
    ).toFixed(1)}%)`
  );
}

const isDirectRun =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isDirectRun) {
  main().catch((err) => {
    console.error('Evaluation failed:', err);
    process.exit(1);
  });
}
