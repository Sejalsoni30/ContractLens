/**
 * Masks sensitive personal identifiers (Aadhaar, PAN, phone numbers, and bank account numbers)
 * BEFORE contract text is transmitted to Gemini or persisted in Firestore.
 * Preserves currency amounts (e.g., INR 4,80,000), dates, clause numbers, and 6-digit PIN codes.
 */
export function maskSensitivePii(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    return {
      maskedText: '',
      summary: { totalMasked: 0, aadhaar: 0, pan: 0, phone: 0, bankAccount: 0 },
    };
  }

  const counts = {
    aadhaar: 0,
    pan: 0,
    phone: 0,
    bankAccount: 0,
  };

  let text = rawText;

  // 1. PAN (India): 5 uppercase letters + 4 digits + 1 uppercase letter (e.g. ABCDE1234F)
  text = text.replace(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/g, () => {
    counts.pan += 1;
    return '[REDACTED-PAN]';
  });

  // 2. Aadhaar (India): 12 digits in 4-4-4 format or explicit Aadhaar label or standalone 12-digit UID
  text = text.replace(
    /(\b(?:aadhaar|aadhar|uidai)\s*(?:no\.?|number|#|id)?\s*[:=\-]?\s*)(\d{4}[\s-]?\d{4}[\s-]?\d{4})\b/gi,
    (_m, prefix) => {
      counts.aadhaar += 1;
      return `${prefix}[REDACTED-AADHAAR]`;
    }
  );
  text = text.replace(/\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/g, () => {
    counts.aadhaar += 1;
    return '[REDACTED-AADHAAR]';
  });
  text = text.replace(/\b[2-9]\d{11}\b/g, () => {
    counts.aadhaar += 1;
    return '[REDACTED-AADHAAR]';
  });

  // 3. Bank Account Numbers & IBANs (context-labeled first, then unformatted 11-18 digit accounts)
  text = text.replace(
    /(\b(?:bank\s*(?:a\/c|acct|account)|account\s*(?:no\.?|number|#)|a\/c\s*(?:no\.?)?|acct\s*(?:no\.?)?|iban)\s*[:=\-#]?\s*)([A-Z]{2}\d{2}[A-Z0-9]{10,30}|\d{9,18})\b/gi,
    (_m, prefix) => {
      counts.bankAccount += 1;
      return `${prefix}[REDACTED-BANK-ACCOUNT]`;
    }
  );
  text = text.replace(/\b\d{11,18}\b/g, () => {
    counts.bankAccount += 1;
    return '[REDACTED-BANK-ACCOUNT]';
  });

  // 4. Phone Numbers (labeled phone/mobile/WhatsApp, +91/Indian 10-digit mobile, or +country intl)
  text = text.replace(
    /(\b(?:phone|mobile|cell|telephone|tel|contact|whatsapp)\s*(?:no\.?|number|#)?\s*[:=\-#]?\s*)(\+?\d[\d\s.\-()]{7,16}\d)\b/gi,
    (_m, prefix) => {
      counts.phone += 1;
      return `${prefix}[REDACTED-PHONE]`;
    }
  );
  text = text.replace(
    /(?<![\d.,])\+\d{1,3}[\s.-]?\(?\d{2,5}\)?[\s.-]?\d{3,5}[\s.-]?\d{4,5}\b/g,
    () => {
      counts.phone += 1;
      return '[REDACTED-PHONE]';
    }
  );
  text = text.replace(/(?<![\d.,])(?:\+?91[\s.-]?|0)?[6-9]\d{4}[\s.-]?\d{5}(?![\d.,])/g, () => {
    counts.phone += 1;
    return '[REDACTED-PHONE]';
  });

  const totalMasked = counts.aadhaar + counts.pan + counts.phone + counts.bankAccount;

  return {
    maskedText: text,
    summary: {
      totalMasked,
      ...counts,
    },
  };
}
