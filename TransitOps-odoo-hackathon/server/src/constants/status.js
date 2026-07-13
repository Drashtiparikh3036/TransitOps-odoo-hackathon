/**
 * constants/status.js
 * System-wide status enums and constants.
 */

export const USER_STATUS = Object.freeze({
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
});

export const VEHICLE_STATUS = Object.freeze({
  AVAILABLE: 'available',
  ASSIGNED: 'assigned',
  IN_TRIP: 'in_trip',
  MAINTENANCE: 'maintenance',
  BREAKDOWN: 'breakdown',
  RETIRED: 'retired',
  INACTIVE: 'inactive',
});

export const DRIVER_STATUS = Object.freeze({
  AVAILABLE: 'available',
  ASSIGNED: 'assigned',
  ON_TRIP: 'on_trip',
  ON_LEAVE: 'on_leave',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
});

export const TRIP_STATUS = Object.freeze({
  SCHEDULED: 'scheduled',
  DISPATCHED: 'dispatched',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  DELAYED: 'delayed',
});

export const ASSIGNMENT_STATUS = Object.freeze({
  ACTIVE: 'active',
  ENDED: 'ended',
  CANCELLED: 'cancelled',
});

export const EXPENSE_STATUS = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  REIMBURSED: 'reimbursed',
});

export const MAINTENANCE_STATUS = Object.freeze({
  SCHEDULED: 'scheduled',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  OVERDUE: 'overdue',
});

export const MAINTENANCE_TYPE = Object.freeze({
  PREVENTIVE: 'preventive',
  CORRECTIVE: 'corrective',
  EMERGENCY: 'emergency',
  INSPECTION: 'inspection',
  OIL_CHANGE: 'oil_change',
  TIRE_ROTATION: 'tire_rotation',
  BRAKE_SERVICE: 'brake_service',
  OTHER: 'other',
});

export const NOTIFICATION_TYPE = Object.freeze({
  INFO: 'info',
  WARNING: 'warning',
  ALERT: 'alert',
  SUCCESS: 'success',
});

export const NOTIFICATION_STATUS = Object.freeze({
  UNREAD: 'unread',
  READ: 'read',
});

export const FUEL_TYPE = Object.freeze({
  PETROL: 'petrol',
  DIESEL: 'diesel',
  CNG: 'cng',
  ELECTRIC: 'electric',
  LPG: 'lpg',
  HYBRID: 'hybrid',
});

export const DOCUMENT_TYPE = Object.freeze({
  RC: 'rc',
  INSURANCE: 'insurance',
  PUC: 'puc',
  FITNESS: 'fitness',
  PERMIT: 'permit',
  OTHER: 'other',
});

export const VEHICLE_TYPE = Object.freeze({
  CAR: 'car',
  TRUCK: 'truck',
  BUS: 'bus',
  VAN: 'van',
  MOTORCYCLE: 'motorcycle',
  TEMPO: 'tempo',
  TRAILER: 'trailer',
  OTHER: 'other',
});

export const EXPENSE_CATEGORY = Object.freeze({
  FUEL: 'fuel',
  TOLL: 'toll',
  PARKING: 'parking',
  REPAIR: 'repair',
  FOOD: 'food',
  ACCOMMODATION: 'accommodation',
  MISC: 'miscellaneous',
});

export const AUDIT_ACTION = Object.freeze({
  CREATE: 'CREATE',
  READ: 'READ',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  EXPORT: 'EXPORT',
  APPROVE: 'APPROVE',
  REJECT: 'REJECT',
  ASSIGN: 'ASSIGN',
  DISPATCH: 'DISPATCH',
});

export const GENDER = Object.freeze({
  MALE: 'male',
  FEMALE: 'female',
  OTHER: 'other',
});

export const REPORT_TYPE = Object.freeze({
  VEHICLE_UTILIZATION: 'vehicle_utilization',
  FUEL_CONSUMPTION: 'fuel_consumption',
  DRIVER_PERFORMANCE: 'driver_performance',
  TRIP_SUMMARY: 'trip_summary',
  EXPENSE_SUMMARY: 'expense_summary',
  MAINTENANCE_SUMMARY: 'maintenance_summary',
});

export default {
  USER_STATUS,
  VEHICLE_STATUS,
  DRIVER_STATUS,
  TRIP_STATUS,
  ASSIGNMENT_STATUS,
  EXPENSE_STATUS,
  MAINTENANCE_STATUS,
  MAINTENANCE_TYPE,
  NOTIFICATION_TYPE,
  NOTIFICATION_STATUS,
  FUEL_TYPE,
  DOCUMENT_TYPE,
  VEHICLE_TYPE,
  EXPENSE_CATEGORY,
  AUDIT_ACTION,
  GENDER,
  REPORT_TYPE,
};
