/**
 * services/fuel/FuelService.js
 */

import fuelRepository from '../../repositories/fuel/FuelRepository.js';
import vehicleRepository from '../../repositories/vehicle/VehicleRepository.js';
import { AppError } from '../../utils/AppError.js';
import { MESSAGES } from '../../constants/messages.js';
import { createAuditLog } from '../../middleware/auditLog.js';
import { AUDIT_ACTION } from '../../constants/status.js';

export class FuelService {
  async listFuelLogs({ page = 1, limit = 20, vehicleId, driverId, tripId, startDate, endDate }) {
    return fuelRepository.findAll({ page, limit, vehicleId, driverId, tripId, startDate, endDate });
  }

  async getFuelLogById(id) {
    const log = await fuelRepository.findById(id);
    if (!log) { throw AppError.notFound(MESSAGES.FUEL.NOT_FOUND); }
    return log;
  }

  async createFuelLog(data, createdBy) {
    const vehicle = await vehicleRepository.findById(data.vehicleId);
    if (!vehicle) { throw AppError.notFound(MESSAGES.VEHICLE.NOT_FOUND); }

    // Calculate total if not provided
    const totalAmount = data.totalAmount
      ? parseFloat(data.totalAmount)
      : parseFloat(data.quantityLiters) * parseFloat(data.pricePerLiter);

    const id = await fuelRepository.create({ ...data, totalAmount, createdBy });

    // Auto-calculate mileage if we have odometer reading
    if (data.odometerKm) {
      const lastOdometer = await fuelRepository.getLastOdometerForVehicle(data.vehicleId, id);
      if (lastOdometer) {
        const distance = parseFloat(data.odometerKm) - parseFloat(lastOdometer);
        if (distance > 0 && data.quantityLiters > 0) {
          const mileageKmpl = (distance / parseFloat(data.quantityLiters)).toFixed(2);
          await fuelRepository.update(id, { mileageKmpl, updatedBy: createdBy });
        }
      }

      // Update vehicle odometer
      await vehicleRepository.updateOdometer(data.vehicleId, data.odometerKm);
    }

    await createAuditLog({
      userId: createdBy, action: AUDIT_ACTION.CREATE, entity: 'fuel_logs',
      entityId: id, description: `Fuel log created for vehicle ID ${data.vehicleId}`,
    });

    return this.getFuelLogById(id);
  }

  async updateFuelLog(id, data, updatedBy) {
    const log = await fuelRepository.findById(id);
    if (!log) { throw AppError.notFound(MESSAGES.FUEL.NOT_FOUND); }

    await fuelRepository.update(id, { ...data, updatedBy });
    return this.getFuelLogById(id);
  }

  async deleteFuelLog(id, deletedBy) {
    const log = await fuelRepository.findById(id);
    if (!log) { throw AppError.notFound(MESSAGES.FUEL.NOT_FOUND); }
    await fuelRepository.softDelete(id, deletedBy);
  }

  async getVehicleFuelSummary(vehicleId) {
    const vehicle = await vehicleRepository.findById(vehicleId);
    if (!vehicle) { throw AppError.notFound(MESSAGES.VEHICLE.NOT_FOUND); }
    return fuelRepository.getVehicleFuelSummary(vehicleId);
  }

  async uploadReceipt(id, file, userId) {
    const log = await fuelRepository.findById(id);
    if (!log) { throw AppError.notFound(MESSAGES.FUEL.NOT_FOUND); }
    const receiptPath = file.path.replace(/\\/g, '/');
    await fuelRepository.update(id, { receiptFile: receiptPath, updatedBy: userId });
    return this.getFuelLogById(id);
  }
}

export default new FuelService();
