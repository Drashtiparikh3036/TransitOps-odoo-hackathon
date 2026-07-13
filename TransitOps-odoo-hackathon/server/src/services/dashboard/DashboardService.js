/**
 * services/dashboard/DashboardService.js
 */

import dashboardRepository from '../../repositories/dashboard/DashboardRepository.js';

export class DashboardService {
  async getDashboardStats() {
    const [
      vehicleStats,
      driverStats,
      tripStats,
      monthlyFuel,
      monthlyExpense,
      activeTrips,
      recentActivities,
      maintenanceAlerts,
      documentAlerts,
      topVehicles,
    ] = await Promise.all([
      dashboardRepository.getVehicleStats(),
      dashboardRepository.getDriverStats(),
      dashboardRepository.getTripStats(),
      dashboardRepository.getMonthlyFuelCost(),
      dashboardRepository.getMonthlyExpense(),
      dashboardRepository.getActiveTripsSummary(),
      dashboardRepository.getRecentActivities(10),
      dashboardRepository.getMaintenanceAlerts(),
      dashboardRepository.getDocumentExpiryAlerts(),
      dashboardRepository.getTopVehiclesByDistance(5),
    ]);

    // Normalize vehicle stats into a flat object
    const vehicleBreakdown = vehicleStats.reduce((acc, row) => {
      acc[row.status] = row.count;
      return acc;
    }, {});

    const driverBreakdown = driverStats.reduce((acc, row) => {
      acc[row.status] = row.count;
      return acc;
    }, {});

    return {
      vehicles: {
        total: vehicleStats.reduce((s, r) => s + r.count, 0),
        breakdown: vehicleBreakdown,
      },
      drivers: {
        total: driverStats.reduce((s, r) => s + r.count, 0),
        breakdown: driverBreakdown,
      },
      trips: tripStats,
      charts: {
        monthlyFuelCost: monthlyFuel,
        monthlyExpense,
      },
      activeTrips,
      recentActivities,
      alerts: {
        maintenance: maintenanceAlerts,
        documents: documentAlerts,
      },
      topVehicles,
    };
  }
}

export default new DashboardService();
