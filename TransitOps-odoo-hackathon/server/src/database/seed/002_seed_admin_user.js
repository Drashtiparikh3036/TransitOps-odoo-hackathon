/**
 * seed/002_seed_admin_user.js
 * Creates the initial Super Admin user.
 */

import 'dotenv/config';
import { pool, query } from '../../config/database.js';
import { hashPassword } from '../../utils/crypto.js';
import logger from '../../config/logger.js';

const ADMIN = {
  firstName: 'Super',
  lastName: 'Admin',
  email: 'admin@fleet.com',
  phone: '9999999999',
  password: 'Admin@123456',
};

export const seedAdminUser = async () => {
  logger.info('Seeding Super Admin user...');

  // Check if already exists
  const [existing] = await query(
    `SELECT id FROM users WHERE email = ?`,
    [ADMIN.email],
  );

  if (existing) {
    logger.info(`⚠️  Admin user already exists: ${ADMIN.email}`);
    return;
  }

  const passwordHash = await hashPassword(ADMIN.password);

  // Insert admin user
  const result = await query(
    `INSERT INTO users (first_name, last_name, email, phone, password_hash, status)
     VALUES (?, ?, ?, ?, ?, 'active')`,
    [ADMIN.firstName, ADMIN.lastName, ADMIN.email, ADMIN.phone, passwordHash],
  );

  const userId = result.insertId;

  // Get super_admin role
  const [role] = await query(
    `SELECT id FROM roles WHERE slug = 'super_admin'`,
  );

  if (!role) {
    logger.warn('⚠️  super_admin role not found. Run seed 001 first.');
    return;
  }

  // Assign role to user
  await query(
    `INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)`,
    [userId, role.id],
  );

  // Update created_by to self
  await query(
    `UPDATE users SET created_by = ?, updated_by = ? WHERE id = ?`,
    [userId, userId, userId],
  );

  logger.info(`✅ Super Admin created: ${ADMIN.email} (ID: ${userId})`);
  logger.info(`   Default password: ${ADMIN.password}`);
  logger.warn('   ⚠️  CHANGE THIS PASSWORD IMMEDIATELY AFTER FIRST LOGIN!');
};

// Run standalone
// seedAdminUser()
//   .then(() => pool.end())
//   .catch((err) => {
//     logger.error(err, 'Admin seeding failed');
//     process.exit(1);
//   });
