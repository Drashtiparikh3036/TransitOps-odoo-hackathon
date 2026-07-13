/**
 * controllers/maintenance/MaintenanceController.js
 */

import maintenanceService from '../../services/maintenance/MaintenanceService.js';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import { MESSAGES } from '../../constants/messages.js';

export class MaintenanceController {
  async listRecords(req, res, next) {
    try {
      const { page, limit } = parsePagination(req.query);
      const { vehicleId, status, maintenanceType, startDate, endDate } = req.query;
      const result = await maintenanceService.listRecords({ page, limit, vehicleId, status, maintenanceType, startDate, endDate });
      return sendPaginated(res, result.records, { page, limit, total: result.total }, MESSAGES.MAINTENANCE.LIST);
    } catch (err) { return next(err); }
  }

  async getRecord(req, res, next) {
    try {
      const record = await maintenanceService.getRecordById(req.params.id);
      return sendSuccess(res, { message: MESSAGES.MAINTENANCE.FETCHED, data: record });
    } catch (err) { return next(err); }
  }

  async createRecord(req, res, next) {
    try {
      const record = await maintenanceService.createRecord({
        vehicleId: req.body.vehicleId, maintenanceType: req.body.maintenanceType,
        title: req.body.title, description: req.body.description,
        vendorName: req.body.vendorName, vendorContact: req.body.vendorContact,
        scheduledDate: req.body.scheduledDate, cost: req.body.cost,
        odometerAtService: req.body.odometerAtService,
        nextServiceDate: req.body.nextServiceDate, nextServiceKm: req.body.nextServiceKm,
        notes: req.body.notes,
      }, req.user.id);
      return sendCreated(res, { message: MESSAGES.MAINTENANCE.CREATED, data: record });
    } catch (err) { return next(err); }
  }

  async updateRecord(req, res, next) {
    try {
      const record = await maintenanceService.updateRecord(req.params.id, req.body, req.user.id);
      return sendSuccess(res, { message: MESSAGES.MAINTENANCE.UPDATED, data: record });
    } catch (err) { return next(err); }
  }

  async deleteRecord(req, res, next) {
    try {
      await maintenanceService.deleteRecord(req.params.id, req.user.id);
      return sendNoContent(res);
    } catch (err) { return next(err); }
  }

  async getOverdue(req, res, next) {
    try {
      const records = await maintenanceService.getOverdueRecords();
      return sendSuccess(res, { message: 'Overdue maintenance records', data: records });
    } catch (err) { return next(err); }
  }

  async getUpcoming(req, res, next) {
    try {
      const days = parseInt(req.query.days, 10) || 30;
      const records = await maintenanceService.getUpcomingRecords(days);
      return sendSuccess(res, { message: `Upcoming maintenance in ${days} days`, data: records });
    } catch (err) { return next(err); }
  }

  async uploadBill(req, res, next) {
    try {
      if (!req.file) { return next(new Error('No file uploaded')); }
      const record = await maintenanceService.uploadBill(req.params.id, req.file, req.user.id);
      return sendSuccess(res, { message: 'Bill uploaded', data: record });
    } catch (err) { return next(err); }
  }

  async sendReminders(req, res, next) {
    try {
      const { adminEmail, days } = req.body;
      const count = await maintenanceService.sendMaintenanceReminders(adminEmail, days || 7);
      return sendSuccess(res, { message: `${count} maintenance reminder emails sent` });
    } catch (err) { return next(err); }
  }
}

export default new MaintenanceController();
