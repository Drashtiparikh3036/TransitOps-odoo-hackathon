import axiosInstance from './axiosInstance.js';

export const tripApi = {
  getAll: (params) => axiosInstance.get('/trips', { params }),
  getById: (id) => axiosInstance.get(`/trips/${id}`),
  create: (data) => axiosInstance.post('/trips', data),
  update: (id, data) => axiosInstance.put(`/trips/${id}`, data),
  delete: (id) => axiosInstance.delete(`/trips/${id}`),
  start: (id, data) => axiosInstance.patch(`/trips/${id}/start`, data),
  complete: (id, data) => axiosInstance.patch(`/trips/${id}/complete`, data),
  cancel: (id, data) => axiosInstance.patch(`/trips/${id}/cancel`, data),
  getHistory: (params) => axiosInstance.get('/trips/history', { params }),
};
export default tripApi;
