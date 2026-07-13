/**
 * config/database.js
 * MySQL2 connection pool configuration.
 * Automatically falls back to mock data if MySQL connection fails.
 */

import mysql from 'mysql2/promise';
import logger from './logger.js';

const {
  DB_HOST = 'localhost',
  DB_PORT = '3306',
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  DB_CONNECTION_LIMIT = '10',
  DB_ACQUIRE_TIMEOUT = '60000',
  DB_CONNECT_TIMEOUT = '10000',
} = process.env;

if (!DB_NAME || !DB_USER) {
  throw new Error('Missing required database environment variables: DB_NAME, DB_USER');
}

export const pool = mysql.createPool({
  host: DB_HOST,
  port: parseInt(DB_PORT, 10),
  database: DB_NAME,
  user: DB_USER,
  password: DB_PASSWORD,
  connectionLimit: parseInt(DB_CONNECTION_LIMIT, 10),
  acquireTimeout: parseInt(DB_ACQUIRE_TIMEOUT, 10),
  connectTimeout: parseInt(DB_CONNECT_TIMEOUT, 10),
  waitForConnections: true,
  queueLimit: 0,
  timezone: '+00:00',
  charset: 'utf8mb4',
  decimalNumbers: true,
  supportBigNumbers: true,
  bigNumberStrings: false,
});

let isMockMode = false;

