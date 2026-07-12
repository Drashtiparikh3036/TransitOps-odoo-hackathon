import axiosInstance from './axiosInstance.js';

export const reportApi = {
  getFuelReport: (params) => axiosInstance.get('/reports/fuel', { params }),
  getTripReport: (params) => axiosInstance.get('/reports/trips', { params }),
  getExpenseReport: (params) => axiosInstance.get('/reports/expenses', { params }),
  getMaintenanceReport: (params) => axiosInstance.get('/reports/maintenance', { params }),
  getVehicleReport: (params) => axiosInstance.get('/reports/vehicles', { params }),
  getDriverReport: (params) => axiosInstance.get('/reports/drivers', { params }),
  getDashboardStats: () => axiosInstance.get('/reports/dashboard'),
  exportReport: (type, params) => axiosInstance.get(`/reports/${type}/export`, {
    params,
    responseType: 'blob',
  }),
};
