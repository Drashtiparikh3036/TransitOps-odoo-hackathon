/**
 * services/vehicle/VehicleService.js
 */

import vehicleRepository from '../../repositories/vehicle/VehicleRepository.js';
import { AppError } from '../../utils/AppError.js';
import { MESSAGES } from '../../constants/messages.js';
import { createAuditLog } from '../../middleware/auditLog.js';
import { AUDIT_ACTION } from '../../constants/status.js';
import { query } from '../../config/database.js';

export class VehicleService {
  async listVehicles({ page = 1, limit = 20, status, vehicleType, fuelType, search }) {
    return vehicleRepository.findAll({ page, limit, status, vehicleType, fuelType, search });
  }

  async getVehicleById(id) {
    const vehicle = await vehicleRepository.findById(id);
    if (!vehicle) { throw AppError.notFound(MESSAGES.VEHICLE.NOT_FOUND, 'VEHICLE_NOT_FOUND'); }
    const documents = await vehicleRepository.getDocuments(id);
    return { ...vehicle, documents };
  }

  async createVehicle(data, createdBy) {
    // Registration uniqueness
    const existing = await vehicleRepository.findByRegistration(data.registrationNumber);
    if (existing) { throw AppError.conflict(MESSAGES.VEHICLE.REG_EXISTS, 'REG_EXISTS'); }

    const vehicleId = await vehicleRepository.create({ ...data, createdBy });

    await createAuditLog({
      userId: createdBy, action: AUDIT_ACTION.CREATE, entity: 'vehicles',
      entityId: vehicleId, newValues: data, description: `Registered vehicle: ${data.registrationNumber}`,
    });

    return this.getVehicleById(vehicleId);
  }

  async updateVehicle(id, data, updatedBy) {
    const vehicle = await vehicleRepository.findById(id);
    if (!vehicle) { throw AppError.notFound(MESSAGES.VEHICLE.NOT_FOUND, 'VEHICLE_NOT_FOUND'); }

    await vehicleRepository.update(id, { ...data, updatedBy });

    await createAuditLog({
      userId: updatedBy, action: AUDIT_ACTION.UPDATE, entity: 'vehicles',
      entityId: id, oldValues: vehicle, newValues: data,
      description: `Updated vehicle: ${vehicle.registration_number}`,
    });

    return this.getVehicleById(id);
  }

  async deleteVehicle(id, deletedBy) {
    const vehicle = await vehicleRepository.findById(id);
    if (!vehicle) { throw AppError.notFound(MESSAGES.VEHICLE.NOT_FOUND, 'VEHICLE_NOT_FOUND'); }

    const hasActiveAssignment = await vehicleRepository.hasActiveAssignment(id);
    if (hasActiveAssignment || vehicle.status === 'assigned' || vehicle.status === 'in_trip') {
      throw AppError.conflict(MESSAGES.VEHICLE.CANNOT_DELETE_ACTIVE, 'VEHICLE_ACTIVE');
    }

    await vehicleRepository.softDelete(id, deletedBy);

    await createAuditLog({
      userId: deletedBy, action: AUDIT_ACTION.DELETE, entity: 'vehicles',
      entityId: id, description: `Deleted vehicle: ${vehicle.registration_number}`,
    });
  }

  async uploadDocument(vehicleId, fileData, docMeta, userId) {
    const vehicle = await vehicleRepository.findById(vehicleId);
    if (!vehicle) { throw AppError.notFound(MESSAGES.VEHICLE.NOT_FOUND, 'VEHICLE_NOT_FOUND'); }

    const docId = await vehicleRepository.addDocument({
      vehicleId,
      documentType: docMeta.documentType,
      documentName: docMeta.documentName || fileData.originalname,
      filePath: fileData.path.replace(/\\/g, '/'),
      fileSize: fileData.size,
      mimeType: fileData.mimetype,
      issueDate: docMeta.issueDate || null,
      expiryDate: docMeta.expiryDate || null,
      notes: docMeta.notes || null,
      createdBy: userId,
    });

    return vehicleRepository.getDocuments(vehicleId);
  }

  async uploadImage(vehicleId, file, userId) {
    const vehicle = await vehicleRepository.findById(vehicleId);
    if (!vehicle) { throw AppError.notFound(MESSAGES.VEHICLE.NOT_FOUND, 'VEHICLE_NOT_FOUND'); }

    const imageUrl = file.path.replace(/\\/g, '/');
    await vehicleRepository.updateImageUrl(vehicleId, imageUrl, userId);

    return this.getVehicleById(vehicleId);
  }

  async updateVehicleStatus(vehicleId, status, reason, changedBy) {
    const vehicle = await vehicleRepository.findById(vehicleId);
    if (!vehicle) { throw AppError.notFound(MESSAGES.VEHICLE.NOT_FOUND, 'VEHICLE_NOT_FOUND'); }

    await vehicleRepository.updateStatus(vehicleId, status, changedBy);

    // Log the status change
    await query(
      `INSERT INTO vehicle_status_logs (vehicle_id, old_status, new_status, reason, changed_by)
       VALUES (?, ?, ?, ?, ?)`,
      [vehicleId, vehicle.status, status, reason || null, changedBy],
    );

    return this.getVehicleById(vehicleId);
  }

  async getExpiryAlerts(days = 30) {
    return vehicleRepository.getExpiringDocuments(days);
  }
}

export default new VehicleService();
