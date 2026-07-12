import axiosInstance from './axiosInstance.js';

export const maintenanceApi = {
  getAll: (params) => axiosInstance.get('/maintenance', { params }),
  getById: (id) => axiosInstance.get(`/maintenance/${id}`),
  create: (data) => axiosInstance.post('/maintenance', data),
  update: (id, data) => axiosInstance.put(`/maintenance/${id}`, data),
  delete: (id) => axiosInstance.delete(`/maintenance/${id}`),
  getUpcoming: (params) => axiosInstance.get('/maintenance/upcoming', { params }),
  getTimeline: (vehicleId) => axiosInstance.get(`/maintenance/timeline/${vehicleId}`),
  complete: (id, data) => axiosInstance.patch(`/maintenance/${id}/complete`, data),
  getStats: () => axiosInstance.get('/maintenance/stats'),
};
