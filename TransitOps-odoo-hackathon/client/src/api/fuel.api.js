import axiosInstance from './axiosInstance.js';

export const fuelApi = {
  getAll: (params) => axiosInstance.get('/fuel', { params }),
  getById: (id) => axiosInstance.get(`/fuel/${id}`),
  create: (data) => axiosInstance.post('/fuel', data),
  update: (id, data) => axiosInstance.put(`/fuel/${id}`, data),
  delete: (id) => axiosInstance.delete(`/fuel/${id}`),
  getVehicleSummary: (vehicleId) => axiosInstance.get(`/fuel/vehicle/${vehicleId}/summary`),
  uploadReceipt: (id, formData) => axiosInstance.post(`/fuel/${id}/receipt`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};
