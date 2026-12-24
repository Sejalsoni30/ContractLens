import { Router } from 'express';
import { getSampleContractById } from '../data/sampleContracts.js';
import { AppError } from '../middleware/errorHandler.js';
import { handleOptionalFileUpload } from '../middleware/upload.js';
import { parseUploadedContractFile, validateContractTextLength } from '../services/fileParser.js';
import { getFirestoreStatus, saveAnalysisRecord } from '../services/firestoreService.js';
import { analyzeContractWithGemini } from '../services/geminiService.js';

const router = Router();

router.post('/', handleOptionalFileUpload, async (req, res, next) => {
  try {
    let contractText = '';
    let sourceType = 'paste';
    let title = (req.body?.title || '').trim();
    let isFictionalDemo = false;

    if (req.file) {
      const parsed = await parseUploadedContractFile(req.file);
      contractText = parsed.text;
      sourceType = parsed.sourceType;
      if (!title) {
        title = parsed.originalFilename;
      }
    } else if (req.body?.sampleId) {
      const sample = getSampleContractById(String(req.body.sampleId).trim());
      if (!sample) {
        throw new AppError('Selected sample contract does not exist.', 404, 'SAMPLE_NOT_FOUND');
      }
      contractText = validateContractTextLength(sample.text);
      sourceType = 'demo';
      isFictionalDemo = true;
      if (!title) {
        title = `${sample.title} (Fictional Demo)`;
      }
    } else if (typeof req.body?.contractText === 'string') {
      contractText = validateContractTextLength(req.body.contractText);
      sourceType = 'paste';
    } else {
      throw new AppError(
        'Provide a .pdf/.txt file upload, a sampleId, or pasted contractText.',
        400,
        'MISSING_CONTRACT_INPUT'
      );
    }

    const { analysis, meta } = await analyzeContractWithGemini(contractText);

    const shouldAutoSave = req.body?.saveToHistory !== false && req.body?.saveToHistory !== 'false';
    let persistence = {
      saved: false,
      id: null,
      reason: 'Auto-save disabled for this request.',
    };

    if (shouldAutoSave) {
      const fsStatus = getFirestoreStatus();
      if (fsStatus.available) {
        try {
          const savedRecord = await saveAnalysisRecord({
            title,
            sourceType,
            contractText,
            analysis,
            meta,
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
      } else {
        persistence = {
          saved: false,
          id: null,
          reason: fsStatus.reason || 'Firestore is not configured.',
        };
      }
    }

    return res.json({
      title: title || analysis.document_type,
      sourceType,
      isFictionalDemo,
      contractText,
      analysis,
      meta,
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

export default router;
