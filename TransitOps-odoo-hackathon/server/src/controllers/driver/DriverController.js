/**
 * controllers/driver/DriverController.js
 */

import driverService from '../../services/driver/DriverService.js';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import { MESSAGES } from '../../constants/messages.js';

export class DriverController {
  async listDrivers(req, res, next) {
    try {
      const { page, limit } = parsePagination(req.query);
      const { status, search } = req.query;
      const { drivers, total } = await driverService.listDrivers({ page, limit, status, search });
      return sendPaginated(res, drivers, { page, limit, total }, MESSAGES.DRIVER.LIST);
    } catch (err) { return next(err); }
  }

  async getDriver(req, res, next) {
    try {
      const driver = await driverService.getDriverById(req.params.id);
      return sendSuccess(res, { message: MESSAGES.DRIVER.FETCHED, data: driver });
    } catch (err) { return next(err); }
  }

  async createDriver(req, res, next) {
    try {
      const driver = await driverService.createDriver({
        employeeCode: req.body.employeeCode,
        firstName: req.body.firstName, lastName: req.body.lastName,
        email: req.body.email, phone: req.body.phone,
        alternatePhone: req.body.alternatePhone, dateOfBirth: req.body.dateOfBirth,
        gender: req.body.gender, bloodGroup: req.body.bloodGroup,
        address: req.body.address, city: req.body.city, state: req.body.state,
        pincode: req.body.pincode, licenseNumber: req.body.licenseNumber,
        licenseType: req.body.licenseType, licenseExpiry: req.body.licenseExpiry,
        joiningDate: req.body.joiningDate, experienceYears: req.body.experienceYears,
        emergencyContact: req.body.emergencyContact, emergencyPhone: req.body.emergencyPhone,
        notes: req.body.notes,
      }, req.user.id);
      return sendCreated(res, { message: MESSAGES.DRIVER.CREATED, data: driver });
    } catch (err) { return next(err); }
  }

  async updateDriver(req, res, next) {
    try {
      const driver = await driverService.updateDriver(req.params.id, req.body, req.user.id);
      return sendSuccess(res, { message: MESSAGES.DRIVER.UPDATED, data: driver });
    } catch (err) { return next(err); }
  }

  async deleteDriver(req, res, next) {
    try {
      await driverService.deleteDriver(req.params.id, req.user.id);
      return sendNoContent(res);
    } catch (err) { return next(err); }
  }

  async uploadDocument(req, res, next) {
    try {
      if (!req.file) { return next(new Error('No file uploaded')); }
      const docs = await driverService.uploadDocument(
        req.params.id, req.file,
        { documentType: req.body.documentType, documentName: req.body.documentName,
          issueDate: req.body.issueDate, expiryDate: req.body.expiryDate, notes: req.body.notes },
        req.user.id,
      );
      return sendSuccess(res, { message: MESSAGES.DRIVER.DOCUMENT_UPLOADED, data: docs });
    } catch (err) { return next(err); }
  }
}

export default new DriverController();
