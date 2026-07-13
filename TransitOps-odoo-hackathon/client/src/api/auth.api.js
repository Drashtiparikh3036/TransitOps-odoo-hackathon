import axiosInstance from './axiosInstance.js';

export const authApi = {
  login: (credentials) => axiosInstance.post('/auth/login', credentials),
  logout: (refreshToken) => axiosInstance.post('/auth/logout', { refreshToken }),
  forgotPassword: (email) => axiosInstance.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => axiosInstance.post('/auth/reset-password', { token, newPassword: password }),
  refreshToken: (refreshToken) => axiosInstance.post('/auth/refresh-token', { refreshToken }),
  getProfile: () => axiosInstance.get('/auth/me'),
  updateProfile: (id, data) => axiosInstance.put(`/users/${id}`, data),
  changePassword: (data) => axiosInstance.post('/auth/change-password', data),
  uploadAvatar: (id, formData) => axiosInstance.post(`/users/${id}/photo`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};