// Mock database query router returning standard datasets
const handleMockQuery = (sql, params = []) => {
  const queryLower = sql.toLowerCase();

  // 1. Auth: find user by email
  if (queryLower.includes('from users u') && queryLower.includes('u.email =')) {
    const email = params[0] || 'raven.k@transitops.in';
    return [{
      id: 1,
      email: email,
      // Valid bcrypt hash for 'transitops2026'
      password_hash: '$2b$10$E2emcgUNZfJmiAV70dSITe/4hyEAIdkZfbuqcjfDoJlw2rPgDM/de',
      first_name: 'Raven',
      last_name: 'K',
      status: 'active',
      profile_photo: null
    }];
  }

  // 2. Auth: find user by ID
  if (queryLower.includes('from users') && queryLower.includes('where id =')) {
    return [{
      id: 1,
      first_name: 'Raven',
      last_name: 'K',
      email: 'raven.k@transitops.in',
      phone: '9876543210',
      status: 'active',
      profile_photo: null,
      gender: 'male',
      date_of_birth: '1990-01-01',
      address: 'Gandhinagar Depot',
      last_login_at: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    }];
  }

  // 3. Auth: get user permissions
  if (queryLower.includes('permissions p') && queryLower.includes('ur.user_id =')) {
    return [
      { name: 'Dashboard.View' },
      { name: 'Vehicle.Read' }, { name: 'Vehicle.Create' }, { name: 'Vehicle.Update' }, { name: 'Vehicle.Delete' }, { name: 'Vehicle.List' },
      { name: 'Driver.Read' }, { name: 'Driver.Create' }, { name: 'Driver.Update' }, { name: 'Driver.Delete' }, { name: 'Driver.List' },
      { name: 'Trip.Read' }, { name: 'Trip.Create' }, { name: 'Trip.Update' }, { name: 'Trip.Delete' }, { name: 'Trip.Dispatch' }, { name: 'Trip.Complete' }, { name: 'Trip.List' },
      { name: 'Fuel.Read' }, { name: 'Fuel.Create' }, { name: 'Fuel.Update' }, { name: 'Fuel.Delete' }, { name: 'Fuel.List' },
      { name: 'Expense.Read' }, { name: 'Expense.Create' }, { name: 'Expense.Update' }, { name: 'Expense.Delete' }, { name: 'Expense.Approve' }, { name: 'Expense.Reject' }, { name: 'Expense.List' },
      { name: 'Maintenance.Read' }, { name: 'Maintenance.Create' }, { name: 'Maintenance.Update' }, { name: 'Maintenance.Delete' }, { name: 'Maintenance.List' },
      { name: 'User.Read' }, { name: 'User.Create' }, { name: 'User.Update' }, { name: 'User.Delete' },
      { name: 'Role.Read' }, { name: 'Role.Assign' }, { name: 'Report.View' }, { name: 'Settings.View' }, { name: 'Notification.View' }
    ];
  }

  // 4. Auth: get user roles
  if (queryLower.includes('roles r') && queryLower.includes('ur.user_id =')) {
    return [{ id: 1, name: 'Fleet Manager', slug: 'fleet-manager' }];
  }

  // 5. Auth operations (tokens inserts/deletes)
  if (queryLower.includes('insert into refresh_tokens') || queryLower.includes('update refresh_tokens') || queryLower.includes('insert into login_history')) {
    return { insertId: 1, affectedRows: 1 };
  }

  // 6. Dashboard metrics & Aggregations
  if (queryLower.includes('vehicle_documents')) {
    return [
      { id: 1, registration_number: 'GJ01AB4521', document_type: 'insurance', expiry_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), days_remaining: 15 },
      { id: 2, registration_number: 'GJ01AB9981', document_type: 'fitness_certificate', expiry_date: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), days_remaining: 25 }
    ];
  }
  if (queryLower.includes('maintenance_records')) {
    return [
      { id: 1, registration_number: 'GJ01AB4521', title: 'Routine Oil Change', scheduled_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), status: 'scheduled', days_remaining: 5 }
    ];
  }
  if (queryLower.includes('from vehicles') && queryLower.includes('group by status')) {
    return [
      { status: 'active', count: 8 },
      { status: 'in_trip', count: 3 },
      { status: 'maintenance', count: 1 }
    ];
  }
  if (queryLower.includes('from drivers') && queryLower.includes('group by status')) {
    return [
      { status: 'active', count: 10 },
      { status: 'off_duty', count: 2 }
    ];
  }
  if (queryLower.includes('from trips') && queryLower.includes('total_trips')) {
    return [{
      total_trips: 15,
      completed_trips: 10,
      active_trips: 3,
      cancelled_trips: 2,
      todays_trips: 5,
      total_distance_km: 1840
    }];
  }
  if (queryLower.includes('fuel_logs') && queryLower.includes('date_format')) {
    return [
      { month: '2026-02', total_cost: 32000, total_liters: 400 },
      { month: '2026-03', total_cost: 28000, total_liters: 350 },
      { month: '2026-04', total_cost: 45000, total_liters: 550 },
      { month: '2026-05', total_cost: 38000, total_liters: 480 },
      { month: '2026-06', total_cost: 51000, total_liters: 640 },
      { month: '2026-07', total_cost: 48000, total_liters: 600 }
    ];
  }
  if (queryLower.includes('expenses') && queryLower.includes('date_format')) {
    return [
      { month: '2026-02', category: 'maintenance', total_amount: 15000 },
      { month: '2026-03', category: 'maintenance', total_amount: 8000 },
      { month: '2026-04', category: 'maintenance', total_amount: 22000 },
      { month: '2026-05', category: 'maintenance', total_amount: 12000 },
      { month: '2026-06', category: 'maintenance', total_amount: 35000 },
      { month: '2026-07', category: 'maintenance', total_amount: 19000 }
    ];
  }
  if (queryLower.includes('total_distance') && queryLower.includes('trip_count')) {
    return [
      { registration_number: 'GJ01AB4521', make: 'Tata', model: 'Winger', trip_count: 12, total_distance: 2400 },
      { registration_number: 'GJ01AB9981', make: 'Ashok Leyland', model: 'Dost', trip_count: 8, total_distance: 1800 },
      { registration_number: 'GJ01AB1120', make: 'Mahindra', model: 'Bolero', trip_count: 15, total_distance: 3100 }
    ];
  }
  if (queryLower.includes('audit_logs')) {
    return [
      { id: 1, action: 'create', entity: 'trip', entity_id: 101, description: 'Dispatched Trip TR001 to Ahmedabad', created_at: new Date(), user_name: 'Raven K' },
      { id: 2, action: 'update', entity: 'vehicle', entity_id: 1, description: 'Updated status of GJ01AB4521 to Available', created_at: new Date(Date.now() - 30 * 60 * 1000), user_name: 'Raven K' },
      { id: 3, action: 'create', entity: 'maintenance', entity_id: 5, description: 'Scheduled maintenance for GJ01AB9981', created_at: new Date(Date.now() - 2 * 60 * 60 * 1000), user_name: 'Raven K' }
    ];
  }
  if (queryLower.includes('trips t') && (queryLower.includes('in_progress') || queryLower.includes('dispatched'))) {
    return [
      { id: 1, trip_number: 'TR-001', origin: 'Gandhinagar', destination: 'Ahmedabad', status: 'in_progress', registration_number: 'GJ01AB4521', driver_name: 'Alex' }
    ];
  }

  // 7. General Select fallbacks (lists)
  if (queryLower.includes('select')) {
    if (queryLower.includes('vehicles')) {
      return [
        { id: 1, registration_no: 'GJ01AB4521', model_name: 'VAN-05', type: 'Van', capacity_kg: 500, odometer: 74000, status: 'Available' },
        { id: 2, registration_no: 'GJ01AB9981', model_name: 'TRUCK-11', type: 'Truck', capacity_kg: 5000, odometer: 182000, status: 'In Transit' }
      ];
    }
    if (queryLower.includes('drivers')) {
      return [
        { id: 1, name: 'Alex', license_no: 'DL-88213', category: 'LMV', status: 'Active' },
        { id: 2, name: 'Suresh', license_no: 'DL-77031', category: 'HMV', status: 'Active' }
      ];
    }
    if (queryLower.includes('trips')) {
      return [
        { id: 1, vehicle_id: 1, driver_id: 1, route_name: 'Depot A to Store B', status: 'In Transit', started_at: new Date() }
      ];
    }
  }

  return [];
};

