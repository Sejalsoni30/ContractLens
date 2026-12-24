export const SEVERITY_BASE_POINTS = {
  High: 18,
  Medium: 10,
  Low: 4,
};

export const DOCUMENTED_CATEGORY_RULES = [
  {
    key: 'service_bond',
    label: 'Service Bond & Liquidated Damages',
    weight: 1.4,
    keywords: ['bond', 'liquidated', 'lock-in', 'lock in', 'forfeit', 'penalty', 'clawback'],
  },
  {
    key: 'non_compete',
    label: 'Non-Compete & Restraint',
    weight: 1.3,
    keywords: ['non-compete', 'non compete', 'noncompete', 'non-solicitation', 'exclusivity', 'restraint'],
  },
  {
    key: 'ip_assignment',
    label: 'IP Assignment & Moral Rights',
    weight: 1.25,
    keywords: ['ip', 'intellectual property', 'work made for hire', 'work for hire', 'copyright', 'moral rights', 'invention'],
  },
  {
    key: 'termination_notice',
    label: 'Termination & Notice Rules',
    weight: 1.2,
    keywords: ['termination', 'notice', 'eviction', 'at-will', 'auto-renewal', 'automatic renewal'],
  },
  {
    key: 'compensation_deposit',
    label: 'Compensation, Revisions & Deposits',
    weight: 1.15,
    keywords: ['payment', 'salary', 'overtime', 'unpaid', 'deposit', 'rent', 'escalation', 'deduction', 'revision', 'scope', 'kill fee', 'fee'],
  },
  {
    key: 'liability_dispute',
    label: 'Liability, Indemnity & Dispute',
    weight: 1.1,
    keywords: ['indemnity', 'indemnification', 'liability', 'arbitration', 'governing law', 'jurisdiction', 'dispute'],
  },
];

export const DEFAULT_CATEGORY_RULE = {
  key: 'general',
  label: 'General / Other Clauses',
  weight: 1.0,
};

export function classifyClauseWeight(rawCategory = '', clauseTitle = '') {
  const haystack = `${rawCategory} ${clauseTitle}`.toLowerCase();
  for (const rule of DOCUMENTED_CATEGORY_RULES) {
    if (rule.keywords.some((kw) => haystack.includes(kw))) {
      return rule;
    }
  }
  return DEFAULT_CATEGORY_RULE;
}

export function deriveVerdictFromScore(score) {
  if (score >= 65) return 'High Risk — Negotiate First';
  if (score >= 31) return 'Review Carefully';
  return 'Safe to Sign';
}

export function calculateWeightedRiskScore(redFlags = [], missingProtections = []) {
  const items = redFlags.map((flag, idx) => {
    const basePoints = SEVERITY_BASE_POINTS[flag.severity] ?? SEVERITY_BASE_POINTS.Medium;
    const categoryRule = classifyClauseWeight(flag.category, flag.clause_title);
    const points = Math.round(basePoints * categoryRule.weight);

    return {
      flag_id: flag.id || `RF-${idx + 1}`,
      clause_title: flag.clause_title,
      severity: flag.severity,
      raw_category: flag.category,
      matched_category: categoryRule.label,
      base_points: basePoints,
      category_weight: categoryRule.weight,
      points,
      verification_status: flag.verification_status || (flag.quote_verified ? 'Verified' : 'Unverified'),
    };
  });

  const flagsSubtotal = items.reduce((sum, item) => sum + item.points, 0);
  const missingCount = Array.isArray(missingProtections) ? missingProtections.length : 0;
  const missingProtectionsPoints = Math.min(10, missingCount * 2);
  const rawTotal = flagsSubtotal + missingProtectionsPoints;
  const finalScore = Math.max(0, Math.min(100, rawTotal));
  const riskVerdict = deriveVerdictFromScore(finalScore);

  return {
    overall_risk_score: finalScore,
    risk_verdict: riskVerdict,
    score_breakdown: {
      methodology:
        'Sum of (severity base points × clause category multiplier) across flagged clauses, plus 2 pts per missing protection (max 10 pts), capped at 100.',
      severity_weights: SEVERITY_BASE_POINTS,
      category_weights: [
        ...DOCUMENTED_CATEGORY_RULES.map((r) => ({ label: r.label, weight: r.weight })),
        { label: DEFAULT_CATEGORY_RULE.label, weight: DEFAULT_CATEGORY_RULE.weight },
      ],
      flags_subtotal: flagsSubtotal,
      missing_protections_count: missingCount,
      missing_protections_points: missingProtectionsPoints,
      raw_total: rawTotal,
      final_score: finalScore,
      capped_at: 100,
      items,
    },
  };
}
