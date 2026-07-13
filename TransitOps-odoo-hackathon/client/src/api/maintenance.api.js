import axiosInstance from './axiosInstance.js';

export const maintenanceApi = {
  getAll: (params) => axiosInstance.get('/maintenance', { params }),
  getById: (id) => axiosInstance.get(`/maintenance/${id}`),
  create: (data) => axiosInstance.post('/maintenance', data),
  update: (id, data) => axiosInstance.put(`/maintenance/${id}`, data),
  delete: (id) => axiosInstance.delete(`/maintenance/${id}`),
  getUpcoming: (params) => axiosInstance.get('/maintenance/upcoming', { params }),
  getOverdue: (params) => axiosInstance.get('/maintenance/overdue', { params }),
  sendReminders: () => axiosInstance.post('/maintenance/send-reminders'),
  uploadBill: (id, formData) => axiosInstance.post(`/maintenance/${id}/bill`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};
