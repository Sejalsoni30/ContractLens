import { Router } from 'express';
import { getSampleContractById } from '../data/sampleContracts.js';
import { optionalAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { handleOptionalFileUpload } from '../middleware/upload.js';
import { parseUploadedContractFile, validateContractTextLength } from '../services/fileParser.js';
import { getFirestoreStatus, saveAnalysisRecord } from '../services/firestoreService.js';
import { analyzeContractWithGemini } from '../services/geminiService.js';
import { maskSensitivePii } from '../services/piiMasker.js';

export function createAnalyzeRouter({
  authMiddleware = optionalAuth,
  analyzeFn = analyzeContractWithGemini,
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
          'Provide a .pdf/.txt file upload, a sampleId, or pasted contractText.',
          400,
          'MISSING_CONTRACT_INPUT'
        );
      }

      // Mask Aadhaar, PAN, phone, and bank account numbers BEFORE sending to Gemini or saving
      const { maskedText, summary: piiMasking } = maskSensitivePii(rawContractText);

      const { analysis, meta } = await analyzeFn(maskedText);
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
        throw new AppError('Upload a .pdf or .txt file to extract text.', 400, 'NO_FILE');
      }
      const parsed = await parseUploadedContractFile(req.file);
      return res.json({
        filename: parsed.originalFilename,
        sourceType: parsed.sourceType,
        fileSizeBytes: parsed.fileSizeBytes,
        characterCount: parsed.text.length,
        text: parsed.text,
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

export default createAnalyzeRouter();
