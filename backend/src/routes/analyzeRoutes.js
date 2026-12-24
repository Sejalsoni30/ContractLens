import { Router } from 'express';
import { z } from 'zod';
import { getSampleContractById } from '../data/sampleContracts.js';
import { optionalAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { handleOptionalFileUpload } from '../middleware/upload.js';
import { parseUploadedContractFile, validateContractTextLength } from '../services/fileParser.js';
import { getFirestoreStatus, saveAnalysisRecord } from '../services/firestoreService.js';
import {
  analyzeContractWithGemini,
  translateAnalysisToHindi,
} from '../services/geminiService.js';
import { maskSensitivePii } from '../services/piiMasker.js';

const hindiRequestSchema = z.object({
  analysis: z.object({
    executive_summary: z.array(z.string()).length(4),
    red_flags: z.array(
      z.object({
        id: z.string(),
        clause_title: z.string().optional(),
        plain_english_risk: z.string(),
        negotiation_question: z.string(),
      })
    ),
  }),
});

export function createAnalyzeRouter({
  authMiddleware = optionalAuth,
  analyzeFn = analyzeContractWithGemini,
  translateHindiFn = translateAnalysisToHindi,
  firestore = { getFirestoreStatus, saveAnalysisRecord },
} = {}) {
  const router = Router();

  router.post('/', authMiddleware, handleOptionalFileUpload, async (req, res, next) => {
    try {
      let rawContractText = '';
      let sourceType = 'paste';
      let title = (req.body?.title || '').trim();
      let isFictionalDemo = false;

      if (req.file) {
        const parsed = await parseUploadedContractFile(req.file);
        rawContractText = parsed.text;
        sourceType = parsed.sourceType;
        if (!title) {
          title = parsed.originalFilename;
        }
      } else if (req.body?.sampleId) {
        const sample = getSampleContractById(String(req.body.sampleId).trim());
        if (!sample) {
          throw new AppError('Selected sample contract does not exist.', 404, 'SAMPLE_NOT_FOUND');
        }
        rawContractText = validateContractTextLength(sample.text);
        sourceType = 'demo';
        isFictionalDemo = true;
        if (!title) {
          title = `${sample.title} (Fictional Demo)`;
        }
      } else if (typeof req.body?.contractText === 'string') {
        rawContractText = validateContractTextLength(req.body.contractText);
        sourceType = 'paste';
      } else {
        throw new AppError(
          'Provide a .pdf/.txt/image file upload, a sampleId, or pasted contractText.',
          400,
          'MISSING_CONTRACT_INPUT'
        );
      }

      const includeHindi =
        req.body?.includeHindi === true || req.body?.includeHindi === 'true';

      // Mask Aadhaar, PAN, phone, and bank account numbers BEFORE sending to Gemini or saving
      const { maskedText, summary: piiMasking } = maskSensitivePii(rawContractText);

      const { analysis, meta } = await analyzeFn(maskedText, { includeHindi });
      const enrichedMeta = {
        ...meta,
        piiMasking,
      };

      const analyzeWithoutSaving =
        req.body?.analyzeWithoutSaving === true || req.body?.analyzeWithoutSaving === 'true';
      const saveDisabled =
        analyzeWithoutSaving ||
        req.body?.saveToHistory === false ||
        req.body?.saveToHistory === 'false';

      let persistence = {
        saved: false,
        id: null,
        reason: analyzeWithoutSaving
          ? 'Analyze without saving is enabled.'
          : 'Auto-save disabled for this request.',
      };

      if (!saveDisabled) {
        const fsStatus = firestore.getFirestoreStatus();
        if (!fsStatus.available) {
          persistence = {
            saved: false,
            id: null,
            reason: fsStatus.reason || 'Firestore is not configured.',
          };
        } else if (!req.user?.uid) {
          persistence = {
            saved: false,
            id: null,
            reason: 'Firebase Anonymous Auth token required to save personal history.',
          };
        } else {
          try {
            const savedRecord = await firestore.saveAnalysisRecord({
              ownerUid: req.user.uid,
              title,
              sourceType,
              contractText: maskedText,
              analysis,
              meta: enrichedMeta,
            });
            persistence = {
              saved: true,
              id: savedRecord.id,
            };
          } catch (fsErr) {
            persistence = {
              saved: false,
              id: null,
              reason: fsErr?.message || 'Failed to save analysis to Firestore.',
            };
          }
        }
      }

      return res.json({
        title: title || analysis.document_type,
        sourceType,
        isFictionalDemo,
        contractText: maskedText,
        analysis,
        meta: enrichedMeta,
        persistence,
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/extract', handleOptionalFileUpload, async (req, res, next) => {
    try {
      if (!req.file) {
        throw new AppError(
          'Upload a .pdf, .txt, .png, .jpg, .jpeg, or .webp file to extract text.',
          400,
          'NO_FILE'
        );
      }
      const parsed = await parseUploadedContractFile(req.file);
      return res.json({
        filename: parsed.originalFilename,
        sourceType: parsed.sourceType,
        extractionMethod: parsed.extractionMethod,
        ocrApplied: parsed.ocrApplied,
        pageCount: parsed.pageCount,
        ocrConfidence: parsed.ocrConfidence,
        fileSizeBytes: parsed.fileSizeBytes,
        characterCount: parsed.text.length,
        text: parsed.text,
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/hindi', async (req, res, next) => {
    try {
      const parsed = hindiRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(
          'Invalid analysis payload for Hindi explanation translation.',
          400,
          'INVALID_HINDI_PAYLOAD',
          parsed.error.flatten()
        );
      }

      const hindiExplanations = await translateHindiFn(parsed.data.analysis);
      return res.json({ hindi_explanations: hindiExplanations });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

export default createAnalyzeRouter();
