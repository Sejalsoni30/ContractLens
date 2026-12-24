function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Normalizes spacing and line-break variations (spaces, tabs, CR/LF)
 * plus minor smart-quote / dash typography differences so quotes from Gemini
 * resolve back to exact character offsets inside the supplied contract text.
 */
function buildFlexibleQuoteRegex(quote) {
  const cleaned = quote.trim();
  if (!cleaned) return null;

  const tokens = cleaned.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;

  const patternParts = tokens.map((token) => {
    let escaped = escapeRegex(token);
    escaped = escaped
      .replace(/["“”]/g, '["“”]')
      .replace(/['‘’]/g, "['‘’]")
      .replace(/[-–—]/g, '[-–—]');
    return escaped;
  });

  return new RegExp(patternParts.join('\\s+'), 'm');
}

function isNonQuotePlaceholder(quote) {
  const trimmed = (quote || '').trim();
  if (!trimmed || trimmed.length < 4) return true;
  const lower = trimmed.toLowerCase();
  return (
    lower === 'n/a' ||
    lower === 'none' ||
    lower === 'not stated' ||
    lower === 'not stated in contract' ||
    lower === 'not mentioned' ||
    lower === 'not applicable' ||
    lower === 'missing'
  );
}

export function locateVerbatimInContract(quote, contractText) {
  if (isNonQuotePlaceholder(quote) || !contractText) {
    return { matched: false, exactQuote: '', startIndex: null, endIndex: null, isPlaceholder: true };
  }

  const trimmed = quote.trim();
  const exactIdx = contractText.indexOf(trimmed);
  if (exactIdx !== -1) {
    return {
      matched: true,
      exactQuote: contractText.slice(exactIdx, exactIdx + trimmed.length),
      startIndex: exactIdx,
      endIndex: exactIdx + trimmed.length,
      isPlaceholder: false,
    };
  }

  const regex = buildFlexibleQuoteRegex(trimmed);
  if (regex) {
    const match = contractText.match(regex);
    if (match && match[0] && typeof match.index === 'number') {
      const startIndex = match.index;
      const endIndex = startIndex + match[0].length;
      return {
        matched: true,
        exactQuote: contractText.slice(startIndex, endIndex),
        startIndex,
        endIndex,
        isPlaceholder: false,
      };
    }
  }

  return {
    matched: false,
    exactQuote: '',
    startIndex: null,
    endIndex: null,
    isPlaceholder: false,
  };
}

export function verifyAndBuildCitations(analysis, contractText) {
  const citationMap = new Map();
  let removedUnverifiedCount = 0;

  const registerVerifiedCitation = (quoteText, referenceLabel) => {
    const match = locateVerbatimInContract(quoteText, contractText);
    if (!match.matched || !match.exactQuote) {
      if (!match.isPlaceholder && quoteText && quoteText.trim()) {
        removedUnverifiedCount += 1;
      }
      return {
        quote: '',
        verified: false,
        verificationStatus: 'Unverified',
        position: null,
      };
    }

    const posKey = `${match.startIndex}:${match.endIndex}`;
    if (!citationMap.has(posKey)) {
      citationMap.set(posKey, {
        quote: match.exactQuote,
        referenced_by: new Set([referenceLabel]),
        verified: true,
        start_index: match.startIndex,
        end_index: match.endIndex,
      });
    } else {
      citationMap.get(posKey).referenced_by.add(referenceLabel);
    }

    return {
      quote: match.exactQuote,
      verified: true,
      verificationStatus: 'Verified',
      position: { start: match.startIndex, end: match.endIndex },
    };
  };

  const verifiedKeyFacts = analysis.key_facts.map((fact) => {
    const res = registerVerifiedCitation(fact.source_quote, `Key Fact: ${fact.label}`);
    return {
      label: fact.label,
      value: fact.value,
      source_quote: res.verified ? res.quote : '',
      quote_verified: res.verified,
      verification_status: res.verificationStatus,
      quote_position: res.position,
    };
  });

  const verifiedRedFlags = analysis.red_flags.map((flag, idx) => {
    const id = flag.id || `RF-${idx + 1}`;
    const res = registerVerifiedCitation(
      flag.verbatim_quote,
      `Red Flag (${flag.severity}): ${flag.clause_title}`
    );
    return {
      ...flag,
      id,
      verbatim_quote: res.verified ? res.quote : '',
      quote_verified: res.verified,
      verification_status: res.verificationStatus,
      quote_position: res.position,
    };
  });

  let verifiedExitTerms;
  if (analysis.exit_terms) {
    const verifyExitField = (entry, label) => {
      if (!entry) return entry;
      const res = registerVerifiedCitation(entry.source_quote, `Exit Term: ${label}`);
      return {
        ...entry,
        source_quote: res.verified ? res.quote : '',
        quote_verified: res.verified,
        verification_status: res.verificationStatus,
        quote_position: res.position,
      };
    };

    verifiedExitTerms = {
      commencement_or_term: verifyExitField(
        analysis.exit_terms.commencement_or_term,
        'Term / Lock-in'
      ),
      notice_period: verifyExitField(analysis.exit_terms.notice_period, 'Notice Period'),
      service_bond: verifyExitField(analysis.exit_terms.service_bond, 'Service Bond'),
      security_deposit: verifyExitField(
        analysis.exit_terms.security_deposit,
        'Security Deposit / Dues'
      ),
    };
  }

  for (const rawCit of analysis.citations || []) {
    const quoteStr = typeof rawCit === 'string' ? rawCit : rawCit?.quote || '';
    if (!quoteStr) continue;
    const match = locateVerbatimInContract(quoteStr, contractText);
    if (match.matched && match.exactQuote) {
      const posKey = `${match.startIndex}:${match.endIndex}`;
      if (!citationMap.has(posKey)) {
        citationMap.set(posKey, {
          quote: match.exactQuote,
          referenced_by: new Set(['Supporting Analysis Citation']),
          verified: true,
          start_index: match.startIndex,
          end_index: match.endIndex,
        });
      }
    } else if (!match.isPlaceholder && quoteStr.trim()) {
      removedUnverifiedCount += 1;
    }
  }

  const citations = Array.from(citationMap.values()).map((entry, idx) => ({
    index: idx + 1,
    quote: entry.quote,
    referenced_by: Array.from(entry.referenced_by),
    verified: true,
    start_index: entry.start_index,
    end_index: entry.end_index,
  }));

  const unverifiedClaimsCount =
    verifiedKeyFacts.filter((f) => !f.quote_verified).length +
    verifiedRedFlags.filter((f) => !f.quote_verified).length;

  return {
    analysis: {
      document_type: analysis.document_type,
      overall_risk_score: analysis.overall_risk_score,
      risk_verdict: analysis.risk_verdict,
      executive_summary: analysis.executive_summary,
      key_facts: verifiedKeyFacts,
      red_flags: verifiedRedFlags,
      missing_protections: analysis.missing_protections,
      ...(verifiedExitTerms ? { exit_terms: verifiedExitTerms } : {}),
      citations,
    },
    verificationStats: {
      totalCitations: citations.length,
      verifiedCitations: citations.length,
      unverifiedCitationsRemoved: removedUnverifiedCount,
      unverifiedClaimsCount,
    },
  };
}
