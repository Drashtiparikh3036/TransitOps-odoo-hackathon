/**
 * routes/report/report.routes.js
 */

import { Router } from 'express';
import reportRepository from '../../repositories/report/ReportRepository.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { sendSuccess } from '../../utils/response.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { MESSAGES } from '../../constants/messages.js';

const router = Router();
router.use(authenticate);
router.use(authorize(PERMISSIONS.REPORT_VIEW));

const extract = (req) => ({
  startDate: req.query.startDate,
  endDate: req.query.endDate,
  vehicleId: req.query.vehicleId ? parseInt(req.query.vehicleId, 10) : undefined,
  driverId: req.query.driverId ? parseInt(req.query.driverId, 10) : undefined,
  status: req.query.status,
  category: req.query.category,
  maintenanceType: req.query.maintenanceType,
});

router.get('/vehicle-utilization', async (req, res, next) => {
  try {
    const data = await reportRepository.vehicleUtilizationReport(extract(req));
    return sendSuccess(res, { message: MESSAGES.REPORT.GENERATED, data });
  } catch (err) { return next(err); }
});

router.get('/fuel-consumption', async (req, res, next) => {
  try {
    const data = await reportRepository.fuelConsumptionReport(extract(req));
    return sendSuccess(res, { message: MESSAGES.REPORT.GENERATED, data });
  } catch (err) { return next(err); }
});

router.get('/driver-performance', async (req, res, next) => {
  try {
    const data = await reportRepository.driverPerformanceReport(extract(req));
    return sendSuccess(res, { message: MESSAGES.REPORT.GENERATED, data });
  } catch (err) { return next(err); }
});

router.get('/trip-summary', async (req, res, next) => {
  try {
    const data = await reportRepository.tripSummaryReport(extract(req));
    return sendSuccess(res, { message: MESSAGES.REPORT.GENERATED, data });
  } catch (err) { return next(err); }
});

router.get('/maintenance-summary', async (req, res, next) => {
  try {
    const data = await reportRepository.maintenanceSummaryReport(extract(req));
    return sendSuccess(res, { message: MESSAGES.REPORT.GENERATED, data });
  } catch (err) { return next(err); }
});

router.get('/expense-summary', async (req, res, next) => {
  try {
    const data = await reportRepository.expenseSummaryReport(extract(req));
    return sendSuccess(res, { message: MESSAGES.REPORT.GENERATED, data });
  } catch (err) { return next(err); }
});

export default router;
