import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend/.env first if present, then root .env as fallback (without overriding existing env vars)
const backendEnvPath = path.resolve(__dirname, '../../.env');
const rootEnvPath = path.resolve(__dirname, '../../../.env');

if (fs.existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath });
}
if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
}

function parsePositiveInt(value, fallback) {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parsePositiveFloat(value, fallback) {
  const parsed = Number.parseFloat(String(value ?? ''));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseCorsOrigins(raw) {
  if (!raw || !raw.trim()) {
    return ['http://localhost:5173', 'http://127.0.0.1:5173'];
  }
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

const maxFileSizeMb = parsePositiveFloat(process.env.MAX_FILE_SIZE_MB, 5);

export const config = {
  port: parsePositiveInt(process.env.PORT, 5000),
  nodeEnv: (process.env.NODE_ENV || 'development').trim(),
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
  maxFileSizeMb,
  maxFileSizeBytes: Math.round(maxFileSizeMb * 1024 * 1024),
  maxContractChars: parsePositiveInt(process.env.MAX_CONTRACT_CHARS, 120000),
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-flash-latest').trim(),
  firebase: {
    projectId: (process.env.FIREBASE_PROJECT_ID || '').trim(),
    clientEmail: (process.env.FIREBASE_CLIENT_EMAIL || '').trim(),
    privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n').trim(),
    serviceAccountJson: (process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim(),
    collection: (process.env.FIRESTORE_COLLECTION || 'contract_analyses').trim(),
  },
};