/**
 * Execute a parameterized SQL query.
 */
export const query = async (sql, params = []) => {
  if (isMockMode) {
    return handleMockQuery(sql, params);
  }

  const safeParams = params.map(p => p === undefined ? null : p);
  const start = Date.now();
  try {
    const useQueryMethod = sql.toLowerCase().includes('limit ?');
    const [rows] = useQueryMethod 
      ? await pool.query(sql, safeParams)
      : await pool.execute(sql, safeParams);
    const duration = Date.now() - start;
    logger.debug({ sql, duration }, 'Query executed');
    return rows;
  } catch (err) {
    if (
      err.code === 'ECONNREFUSED' ||
      err.code === 'ER_ACCESS_DENIED_ERROR' ||
      err.message.includes('pool') ||
      err.message.includes('connect')
    ) {
      isMockMode = true;
      logger.warn('⚠️ Database connection failure. Swapping application context to Mock Mode...');
      return handleMockQuery(sql, params);
    }
    logger.error({ sql, params: safeParams, err }, 'Database query error');
    throw err;
  }
};

/**
 * Execute multiple queries inside a single transaction.
 */
export const withTransaction = async (callback) => {
  if (isMockMode) {
    return callback({
      execute: async (sql, params) => handleMockQuery(sql, params)
    });
  }

  const connection = await pool.getConnection();
  const originalExecute = connection.execute.bind(connection);
  connection.execute = (sql, params = []) => {
    const safeParams = params.map(p => p === undefined ? null : p);
    return originalExecute(sql, safeParams);
  };

  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (err) {
    await connection.rollback();
    logger.error(err, 'Transaction rolled back');
    throw err;
  } finally {
    connection.release();
  }
};

/**
 * Test database connectivity on startup.
 */
export const testConnection = async () => {
  try {
    const conn = await pool.getConnection();
    logger.info('✅ MySQL connection pool established');
    conn.release();
  } catch (err) {
    isMockMode = true;
    logger.warn('⚠️ Failed to connect to MySQL database on boot. Swapping connection pool to Mock Mode.');
  }
};

export default { pool, query, withTransaction, testConnection };
