import axiosInstance from './axiosInstance.js';

export const expenseApi = {
  getAll: (params) => axiosInstance.get('/expenses', { params }),
  getById: (id) => axiosInstance.get(`/expenses/${id}`),
  create: (data) => axiosInstance.post('/expenses', data),
  update: (id, data) => axiosInstance.put(`/expenses/${id}`, data),
  delete: (id) => axiosInstance.delete(`/expenses/${id}`),
  uploadReceipt: (id, formData) => axiosInstance.post(`/expenses/${id}/receipt`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  approve: (id) => axiosInstance.patch(`/expenses/${id}/approve`),
  reject: (id, reason) => axiosInstance.patch(`/expenses/${id}/reject`, { rejectionReason: reason }),
  getSummary: () => axiosInstance.get('/expenses/summary'),
};
