/**
 * routes/index.js
 * Master router file that combines all module routes.
 */

import { Router } from 'express';

// Import all route modules
import authRoutes from './auth/auth.routes.js';
import userRoutes from './user/user.routes.js';
import roleRoutes from './role/role.routes.js';
import permissionRoutes from './permission/permission.routes.js';
import vehicleRoutes from './vehicle/vehicle.routes.js';
import driverRoutes from './driver/driver.routes.js';
import assignmentRoutes from './assignment/assignment.routes.js';
import tripRoutes from './trip/trip.routes.js';
import fuelRoutes from './fuel/fuel.routes.js';
import expenseRoutes from './expense/expense.routes.js';
import maintenanceRoutes from './maintenance/maintenance.routes.js';
import dashboardRoutes from './dashboard/dashboard.routes.js';
import reportRoutes from './report/report.routes.js';
import settingsRoutes from './settings/settings.routes.js';
import notificationRoutes from './notification/notification.routes.js';
import auditRoutes from './audit/audit.routes.js';
import loginHistoryRoutes from './loginHistory/loginHistory.routes.js';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is running optimally.' });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/roles', roleRoutes);
router.use('/permissions', permissionRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/drivers', driverRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/trips', tripRoutes);
router.use('/fuel', fuelRoutes);
router.use('/expenses', expenseRoutes);
router.use('/maintenance', maintenanceRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/reports', reportRoutes);
router.use('/settings', settingsRoutes);
router.use('/notifications', notificationRoutes);
router.use('/audit', auditRoutes);
router.use('/login-history', loginHistoryRoutes);

export default router;
