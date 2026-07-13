/**
 * routes/trip/trip.routes.js
 * Prefix: /api/v1/trips
 */

import { Router } from 'express';
import tripController from '../../controllers/trip/TripController.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  listTripsValidation,
  dispatchTripValidation,
  startTripValidation,
  completeTripValidation,
  cancelTripValidation,
} from '../../validators/trip/TripValidation.js';

const router = Router();
router.use(authenticate);

/**
 * @route   GET /api/v1/trips
 * @access  Private — Trip.List
 */
router.get(
  '/',
  authorize(PERMISSIONS.TRIP_LIST),
  listTripsValidation,
  validate,
  tripController.listTrips.bind(tripController),
);

/**
 * @route   POST /api/v1/trips
 * @desc    Dispatch a new trip
 * @access  Private — Trip.Dispatch
 */
router.post(
  '/',
  authorize(PERMISSIONS.TRIP_DISPATCH),
  dispatchTripValidation,
  validate,
  tripController.dispatchTrip.bind(tripController),
);

/**
 * @route   GET /api/v1/trips/history
 * @access  Private — Trip.History
 */
router.get(
  '/history',
  authorize(PERMISSIONS.TRIP_HISTORY),
  listTripsValidation,
  validate,
  tripController.getTripHistory.bind(tripController),
);

/**
 * @route   GET /api/v1/trips/:id
 * @access  Private — Trip.Read
 */
router.get(
  '/:id',
  authorize(PERMISSIONS.TRIP_READ),
  tripController.getTrip.bind(tripController),
);

/**
 * @route   PATCH /api/v1/trips/:id/start
 * @access  Private — Trip.Update
 */
router.patch(
  '/:id/start',
  authorize(PERMISSIONS.TRIP_UPDATE),
  startTripValidation,
  validate,
  tripController.startTrip.bind(tripController),
);

/**
 * @route   PATCH /api/v1/trips/:id/complete
 * @access  Private — Trip.Complete
 */
router.patch(
  '/:id/complete',
  authorize(PERMISSIONS.TRIP_COMPLETE),
  completeTripValidation,
  validate,
  tripController.completeTrip.bind(tripController),
);

/**
 * @route   PATCH /api/v1/trips/:id/cancel
 * @access  Private — Trip.Cancel
 */
router.patch(
  '/:id/cancel',
  authorize(PERMISSIONS.TRIP_CANCEL),
  cancelTripValidation,
  validate,
  tripController.cancelTrip.bind(tripController),
);

export default router;
