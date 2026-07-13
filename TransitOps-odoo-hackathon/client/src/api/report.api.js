import axiosInstance from './axiosInstance.js';

export const reportApi = {
  getVehicleUtilization: (params) => axiosInstance.get('/reports/vehicle-utilization', { params }),
  getFuelConsumption: (params) => axiosInstance.get('/reports/fuel-consumption', { params }),
  getDriverPerformance: (params) => axiosInstance.get('/reports/driver-performance', { params }),
  getTripSummary: (params) => axiosInstance.get('/reports/trip-summary', { params }),
  getMaintenanceSummary: (params) => axiosInstance.get('/reports/maintenance-summary', { params }),
  getExpenseSummary: (params) => axiosInstance.get('/reports/expense-summary', { params }),
};
export default reportApi;
