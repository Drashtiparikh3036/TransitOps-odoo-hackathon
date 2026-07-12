import axiosInstance from './axiosInstance.js';

export const vehicleApi = {
  getAll: (params) => axiosInstance.get('/vehicles', { params }),
  getById: (id) => axiosInstance.get(`/vehicles/${id}`),
  create: (data) => axiosInstance.post('/vehicles', data),
  update: (id, data) => axiosInstance.put(`/vehicles/${id}`, data),
  delete: (id) => axiosInstance.delete(`/vehicles/${id}`),
  getDocuments: (id) => axiosInstance.get(`/vehicles/${id}/documents`),
  uploadDocument: (id, formData) => axiosInstance.post(`/vehicles/${id}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteDocument: (vehicleId, docId) => axiosInstance.delete(`/vehicles/${vehicleId}/documents/${docId}`),
  assign: (vehicleId, driverId) => axiosInstance.post(`/vehicles/${vehicleId}/assign`, { driverId }),
  unassign: (vehicleId) => axiosInstance.post(`/vehicles/${vehicleId}/unassign`),
  getHistory: (id, params) => axiosInstance.get(`/vehicles/${id}/history`, { params }),
  getStats: () => axiosInstance.get('/vehicles/stats'),
};
