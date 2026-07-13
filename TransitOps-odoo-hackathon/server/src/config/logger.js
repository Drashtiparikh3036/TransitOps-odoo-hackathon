/**
 * config/logger.js
 * Pino logger instance.
 * In development: pretty-printed. In production: JSON (structured).
 */

import pino from 'pino';
import path from 'path';
import fs from 'fs';

const LOG_DIR = process.env.LOG_DIR || 'logs';
const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
const IS_PROD = process.env.NODE_ENV === 'production';

// Ensure log directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const transports = IS_PROD
  ? pino.transport({
      targets: [
        {
          target: 'pino/file',
          level: 'info',
          options: { destination: path.join(LOG_DIR, 'app.log'), mkdir: true },
        },
        {
          target: 'pino/file',
          level: 'error',
          options: { destination: path.join(LOG_DIR, 'error.log'), mkdir: true },
        },
      ],
    })
  : pino.transport({
      targets: [
        {
          target: 'pino-pretty',
          level: LOG_LEVEL,
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
          },
        },
        {
          target: 'pino/file',
          level: 'debug',
          options: { destination: path.join(LOG_DIR, 'dev.log'), mkdir: true },
        },
      ],
    });

const logger = pino(
  {
    level: LOG_LEVEL,
    base: { service: process.env.APP_NAME || 'FleetAPI' },
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: {
      level: (label) => ({ level: label }),
    },
  },
  transports,
);

export default logger;
