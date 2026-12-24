export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} not found.`,
    },
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
  }

  // Handle Multer errors cleanly
  if (err && err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: {
          code: 'FILE_TOO_LARGE',
          message: 'Uploaded file exceeds the maximum allowed size limit.',
        },
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        error: {
          code: 'UNEXPECTED_FILE_FIELD',
          message: 'Upload only one file using the "file" form field.',
        },
      });
    }
    return res.status(400).json({
      error: {
        code: 'UPLOAD_ERROR',
        message: err.message || 'File upload failed.',
      },
    });
  }

  // Handle CORS error cleanly
  if (err && err.message && err.message.startsWith('CORS_NOT_ALLOWED')) {
    return res.status(403).json({
      error: {
        code: 'CORS_FORBIDDEN',
        message: 'Origin is not permitted by CORS policy.',
      },
    });
  }

  const statusCode = err?.statusCode || err?.status || 500;
  const message =
    statusCode >= 500
      ? 'An unexpected server error occurred while processing your request.'
      : err?.message || 'Request failed.';

  if (statusCode >= 500) {
    console.error('[ContractLens Error]', err);
  }

  return res.status(statusCode).json({
    error: {
      code: err?.code || 'SERVER_ERROR',
      message,
    },
  });
}
