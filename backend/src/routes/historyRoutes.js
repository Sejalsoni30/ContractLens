import { Router } from 'express';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';
import {
  deleteAnalysisRecordById,
  getAnalysisRecordById,
  getFirestoreStatus,
  listAnalysisRecords,
  saveAnalysisRecord,
} from '../services/firestoreService.js';
import { analysisResponseSchema } from '../validators/analysisSchema.js';

const router = Router();

const saveRequestSchema = z.object({
  title: z.string().max(140).optional(),
  sourceType: z.enum(['paste', 'pdf', 'txt', 'demo']).optional(),
  contractText: z.string().min(30),
  analysis: analysisResponseSchema,
  meta: z.record(z.any()).optional(),
});

router.get('/', async (req, res, next) => {
  try {
    const limitParam = Number.parseInt(String(req.query.limit || '30'), 10);
    const limit = Number.isFinite(limitParam) ? limitParam : 30;
    const items = await listAnalysisRecords(limit);
    return res.json({
      firestore: getFirestoreStatus(),
      items,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const record = await getAnalysisRecordById(req.params.id);
    return res.json({ item: record });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = saveRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Invalid payload for saving analysis history.',
        400,
        'INVALID_SAVE_PAYLOAD',
        parsed.error.flatten()
      );
    }

    const saved = await saveAnalysisRecord(parsed.data);
    return res.status(201).json({ item: saved });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const result = await deleteAnalysisRecordById(req.params.id);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

export default router;
