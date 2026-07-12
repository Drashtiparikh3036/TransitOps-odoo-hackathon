import { PERMISSIONS } from './permissions.js';

export const MENU_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'LayoutDashboard',
    path: '/dashboard',
    permission: null,
  },
  {
    id: 'vehicles',
    label: 'Vehicles',
    icon: 'Truck',
    path: '/vehicles',
    permission: PERMISSIONS.VEHICLE_VIEW,
    children: [
      { id: 'vehicle-list', label: 'All Vehicles', path: '/vehicles', icon: 'List' },
      { id: 'vehicle-add', label: 'Add Vehicle', path: '/vehicles/add', icon: 'Plus' },
    ],
  },
  {
    id: 'drivers',
    label: 'Drivers',
    icon: 'Users',
    path: '/drivers',
    permission: PERMISSIONS.DRIVER_VIEW,
    children: [
      { id: 'driver-list', label: 'All Drivers', path: '/drivers', icon: 'List' },
      { id: 'driver-add', label: 'Add Driver', path: '/drivers/add', icon: 'UserPlus' },
    ],
  },
  {
    id: 'trips',
    label: 'Trips',
    icon: 'MapPin',
    path: '/trips',
    permission: PERMISSIONS.TRIP_VIEW,
    children: [
      { id: 'trip-list', label: 'All Trips', path: '/trips', icon: 'List' },
      { id: 'trip-dispatch', label: 'Dispatch Trip', path: '/trips/dispatch', icon: 'Navigation' },
    ],
  },
  {
    id: 'fuel',
    label: 'Fuel',
    icon: 'Fuel',
    path: '/fuel',
    permission: PERMISSIONS.FUEL_VIEW,
    children: [
      { id: 'fuel-list', label: 'Fuel Entries', path: '/fuel', icon: 'List' },
      { id: 'fuel-add', label: 'Add Entry', path: '/fuel/add', icon: 'Plus' },
      { id: 'fuel-report', label: 'Fuel Report', path: '/fuel/report', icon: 'FileText' },
    ],
  },
  {
    id: 'expenses',
    label: 'Expenses',
    icon: 'Receipt',
    path: '/expenses',
    permission: PERMISSIONS.EXPENSE_VIEW,
    children: [
      { id: 'expense-list', label: 'All Expenses', path: '/expenses', icon: 'List' },
      { id: 'expense-add', label: 'Add Expense', path: '/expenses/add', icon: 'Plus' },
    ],
  },
  {
    id: 'maintenance',
    label: 'Maintenance',
    icon: 'Wrench',
    path: '/maintenance',
    permission: PERMISSIONS.MAINTENANCE_VIEW,
    children: [
      { id: 'maintenance-list', label: 'All Services', path: '/maintenance', icon: 'List' },
      { id: 'maintenance-add', label: 'Schedule Service', path: '/maintenance/add', icon: 'CalendarPlus' },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: 'BarChart3',
    path: '/reports',
    permission: PERMISSIONS.REPORT_VIEW,
    children: [
      { id: 'report-fuel', label: 'Fuel Report', path: '/reports/fuel', icon: 'Fuel' },
      { id: 'report-trip', label: 'Trip Report', path: '/reports/trips', icon: 'MapPin' },
      { id: 'report-expense', label: 'Expense Report', path: '/reports/expenses', icon: 'Receipt' },
      { id: 'report-maintenance', label: 'Maintenance Report', path: '/reports/maintenance', icon: 'Wrench' },
      { id: 'report-vehicle', label: 'Vehicle Report', path: '/reports/vehicles', icon: 'Truck' },
      { id: 'report-driver', label: 'Driver Report', path: '/reports/drivers', icon: 'Users' },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'Settings',
    path: '/settings',
    permission: PERMISSIONS.SETTINGS_VIEW,
    children: [
      { id: 'settings-company', label: 'Company', path: '/settings/company', icon: 'Building2' },
      { id: 'settings-users', label: 'Users', path: '/settings/users', icon: 'Users' },
      { id: 'settings-roles', label: 'Roles', path: '/settings/roles', icon: 'Shield' },
      { id: 'settings-notifications', label: 'Notifications', path: '/settings/notifications', icon: 'Bell' },
      { id: 'settings-theme', label: 'Appearance', path: '/settings/theme', icon: 'Palette' },
    ],
  },
];
