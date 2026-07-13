/**
 * seed/001_seed_roles_permissions.js
 * Seeds system roles and all permissions.
 */

import 'dotenv/config';
import { pool, query } from '../../config/database.js';
import { PERMISSIONS, ROLE_PERMISSIONS } from '../../constants/permissions.js';
import logger from '../../config/logger.js';

const SYSTEM_ROLES = [
  {
    name: 'Super Admin',
    slug: 'super_admin',
    description: 'Full system access. Cannot be deleted.',
    is_system: 1,
    permissionKey: 'SUPER_ADMIN',
  },
  {
    name: 'Admin',
    slug: 'admin',
    description: 'Administrative access with user management.',
    is_system: 1,
    permissionKey: 'ADMIN',
  },
  {
    name: 'Fleet Manager',
    slug: 'fleet_manager',
    description: 'Manages vehicles, drivers, trips, and operations.',
    is_system: 1,
    permissionKey: 'FLEET_MANAGER',
  },
  {
    name: 'Driver',
    slug: 'driver',
    description: 'Drivers who can log fuel and expenses.',
    is_system: 1,
    permissionKey: 'DRIVER',
  },
  {
    name: 'Viewer',
    slug: 'viewer',
    description: 'Read-only access to fleet data and reports.',
    is_system: 1,
    permissionKey: 'VIEWER',
  },
];

export const seedRolesAndPermissions = async () => {
  logger.info('Seeding roles and permissions...');

  // 1. Insert all permissions
  for (const permName of Object.values(PERMISSIONS)) {
    const [module, action] = permName.split('.');
    await query(
      `INSERT IGNORE INTO permissions (name, module, action, description)
       VALUES (?, ?, ?, ?)`,
      [permName, module, action || permName, `Permission to ${action} ${module}`],
    );
  }
  logger.info(`✅ ${Object.values(PERMISSIONS).length} permissions seeded`);

  // 2. Insert system roles
  for (const role of SYSTEM_ROLES) {
    await query(
      `INSERT IGNORE INTO roles (name, slug, description, is_system, status)
       VALUES (?, ?, ?, ?, 'active')`,
      [role.name, role.slug, role.description, role.is_system],
    );
  }
  logger.info(`✅ ${SYSTEM_ROLES.length} roles seeded`);

  // 3. Assign permissions to roles
  for (const role of SYSTEM_ROLES) {
    const [roleRow] = await query(`SELECT id FROM roles WHERE slug = ?`, [role.slug]);
    if (!roleRow) { continue; }

    const permsForRole = ROLE_PERMISSIONS[role.permissionKey] || [];

    for (const permName of permsForRole) {
      const [permRow] = await query(
        `SELECT id FROM permissions WHERE name = ?`,
        [permName],
      );
      if (!permRow) { continue; }

      await query(
        `INSERT IGNORE INTO role_permissions (role_id, permission_id)
         VALUES (?, ?)`,
        [roleRow.id, permRow.id],
      );
    }

    logger.info(`✅ ${role.name}: ${permsForRole.length} permissions assigned`);
  }

  logger.info('🎉 Roles & Permissions seeding complete!');
};

// Run standalone
// seedRolesAndPermissions()
//   .then(() => pool.end())
//   .catch((err) => {
//     logger.error(err, 'Seeding failed');
//     process.exit(1);
//   });
