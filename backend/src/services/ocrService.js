import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createWorker } from 'tesseract.js';
import { AppError } from '../middleware/errorHandler.js';

const MAX_OCR_PDF_PAGES = 6;
const TESSERACT_CACHE_DIR = path.join(os.tmpdir(), 'contractlens-tessdata');

export function verifyImageMagicBytes(buffer, ext) {
  if (!buffer || buffer.length < 12) {
    return false;
  }
  if (ext === '.png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === '.webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

function cleanOcrText(raw) {
  return String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim();
}

export async function ocrImageBuffer(buffer) {
  let worker;
  try {
    fs.mkdirSync(TESSERACT_CACHE_DIR, { recursive: true });
    worker = await createWorker('eng', 1, { cachePath: TESSERACT_CACHE_DIR });
    const result = await worker.recognize(buffer);
    const text = cleanOcrText(result?.data?.text || '');
    const confidence =
      typeof result?.data?.confidence === 'number'
        ? Math.round(result.data.confidence)
        : null;

    return { text, confidence };
  } catch (err) {
    throw new AppError(
      'OCR failed while reading the uploaded image. Please ensure the photo is clear and legible.',
      422,
      'OCR_FAILED',
      err?.message
    );
  } finally {
    if (worker) {
      await worker.terminate().catch(() => {});
    }
  }
}

export async function ocrScannedPdfBuffer(buffer) {
  let pdfDoc;
  let worker;
  try {
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(buffer),
      useWorkerFetch: false,
      isEvalSupported: false,
      disableFontFace: true,
      verbosity: 0,
    });
    pdfDoc = await loadingTask.promise;

    const canvasFactory = pdfDoc.canvasFactory;
    const totalPages = pdfDoc.numPages;
    const pagesToProcess = Math.min(totalPages, MAX_OCR_PDF_PAGES);
    fs.mkdirSync(TESSERACT_CACHE_DIR, { recursive: true });
    worker = await createWorker('eng', 1, { cachePath: TESSERACT_CACHE_DIR });

    const extractedPages = [];
    const confidences = [];

    for (let pageNum = 1; pageNum <= pagesToProcess; pageNum += 1) {
      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2.0 });
      const canvasAndContext = canvasFactory.create(viewport.width, viewport.height);

      canvasAndContext.context.fillStyle = '#ffffff';
      canvasAndContext.context.fillRect(
        0,
        0,
        canvasAndContext.canvas.width,
        canvasAndContext.canvas.height
      );

      await page.render({
        canvasContext: canvasAndContext.context,
        viewport,
      }).promise;

      const pngBuffer = canvasAndContext.canvas.toBuffer('image/png');
      canvasFactory.destroy(canvasAndContext);

      const res = await worker.recognize(pngBuffer);
      const pageText = cleanOcrText(res?.data?.text || '');
      if (pageText) {
        extractedPages.push(pageText);
      }
      if (typeof res?.data?.confidence === 'number') {
        confidences.push(res.data.confidence);
      }
    }

    const avgConfidence =
      confidences.length > 0
        ? Math.round(confidences.reduce((a, b) => a + b, 0) / confidences.length)
        : null;

    return {
      text: cleanOcrText(extractedPages.join('\n\n')),
      pageCount: totalPages,
      ocrPagesProcessed: pagesToProcess,
      confidence: avgConfidence,
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(
      'Unable to run OCR on this scanned PDF. Try uploading clearer page photos or pasting the text directly.',
      422,
      'PDF_OCR_FAILED',
      err?.message
    );
  } finally {
    if (worker) {
      await worker.terminate().catch(() => {});
    }
    if (pdfDoc) {
      await pdfDoc.destroy().catch(() => {});
    }
  }
}
