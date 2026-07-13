/**
 * constants/messages.js
 * Centralized API response messages.
 * Keeps all user-facing strings in one place.
 */

export const MESSAGES = Object.freeze({
  // ── Generic ────────────────────────────────────────────────
  SUCCESS: 'Operation completed successfully',
  CREATED: 'Resource created successfully',
  UPDATED: 'Resource updated successfully',
  DELETED: 'Resource deleted successfully',
  FETCHED: 'Data retrieved successfully',
  NOT_FOUND: 'Resource not found',
  VALIDATION_ERROR: 'Validation failed',
  INTERNAL_ERROR: 'An internal server error occurred',
  UNAUTHORIZED: 'Authentication required',
  FORBIDDEN: 'You do not have permission to perform this action',
  CONFLICT: 'Resource already exists',
  BAD_REQUEST: 'Invalid request',

  // ── Auth ───────────────────────────────────────────────────
  AUTH: {
    LOGIN_SUCCESS: 'Login successful',
    LOGOUT_SUCCESS: 'Logged out successfully',
    INVALID_CREDENTIALS: 'Invalid email or password',
    ACCOUNT_INACTIVE: 'Your account has been suspended. Contact admin.',
    TOKEN_EXPIRED: 'Session expired. Please log in again.',
    TOKEN_INVALID: 'Invalid authentication token',
    TOKEN_MISSING: 'No authentication token provided',
    REFRESH_SUCCESS: 'Token refreshed successfully',
    REFRESH_INVALID: 'Invalid or expired refresh token',
    PASSWORD_CHANGED: 'Password changed successfully',
    PASSWORD_RESET_SENT: 'Password reset link has been sent to your email',
    PASSWORD_RESET_SUCCESS: 'Password reset successfully',
    RESET_TOKEN_INVALID: 'Invalid or expired reset token',
    CURRENT_PASSWORD_WRONG: 'Current password is incorrect',
  },

  // ── Users ──────────────────────────────────────────────────
  USER: {
    CREATED: 'User created successfully',
    UPDATED: 'User updated successfully',
    DELETED: 'User deleted successfully',
    FETCHED: 'User retrieved successfully',
    LIST: 'Users retrieved successfully',
    NOT_FOUND: 'User not found',
    EMAIL_EXISTS: 'A user with this email already exists',
    PHONE_EXISTS: 'A user with this phone already exists',
  },

  // ── Roles ──────────────────────────────────────────────────
  ROLE: {
    CREATED: 'Role created successfully',
    UPDATED: 'Role updated successfully',
    DELETED: 'Role deleted successfully',
    FETCHED: 'Role retrieved successfully',
    LIST: 'Roles retrieved successfully',
    NOT_FOUND: 'Role not found',
    NAME_EXISTS: 'A role with this name already exists',
    PERMISSIONS_UPDATED: 'Role permissions updated successfully',
    CANNOT_DELETE_SYSTEM: 'System roles cannot be deleted',
    ASSIGNED: 'Role assigned to user successfully',
    UNASSIGNED: 'Role removed from user successfully',
  },

  // ── Vehicles ───────────────────────────────────────────────
  VEHICLE: {
    CREATED: 'Vehicle registered successfully',
    UPDATED: 'Vehicle updated successfully',
    DELETED: 'Vehicle deleted successfully',
    FETCHED: 'Vehicle retrieved successfully',
    LIST: 'Vehicles retrieved successfully',
    NOT_FOUND: 'Vehicle not found',
    REG_EXISTS: 'A vehicle with this registration number already exists',
    DOCUMENT_UPLOADED: 'Vehicle document uploaded successfully',
    DOCUMENTS_FETCHED: 'Vehicle documents retrieved successfully',
    CANNOT_DELETE_ACTIVE: 'Cannot delete a vehicle that is currently assigned or in trip',
  },

  // ── Drivers ────────────────────────────────────────────────
  DRIVER: {
    CREATED: 'Driver registered successfully',
    UPDATED: 'Driver updated successfully',
    DELETED: 'Driver deleted successfully',
    FETCHED: 'Driver retrieved successfully',
    LIST: 'Drivers retrieved successfully',
    NOT_FOUND: 'Driver not found',
    LICENSE_EXISTS: 'A driver with this license number already exists',
    DOCUMENT_UPLOADED: 'Driver document uploaded successfully',
    CANNOT_DELETE_ACTIVE: 'Cannot delete a driver currently on an active assignment',
  },

  // ── Assignments ────────────────────────────────────────────
  ASSIGNMENT: {
    CREATED: 'Vehicle assigned to driver successfully',
    UPDATED: 'Assignment updated successfully',
    ENDED: 'Assignment ended successfully',
    FETCHED: 'Assignment retrieved successfully',
    LIST: 'Assignments retrieved successfully',
    NOT_FOUND: 'Assignment not found',
    VEHICLE_UNAVAILABLE: 'Vehicle is not available for assignment',
    DRIVER_UNAVAILABLE: 'Driver is not available for assignment',
    ALREADY_ACTIVE: 'An active assignment already exists for this vehicle or driver',
  },

  // ── Trips ──────────────────────────────────────────────────
  TRIP: {
    DISPATCHED: 'Trip dispatched successfully',
    UPDATED: 'Trip updated successfully',
    COMPLETED: 'Trip completed successfully',
    CANCELLED: 'Trip cancelled successfully',
    FETCHED: 'Trip retrieved successfully',
    LIST: 'Trips retrieved successfully',
    NOT_FOUND: 'Trip not found',
    INVALID_STATUS: 'Invalid trip status transition',
    VEHICLE_NOT_AVAILABLE: 'Vehicle is not available for dispatch',
    DRIVER_NOT_AVAILABLE: 'Driver is not available for dispatch',
  },

  // ── Fuel ───────────────────────────────────────────────────
  FUEL: {
    CREATED: 'Fuel log created successfully',
    UPDATED: 'Fuel log updated successfully',
    DELETED: 'Fuel log deleted successfully',
    FETCHED: 'Fuel log retrieved successfully',
    LIST: 'Fuel logs retrieved successfully',
    NOT_FOUND: 'Fuel log not found',
  },

  // ── Expenses ───────────────────────────────────────────────
  EXPENSE: {
    CREATED: 'Expense submitted successfully',
    UPDATED: 'Expense updated successfully',
    DELETED: 'Expense deleted successfully',
    APPROVED: 'Expense approved successfully',
    REJECTED: 'Expense rejected successfully',
    FETCHED: 'Expense retrieved successfully',
    LIST: 'Expenses retrieved successfully',
    NOT_FOUND: 'Expense not found',
    CANNOT_MODIFY: 'Cannot modify an approved or rejected expense',
  },

  // ── Maintenance ────────────────────────────────────────────
  MAINTENANCE: {
    CREATED: 'Maintenance record created successfully',
    UPDATED: 'Maintenance record updated successfully',
    DELETED: 'Maintenance record deleted successfully',
    FETCHED: 'Maintenance record retrieved successfully',
    LIST: 'Maintenance records retrieved successfully',
    NOT_FOUND: 'Maintenance record not found',
    SCHEDULED: 'Maintenance scheduled successfully',
  },

  // ── Dashboard ──────────────────────────────────────────────
  DASHBOARD: {
    STATS_FETCHED: 'Dashboard statistics retrieved successfully',
  },

  // ── Reports ────────────────────────────────────────────────
  REPORT: {
    GENERATED: 'Report generated successfully',
    NOT_FOUND: 'No data found for the selected criteria',
  },

  // ── Settings ───────────────────────────────────────────────
  SETTINGS: {
    FETCHED: 'Settings retrieved successfully',
    UPDATED: 'Settings updated successfully',
  },

  // ── Notifications ──────────────────────────────────────────
  NOTIFICATION: {
    FETCHED: 'Notifications retrieved successfully',
    MARKED_READ: 'Notification marked as read',
    ALL_READ: 'All notifications marked as read',
    DELETED: 'Notification deleted successfully',
    SENT: 'Notification sent successfully',
  },

  // ── Audit ──────────────────────────────────────────────────
  AUDIT: {
    LIST: 'Audit logs retrieved successfully',
  },

  // ── Login History ──────────────────────────────────────────
  LOGIN_HISTORY: {
    LIST: 'Login history retrieved successfully',
  },
});

export default MESSAGES;
