import axiosInstance from './axiosInstance.js';

export const userApi = {
  list: (params) => axiosInstance.get('/users', { params }),
  getById: (id) => axiosInstance.get(`/users/${id}`),
  create: (data) => axiosInstance.post('/users', data),
  update: (id, data) => axiosInstance.put(`/users/${id}`, data),
  delete: (id) => axiosInstance.delete(`/users/${id}`),
  uploadPhoto: (id, formData) => axiosInstance.post(`/users/${id}/photo`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  assignRole: (id, roleId) => axiosInstance.post(`/users/${id}/roles`, { roleId }),
  removeRole: (id, roleId) => axiosInstance.delete(`/users/${id}/roles/${roleId}`),
};
export default userApi;
