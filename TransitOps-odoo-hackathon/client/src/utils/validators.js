import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your new password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  phone: z.string().optional().nullable(),
  department: z.string().optional().nullable(),
});

export const vehicleSchema = z.object({
  registrationNumber: z.string().min(1, 'Registration number is required'),
  make: z.string().min(1, 'Make is required'),
  model: z.string().min(1, 'Model is required'),
  year: z.coerce.number().int().min(1900).max(new Date().getFullYear() + 1, 'Invalid year'),
  type: z.string().min(1, 'Vehicle type is required'),
  fuelType: z.string().min(1, 'Fuel type is required'),
  capacity: z.coerce.number().int().min(1, 'Capacity must be at least 1'),
  status: z.string().optional(),
  mileage: z.coerce.number().min(0, 'Mileage must be positive'),
});

export const driverSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email'),
  phone: z.string().min(1, 'Phone is required').regex(/^\+?[0-9\s-]{10,15}$/, 'Invalid phone number format'),
  licenseNumber: z.string().min(1, 'License number is required'),
  licenseExpiryDate: z.string().min(1, 'Expiry date is required').refine(val => new Date(val) > new Date(), 'License has already expired'),
  status: z.enum(['active', 'suspended', 'inactive']),
});

export const tripSchema = z.object({
  vehicleId: z.coerce.number().int().min(1, 'Vehicle is required'),
  driverId: z.coerce.number().int().min(1, 'Driver is required'),
  routeName: z.string().min(1, 'Route name is required'),
  scheduledStart: z.string().min(1, 'Start time is required'),
  scheduledEnd: z.string().min(1, 'End time is required'),
  startOdometer: z.coerce.number().min(0, 'Start odometer must be positive'),
}).refine(data => new Date(data.scheduledEnd) > new Date(data.scheduledStart), {
  message: 'End time must be after start time',
  path: ['scheduledEnd'],
});

export const fuelSchema = z.object({
  vehicleId: z.coerce.number().int().min(1, 'Vehicle is required'),
  driverId: z.coerce.number().int().min(1, 'Driver is required'),
  refuelDate: z.string().min(1, 'Date is required'),
  quantity: z.coerce.number().positive('Quantity must be greater than 0'),
  odometer: z.coerce.number().positive('Odometer must be greater than 0'),
  cost: z.coerce.number().positive('Cost must be greater than 0'),
  isFullTank: z.boolean().optional().default(false),
});

export const expenseSchema = z.object({
  vehicleId: z.coerce.number().int().optional().nullable(),
  driverId: z.coerce.number().int().optional().nullable(),
  tripId: z.coerce.number().int().optional().nullable(),
  category: z.enum(['fuel', 'maintenance', 'toll', 'food', 'lodging', 'fine', 'other']),
  amount: z.coerce.number().positive('Amount must be positive'),
  currency: z.string().min(3).max(3).default('USD'),
  expenseDate: z.string().min(1, 'Date is required'),
  description: z.string().optional().nullable(),
});

export const maintenanceSchema = z.object({
  vehicleId: z.coerce.number().int().min(1, 'Vehicle is required'),
  scheduledDate: z.string().min(1, 'Scheduled date is required'),
  type: z.enum(['routine', 'repair', 'inspection', 'breakdown', 'other']),
  cost: z.coerce.number().nonnegative('Cost must be positive'),
  description: z.string().min(5, 'Provide a clear description of work (min 5 chars)'),
  nextServiceDate: z.string().optional().nullable(),
});
