/**
 * database/runMigrations.js
 * Runs all SQL migration files in order.
 * Usage: npm run migrate
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import logger from '../config/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

const createConnection = () =>
  mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true, // Required to run multiple SQL statements at once
  });

const runMigrations = async () => {
  logger.info('🚀 Starting database migrations...');
  let connection;

  try {
    connection = await createConnection();
    logger.info('✅ Connected to MySQL server');

    // Get all .sql files sorted by name
    const sqlFiles = fs
      .readdirSync(MIGRATIONS_DIR)
      .filter((f) => f.endsWith('.sql'))
      .sort();

    for (const file of sqlFiles) {
      const filePath = path.join(MIGRATIONS_DIR, file);
      const sql = fs.readFileSync(filePath, 'utf8');

      logger.info(`Running migration: ${file}`);
      await connection.query(sql);
      logger.info(`✅ Migration completed: ${file}`);
    }

    logger.info('🎉 All migrations completed successfully!');
  } catch (err) {
    logger.error({ err }, '❌ Migration failed');
    process.exit(1);
  } finally {
    if (connection) { await connection.end(); }
  }
};

runMigrations();
