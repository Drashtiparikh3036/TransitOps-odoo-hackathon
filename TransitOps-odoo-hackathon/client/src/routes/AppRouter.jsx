import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import PublicRoute from './PublicRoute.jsx';
import MainLayout from '../layouts/MainLayout.jsx';
import AuthLayout from '../layouts/AuthLayout.jsx';
import PageLoader from '../components/common/PageLoader.jsx';

// ─── Lazy‑loaded Pages ────────────────────────────────────────────────
// Auth
const Login           = lazy(() => import('../pages/auth/Login.jsx'));
const ForgotPassword  = lazy(() => import('../pages/auth/ForgotPassword.jsx'));
const ResetPassword   = lazy(() => import('../pages/auth/ResetPassword.jsx'));
const Profile         = lazy(() => import('../pages/profile/Profile.jsx'));
const ChangePassword  = lazy(() => import('../pages/profile/ChangePassword.jsx'));

// App
const Dashboard       = lazy(() => import('../pages/dashboard/Dashboard.jsx'));

// Vehicles
const VehicleList     = lazy(() => import('../pages/vehicles/VehicleList.jsx'));
const VehicleForm     = lazy(() => import('../pages/vehicles/VehicleForm.jsx'));
const VehicleDetails  = lazy(() => import('../pages/vehicles/VehicleDetails.jsx'));
const VehicleDocuments = lazy(() => import('../pages/vehicles/VehicleDocuments.jsx'));

// Drivers
const DriverList      = lazy(() => import('../pages/drivers/DriverList.jsx'));
const DriverForm      = lazy(() => import('../pages/drivers/DriverForm.jsx'));
const DriverDetails   = lazy(() => import('../pages/drivers/DriverDetails.jsx'));

// Trips
const TripList        = lazy(() => import('../pages/trips/TripList.jsx'));
const TripDispatch    = lazy(() => import('../pages/trips/TripDispatch.jsx'));
const TripDetails     = lazy(() => import('../pages/trips/TripDetails.jsx'));

// Fuel
const FuelList        = lazy(() => import('../pages/fuel/FuelList.jsx'));
const FuelAdd         = lazy(() => import('../pages/fuel/FuelAdd.jsx'));
const FuelReport      = lazy(() => import('../pages/fuel/FuelReport.jsx'));

// Expenses
const ExpenseList     = lazy(() => import('../pages/expenses/ExpenseList.jsx'));
const ExpenseAdd      = lazy(() => import('../pages/expenses/ExpenseAdd.jsx'));
const ExpenseDetails  = lazy(() => import('../pages/expenses/ExpenseDetails.jsx'));

// Maintenance
const MaintenanceList = lazy(() => import('../pages/maintenance/MaintenanceList.jsx'));
const MaintenanceAdd  = lazy(() => import('../pages/maintenance/MaintenanceAdd.jsx'));
const MaintenanceDetails = lazy(() => import('../pages/maintenance/MaintenanceDetails.jsx'));

// Reports
const Reports         = lazy(() => import('../pages/reports/Reports.jsx'));

// Settings
const Settings        = lazy(() => import('../pages/settings/Settings.jsx'));

// Errors
const NotFound        = lazy(() => import('../pages/errors/NotFound.jsx'));
const Forbidden       = lazy(() => import('../pages/errors/Forbidden.jsx'));
const ServerError     = lazy(() => import('../pages/errors/ServerError.jsx'));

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
            <Route path="/vehicles/add"       element={<VehicleForm />} />
            <Route path="/vehicles/:id"       element={<VehicleDetails />} />
            <Route path="/vehicles/:id/edit"  element={<VehicleForm />} />
            <Route path="/vehicles/:id/documents" element={<VehicleDocuments />} />

            {/* Drivers */}
            <Route path="/drivers"          element={<DriverList />} />
            <Route path="/drivers/add"      element={<DriverForm />} />
            <Route path="/drivers/:id"      element={<DriverDetails />} />
            <Route path="/drivers/:id/edit" element={<DriverForm />} />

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
            <Route path="/reports"           element={<Reports />} />
            <Route path="/reports/*"         element={<Navigate to="/reports" replace />} />

            {/* Settings */}
            <Route path="/settings"                  element={<Settings />} />
            <Route path="/settings/company"           element={<Settings />} />
            <Route path="/settings/users"             element={<Settings />} />
            <Route path="/settings/roles"             element={<Settings />} />
            <Route path="/settings/notifications"     element={<Settings />} />
            <Route path="/settings/theme"             element={<Settings />} />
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
