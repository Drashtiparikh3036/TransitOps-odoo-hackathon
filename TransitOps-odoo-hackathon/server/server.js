/**
 * server.js
 * HTTP server entry point.
 * Handles graceful shutdown on SIGTERM / SIGINT.
 */

import 'dotenv/config';
import app from './app.js';
import logger from './src/config/logger.js';
import { pool } from './src/config/database.js';

const PORT = parseInt(process.env.PORT, 10) || 5000;
const HOST = '0.0.0.0';

// ── Start Server ─────────────────────────────────────────────
const server = app.listen(PORT, HOST, () => {
  logger.info(
    { port: PORT, env: process.env.NODE_ENV },
    `🚀 Fleet Management API started on port ${PORT}`,
  );
});

// ── Graceful Shutdown ─────────────────────────────────────────
const shutdown = async (signal) => {
  logger.info(`${signal} received – shutting down gracefully...`);

  server.close(async () => {
    logger.info('HTTP server closed.');

    try {
      await pool.end();
      logger.info('MySQL connection pool closed.');
    } catch (err) {
      logger.error(err, 'Error closing MySQL pool');
    }

    process.exit(0);
  });

  // Force shutdown after 30 seconds
  setTimeout(() => {
    logger.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 30_000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// ── Unhandled Rejection / Exception Safety ─────────────────────
process.on('unhandledRejection', (reason, promise) => {
  logger.error({ reason, promise }, 'Unhandled Promise Rejection');
});

process.on('uncaughtException', (err) => {
  logger.fatal(err, 'Uncaught Exception – shutting down');
  process.exit(1);
});

export default server;
