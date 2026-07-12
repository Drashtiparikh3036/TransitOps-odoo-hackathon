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
  getStats: (params) => axiosInstance.get('/expenses/stats', { params }),
  getCategories: () => axiosInstance.get('/expenses/categories'),
};
