function parseIsoDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return Number.isNaN(date.getTime()) ? null : date;
}

function addDays(date, days) {
  const copy = new Date(date.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

function addMonths(date, months) {
  const copy = new Date(date.getTime());
  copy.setUTCMonth(copy.getUTCMonth() + months);
  return copy;
}

export function formatDisplayDate(date) {
  if (!date) return '—';
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function findFactByKeywords(keyFacts = [], keywords = []) {
  return keyFacts.find((fact) => {
    const label = (fact.label || '').toLowerCase();
    return keywords.some((kw) => label.includes(kw));
  });
}

function findFlagByKeywords(redFlags = [], keywords = []) {
  return redFlags.find((flag) => {
    const hay = `${flag.category || ''} ${flag.clause_title || ''}`.toLowerCase();
    return keywords.some((kw) => hay.includes(kw));
  });
}

function extractDaysFromText(text) {
  const match = String(text || '').match(/(\d+)\s*(?:calendar\s*)?days?/i);
  return match ? Number.parseInt(match[1], 10) : null;
}

function extractMonthsFromText(text) {
  const match = String(text || '').match(/(\d+)\s*months?/i);
  return match ? Number.parseInt(match[1], 10) : null;
}

/**
 * Resolves exit terms strictly from grounded analysis outputs (`analysis.exit_terms` or verified `key_facts` / `red_flags`).
 * Never guesses missing dates, notice periods, bond amounts, or deposit figures.
 */
export function resolveGroundedExitTerms(analysis) {
  if (analysis?.exit_terms) {
    return analysis.exit_terms;
  }

  const keyFacts = analysis?.key_facts || [];
  const redFlags = analysis?.red_flags || [];

  const durationFact = findFactByKeywords(keyFacts, ['duration', 'term']);
  const noticeFact = findFactByKeywords(keyFacts, ['notice']);
  const bondFact = findFactByKeywords(keyFacts, ['bond', 'penalty', 'lock-in']);
  const bondFlag = findFlagByKeywords(redFlags, ['bond', 'lock-in', 'liquidated']);
  const depositFlag = findFlagByKeywords(redFlags, ['deposit', 'forfeit', 'withhold']);

  const noticeDays = extractDaysFromText(noticeFact?.value);
  const bondMonths = extractMonthsFromText(bondFact?.value || bondFlag?.plain_english_risk);

  const isAbsent = (v) => !v || v.toLowerCase().includes('not stated');

  return {
    commencement_or_term: {
      stated: Boolean(durationFact && !isAbsent(durationFact.value)),
      start_date_iso: null,
      duration_months: extractMonthsFromText(durationFact?.value),
      lock_in_months: bondMonths,
      summary: durationFact?.value || 'Not stated in contract',
      source_quote: durationFact?.source_quote || '',
      quote_verified: Boolean(durationFact?.quote_verified),
      verification_status: durationFact?.verification_status || 'Unverified',
      quote_position: durationFact?.quote_position || null,
    },
    notice_period: {
      stated: Boolean(noticeFact && !isAbsent(noticeFact.value)),
      employee_notice_days: noticeDays,
      employer_notice_days: null,
      buyout_note: '',
      summary: noticeFact?.value || 'Not stated in contract',
      source_quote: noticeFact?.source_quote || '',
      quote_verified: Boolean(noticeFact?.quote_verified),
      verification_status: noticeFact?.verification_status || 'Unverified',
      quote_position: noticeFact?.quote_position || null,
    },
    service_bond: {
      stated: Boolean((bondFact && !isAbsent(bondFact.value)) || bondFlag),
      duration_months: bondMonths,
      amount_display: bondFact?.value || bondFlag?.clause_title || 'Not stated in contract',
      numeric_amount: null,
      currency: null,
      summary: bondFlag?.plain_english_risk || bondFact?.value || 'Not stated in contract',
      source_quote: bondFact?.source_quote || bondFlag?.verbatim_quote || '',
      quote_verified: Boolean(bondFact?.quote_verified || bondFlag?.quote_verified),
      verification_status:
        bondFact?.verification_status || bondFlag?.verification_status || 'Unverified',
      quote_position: bondFact?.quote_position || bondFlag?.quote_position || null,
    },
    security_deposit: {
      stated: Boolean(depositFlag),
      amount_display: depositFlag ? depositFlag.clause_title : 'Not stated in contract',
      numeric_amount: null,
      currency: null,
      forfeiture_or_deduction_rule:
        depositFlag?.plain_english_risk || 'No security deposit or forfeiture rule stated.',
      source_quote: depositFlag?.verbatim_quote || '',
      quote_verified: Boolean(depositFlag?.quote_verified),
      verification_status: depositFlag?.verification_status || 'Unverified',
      quote_position: depositFlag?.quote_position || null,
    },
  };
}

export function evaluateExitScenario({ exitTerms, plannedExitDateStr, userStartDateStr }) {
  const exitDate = parseIsoDate(plannedExitDateStr);
  const effectiveStartStr = userStartDateStr || exitTerms?.commencement_or_term?.start_date_iso || '';
  const startDate = parseIsoDate(effectiveStartStr);

  // 1. Notice period calculation
  const notice = exitTerms?.notice_period;
  let noticeResult;
  if (!notice?.stated) {
    noticeResult = {
      status: 'missing',
      headline: 'Notice period not stated or unclear',
      detail:
        'The contract does not state a clear notice period for leaving. Do not assume a duration—verify in writing before submitting resignation/vacating notice.',
    };
  } else if (typeof notice.employee_notice_days === 'number' && notice.employee_notice_days > 0) {
    const earliestIfNoticeToday = exitDate ? addDays(exitDate, notice.employee_notice_days) : null;
    noticeResult = {
      status: 'stated',
      headline: `${notice.employee_notice_days} days stated`,
      detail: `${notice.summary}${notice.buyout_note ? ` (${notice.buyout_note})` : ''}`,
      earliestExitIfNoticeGivenOnDate: earliestIfNoticeToday
        ? formatDisplayDate(earliestIfNoticeToday)
        : null,
    };
  } else {
    noticeResult = {
      status: 'unclear',
      headline: 'Notice duration unclear',
      detail: notice.summary || 'Notice rule is mentioned without an exact number of days.',
    };
  }

  // 2. Bond / Lock-In calculation
  const bond = exitTerms?.service_bond;
  const bondMonths =
    bond?.duration_months ?? exitTerms?.commencement_or_term?.lock_in_months ?? null;
  let bondResult;

  if (!bond?.stated) {
    bondResult = {
      status: 'not_stated',
      headline: 'No service bond or lock-in penalty stated',
      detail: 'No financial bond or lock-in penalty clause was found in the contract text.',
    };
  } else if (!exitDate) {
    bondResult = {
      status: 'needs_date',
      headline: bond.amount_display || 'Bond / lock-in stated',
      detail: 'Select a planned exit date to evaluate the bond/lock-in timeline.',
    };
  } else if (bondMonths && startDate) {
    const bondEndDate = addMonths(startDate, bondMonths);
    const insideWindow = exitDate.getTime() < bondEndDate.getTime();
    const daysRemaining = insideWindow
      ? Math.ceil((bondEndDate.getTime() - exitDate.getTime()) / (1000 * 60 * 60 * 24))
      : 0;

    bondResult = {
      status: insideWindow ? 'at_risk' : 'outside_window',
      headline: insideWindow
        ? `${bond.amount_display || 'Bond penalty'} potentially at risk`
        : 'Outside stated bond / lock-in window',
      detail: insideWindow
        ? `Your planned exit (${formatDisplayDate(exitDate)}) falls ${daysRemaining} days before the stated ${bondMonths}-month period ends on ${formatDisplayDate(bondEndDate)}.`
        : `Your planned exit (${formatDisplayDate(exitDate)}) is after the stated ${bondMonths}-month period ending ${formatDisplayDate(bondEndDate)}.`,
      bondEndDateFormatted: formatDisplayDate(bondEndDate),
    };
  } else if (bondMonths && !startDate) {
    bondResult = {
      status: 'needs_start_date',
      headline: `${bond.amount_display || 'Bond stated'} (${bondMonths} months)`,
      detail:
        'Start date is not stated in this contract. Enter your joining/move-in date above to check whether your planned exit falls inside the stated period.',
    };
  } else {
    bondResult = {
      status: 'unclear',
      headline: bond.amount_display || 'Bond / penalty stated (duration unclear)',
      detail: bond.summary || 'A bond/penalty term is mentioned, but exact duration or amount is unclear.',
    };
  }

  // 3. Deposit / Withheld Dues calculation
  const deposit = exitTerms?.security_deposit;
  let depositResult;
  if (!deposit?.stated) {
    depositResult = {
      status: 'not_stated',
      headline: 'No security deposit or forfeiture term stated',
      detail:
        'No refundable security deposit or deposit-forfeiture rule was found in the contract text.',
    };
  } else {
    depositResult = {
      status: 'at_risk',
      headline: deposit.amount_display || 'Deposit / dues subject to conditions',
      detail:
        deposit.forfeiture_or_deduction_rule ||
        'Deposit deductions or withholding rules are stated in the contract.',
    };
  }

  return {
    noticeResult,
    bondResult,
    depositResult,
    hasStatedStartDate: Boolean(exitTerms?.commencement_or_term?.start_date_iso),
  };
}
