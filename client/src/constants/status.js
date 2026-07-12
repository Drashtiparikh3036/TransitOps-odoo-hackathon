export const VEHICLE_STATUS = {
  ACTIVE: 'active',
  IDLE: 'idle',
  IN_TRIP: 'in_trip',
  MAINTENANCE: 'maintenance',
  INACTIVE: 'inactive',
  RETIRED: 'retired',
};

export const DRIVER_STATUS = {
  AVAILABLE: 'available',
  ON_TRIP: 'on_trip',
  OFF_DUTY: 'off_duty',
  ON_LEAVE: 'on_leave',
  SUSPENDED: 'suspended',
};

export const TRIP_STATUS = {
  SCHEDULED: 'scheduled',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  DELAYED: 'delayed',
};

export const MAINTENANCE_STATUS = {
  SCHEDULED: 'scheduled',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  OVERDUE: 'overdue',
};

export const MAINTENANCE_TYPE = {
  OIL_CHANGE: 'oil_change',
  TYRE_ROTATION: 'tyre_rotation',
  BRAKE_SERVICE: 'brake_service',
  BATTERY: 'battery',
  INSURANCE: 'insurance',
  FITNESS: 'fitness',
  GENERAL: 'general',
  REPAIR: 'repair',
};

export const EXPENSE_CATEGORIES = [
  { value: 'fuel', label: 'Fuel' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'insurance', label: 'Insurance' },
  { value: 'toll', label: 'Toll' },
  { value: 'parking', label: 'Parking' },
  { value: 'driver_salary', label: 'Driver Salary' },
  { value: 'spare_parts', label: 'Spare Parts' },
  { value: 'miscellaneous', label: 'Miscellaneous' },
];

export const FUEL_TYPES = [
  { value: 'petrol', label: 'Petrol' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'cng', label: 'CNG' },
  { value: 'electric', label: 'Electric' },
  { value: 'hybrid', label: 'Hybrid' },
];

export const VEHICLE_TYPES = [
  { value: 'sedan', label: 'Sedan' },
  { value: 'suv', label: 'SUV' },
  { value: 'truck', label: 'Truck' },
  { value: 'van', label: 'Van' },
  { value: 'bus', label: 'Bus' },
  { value: 'motorcycle', label: 'Motorcycle' },
  { value: 'pickup', label: 'Pickup' },
];

export const STATUS_COLORS = {
  // Vehicle
  active: 'green',
  idle: 'yellow',
  in_trip: 'blue',
  maintenance: 'orange',
  inactive: 'gray',
  retired: 'red',
  // Driver
  available: 'green',
  on_trip: 'blue',
  off_duty: 'gray',
  on_leave: 'yellow',
  suspended: 'red',
  // Trip
  scheduled: 'blue',
  in_progress: 'indigo',
  completed: 'green',
  cancelled: 'red',
  delayed: 'orange',
  // Maintenance
  overdue: 'red',
};
