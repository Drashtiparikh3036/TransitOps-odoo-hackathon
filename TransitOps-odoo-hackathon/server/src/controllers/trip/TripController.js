/**
 * controllers/trip/TripController.js
 */

import tripService from '../../services/trip/TripService.js';
import { sendSuccess, sendCreated, sendPaginated } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import { MESSAGES } from '../../constants/messages.js';

export class TripController {
  async listTrips(req, res, next) {
    try {
      const { page, limit } = parsePagination(req.query);
      const { status, vehicleId, driverId, startDate, endDate } = req.query;
      const result = await tripService.listTrips({ page, limit, status, vehicleId, driverId, startDate, endDate });
      return sendPaginated(res, result.trips, { page, limit, total: result.total }, MESSAGES.TRIP.LIST);
    } catch (err) { return next(err); }
  }

  async getTrip(req, res, next) {
    try {
      const trip = await tripService.getTripById(req.params.id);
      return sendSuccess(res, { message: MESSAGES.TRIP.FETCHED, data: trip });
    } catch (err) { return next(err); }
  }

  async dispatchTrip(req, res, next) {
    try {
      const trip = await tripService.dispatchTrip({
        vehicleId: req.body.vehicleId, driverId: req.body.driverId,
        origin: req.body.origin, destination: req.body.destination,
        purpose: req.body.purpose, scheduledStart: req.body.scheduledStart,
        scheduledEnd: req.body.scheduledEnd, startOdometer: req.body.startOdometer,
        passengerCount: req.body.passengerCount, cargoWeightKg: req.body.cargoWeightKg,
        routeNotes: req.body.routeNotes, assignmentId: req.body.assignmentId,
      }, req.user.id);
      return sendCreated(res, { message: MESSAGES.TRIP.DISPATCHED, data: trip });
    } catch (err) { return next(err); }
  }

  async startTrip(req, res, next) {
    try {
      const trip = await tripService.startTrip(req.params.id, req.body, req.user.id);
      return sendSuccess(res, { message: 'Trip started', data: trip });
    } catch (err) { return next(err); }
  }

  async completeTrip(req, res, next) {
    try {
      const trip = await tripService.completeTrip(req.params.id, req.body, req.user.id);
      return sendSuccess(res, { message: MESSAGES.TRIP.COMPLETED, data: trip });
    } catch (err) { return next(err); }
  }

  async cancelTrip(req, res, next) {
    try {
      const trip = await tripService.cancelTrip(req.params.id, req.body, req.user.id);
      return sendSuccess(res, { message: MESSAGES.TRIP.CANCELLED, data: trip });
    } catch (err) { return next(err); }
  }

  async getTripHistory(req, res, next) {
    try {
      const { page, limit } = parsePagination(req.query);
      const { vehicleId, driverId, startDate, endDate } = req.query;
      const result = await tripService.getTripHistory({ page, limit, vehicleId, driverId, startDate, endDate });
      return sendPaginated(res, result.trips, { page, limit, total: result.total }, MESSAGES.TRIP.LIST);
    } catch (err) { return next(err); }
  }
}

export default new TripController();
