const DIMENSIONS = [
  {
    key: 'pay',
    label: 'Pay / Compensation',
    factKeywords: ['compensation', 'salary', 'pay', 'ctc', 'rent', 'fee'],
    flagKeywords: ['salary', 'pay', 'overtime', 'bonus', 'compensation', 'clawback', 'fee'],
  },
  {
    key: 'bond',
    label: 'Service Bond / Lock-In',
    factKeywords: ['bond', 'penalty', 'lock-in', 'lock in'],
    flagKeywords: ['bond', 'liquidated', 'lock-in', 'penalty'],
  },
  {
    key: 'notice',
    label: 'Notice Period',
    factKeywords: ['notice'],
    flagKeywords: ['notice', 'termination', 'buyout'],
  },
  {
    key: 'non_compete',
    label: 'Non-Compete & Restraints',
    factKeywords: ['non-compete', 'non compete', 'exclusivity', 'restraint'],
    flagKeywords: ['non-compete', 'non compete', 'noncompete', 'non-solicitation', 'exclusivity'],
  },
  {
    key: 'ip',
    label: 'IP Assignment',
    factKeywords: ['ip', 'intellectual property', 'confidentiality'],
    flagKeywords: ['ip', 'intellectual property', 'work made for hire', 'personal devices', 'moral rights'],
  },
];

function extractDimensionFromAnalysis(record, dim) {
  if (!record?.analysis) return null;
  const { key_facts: keyFacts = [], red_flags: redFlags = [] } = record.analysis;

  const matchedFact = keyFacts.find((f) => {
    const lbl = (f.label || '').toLowerCase();
    return dim.factKeywords.some((kw) => lbl.includes(kw));
  });

  const matchedFlags = redFlags.filter((flag) => {
    const hay = `${flag.category || ''} ${flag.clause_title || ''} ${flag.plain_english_risk || ''}`.toLowerCase();
    return dim.flagKeywords.some((kw) => hay.includes(kw));
  });

  const highestSeverity = matchedFlags.some((f) => f.severity === 'High')
    ? 'High'
    : matchedFlags.some((f) => f.severity === 'Medium')
      ? 'Medium'
      : matchedFlags.some((f) => f.severity === 'Low')
        ? 'Low'
        : 'None';

  const primaryFlag = matchedFlags[0] || null;
  const summaryValue =
    matchedFact?.value ||
    (primaryFlag ? primaryFlag.clause_title : 'Not stated in contract');

  const quote =
    (matchedFact?.quote_verified && matchedFact?.source_quote) ||
    (primaryFlag?.quote_verified && primaryFlag?.verbatim_quote) ||
    '';

  const isUnverified = Boolean(
    (matchedFact && matchedFact.verification_status === 'Unverified' && !matchedFact.value.toLowerCase().includes('not stated')) ||
      (primaryFlag && primaryFlag.verification_status === 'Unverified')
  );

  return {
    summaryValue,
    highestSeverity,
    flagCount: matchedFlags.length,
    riskNote: primaryFlag?.plain_english_risk || '',
    quote,
    isUnverified,
  };
}

export function buildOfferComparisonRows(offerARecord, offerBRecord) {
  return DIMENSIONS.map((dim) => ({
    key: dim.key,
    label: dim.label,
    a: extractDimensionFromAnalysis(offerARecord, dim),
    b: extractDimensionFromAnalysis(offerBRecord, dim),
  }));
}
