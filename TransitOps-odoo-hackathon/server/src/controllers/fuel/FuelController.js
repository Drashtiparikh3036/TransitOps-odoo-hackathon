/**
 * controllers/fuel/FuelController.js
 */

import fuelService from '../../services/fuel/FuelService.js';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import { MESSAGES } from '../../constants/messages.js';

export class FuelController {
  async listFuelLogs(req, res, next) {
    try {
      const { page, limit } = parsePagination(req.query);
      const { vehicleId, driverId, tripId, startDate, endDate } = req.query;
      const result = await fuelService.listFuelLogs({ page, limit, vehicleId, driverId, tripId, startDate, endDate });
      return sendPaginated(res, result.fuelLogs, { page, limit, total: result.total }, MESSAGES.FUEL.LIST);
    } catch (err) { return next(err); }
  }

  async getFuelLog(req, res, next) {
    try {
      const log = await fuelService.getFuelLogById(req.params.id);
      return sendSuccess(res, { message: MESSAGES.FUEL.FETCHED, data: log });
    } catch (err) { return next(err); }
  }

  async createFuelLog(req, res, next) {
    try {
      const log = await fuelService.createFuelLog({
        vehicleId: req.body.vehicleId, driverId: req.body.driverId,
        tripId: req.body.tripId, fuelDate: req.body.fuelDate,
        fuelType: req.body.fuelType, quantityLiters: req.body.quantityLiters,
        pricePerLiter: req.body.pricePerLiter, totalAmount: req.body.totalAmount,
        odometerKm: req.body.odometerKm, fuelStation: req.body.fuelStation,
        receiptNumber: req.body.receiptNumber, notes: req.body.notes,
      }, req.user.id);
      return sendCreated(res, { message: MESSAGES.FUEL.CREATED, data: log });
    } catch (err) { return next(err); }
  }

  async updateFuelLog(req, res, next) {
    try {
      const log = await fuelService.updateFuelLog(req.params.id, req.body, req.user.id);
      return sendSuccess(res, { message: MESSAGES.FUEL.UPDATED, data: log });
    } catch (err) { return next(err); }
  }

  async deleteFuelLog(req, res, next) {
    try {
      await fuelService.deleteFuelLog(req.params.id, req.user.id);
      return sendNoContent(res);
    } catch (err) { return next(err); }
  }

  async getVehicleSummary(req, res, next) {
    try {
      const summary = await fuelService.getVehicleFuelSummary(req.params.vehicleId);
      return sendSuccess(res, { message: 'Vehicle fuel summary', data: summary });
    } catch (err) { return next(err); }
  }

  async uploadReceipt(req, res, next) {
    try {
      if (!req.file) { return next(new Error('No file uploaded')); }
      const log = await fuelService.uploadReceipt(req.params.id, req.file, req.user.id);
      return sendSuccess(res, { message: 'Receipt uploaded', data: log });
    } catch (err) { return next(err); }
  }
}

export default new FuelController();
