function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Normalizes minor typography variations (smart quotes, dashes, whitespace)
 * so we can locate the exact verbatim slice inside the original contract text.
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
  if (isNonQuotePlaceholder(quote)) {
    return { matched: false, exactQuote: '', isPlaceholder: true };
  }

  const trimmed = quote.trim();
  const exactIdx = contractText.indexOf(trimmed);
  if (exactIdx !== -1) {
    return {
      matched: true,
      exactQuote: contractText.slice(exactIdx, exactIdx + trimmed.length),
      startIndex: exactIdx,
      endIndex: exactIdx + trimmed.length,
    };
  }

  // Fallback: match ignoring whitespace / newline wrapping / curly quote differences,
  // and return the ACTUAL raw slice from contractText so highlighting is exact.
  const regex = buildFlexibleQuoteRegex(trimmed);
  if (regex) {
    const match = contractText.match(regex);
    if (match && match[0]) {
      return {
        matched: true,
        exactQuote: match[0],
        startIndex: match.index ?? 0,
        endIndex: (match.index ?? 0) + match[0].length,
      };
    }
  }

  return {
    matched: false,
    exactQuote: trimmed,
    isPlaceholder: false,
  };
}

export function verifyAndBuildCitations(analysis, contractText) {
  const citationMap = new Map();

  const registerCitation = (quoteText, referenceLabel) => {
    const match = locateVerbatimInContract(quoteText, contractText);
    if (match.isPlaceholder || !match.exactQuote) {
      return { quote: '', verified: false };
    }

    const key = match.exactQuote;
    if (!citationMap.has(key)) {
      citationMap.set(key, {
        quote: key,
        referenced_by: new Set([referenceLabel]),
        verified: match.matched,
      });
    } else {
      citationMap.get(key).referenced_by.add(referenceLabel);
    }

    return {
      quote: key,
      verified: match.matched,
    };
  };

  const verifiedKeyFacts = analysis.key_facts.map((fact) => {
    const res = registerCitation(fact.source_quote, `Key Fact: ${fact.label}`);
    return {
      label: fact.label,
      value: fact.value,
      source_quote: res.quote,
      quote_verified: res.verified,
    };
  });

  const verifiedRedFlags = analysis.red_flags.map((flag, idx) => {
    const id = flag.id || `RF-${idx + 1}`;
    const res = registerCitation(flag.verbatim_quote, `Red Flag (${flag.severity}): ${flag.clause_title}`);
    return {
      ...flag,
      id,
      verbatim_quote: res.quote || flag.verbatim_quote,
      quote_verified: res.verified,
    };
  });

  // Also check any standalone model citations and merge if verified & not duplicate
  for (const rawCit of analysis.citations || []) {
    const quoteStr = typeof rawCit === 'string' ? rawCit : rawCit?.quote || '';
    if (!quoteStr) continue;
    const match = locateVerbatimInContract(quoteStr, contractText);
    if (match.matched && match.exactQuote && !citationMap.has(match.exactQuote)) {
      citationMap.set(match.exactQuote, {
        quote: match.exactQuote,
        referenced_by: new Set(['Supporting Analysis Citation']),
        verified: true,
      });
    }
  }

  const citations = Array.from(citationMap.values()).map((entry, idx) => ({
    index: idx + 1,
    quote: entry.quote,
    referenced_by: Array.from(entry.referenced_by),
    verified: entry.verified,
  }));

  const verifiedCount = citations.filter((c) => c.verified).length;
  const unverifiedCount = citations.length - verifiedCount;

  const clampedScore = Math.max(0, Math.min(100, Math.round(analysis.overall_risk_score)));

  return {
    analysis: {
      document_type: analysis.document_type,
      overall_risk_score: clampedScore,
      risk_verdict: analysis.risk_verdict,
      executive_summary: analysis.executive_summary,
      key_facts: verifiedKeyFacts,
      red_flags: verifiedRedFlags,
      missing_protections: analysis.missing_protections,
      citations,
    },
    verificationStats: {
      totalCitations: citations.length,
      verifiedCitations: verifiedCount,
      unverifiedCitations: unverifiedCount,
    },
  };
}
