/**
 * Computes transparent structural comparison metrics on pasted external AI output.
 * Does NOT evaluate or imply legal accuracy of either output.
 */
export function analyzeExternalOutputStructure(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) {
    return {
      citationCount: 0,
      keyFactsCount: 0,
      wordCount: 0,
      charCount: 0,
    };
  }

  // Detect quoted excerpts ("..." or “...”) of meaningful length (>= 12 chars)
  const quoteMatches = trimmed.match(/["“][^"”\n]{12,}["”]/g) || [];
  const bracketRefs = trimmed.match(/\[\d+\]/g) || [];
  const uniqueQuotes = new Set([
    ...quoteMatches.map((q) => q.trim()),
    ...bracketRefs.map((b) => b.trim()),
  ]);

  // Detect structured key-value / bullet lines as a heuristic count of extracted facts
  const lines = trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const factLineCandidates = lines.filter((line) => {
    const isBulletKeyVal = /^([-*•]|\d+\.)\s+[^:]{2,45}:\s+\S+/.test(line);
    const isMarkdownRow = /^\|[^|]+\|[^|]+\|/.test(line) && !/^\|[\s:-]+\|/.test(line);
    const isBoldKeyVal = /^\*\*[^*]{2,45}\*\*[:\s]+\S+/.test(line);
    return isBulletKeyVal || isMarkdownRow || isBoldKeyVal;
  });

  return {
    citationCount: uniqueQuotes.size,
    keyFactsCount: factLineCandidates.length,
    wordCount: trimmed.split(/\s+/).filter(Boolean).length,
    charCount: trimmed.length,
  };
}
