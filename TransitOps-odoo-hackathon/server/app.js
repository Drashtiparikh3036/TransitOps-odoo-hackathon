/**
 * app.js
 * Express application factory.
 * Bootstraps all middleware and routes.
 * Does NOT start the server — that belongs to server.js.
 */

import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { pinoHttp } from 'pino-http';

import { corsOptions } from './src/config/cors.js';
import { globalRateLimiter } from './src/middleware/rateLimiter.js';
import { errorHandler } from './src/middleware/errorHandler.js';
import { notFoundHandler } from './src/middleware/notFoundHandler.js';
import { sanitizeRequest } from './src/middleware/sanitize.js';
import logger from './src/config/logger.js';
import apiRouter from './src/routes/index.js';

const app = express();

// ── Security Headers ──────────────────────────────────────────
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: 'cross-origin' }));

// ── CORS ──────────────────────────────────────────────────────
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// ── Request Parsing ───────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── HTTP Request Logging ──────────────────────────────────────
app.use(
  pinoHttp({
    logger,
    customLogLevel: (_req, res) => {
      if (res.statusCode >= 500) { return 'error'; }
      if (res.statusCode >= 400) { return 'warn'; }
      return 'info';
    },
    customSuccessMessage: (req, res) =>
      `${req.method} ${req.url} → ${res.statusCode}`,
    customErrorMessage: (_req, res, err) =>
      `${res.statusCode} – ${err.message}`,
    // Redact sensitive fields from logs
    redact: ['req.headers.authorization', 'req.body.password', 'req.body.newPassword'],
  }),
);

// ── XSS / Input Sanitization ──────────────────────────────────
app.use(sanitizeRequest);

// ── Global Rate Limiter ───────────────────────────────────────
app.use(globalRateLimiter);

// ── Static File Serving (Uploads) ─────────────────────────────
app.use('/uploads', express.static('uploads'));

// ── Health Check ──────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Fleet Management API is running',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ── API Routes ────────────────────────────────────────────────
app.use(`/api/${process.env.API_VERSION || 'v1'}`, apiRouter);

// ── 404 Handler ───────────────────────────────────────────────
app.use(notFoundHandler);

// ── Centralized Error Handler (MUST be last) ──────────────────
app.use(errorHandler);

export default app;
