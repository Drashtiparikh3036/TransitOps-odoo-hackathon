import axiosInstance from './axiosInstance.js';

export const driverApi = {
  getAll: (params) => axiosInstance.get('/drivers', { params }),
  getById: (id) => axiosInstance.get(`/drivers/${id}`),
  create: (data) => axiosInstance.post('/drivers', data),
  update: (id, data) => axiosInstance.put(`/drivers/${id}`, data),
  delete: (id) => axiosInstance.delete(`/drivers/${id}`),
  assignVehicle: (driverId, vehicleId) => axiosInstance.post(`/drivers/${driverId}/assign-vehicle`, { vehicleId }),
  unassignVehicle: (driverId) => axiosInstance.post(`/drivers/${driverId}/unassign-vehicle`),
  getTripHistory: (id, params) => axiosInstance.get(`/drivers/${id}/trips`, { params }),
  uploadDocument: (id, formData) => axiosInstance.post(`/drivers/${id}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getStats: () => axiosInstance.get('/drivers/stats'),
  updateStatus: (id, status) => axiosInstance.patch(`/drivers/${id}/status`, { status }),
};
