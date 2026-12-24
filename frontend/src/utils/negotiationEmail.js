export function buildNegotiationEmail({
  documentType,
  recipientName = 'Team',
  senderName = '[Your Name]',
  selectedFlags = [],
  selectedMissing = [],
}) {
  const docLabel = documentType || 'agreement';
  const cleanRecipient = recipientName.trim() || 'Team';
  const cleanSender = senderName.trim() || '[Your Name]';

  const sections = [];

  if (selectedFlags.length > 0) {
    selectedFlags.forEach((flag, idx) => {
      sections.push(
        [
          `${idx + 1}. ${flag.clause_title} (${flag.category})`,
          `   - Concern / Question: ${flag.negotiation_question}`,
          `   - Suggested revision: "${flag.safer_rewrite}"`,
        ].join('\n')
      );
    });
  }

  if (selectedMissing.length > 0) {
    const startIdx = selectedFlags.length + 1;
    selectedMissing.forEach((item, idx) => {
      sections.push(
        `${startIdx + idx}. Clarifying missing safeguard: ${item}\n   - Question: Could we include explicit wording addressing this point in the final draft?`
      );
    });
  }

  if (sections.length === 0) {
    return [
      `Subject: Questions regarding the ${docLabel}`,
      ``,
      `Hi ${cleanRecipient},`,
      ``,
      `Thank you for sharing the ${docLabel}. I am excited to move forward and have reviewed the terms carefully.`,
      ``,
      `Select one or more red flags or missing protections on the left to automatically populate specific negotiation questions and suggested counter-clauses here.`,
      ``,
      `Best regards,`,
      cleanSender,
    ].join('\n');
  }

  return [
    `Subject: Follow-up & proposed clarifications on ${docLabel}`,
    ``,
    `Hi ${cleanRecipient},`,
    ``,
    `Thank you for sending over the ${docLabel}. I appreciate the opportunity and am keen to finalize everything smoothly. While reviewing the draft, I noted a few clauses I would like to clarify and align on before signing:`,
    ``,
    sections.join('\n\n'),
    ``,
    `Please let me know if these clarifications and balanced wording adjustments work on your side, or if we can schedule a brief call to finalize the draft.`,
    ``,
    `Warm regards,`,
    cleanSender,
  ].join('\n');
}
