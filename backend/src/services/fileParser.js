import fs from 'node:fs/promises';
import path from 'node:path';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { config } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

function normalizeExtractedText(rawText) {
  return rawText
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim();
}

async function extractTextFromPdfBuffer(buffer) {
  const headerProbe = buffer.subarray(0, 1024).toString('latin1');
  if (!headerProbe.includes('%PDF-')) {
    throw new AppError(
      'Invalid PDF file: missing %PDF- file header. Please upload a valid PDF document.',
      400,
      'INVALID_PDF_HEADER'
    );
  }

  let pdfDoc;
  try {
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(buffer),
      useWorkerFetch: false,
      isEvalSupported: false,
      disableFontFace: true,
      verbosity: 0,
    });
    pdfDoc = await loadingTask.promise;
  } catch (err) {
    throw new AppError(
      'Unable to parse PDF file. It may be corrupted or password-protected.',
      422,
      'PDF_PARSE_FAILED',
      err?.message
    );
  }

  try {
    const pageTexts = [];
    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum += 1) {
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      const lines = [];
      let currentLine = '';
      let lastY = null;

      for (const item of textContent.items) {
        if (!('str' in item)) continue;
        const text = item.str;
        const y = Array.isArray(item.transform) ? item.transform[5] : null;

        if (lastY !== null && y !== null && Math.abs(y - lastY) > 3.5) {
          if (currentLine.trim()) {
            lines.push(currentLine.trimEnd());
          }
          currentLine = text;
        } else {
          if (currentLine && text && !currentLine.endsWith(' ') && !text.startsWith(' ')) {
            currentLine += ' ';
          }
          currentLine += text;
        }

        if (item.hasEOL) {
          if (currentLine.trim()) {
            lines.push(currentLine.trimEnd());
          }
          currentLine = '';
          lastY = null;
        } else if (y !== null) {
          lastY = y;
        }
      }

      if (currentLine.trim()) {
        lines.push(currentLine.trimEnd());
      }

      const pageString = lines.join('\n').trim();
      if (pageString) {
        pageTexts.push(pageString);
      }
    }

    return normalizeExtractedText(pageTexts.join('\n\n'));
  } finally {
    await pdfDoc.destroy().catch(() => {});
  }
}

function extractTextFromTxtBuffer(buffer) {
  // Reject binary payloads masquerading as .txt (check for NUL bytes)
  if (buffer.includes(0)) {
    throw new AppError(
      'Invalid text file: binary content detected. Please upload a valid UTF-8 .txt file.',
      400,
      'INVALID_TEXT_FILE'
    );
  }
  return normalizeExtractedText(buffer.toString('utf8'));
}

export function validateContractTextLength(text) {
  const cleaned = normalizeExtractedText(text || '');
  if (cleaned.length < 30) {
    throw new AppError(
      'Contract text is too short or empty. Please provide at least 30 characters of readable contract text.',
      422,
      'EMPTY_CONTRACT_TEXT'
    );
  }
  if (cleaned.length > config.maxContractChars) {
    throw new AppError(
      `Contract text exceeds the ${config.maxContractChars.toLocaleString()} character limit (${cleaned.length.toLocaleString()} characters provided). Please split the document or trim appendices.`,
      413,
      'CONTRACT_TOO_LONG'
    );
  }
  return cleaned;
}

export async function parseUploadedContractFile(file) {
  if (!file || !file.path) {
    throw new AppError('No uploaded file found.', 400, 'NO_FILE');
  }

  try {
    const stat = await fs.stat(file.path);
    if (stat.size > config.maxFileSizeBytes) {
      throw new AppError(
        `Uploaded file exceeds the ${config.maxFileSizeMb} MB limit.`,
        413,
        'FILE_TOO_LARGE'
      );
    }
    if (stat.size === 0) {
      throw new AppError('Uploaded file is empty.', 422, 'EMPTY_FILE');
    }

    const ext = path.extname(file.originalname || '').toLowerCase();
    const buffer = await fs.readFile(file.path);

    let extractedText = '';
    if (ext === '.pdf') {
      extractedText = await extractTextFromPdfBuffer(buffer);
      if (extractedText.length < 30) {
        throw new AppError(
          'No readable text could be extracted from this PDF. It appears to be a scanned or image-only PDF. Please use a text-based PDF or paste the contract text directly.',
          422,
          'SCANNED_OR_EMPTY_PDF'
        );
      }
    } else if (ext === '.txt') {
      extractedText = extractTextFromTxtBuffer(buffer);
    } else {
      throw new AppError(
        `Unsupported file type "${ext}". Only .pdf and .txt files are supported.`,
        415,
        'UNSUPPORTED_FILE_TYPE'
      );
    }

    const validatedText = validateContractTextLength(extractedText);

    return {
      text: validatedText,
      sourceType: ext === '.pdf' ? 'pdf' : 'txt',
      originalFilename: path.basename(file.originalname || `contract${ext}`),
      fileSizeBytes: stat.size,
    };
  } finally {
    await fs.unlink(file.path).catch(() => {});
  }
}
