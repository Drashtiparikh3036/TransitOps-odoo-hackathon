import axiosInstance from './axiosInstance.js';

export const settingApi = {
  getCompany: () => axiosInstance.get('/settings/company'),
  updateCompany: (data) => axiosInstance.put('/settings/company', data),
  uploadLogo: (formData) => axiosInstance.post('/settings/company/logo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getUsers: (params) => axiosInstance.get('/settings/users', { params }),
  getUser: (id) => axiosInstance.get(`/settings/users/${id}`),
  createUser: (data) => axiosInstance.post('/settings/users', data),
  updateUser: (id, data) => axiosInstance.put(`/settings/users/${id}`, data),
  deleteUser: (id) => axiosInstance.delete(`/settings/users/${id}`),
  getRoles: () => axiosInstance.get('/settings/roles'),
  createRole: (data) => axiosInstance.post('/settings/roles', data),
  updateRole: (id, data) => axiosInstance.put(`/settings/roles/${id}`, data),
  deleteRole: (id) => axiosInstance.delete(`/settings/roles/${id}`),
  getNotificationSettings: () => axiosInstance.get('/settings/notifications'),
  updateNotificationSettings: (data) => axiosInstance.put('/settings/notifications', data),
  getSystemSettings: () => axiosInstance.get('/settings/system'),
  updateSystemSettings: (data) => axiosInstance.put('/settings/system', data),
};
