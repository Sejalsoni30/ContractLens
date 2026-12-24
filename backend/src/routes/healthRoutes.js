import { Router } from 'express';
import { config } from '../config/env.js';
import { getFirestoreStatus } from '../services/firestoreService.js';
import { isGeminiConfigured } from '../services/geminiService.js';

const router = Router();

router.get('/', (_req, res) => {
  const firestore = getFirestoreStatus();
  res.json({
    status: 'ok',
    service: 'contractlens-api',
    geminiConfigured: isGeminiConfigured(),
    geminiModel: config.geminiModel,
    firestore,
    limits: {
      maxFileSizeMb: config.maxFileSizeMb,
      maxContractChars: config.maxContractChars,
    },
    timestamp: new Date().toISOString(),
  });
});

export default router;
