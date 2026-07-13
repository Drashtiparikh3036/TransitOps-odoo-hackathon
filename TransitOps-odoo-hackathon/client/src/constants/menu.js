import { ROUTES } from './routes.js';
import { PERMISSIONS } from './permissions.js';

export const MENU_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'LayoutDashboard',
    path: ROUTES.DASHBOARD,
    permission: PERMISSIONS.DASHBOARD_VIEW,
  },
  {
    id: 'vehicles',
    label: 'Vehicles',
    icon: 'Truck',
    path: ROUTES.VEHICLES,
    permission: PERMISSIONS.VEHICLE_LIST,
    children: [
      { id: 'vehicles-list', label: 'All Vehicles', path: ROUTES.VEHICLES, icon: 'List' },
      { id: 'vehicles-add', label: 'Add Vehicle', path: ROUTES.VEHICLES_ADD, icon: 'Plus', permission: PERMISSIONS.VEHICLE_CREATE },
    ],
  },
  {
    id: 'drivers',
    label: 'Drivers',
    icon: 'Users',
    path: ROUTES.DRIVERS,
    permission: PERMISSIONS.DRIVER_LIST,
    children: [
      { id: 'drivers-list', label: 'All Drivers', path: ROUTES.DRIVERS, icon: 'List' },
      { id: 'drivers-add', label: 'Add Driver', path: ROUTES.DRIVERS_ADD, icon: 'UserPlus', permission: PERMISSIONS.DRIVER_CREATE },
    ],
  },
  {
    id: 'trips',
    label: 'Trips',
    icon: 'MapPin',
    path: ROUTES.TRIPS,
    permission: PERMISSIONS.TRIP_LIST,
    children: [
      { id: 'trips-list', label: 'All Trips', path: ROUTES.TRIPS, icon: 'List' },
      { id: 'trips-dispatch', label: 'Dispatch Trip', path: ROUTES.TRIPS_DISPATCH, icon: 'Navigation', permission: PERMISSIONS.TRIP_DISPATCH },
    ],
  },
  {
    id: 'fuel',
    label: 'Fuel Logs',
    icon: 'Fuel',
    path: ROUTES.FUEL,
    permission: PERMISSIONS.FUEL_LIST,
    children: [
      { id: 'fuel-list', label: 'Fuel Logs', path: ROUTES.FUEL, icon: 'List' },
      { id: 'fuel-add', label: 'Add Log', path: ROUTES.FUEL_ADD, icon: 'Plus', permission: PERMISSIONS.FUEL_CREATE },
      { id: 'fuel-report', label: 'Fuel Metrics', path: ROUTES.FUEL_REPORT, icon: 'FileText' },
    ],
  },
  {
    id: 'expenses',
    label: 'Expenses',
    icon: 'Receipt',
    path: ROUTES.EXPENSES,
    permission: PERMISSIONS.EXPENSE_LIST,
    children: [
      { id: 'expenses-list', label: 'All Expenses', path: ROUTES.EXPENSES, icon: 'List' },
      { id: 'expenses-add', label: 'Log Expense', path: ROUTES.EXPENSES_ADD, icon: 'Plus', permission: PERMISSIONS.EXPENSE_CREATE },
    ],
  },
  {
    id: 'maintenance',
    label: 'Maintenance',
    icon: 'Wrench',
    path: ROUTES.MAINTENANCE,
    permission: PERMISSIONS.MAINTENANCE_LIST,
    children: [
      { id: 'maintenance-list', label: 'Records', path: ROUTES.MAINTENANCE, icon: 'List' },
      { id: 'maintenance-add', label: 'Schedule', path: ROUTES.MAINTENANCE_ADD, icon: 'CalendarPlus', permission: PERMISSIONS.MAINTENANCE_CREATE },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: 'BarChart3',
    path: ROUTES.REPORTS,
    permission: PERMISSIONS.REPORT_VIEW,
  },
  {
    id: 'settings-group',
    label: 'Settings',
    icon: 'Settings',
    path: ROUTES.SETTINGS,
    permission: PERMISSIONS.SETTINGS_VIEW,
    children: [
      { id: 'settings-company', label: 'Company Info', path: ROUTES.SETTINGS_COMPANY, icon: 'Building2' },
      { id: 'settings-users', label: 'User Management', path: ROUTES.SETTINGS_USERS, icon: 'Users', permission: PERMISSIONS.USER_LIST },
      { id: 'settings-roles', label: 'Roles & RBAC', path: ROUTES.SETTINGS_ROLES, icon: 'Shield', permission: PERMISSIONS.ROLE_LIST },
      { id: 'settings-notifications', label: 'Notifications', path: ROUTES.SETTINGS_NOTIFICATIONS, icon: 'Bell' },
      { id: 'settings-theme', label: 'Preferences', path: ROUTES.SETTINGS_THEME, icon: 'Palette' },
    ],
  },
];
