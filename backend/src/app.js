import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { config } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import analyzeRoutes from './routes/analyzeRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import sampleRoutes from './routes/sampleRoutes.js';

export function createApp({
  analyzeRouter = analyzeRoutes,
  historyRouter = historyRoutes,
} = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());

  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server, curl, or same-origin requests with no Origin header
        if (!origin) {
          return callback(null, true);
        }
        const normalizedOrigin = origin.replace(/\/+$/, '');
        if (config.corsOrigins.includes('*') || config.corsOrigins.includes(normalizedOrigin)) {
          return callback(null, true);
        }
        return callback(new Error(`CORS_NOT_ALLOWED: ${origin}`));
      },
      methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  app.get('/', (_req, res) => {
    res.json({
      name: 'ContractLens API',
      status: 'running',
      endpoints: {
        health: '/api/health',
        samples: '/api/samples',
        analyze: '/api/analyze',
        extract: '/api/analyze/extract',
        history: '/api/history',
      },
    });
  });

  app.use('/api/health', healthRoutes);
  app.use('/api/samples', sampleRoutes);
  app.use('/api/analyze', analyzeRouter);
  app.use('/api/history', historyRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
