/**
 * validators/vehicle/VehicleValidation.js
 */

import { body, query, param } from 'express-validator';
import { VEHICLE_STATUS, VEHICLE_TYPE, FUEL_TYPE } from '../../constants/status.js';

const vehicleTypes = Object.values(VEHICLE_TYPE);
const fuelTypes = Object.values(FUEL_TYPE);
const vehicleStatuses = Object.values(VEHICLE_STATUS);

export const createVehicleValidation = [
  body('registrationNumber').trim().notEmpty().withMessage('Registration number is required')
    .isLength({ min: 4, max: 20 }).withMessage('Registration number must be 4-20 characters')
    .matches(/^[A-Z0-9\-]+$/).withMessage('Registration number must contain only uppercase letters, numbers, and hyphens'),
  body('make').trim().notEmpty().withMessage('Vehicle make/brand is required').isLength({ max: 100 }),
  body('model').trim().notEmpty().withMessage('Vehicle model is required').isLength({ max: 100 }),
  body('year').notEmpty().withMessage('Year is required')
    .isInt({ min: 1950, max: new Date().getFullYear() + 1 }).withMessage('Invalid vehicle year'),
  body('vehicleType').notEmpty().withMessage('Vehicle type is required')
    .isIn(vehicleTypes).withMessage(`Vehicle type must be one of: ${vehicleTypes.join(', ')}`),
  body('fuelType').notEmpty().withMessage('Fuel type is required')
    .isIn(fuelTypes).withMessage(`Fuel type must be one of: ${fuelTypes.join(', ')}`),
  body('color').optional().trim().isLength({ max: 50 }),
  body('engineNumber').optional().trim().isLength({ max: 100 }),
  body('chassisNumber').optional().trim().isLength({ max: 100 }),
  body('odometer').optional().isFloat({ min: 0 }).withMessage('Odometer must be a positive number'),
  body('seatingCapacity').optional().isInt({ min: 1, max: 100 }),
  body('insuranceExpiry').optional().isDate({ format: 'YYYY-MM-DD' }),
  body('fitnessExpiry').optional().isDate({ format: 'YYYY-MM-DD' }),
  body('pucExpiry').optional().isDate({ format: 'YYYY-MM-DD' }),
  body('rcExpiry').optional().isDate({ format: 'YYYY-MM-DD' }),
  body('purchaseDate').optional().isDate({ format: 'YYYY-MM-DD' }),
  body('purchasePrice').optional().isFloat({ min: 0 }),
];

export const updateVehicleValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid vehicle ID'),
  body('make').optional().trim().notEmpty().isLength({ max: 100 }),
  body('model').optional().trim().notEmpty().isLength({ max: 100 }),
  body('color').optional().trim().isLength({ max: 50 }),
  body('odometer').optional().isFloat({ min: 0 }),
  body('status').optional().isIn(vehicleStatuses),
  body('insuranceExpiry').optional().isDate({ format: 'YYYY-MM-DD' }),
  body('fitnessExpiry').optional().isDate({ format: 'YYYY-MM-DD' }),
  body('pucExpiry').optional().isDate({ format: 'YYYY-MM-DD' }),
];

export const listVehiclesValidation = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(vehicleStatuses),
  query('vehicleType').optional().isIn(vehicleTypes),
  query('fuelType').optional().isIn(fuelTypes),
  query('search').optional().trim().isLength({ max: 100 }),
];

export default { createVehicleValidation, updateVehicleValidation, listVehiclesValidation };
