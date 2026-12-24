import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import multer from 'multer';
import { config } from '../config/env.js';
import { AppError } from './errorHandler.js';

const TEMP_UPLOAD_DIR = path.join(os.tmpdir(), 'contractlens-uploads');
fs.mkdirSync(TEMP_UPLOAD_DIR, { recursive: true });

export const ALLOWED_EXTENSIONS = new Set(['.pdf', '.txt', '.png', '.jpg', '.jpeg', '.webp']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/x-pdf',
  'text/plain',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'application/octet-stream',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(TEMP_UPLOAD_DIR, { recursive: true });
    cb(null, TEMP_UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.bin';
    const randomName = `${Date.now()}-${crypto.randomUUID()}${safeExt}`;
    cb(null, randomName);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase().split(';')[0].trim();

  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return cb(
      new AppError(
        `Unsupported file extension "${ext || 'unknown'}". Accepted formats: .pdf, .txt, .png, .jpg, .jpeg, .webp.`,
        415,
        'UNSUPPORTED_FILE_TYPE'
      )
    );
  }

  if (mime && !ALLOWED_MIME_TYPES.has(mime)) {
    return cb(
      new AppError(
        `Unsupported file MIME type "${mime}". Accepted formats: PDF, TXT, PNG, JPG, and WEBP.`,
        415,
        'UNSUPPORTED_MIME_TYPE'
      )
    );
  }

  return cb(null, true);
}

const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.maxFileSizeBytes,
    files: 1,
    fields: 12,
  },
}).single('file');

export function handleOptionalFileUpload(req, res, next) {
  const contentType = (req.headers['content-type'] || '').toLowerCase();
  if (!contentType.includes('multipart/form-data')) {
    return next();
  }

  return uploadMiddleware(req, res, (err) => {
    if (!err) {
      return next();
    }
    if (err.name === 'MulterError' && err.code === 'LIMIT_FILE_SIZE') {
      return next(
        new AppError(
          `Uploaded file exceeds the ${config.maxFileSizeMb} MB limit. Please upload a smaller file or paste the contract text directly.`,
          413,
          'FILE_TOO_LARGE'
        )
      );
    }
    return next(err);
  });
}
