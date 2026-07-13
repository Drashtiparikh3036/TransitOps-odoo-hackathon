/**
 * services/assignment/AssignmentService.js
 */

import assignmentRepository from '../../repositories/assignment/AssignmentRepository.js';
import vehicleRepository from '../../repositories/vehicle/VehicleRepository.js';
import driverRepository from '../../repositories/driver/DriverRepository.js';
import { AppError } from '../../utils/AppError.js';
import { MESSAGES } from '../../constants/messages.js';
import { createAuditLog } from '../../middleware/auditLog.js';
import { AUDIT_ACTION } from '../../constants/status.js';

export class AssignmentService {
  async listAssignments({ page = 1, limit = 20, status, vehicleId, driverId }) {
    return assignmentRepository.findAll({ page, limit, status, vehicleId, driverId });
  }

  async getAssignmentById(id) {
    const assignment = await assignmentRepository.findById(id);
    if (!assignment) { throw AppError.notFound(MESSAGES.ASSIGNMENT.NOT_FOUND); }
    return assignment;
  }

  async createAssignment({ vehicleId, driverId, startDate, endDate, startOdometer, notes }, createdBy) {
    // Check vehicle availability
    const vehicle = await vehicleRepository.findById(vehicleId);
    if (!vehicle) { throw AppError.notFound(MESSAGES.VEHICLE.NOT_FOUND); }
    if (vehicle.status !== 'available') {
      throw AppError.conflict(MESSAGES.ASSIGNMENT.VEHICLE_UNAVAILABLE, 'VEHICLE_UNAVAILABLE');
    }

    // Check driver availability
    const driver = await driverRepository.findById(driverId);
    if (!driver) { throw AppError.notFound(MESSAGES.DRIVER.NOT_FOUND); }
    if (driver.status !== 'available') {
      throw AppError.conflict(MESSAGES.ASSIGNMENT.DRIVER_UNAVAILABLE, 'DRIVER_UNAVAILABLE');
    }

    // Check for existing active assignments
    const existingVehicleAssignment = await assignmentRepository.findActiveByVehicle(vehicleId);
    if (existingVehicleAssignment) {
      throw AppError.conflict(MESSAGES.ASSIGNMENT.ALREADY_ACTIVE, 'VEHICLE_ALREADY_ASSIGNED');
    }

    const existingDriverAssignment = await assignmentRepository.findActiveByDriver(driverId);
    if (existingDriverAssignment) {
      throw AppError.conflict(MESSAGES.ASSIGNMENT.ALREADY_ACTIVE, 'DRIVER_ALREADY_ASSIGNED');
    }

    const assignmentId = await assignmentRepository.create({
      vehicleId, driverId, startDate, endDate, startOdometer, notes, createdBy,
    });

    // Update statuses
    await vehicleRepository.updateStatus(vehicleId, 'assigned', createdBy);
    await driverRepository.updateStatus(driverId, 'assigned', createdBy);

    await createAuditLog({
      userId: createdBy, action: AUDIT_ACTION.ASSIGN, entity: 'vehicle_assignments',
      entityId: assignmentId,
      description: `Vehicle ${vehicle.registration_number} assigned to driver ${driver.first_name} ${driver.last_name}`,
    });

    return this.getAssignmentById(assignmentId);
  }

  async endAssignment(id, { endDate, endOdometer }, updatedBy) {
    const assignment = await assignmentRepository.findById(id);
    if (!assignment) { throw AppError.notFound(MESSAGES.ASSIGNMENT.NOT_FOUND); }
    if (assignment.status !== 'active') {
      throw AppError.badRequest('Assignment is not active', 'NOT_ACTIVE');
    }

    await assignmentRepository.endAssignment(id, { endDate: endDate || new Date().toISOString().slice(0, 10), endOdometer, updatedBy });

    // Revert vehicle and driver to available
    await vehicleRepository.updateStatus(assignment.vehicle_id, 'available', updatedBy);
    await driverRepository.updateStatus(assignment.driver_id, 'available', updatedBy);

    if (endOdometer && endOdometer > 0) {
      await vehicleRepository.updateOdometer(assignment.vehicle_id, endOdometer);
    }

    await createAuditLog({
      userId: updatedBy, action: AUDIT_ACTION.UPDATE, entity: 'vehicle_assignments',
      entityId: id, description: `Assignment ended`,
    });

    return this.getAssignmentById(id);
  }

  async updateAssignment(id, data, updatedBy) {
    const assignment = await assignmentRepository.findById(id);
    if (!assignment) { throw AppError.notFound(MESSAGES.ASSIGNMENT.NOT_FOUND); }
    await assignmentRepository.update(id, { ...data, updatedBy });
    return this.getAssignmentById(id);
  }
}

export default new AssignmentService();
