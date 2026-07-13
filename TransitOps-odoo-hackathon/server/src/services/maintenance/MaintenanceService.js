/**
 * services/maintenance/MaintenanceService.js
 */

import maintenanceRepository from '../../repositories/maintenance/MaintenanceRepository.js';
import vehicleRepository from '../../repositories/vehicle/VehicleRepository.js';
import { sendMaintenanceDueEmail } from '../../config/mailer.js';
import { AppError } from '../../utils/AppError.js';
import { MESSAGES } from '../../constants/messages.js';
import { createAuditLog } from '../../middleware/auditLog.js';
import { AUDIT_ACTION } from '../../constants/status.js';
import logger from '../../config/logger.js';

export class MaintenanceService {
  async listRecords(filters) {
    return maintenanceRepository.findAll(filters);
  }

  async getRecordById(id) {
    const record = await maintenanceRepository.findById(id);
    if (!record) { throw AppError.notFound(MESSAGES.MAINTENANCE.NOT_FOUND); }
    return record;
  }

  async createRecord(data, createdBy) {
    const vehicle = await vehicleRepository.findById(data.vehicleId);
    if (!vehicle) { throw AppError.notFound(MESSAGES.VEHICLE.NOT_FOUND); }

    const id = await maintenanceRepository.create({ ...data, createdBy });

    await createAuditLog({
      userId: createdBy, action: AUDIT_ACTION.CREATE, entity: 'maintenance_records',
      entityId: id, description: `Maintenance scheduled: ${data.title} for ${vehicle.registration_number}`,
    });

    return this.getRecordById(id);
  }

  async updateRecord(id, data, updatedBy) {
    const record = await maintenanceRepository.findById(id);
    if (!record) { throw AppError.notFound(MESSAGES.MAINTENANCE.NOT_FOUND); }

    // If marking as in_progress, set vehicle to maintenance status
    if (data.status === 'in_progress' && record.status !== 'in_progress') {
      await vehicleRepository.updateStatus(record.vehicle_id, 'maintenance', updatedBy);
      data.startedAt = data.startedAt || new Date().toISOString().replace('T', ' ').slice(0, 19);
    }

    // If completing, revert vehicle to available
    if (data.status === 'completed' && record.status !== 'completed') {
      await vehicleRepository.updateStatus(record.vehicle_id, 'available', updatedBy);
      data.completedAt = data.completedAt || new Date().toISOString().replace('T', ' ').slice(0, 19);
    }

    await maintenanceRepository.update(id, { ...data, updatedBy });
    return this.getRecordById(id);
  }

  async deleteRecord(id, deletedBy) {
    const record = await maintenanceRepository.findById(id);
    if (!record) { throw AppError.notFound(MESSAGES.MAINTENANCE.NOT_FOUND); }
    await maintenanceRepository.softDelete(id, deletedBy);
  }

  async uploadBill(id, file, userId) {
    const record = await maintenanceRepository.findById(id);
    if (!record) { throw AppError.notFound(MESSAGES.MAINTENANCE.NOT_FOUND); }
    const filePath = file.path.replace(/\\/g, '/');
    await maintenanceRepository.updateBillFile(id, filePath, userId);
    return this.getRecordById(id);
  }

  async getOverdueRecords() {
    return maintenanceRepository.getOverdueRecords();
  }

  async getUpcomingRecords(days = 30) {
    return maintenanceRepository.getUpcomingRecords(days);
  }

  /**
   * Send email reminders for upcoming maintenance.
   * Called from a scheduled job or manually.
   */
  async sendMaintenanceReminders(adminEmail, days = 7) {
    const upcoming = await maintenanceRepository.getUpcomingRecords(days);
    for (const record of upcoming) {
      try {
        await sendMaintenanceDueEmail(
          adminEmail,
          record.registration_number,
          record.scheduled_date,
          record.title,
        );
      } catch (err) {
        logger.warn({ err, recordId: record.id }, 'Failed to send maintenance reminder email');
      }
    }
    return upcoming.length;
  }
}

export default new MaintenanceService();
