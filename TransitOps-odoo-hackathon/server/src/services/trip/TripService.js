/**
 * services/trip/TripService.js
 */

import tripRepository from '../../repositories/trip/TripRepository.js';
import vehicleRepository from '../../repositories/vehicle/VehicleRepository.js';
import driverRepository from '../../repositories/driver/DriverRepository.js';
import { AppError } from '../../utils/AppError.js';
import { MESSAGES } from '../../constants/messages.js';
import { createAuditLog } from '../../middleware/auditLog.js';
import { AUDIT_ACTION, TRIP_STATUS } from '../../constants/status.js';

export class TripService {
  async listTrips({ page = 1, limit = 20, status, vehicleId, driverId, startDate, endDate }) {
    return tripRepository.findAll({ page, limit, status, vehicleId, driverId, startDate, endDate });
  }

  async getTripById(id) {
    const trip = await tripRepository.findById(id);
    if (!trip) { throw AppError.notFound(MESSAGES.TRIP.NOT_FOUND); }
    const summary = await tripRepository.getTripSummary(id);
    return { ...trip, ...summary };
  }

  async dispatchTrip({ vehicleId, driverId, origin, destination, purpose, scheduledStart, scheduledEnd,
    startOdometer, passengerCount, cargoWeightKg, routeNotes, assignmentId }, dispatchedBy) {
    // Validate vehicle
    const vehicle = await vehicleRepository.findById(vehicleId);
    if (!vehicle) { throw AppError.notFound(MESSAGES.VEHICLE.NOT_FOUND); }
    if (!['available', 'assigned'].includes(vehicle.status)) {
      throw AppError.conflict(MESSAGES.TRIP.VEHICLE_NOT_AVAILABLE, 'VEHICLE_UNAVAILABLE');
    }

    // Validate driver
    const driver = await driverRepository.findById(driverId);
    if (!driver) { throw AppError.notFound(MESSAGES.DRIVER.NOT_FOUND); }
    if (!['available', 'assigned'].includes(driver.status)) {
      throw AppError.conflict(MESSAGES.TRIP.DRIVER_NOT_AVAILABLE, 'DRIVER_UNAVAILABLE');
    }

    const tripNumber = await tripRepository.generateTripNumber();

    const tripId = await tripRepository.create({
      tripNumber, vehicleId, driverId, assignmentId,
      origin, destination, purpose, scheduledStart, scheduledEnd,
      startOdometer, passengerCount, cargoWeightKg, routeNotes,
      dispatchedBy, createdBy: dispatchedBy,
    });

    // Mark vehicle + driver as in_trip
    await vehicleRepository.updateStatus(vehicleId, 'in_trip', dispatchedBy);
    await driverRepository.updateStatus(driverId, 'on_trip', dispatchedBy);

    await createAuditLog({
      userId: dispatchedBy, action: AUDIT_ACTION.DISPATCH, entity: 'trips',
      entityId: tripId,
      description: `Trip ${tripNumber} dispatched: ${origin} → ${destination}`,
    });

    return this.getTripById(tripId);
  }

  async startTrip(id, { actualStart, startOdometer }, userId) {
    const trip = await tripRepository.findById(id);
    if (!trip) { throw AppError.notFound(MESSAGES.TRIP.NOT_FOUND); }
    if (trip.status !== TRIP_STATUS.DISPATCHED) {
      throw AppError.badRequest(MESSAGES.TRIP.INVALID_STATUS, 'INVALID_STATUS_TRANSITION');
    }

    await tripRepository.updateStatus(id, TRIP_STATUS.IN_PROGRESS, userId, {
      actualStart: actualStart || new Date().toISOString().replace('T', ' ').slice(0, 19),
    });

    return this.getTripById(id);
  }

  async completeTrip(id, { actualEnd, endOdometer, notes }, userId) {
    const trip = await tripRepository.findById(id);
    if (!trip) { throw AppError.notFound(MESSAGES.TRIP.NOT_FOUND); }
    if (![TRIP_STATUS.DISPATCHED, TRIP_STATUS.IN_PROGRESS].includes(trip.status)) {
      throw AppError.badRequest(MESSAGES.TRIP.INVALID_STATUS, 'INVALID_STATUS_TRANSITION');
    }

    // Calculate distance
    let distanceKm = null;
    if (endOdometer && trip.start_odometer) {
      distanceKm = parseFloat(endOdometer) - parseFloat(trip.start_odometer);
      if (distanceKm < 0) { distanceKm = null; }
    }

    await tripRepository.updateStatus(id, TRIP_STATUS.COMPLETED, userId, {
      actualEnd: actualEnd || new Date().toISOString().replace('T', ' ').slice(0, 19),
      endOdometer, distanceKm, completedBy: userId,
    });

    // Update odometer on vehicle
    if (endOdometer) {
      await vehicleRepository.updateOdometer(trip.vehicle_id, endOdometer);
    }

    // Return vehicle + driver to available
    await vehicleRepository.updateStatus(trip.vehicle_id, 'available', userId);
    await driverRepository.updateStatus(trip.driver_id, 'available', userId);

    await createAuditLog({
      userId, action: AUDIT_ACTION.UPDATE, entity: 'trips',
      entityId: id, description: `Trip ${trip.trip_number} completed. Distance: ${distanceKm || '?'} km`,
    });

    return this.getTripById(id);
  }

  async cancelTrip(id, { cancellationReason }, userId) {
    const trip = await tripRepository.findById(id);
    if (!trip) { throw AppError.notFound(MESSAGES.TRIP.NOT_FOUND); }
    if ([TRIP_STATUS.COMPLETED, TRIP_STATUS.CANCELLED].includes(trip.status)) {
      throw AppError.badRequest(MESSAGES.TRIP.INVALID_STATUS, 'CANNOT_CANCEL');
    }

    await tripRepository.updateStatus(id, TRIP_STATUS.CANCELLED, userId, { cancellationReason });

    // Return vehicle + driver to available
    await vehicleRepository.updateStatus(trip.vehicle_id, 'available', userId);
    await driverRepository.updateStatus(trip.driver_id, 'available', userId);

    return this.getTripById(id);
  }

  async getTripHistory({ page, limit, vehicleId, driverId, startDate, endDate }) {
    return tripRepository.findAll({
      page, limit, vehicleId, driverId, startDate, endDate,
      status: TRIP_STATUS.COMPLETED,
    });
  }
}

export default new TripService();
