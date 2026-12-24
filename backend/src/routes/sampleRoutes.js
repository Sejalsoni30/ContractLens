import { Router } from 'express';
import { SAMPLE_CONTRACTS, getSampleContractById } from '../data/sampleContracts.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    samples: SAMPLE_CONTRACTS,
  });
});

router.get('/:id', (req, res, next) => {
  const sample = getSampleContractById(req.params.id);
  if (!sample) {
    return next(new AppError('Sample contract not found.', 404, 'SAMPLE_NOT_FOUND'));
  }
  return res.json({ sample });
});

export default router;
