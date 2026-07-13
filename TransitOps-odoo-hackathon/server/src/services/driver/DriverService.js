/**
 * services/driver/DriverService.js
 */

import driverRepository from '../../repositories/driver/DriverRepository.js';
import { AppError } from '../../utils/AppError.js';
import { MESSAGES } from '../../constants/messages.js';
import { createAuditLog } from '../../middleware/auditLog.js';
import { AUDIT_ACTION } from '../../constants/status.js';

export class DriverService {
  async listDrivers({ page = 1, limit = 20, status, search }) {
    return driverRepository.findAll({ page, limit, status, search });
  }

  async getDriverById(id) {
    const driver = await driverRepository.findById(id);
    if (!driver) { throw AppError.notFound(MESSAGES.DRIVER.NOT_FOUND, 'DRIVER_NOT_FOUND'); }
    const documents = await driverRepository.getDocuments(id);
    return { ...driver, documents };
  }

  async createDriver(data, createdBy) {
    const existing = await driverRepository.findByLicense(data.licenseNumber);
    if (existing) { throw AppError.conflict(MESSAGES.DRIVER.LICENSE_EXISTS, 'LICENSE_EXISTS'); }

    const driverId = await driverRepository.create({ ...data, createdBy });

    await createAuditLog({
      userId: createdBy, action: AUDIT_ACTION.CREATE, entity: 'drivers',
      entityId: driverId, description: `Registered driver: ${data.firstName} ${data.lastName}`,
    });

    return this.getDriverById(driverId);
  }

  async updateDriver(id, data, updatedBy) {
    const driver = await driverRepository.findById(id);
    if (!driver) { throw AppError.notFound(MESSAGES.DRIVER.NOT_FOUND, 'DRIVER_NOT_FOUND'); }

    await driverRepository.update(id, { ...data, updatedBy });

    await createAuditLog({
      userId: updatedBy, action: AUDIT_ACTION.UPDATE, entity: 'drivers',
      entityId: id, oldValues: driver, newValues: data,
    });

    return this.getDriverById(id);
  }

  async deleteDriver(id, deletedBy) {
    const driver = await driverRepository.findById(id);
    if (!driver) { throw AppError.notFound(MESSAGES.DRIVER.NOT_FOUND, 'DRIVER_NOT_FOUND'); }

    const hasActive = await driverRepository.hasActiveAssignment(id);
    if (hasActive) { throw AppError.conflict(MESSAGES.DRIVER.CANNOT_DELETE_ACTIVE, 'DRIVER_ACTIVE'); }

    await driverRepository.softDelete(id, deletedBy);
    await createAuditLog({
      userId: deletedBy, action: AUDIT_ACTION.DELETE, entity: 'drivers', entityId: id,
    });
  }

  async uploadDocument(driverId, fileData, docMeta, userId) {
    const driver = await driverRepository.findById(driverId);
    if (!driver) { throw AppError.notFound(MESSAGES.DRIVER.NOT_FOUND); }

    await driverRepository.addDocument({
      driverId, documentType: docMeta.documentType,
      documentName: docMeta.documentName || fileData.originalname,
      filePath: fileData.path.replace(/\\/g, '/'),
      fileSize: fileData.size, mimeType: fileData.mimetype,
      issueDate: docMeta.issueDate, expiryDate: docMeta.expiryDate,
      notes: docMeta.notes, createdBy: userId,
    });

    return driverRepository.getDocuments(driverId);
  }
}

export default new DriverService();
