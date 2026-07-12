import axiosInstance from './axiosInstance.js';

export const tripApi = {
  getAll: (params) => axiosInstance.get('/trips', { params }),
  getById: (id) => axiosInstance.get(`/trips/${id}`),
  create: (data) => axiosInstance.post('/trips', data),
  update: (id, data) => axiosInstance.put(`/trips/${id}`, data),
  delete: (id) => axiosInstance.delete(`/trips/${id}`),
  dispatch: (data) => axiosInstance.post('/trips/dispatch', data),
  updateStatus: (id, status) => axiosInstance.patch(`/trips/${id}/status`, { status }),
  getTimeline: (id) => axiosInstance.get(`/trips/${id}/timeline`),
  getStats: () => axiosInstance.get('/trips/stats'),
  getCurrent: () => axiosInstance.get('/trips/current'),
};
