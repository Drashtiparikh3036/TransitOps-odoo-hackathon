/**
 * controllers/vehicle/VehicleController.js
 */

import vehicleService from '../../services/vehicle/VehicleService.js';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import { MESSAGES } from '../../constants/messages.js';
import { AppError } from '../../utils/AppError.js';

export class VehicleController {
  async listVehicles(req, res, next) {
    try {
      const { page, limit } = parsePagination(req.query);
      const { status, vehicleType, fuelType, search } = req.query;
      const { vehicles, total } = await vehicleService.listVehicles({ page, limit, status, vehicleType, fuelType, search });
      return sendPaginated(res, vehicles, { page, limit, total }, MESSAGES.VEHICLE.LIST);
    } catch (err) { return next(err); }
  }

  async getVehicle(req, res, next) {
    try {
      const vehicle = await vehicleService.getVehicleById(req.params.id);
      return sendSuccess(res, { message: MESSAGES.VEHICLE.FETCHED, data: vehicle });
    } catch (err) { return next(err); }
  }

  async createVehicle(req, res, next) {
    try {
      const vehicle = await vehicleService.createVehicle({
        registrationNumber: req.body.registrationNumber,
        make: req.body.make, model: req.body.model, year: req.body.year,
        color: req.body.color, vehicleType: req.body.vehicleType,
        fuelType: req.body.fuelType, engineNumber: req.body.engineNumber,
        chassisNumber: req.body.chassisNumber, seatingCapacity: req.body.seatingCapacity,
        odometerKm: req.body.odometer, purchaseDate: req.body.purchaseDate,
        purchasePrice: req.body.purchasePrice, insuranceExpiry: req.body.insuranceExpiry,
        fitnessExpiry: req.body.fitnessExpiry, pucExpiry: req.body.pucExpiry,
        rcExpiry: req.body.rcExpiry, notes: req.body.notes,
      }, req.user.id);
      return sendCreated(res, { message: MESSAGES.VEHICLE.CREATED, data: vehicle });
    } catch (err) { return next(err); }
  }

  async updateVehicle(req, res, next) {
    try {
      const vehicle = await vehicleService.updateVehicle(req.params.id, req.body, req.user.id);
      return sendSuccess(res, { message: MESSAGES.VEHICLE.UPDATED, data: vehicle });
    } catch (err) { return next(err); }
  }

  async deleteVehicle(req, res, next) {
    try {
      await vehicleService.deleteVehicle(req.params.id, req.user.id);
      return sendNoContent(res);
    } catch (err) { return next(err); }
  }

  async updateStatus(req, res, next) {
    try {
      const vehicle = await vehicleService.updateVehicleStatus(
        req.params.id, req.body.status, req.body.reason, req.user.id,
      );
      return sendSuccess(res, { message: 'Vehicle status updated', data: vehicle });
    } catch (err) { return next(err); }
  }

  async uploadDocument(req, res, next) {
    try {
      if (!req.file) {
        return next(AppError.badRequest('No file uploaded', 'NO_FILE'));
      }
      const docs = await vehicleService.uploadDocument(
        req.params.id, req.file,
        {
          documentType: req.body.documentType,
          documentName: req.body.documentName,
          issueDate: req.body.issueDate,
          expiryDate: req.body.expiryDate,
          notes: req.body.notes,
        },
        req.user.id,
      );
      return sendSuccess(res, { message: MESSAGES.VEHICLE.DOCUMENT_UPLOADED, data: docs });
    } catch (err) { return next(err); }
  }

  async getDocuments(req, res, next) {
    try {
      // Delegates to service → repository (correct clean architecture)
      const vehicle = await vehicleService.getVehicleById(req.params.id);
      return sendSuccess(res, { message: MESSAGES.VEHICLE.DOCUMENTS_FETCHED, data: vehicle.documents });
    } catch (err) { return next(err); }
  }

  async uploadImage(req, res, next) {
    try {
      if (!req.file) {
        return next(AppError.badRequest('No file uploaded', 'NO_FILE'));
      }
      const vehicle = await vehicleService.uploadImage(req.params.id, req.file, req.user.id);
      return sendSuccess(res, { message: 'Vehicle image updated', data: vehicle });
    } catch (err) { return next(err); }
  }

  async getExpiryAlerts(req, res, next) {
    try {
      const days = parseInt(req.query.days, 10) || 30;
      const alerts = await vehicleService.getExpiryAlerts(days);
      return sendSuccess(res, { message: `Documents expiring within ${days} days`, data: alerts });
    } catch (err) { return next(err); }
  }
}

export default new VehicleController();
