/**
 * database/seed/runner.js
 * Runs all seed scripts in order.
 * Usage: npm run seed
 */

import 'dotenv/config';
import { pool } from '../../config/database.js';
import logger from '../../config/logger.js';
import { seedRolesAndPermissions } from './001_seed_roles_permissions.js';
import { seedAdminUser } from './002_seed_admin_user.js';
import { seedDevData } from './003_seed_dev_data.js';

const runAllSeeds = async () => {
  logger.info('🌱 Starting database seeding...');

  try {
    await seedRolesAndPermissions();
    await seedAdminUser();
    await seedDevData();
    logger.info('🎉 All seeds completed successfully!');
  } catch (err) {
    console.error('SEED RUNNER ERROR:', err);
    logger.error({ err }, '❌ Seeding failed');
    process.exit(1);
  } finally {
    await pool.end();
  }
};

runAllSeeds();
