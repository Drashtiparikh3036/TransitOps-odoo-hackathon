import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import PublicRoute from './PublicRoute.jsx';
import MainLayout from '../layouts/MainLayout.jsx';
import AuthLayout from '../layouts/AuthLayout.jsx';
import PageLoader from '../components/common/PageLoader.jsx';

// ─── Lazy‑loaded Pages ────────────────────────────────────────────────
// Auth
const Login           = lazy(() => import('../pages/Authentication/Login.jsx'));
const ForgotPassword  = lazy(() => import('../pages/Authentication/ForgotPassword.jsx'));
const ResetPassword   = lazy(() => import('../pages/Authentication/ResetPassword.jsx'));
const Profile         = lazy(() => import('../pages/Authentication/Profile.jsx'));
const ChangePassword  = lazy(() => import('../pages/Authentication/ChangePassword.jsx'));

// App
const Dashboard       = lazy(() => import('../pages/Dashboard/Dashboard.jsx'));

// Vehicles
const VehicleList     = lazy(() => import('../pages/Vehicles/VehicleList.jsx'));
const VehicleAdd      = lazy(() => import('../pages/Vehicles/VehicleAdd.jsx'));
const VehicleEdit     = lazy(() => import('../pages/Vehicles/VehicleEdit.jsx'));
const VehicleDetails  = lazy(() => import('../pages/Vehicles/VehicleDetails.jsx'));

// Drivers
const DriverList      = lazy(() => import('../pages/Drivers/DriverList.jsx'));
const DriverAdd       = lazy(() => import('../pages/Drivers/DriverAdd.jsx'));
const DriverEdit      = lazy(() => import('../pages/Drivers/DriverEdit.jsx'));
const DriverDetails   = lazy(() => import('../pages/Drivers/DriverDetails.jsx'));

// Trips
const TripList        = lazy(() => import('../pages/Trips/TripList.jsx'));
const TripDispatch    = lazy(() => import('../pages/Trips/TripDispatch.jsx'));
const TripDetails     = lazy(() => import('../pages/Trips/TripDetails.jsx'));

// Fuel
const FuelList        = lazy(() => import('../pages/Fuel/FuelList.jsx'));
const FuelAdd         = lazy(() => import('../pages/Fuel/FuelAdd.jsx'));
const FuelReport      = lazy(() => import('../pages/Fuel/FuelReport.jsx'));

// Expenses
const ExpenseList     = lazy(() => import('../pages/Expenses/ExpenseList.jsx'));
const ExpenseAdd      = lazy(() => import('../pages/Expenses/ExpenseAdd.jsx'));
const ExpenseDetails  = lazy(() => import('../pages/Expenses/ExpenseDetails.jsx'));

// Maintenance
const MaintenanceList = lazy(() => import('../pages/Maintenance/MaintenanceList.jsx'));
const MaintenanceAdd  = lazy(() => import('../pages/Maintenance/MaintenanceAdd.jsx'));
const MaintenanceDetails = lazy(() => import('../pages/Maintenance/MaintenanceDetails.jsx'));

// Reports
const Reports         = lazy(() => import('../pages/Reports/Reports.jsx'));
const FuelReportPage  = lazy(() => import('../pages/Reports/FuelReportPage.jsx'));
const TripReportPage  = lazy(() => import('../pages/Reports/TripReportPage.jsx'));
const ExpenseReportPage = lazy(() => import('../pages/Reports/ExpenseReportPage.jsx'));
const MaintenanceReportPage = lazy(() => import('../pages/Reports/MaintenanceReportPage.jsx'));
const VehicleReportPage = lazy(() => import('../pages/Reports/VehicleReportPage.jsx'));
const DriverReportPage  = lazy(() => import('../pages/Reports/DriverReportPage.jsx'));

// Settings
const Settings        = lazy(() => import('../pages/Settings/Settings.jsx'));
const CompanySettings = lazy(() => import('../pages/Settings/CompanySettings.jsx'));
const UserManagement  = lazy(() => import('../pages/Settings/UserManagement.jsx'));
const RolesSettings   = lazy(() => import('../pages/Settings/RolesSettings.jsx'));
const NotificationSettings = lazy(() => import('../pages/Settings/NotificationSettings.jsx'));
const ThemeSettings   = lazy(() => import('../pages/Settings/ThemeSettings.jsx'));

// Errors
const NotFound        = lazy(() => import('../pages/Errors/NotFound.jsx'));
const Forbidden       = lazy(() => import('../pages/Errors/Forbidden.jsx'));
const ServerError     = lazy(() => import('../pages/Errors/ServerError.jsx'));

// ─── Router ───────────────────────────────────────────────────────────
export default function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Root redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Public Auth Routes */}
        <Route element={<PublicRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login"           element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
          </Route>
        </Route>

        {/* Protected App Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard"        element={<Dashboard />} />
            <Route path="/profile"          element={<Profile />} />
            <Route path="/change-password"  element={<ChangePassword />} />

            {/* Vehicles */}
            <Route path="/vehicles"           element={<VehicleList />} />
            <Route path="/vehicles/add"       element={<VehicleAdd />} />
            <Route path="/vehicles/:id"       element={<VehicleDetails />} />
            <Route path="/vehicles/:id/edit"  element={<VehicleEdit />} />

            {/* Drivers */}
            <Route path="/drivers"          element={<DriverList />} />
            <Route path="/drivers/add"      element={<DriverAdd />} />
            <Route path="/drivers/:id"      element={<DriverDetails />} />
            <Route path="/drivers/:id/edit" element={<DriverEdit />} />

            {/* Trips */}
            <Route path="/trips"            element={<TripList />} />
            <Route path="/trips/dispatch"   element={<TripDispatch />} />
            <Route path="/trips/:id"        element={<TripDetails />} />

            {/* Fuel */}
            <Route path="/fuel"             element={<FuelList />} />
            <Route path="/fuel/add"         element={<FuelAdd />} />
            <Route path="/fuel/report"      element={<FuelReport />} />

            {/* Expenses */}
            <Route path="/expenses"         element={<ExpenseList />} />
            <Route path="/expenses/add"     element={<ExpenseAdd />} />
            <Route path="/expenses/:id"     element={<ExpenseDetails />} />

            {/* Maintenance */}
            <Route path="/maintenance"      element={<MaintenanceList />} />
            <Route path="/maintenance/add"  element={<MaintenanceAdd />} />
            <Route path="/maintenance/:id"  element={<MaintenanceDetails />} />

            {/* Reports */}
            <Route path="/reports"                     element={<Reports />} />
            <Route path="/reports/fuel"               element={<FuelReportPage />} />
            <Route path="/reports/trips"              element={<TripReportPage />} />
            <Route path="/reports/expenses"           element={<ExpenseReportPage />} />
            <Route path="/reports/maintenance"        element={<MaintenanceReportPage />} />
            <Route path="/reports/vehicles"           element={<VehicleReportPage />} />
            <Route path="/reports/drivers"            element={<DriverReportPage />} />

            {/* Settings */}
            <Route path="/settings"                   element={<Settings />} />
            <Route path="/settings/company"           element={<CompanySettings />} />
            <Route path="/settings/users"             element={<UserManagement />} />
            <Route path="/settings/roles"             element={<RolesSettings />} />
            <Route path="/settings/notifications"     element={<NotificationSettings />} />
            <Route path="/settings/theme"             element={<ThemeSettings />} />
          </Route>
        </Route>

        {/* Error Pages */}
        <Route path="/403" element={<Forbidden />} />
        <Route path="/500" element={<ServerError />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*"    element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
